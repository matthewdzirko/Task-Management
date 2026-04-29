import { pool } from '../config/database';
import bcrypt from 'bcryptjs';

export interface User {
  id: number;
  email: string;
  password_hash: string;
  first_name: string;
  last_name: string;
  created_at: Date;
  updated_at: Date;
}

export interface CreateUserData {
  email: string;
  password: string;
  first_name: string;
  last_name: string;
}

export interface UserResponse {
  id: number;
  email: string;
  first_name: string;
  last_name: string;
  created_at: Date;
  updated_at: Date;
}

export class UserModel {
  static async create(userData: CreateUserData): Promise<UserResponse> {
    const { email, password, first_name, last_name } = userData;
    
    // Hash password
    const saltRounds = 12;
    const password_hash = await bcrypt.hash(password, saltRounds);
    
    const query = `
      INSERT INTO users (email, password_hash, first_name, last_name)
      VALUES ($1, $2, $3, $4)
      RETURNING id, email, first_name, last_name, created_at, updated_at
    `;
    
    const values = [email, password_hash, first_name, last_name];
    const result = await pool.query(query, values);
    
    return result.rows[0];
  }

  static async findByEmail(email: string): Promise<User | null> {
    const query = 'SELECT * FROM users WHERE email = $1';
    const result = await pool.query(query, [email]);
    
    return result.rows[0] || null;
  }

  static async findById(id: number): Promise<UserResponse | null> {
    const query = `
      SELECT id, email, first_name, last_name, created_at, updated_at
      FROM users WHERE id = $1
    `;
    const result = await pool.query(query, [id]);
    
    return result.rows[0] || null;
  }

  static async update(id: number, updateData: Partial<CreateUserData>): Promise<UserResponse | null> {
    const fields = [];
    const values = [];
    let paramCount = 1;

    if (updateData.first_name) {
      fields.push(`first_name = $${paramCount++}`);
      values.push(updateData.first_name);
    }
    if (updateData.last_name) {
      fields.push(`last_name = $${paramCount++}`);
      values.push(updateData.last_name);
    }
    if (updateData.email) {
      fields.push(`email = $${paramCount++}`);
      values.push(updateData.email);
    }
    if (updateData.password) {
      const saltRounds = 12;
      const password_hash = await bcrypt.hash(updateData.password, saltRounds);
      fields.push(`password_hash = $${paramCount++}`);
      values.push(password_hash);
    }

    if (fields.length === 0) {
      return this.findById(id);
    }

    fields.push(`updated_at = CURRENT_TIMESTAMP`);
    values.push(id);

    const query = `
      UPDATE users 
      SET ${fields.join(', ')}
      WHERE id = $${paramCount}
      RETURNING id, email, first_name, last_name, created_at, updated_at
    `;

    const result = await pool.query(query, values);
    return result.rows[0] || null;
  }

  static async delete(id: number): Promise<boolean> {
    const query = 'DELETE FROM users WHERE id = $1';
    const result = await pool.query(query, [id]);
    
    return (result.rowCount ?? 0) > 0;
  }

  static async verifyPassword(user: User, password: string): Promise<boolean> {
    return bcrypt.compare(password, user.password_hash);
  }
}


