import { Router, Response } from 'express';
import { query, validationResult } from 'express-validator';
import { TaskModel, TaskAnalytics } from '../models/Task';
import { authenticateToken, AuthRequest } from '../middleware/auth';

const router = Router();

//Apply authentication to all analytics routes
router.use(authenticateToken);

//Get task analytics for authenticated user
router.get('/tasks', async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.id;
    const dateFrom = req.query.date_from ? new Date(req.query.date_from as string) : undefined;
    const dateTo = req.query.date_to ? new Date(req.query.date_to as string) : undefined;

    const analytics = await TaskModel.getAnalytics(userId, dateFrom, dateTo);

    res.json({
      success: true,
      data: analytics
    });
  } catch (error) {
    console.error('Get analytics error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch analytics'
    });
  }
});

//Get productivity trends (mock data for demonstration)
router.get('/productivity', async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.id;
    const days = parseInt(req.query.days as string) || 30;

    //Generate mock productivity data for the last N days
    const productivityData = [];
    const today = new Date();
    
    for (let i = days - 1; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      
      //Generate realistic productivity scores
      const baseScore = 60 + Math.random() * 30;
      const dayOfWeek = date.getDay();
      const weekendPenalty = (dayOfWeek === 0 || dayOfWeek === 6) ? 0.7 : 1;
      const score = Math.round(baseScore * weekendPenalty);
      
      productivityData.push({
        date: date.toISOString().split('T')[0],
        score: Math.min(100, Math.max(0, score)),
        tasks_completed: Math.floor(Math.random() * 8),
        hours_worked: Math.round((Math.random() * 8 + 2) * 10) / 10
      });
    }

    res.json({
      success: true,
      data: {
        trends: productivityData,
        average_score: Math.round(productivityData.reduce((sum, day) => sum + day.score, 0) / productivityData.length),
        total_days: days
      }
    });
  } catch (error) {
    console.error('Get productivity error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch productivity data'
    });
  }
});

//Get task completion trends
router.get('/completion-trends', async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.id;
    const weeks = parseInt(req.query.weeks as string) || 12;

    //Generate mock completion trend data
    const completionData = [];
    const today = new Date();
    
    for (let i = weeks - 1; i >= 0; i--) {
      const weekStart = new Date(today);
      weekStart.setDate(weekStart.getDate() - (i * 7));
      
      const weekEnd = new Date(weekStart);
      weekEnd.setDate(weekEnd.getDate() + 6);
      
      //Generate realistic completion data
      const totalTasks = Math.floor(Math.random() * 15) + 5;
      const completedTasks = Math.floor(totalTasks * (0.6 + Math.random() * 0.3));
      
      completionData.push({
        week_start: weekStart.toISOString().split('T')[0],
        week_end: weekEnd.toISOString().split('T')[0],
        total_tasks: totalTasks,
        completed_tasks: completedTasks,
        completion_rate: Math.round((completedTasks / totalTasks) * 100)
      });
    }

    res.json({
      success: true,
      data: {
        trends: completionData,
        average_completion_rate: Math.round(
          completionData.reduce((sum, week) => sum + week.completion_rate, 0) / completionData.length
        )
      }
    });
  } catch (error) {
    console.error('Get completion trends error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch completion trends'
    });
  }
});

//Get priority distribution
router.get('/priority-distribution', async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.id;
    
    //Get all tasks for the user to calculate priority distribution
    const tasks = await TaskModel.findByUser(userId);
    
    const distribution = {
      low: tasks.filter(task => task.priority === 'low').length,
      medium: tasks.filter(task => task.priority === 'medium').length,
      high: tasks.filter(task => task.priority === 'high').length,
      urgent: tasks.filter(task => task.priority === 'urgent').length
    };

    const total = Object.values(distribution).reduce((sum, count) => sum + count, 0);
    const percentages = {
      low: total > 0 ? Math.round((distribution.low / total) * 100) : 0,
      medium: total > 0 ? Math.round((distribution.medium / total) * 100) : 0,
      high: total > 0 ? Math.round((distribution.high / total) * 100) : 0,
      urgent: total > 0 ? Math.round((distribution.urgent / total) * 100) : 0
    };

    res.json({
      success: true,
      data: {
        distribution,
        percentages,
        total_tasks: total
      }
    });
  } catch (error) {
    console.error('Get priority distribution error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch priority distribution'
    });
  }
});

export { router as analyticsRoutes };





