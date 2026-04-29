import { pool } from '../config/database';

export interface Task {
  id: number;
  user_id: number;
  title: string;
  description?: string;
  status: 'pending' | 'in_progress' | 'completed' | 'cancelled';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  due_date?: Date;
  estimated_hours?: number;
  actual_hours?: number;
  tags?: string[];
  created_at: Date;
  updated_at: Date;
}

export interface CreateTaskData {
  user_id: number;
  title: string;
  description?: string;
  status?: 'pending' | 'in_progress' | 'completed' | 'cancelled';
  priority?: 'low' | 'medium' | 'high' | 'urgent';
  due_date?: Date;
  estimated_hours?: number;
  actual_hours?: number;
  tags?: string[];
}

export interface TaskFilters {
  status?: string;
  priority?: string;
  tags?: string[];
  due_date_from?: Date;
  due_date_to?: Date;
  search?: string;
}

export interface TaskAnalytics {
  total_tasks: number;
  completed_tasks: number;
  pending_tasks: number;
  in_progress_tasks: number;
  overdue_tasks: number;
  completion_rate: number;
  average_completion_time: number;
  total_hours_estimated: number;
  total_hours_actual: number;
  productivity_score: number;
}

export class TaskModel {
  static async create(taskData: CreateTaskData): Promise<Task> {
    const {
      user_id,
      title,
      description,
      status = 'pending',
      priority = 'medium',
      due_date,
      estimated_hours,
      actual_hours,
      tags
    } = taskData;

    const query = `
      INSERT INTO tasks (user_id, title, description, status, priority, due_date, estimated_hours, actual_hours, tags)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      RETURNING *
    `;

    const values = [
      user_id,
      title,
      description,
      status,
      priority,
      due_date,
      estimated_hours,
      actual_hours,
      tags
    ];

    const result = await pool.query(query, values);
    return result.rows[0];
  }

  static async findById(id: number, userId: number): Promise<Task | null> {
    const query = 'SELECT * FROM tasks WHERE id = $1 AND user_id = $2';
    const result = await pool.query(query, [id, userId]);
    
    return result.rows[0] || null;
  }

  static async findByUser(userId: number, filters: TaskFilters = {}): Promise<Task[]> {
    let query = 'SELECT * FROM tasks WHERE user_id = $1';
    const values: any[] = [userId];
    let paramCount = 2;

    if (filters.status) {
      query += ` AND status = $${paramCount++}`;
      values.push(filters.status);
    }

    if (filters.priority) {
      query += ` AND priority = $${paramCount++}`;
      values.push(filters.priority);
    }

    if (filters.tags && filters.tags.length > 0) {
      query += ` AND tags && $${paramCount++}`;
      values.push(filters.tags);
    }

    if (filters.due_date_from) {
      query += ` AND due_date >= $${paramCount++}`;
      values.push(filters.due_date_from);
    }

    if (filters.due_date_to) {
      query += ` AND due_date <= $${paramCount++}`;
      values.push(filters.due_date_to);
    }

    if (filters.search) {
      query += ` AND (title ILIKE $${paramCount++} OR description ILIKE $${paramCount++})`;
      const searchTerm = `%${filters.search}%`;
      values.push(searchTerm, searchTerm);
    }

    query += ' ORDER BY created_at DESC';

    const result = await pool.query(query, values);
    return result.rows;
  }

  static async update(id: number, userId: number, updateData: Partial<CreateTaskData>): Promise<Task | null> {
    const fields = [];
    const values = [];
    let paramCount = 1;

    Object.entries(updateData).forEach(([key, value]) => {
      if (value !== undefined && key !== 'user_id') {
        fields.push(`${key} = $${paramCount++}`);
        values.push(value);
      }
    });

    if (fields.length === 0) {
      return this.findById(id, userId);
    }

    fields.push('updated_at = CURRENT_TIMESTAMP');
    values.push(id, userId);

    const query = `
      UPDATE tasks 
      SET ${fields.join(', ')}
      WHERE id = $${paramCount} AND user_id = $${paramCount + 1}
      RETURNING *
    `;

    const result = await pool.query(query, values);
    return result.rows[0] || null;
  }

  static async delete(id: number, userId: number): Promise<boolean> {
    const query = 'DELETE FROM tasks WHERE id = $1 AND user_id = $2';
    const result = await pool.query(query, [id, userId]);
    
    return (result.rowCount ?? 0) > 0;
  }

  static async getAnalytics(userId: number, dateFrom?: Date, dateTo?: Date): Promise<TaskAnalytics> {
    let dateFilter = '';
    const values: any[] = [userId];
    let paramCount = 2;

    if (dateFrom) {
      dateFilter += ` AND created_at >= $${paramCount++}`;
      values.push(dateFrom);
    }

    if (dateTo) {
      dateFilter += ` AND created_at <= $${paramCount++}`;
      values.push(dateTo);
    }

    const query = `
      SELECT 
        COUNT(*) as total_tasks,
        COUNT(CASE WHEN status = 'completed' THEN 1 END) as completed_tasks,
        COUNT(CASE WHEN status = 'pending' THEN 1 END) as pending_tasks,
        COUNT(CASE WHEN status = 'in_progress' THEN 1 END) as in_progress_tasks,
        COUNT(CASE WHEN due_date < CURRENT_TIMESTAMP AND status != 'completed' THEN 1 END) as overdue_tasks,
        COALESCE(SUM(estimated_hours), 0) as total_hours_estimated,
        COALESCE(SUM(actual_hours), 0) as total_hours_actual,
        CASE 
          WHEN COUNT(*) > 0 THEN ROUND((COUNT(CASE WHEN status = 'completed' THEN 1 END)::DECIMAL / COUNT(*)) * 100, 2)
          ELSE 0 
        END as completion_rate
      FROM tasks 
      WHERE user_id = $1 ${dateFilter}
    `;

    const result = await pool.query(query, values);
    const analytics = result.rows[0];

    //Calculate productivity score (0-100)
    const productivityScore = analytics.total_tasks > 0 
      ? Math.min(100, Math.max(0, 
          (analytics.completion_rate * 0.4) + 
          (analytics.total_hours_actual > 0 ? Math.min(50, (analytics.total_hours_actual / analytics.total_hours_estimated) * 50) : 0) +
          (analytics.overdue_tasks === 0 ? 10 : Math.max(0, 10 - (analytics.overdue_tasks * 2)))
        ))
      : 0;

    return {
      total_tasks: parseInt(analytics.total_tasks),
      completed_tasks: parseInt(analytics.completed_tasks),
      pending_tasks: parseInt(analytics.pending_tasks),
      in_progress_tasks: parseInt(analytics.in_progress_tasks),
      overdue_tasks: parseInt(analytics.overdue_tasks),
      completion_rate: parseFloat(analytics.completion_rate),
      average_completion_time: 0, // Would need additional logic to calculate
      total_hours_estimated: parseFloat(analytics.total_hours_estimated),
      total_hours_actual: parseFloat(analytics.total_hours_actual),
      productivity_score: Math.round(productivityScore)
    };
  }
}


