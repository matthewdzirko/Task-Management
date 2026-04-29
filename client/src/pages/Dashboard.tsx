import React from 'react';
import { useQuery } from 'react-query';
import { 
  CheckSquare, 
  Clock, 
  TrendingUp, 
  AlertTriangle,
  Calendar,
  Target,
  BarChart3
} from 'lucide-react';
import { analyticsAPI, taskAPI } from '../services/api';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

const Dashboard: React.FC = () => {
  const { data: analytics, isLoading: analyticsLoading } = useQuery(
    'taskAnalytics',
    () => analyticsAPI.getTaskAnalytics().then(res => res.data.data)
  );

  const { data: tasks, isLoading: tasksLoading } = useQuery(
    'recentTasks',
    () => taskAPI.getTasks().then(res => res.data.data.slice(0, 5))
  );

  const { data: productivityData, isLoading: productivityLoading } = useQuery(
    'productivityTrends',
    () => analyticsAPI.getProductivityTrends(7).then(res => res.data.data.trends)
  );

  const { data: priorityData, isLoading: priorityLoading } = useQuery(
    'priorityDistribution',
    () => analyticsAPI.getPriorityDistribution().then(res => res.data.data)
  );

  const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444'];

  if (analyticsLoading || tasksLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="loading-spinner"></div>
      </div>
    );
  }

  const stats = [
    {
      name: 'Total Tasks',
      value: analytics?.total_tasks || 0,
      icon: CheckSquare,
      color: 'text-blue-600',
      bgColor: 'bg-blue-100'
    },
    {
      name: 'Completed',
      value: analytics?.completed_tasks || 0,
      icon: Target,
      color: 'text-green-600',
      bgColor: 'bg-green-100'
    },
    {
      name: 'In Progress',
      value: analytics?.in_progress_tasks || 0,
      icon: Clock,
      color: 'text-yellow-600',
      bgColor: 'bg-yellow-100'
    },
    {
      name: 'Overdue',
      value: analytics?.overdue_tasks || 0,
      icon: AlertTriangle,
      color: 'text-red-600',
      bgColor: 'bg-red-100'
    }
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="mt-1 text-sm text-gray-500">
          Overview of your task management and productivity
        </p>
      </div>

      {/*Stats Grid */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.name} className="card">
              <div className="flex items-center">
                <div className={`flex-shrink-0 p-3 rounded-lg ${stat.bgColor}`}>
                  <Icon className={`h-6 w-6 ${stat.color}`} />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-500">{stat.name}</p>
                  <p className="text-2xl font-semibold text-gray-900">{stat.value}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/*Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Productivity Trend */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-medium text-gray-900">Productivity Trend</h3>
            <TrendingUp className="h-5 w-5 text-gray-400" />
          </div>
          {productivityLoading ? (
            <div className="flex items-center justify-center h-64">
              <div className="loading-spinner"></div>
            </div>
          ) : (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={productivityData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Line 
                    type="monotone" 
                    dataKey="score" 
                    stroke="#3B82F6" 
                    strokeWidth={2}
                    dot={{ fill: '#3B82F6', strokeWidth: 2, r: 4 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/*Priority Distribution */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-medium text-gray-900">Priority Distribution</h3>
            <BarChart3 className="h-5 w-5 text-gray-400" />
          </div>
          {priorityLoading ? (
            <div className="flex items-center justify-center h-64">
              <div className="loading-spinner"></div>
            </div>
          ) : (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={[
                      { name: 'Low', value: priorityData?.distribution.low || 0 },
                      { name: 'Medium', value: priorityData?.distribution.medium || 0 },
                      { name: 'High', value: priorityData?.distribution.high || 0 },
                      { name: 'Urgent', value: priorityData?.distribution.urgent || 0 }
                    ]}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {[
                      { name: 'Low', value: priorityData?.distribution.low || 0 },
                      { name: 'Medium', value: priorityData?.distribution.medium || 0 },
                      { name: 'High', value: priorityData?.distribution.high || 0 },
                      { name: 'Urgent', value: priorityData?.distribution.urgent || 0 }
                    ].map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      {/*Recent Tasks */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-medium text-gray-900">Recent Tasks</h3>
          <Calendar className="h-5 w-5 text-gray-400" />
        </div>
        {tasksLoading ? (
          <div className="flex items-center justify-center h-32">
            <div className="loading-spinner"></div>
          </div>
        ) : tasks && tasks.length > 0 ? (
          <div className="space-y-3">
            {tasks.map((task) => (
              <div key={task.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center space-x-3">
                  <div className={`w-3 h-3 rounded-full ${
                    task.status === 'completed' ? 'bg-green-500' :
                    task.status === 'in_progress' ? 'bg-blue-500' :
                    task.status === 'cancelled' ? 'bg-red-500' : 'bg-yellow-500'
                  }`} />
                  <div>
                    <p className="font-medium text-gray-900">{task.title}</p>
                    <p className="text-sm text-gray-500">
                      {task.priority} priority • {task.status}
                    </p>
                  </div>
                </div>
                <div className="text-sm text-gray-500">
                  {new Date(task.created_at).toLocaleDateString()}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8 text-gray-500">
            <CheckSquare className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">No tasks</h3>
            <p className="mt-1 text-sm text-gray-500">Get started by creating a new task.</p>
          </div>
        )}
      </div>

      {/*Productivity Score */}
      {analytics && (
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-medium text-gray-900">Productivity Score</h3>
              <p className="text-sm text-gray-500">Based on completion rate and efficiency</p>
            </div>
            <div className="text-right">
              <div className="text-3xl font-bold text-blue-600">
                {analytics.productivity_score}
              </div>
              <div className="text-sm text-gray-500">out of 100</div>
            </div>
          </div>
          <div className="mt-4">
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div 
                className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                style={{ width: `${analytics.productivity_score}%` }}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;





