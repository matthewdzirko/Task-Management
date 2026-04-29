import React, { useState } from 'react';
import { useQuery } from 'react-query';
import { 
  BarChart3, 
  TrendingUp, 
  Calendar,
  Clock,
  Target,
  AlertTriangle,
  CheckCircle
} from 'lucide-react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area
} from 'recharts';
import { analyticsAPI } from '../services/api';

const Analytics: React.FC = () => {
  const [dateRange, setDateRange] = useState({
    from: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    to: new Date().toISOString().split('T')[0]
  });

  const { data: taskAnalytics, isLoading: analyticsLoading } = useQuery(
    ['taskAnalytics', dateRange],
    () => analyticsAPI.getTaskAnalytics(dateRange.from, dateRange.to).then(res => res.data.data)
  );

  const { data: productivityData, isLoading: productivityLoading } = useQuery(
    'productivityTrends',
    () => analyticsAPI.getProductivityTrends(30).then(res => res.data.data.trends)
  );

  const { data: completionTrends, isLoading: completionLoading } = useQuery(
    'completionTrends',
    () => analyticsAPI.getCompletionTrends(12).then(res => res.data.data.trends)
  );

  const { data: priorityData, isLoading: priorityLoading } = useQuery(
    'priorityDistribution',
    () => analyticsAPI.getPriorityDistribution().then(res => res.data.data)
  );

  const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444'];

  const metrics = [
    {
      name: 'Total Tasks',
      value: taskAnalytics?.total_tasks || 0,
      icon: Target,
      color: 'text-blue-600',
      bgColor: 'bg-blue-100'
    },
    {
      name: 'Completion Rate',
      value: `${taskAnalytics?.completion_rate || 0}%`,
      icon: CheckCircle,
      color: 'text-green-600',
      bgColor: 'bg-green-100'
    },
    {
      name: 'Productivity Score',
      value: taskAnalytics?.productivity_score || 0,
      icon: TrendingUp,
      color: 'text-purple-600',
      bgColor: 'bg-purple-100'
    },
    {
      name: 'Hours Worked',
      value: taskAnalytics?.total_hours_actual || 0,
      icon: Clock,
      color: 'text-orange-600',
      bgColor: 'bg-orange-100'
    }
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Analytics</h1>
          <p className="mt-1 text-sm text-gray-500">
            Insights into your productivity and task management
          </p>
        </div>
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <Calendar className="h-4 w-4 text-gray-400" />
            <input
              type="date"
              value={dateRange.from}
              onChange={(e) => setDateRange({ ...dateRange, from: e.target.value })}
              className="input-field"
            />
            <span className="text-gray-500">to</span>
            <input
              type="date"
              value={dateRange.to}
              onChange={(e) => setDateRange({ ...dateRange, to: e.target.value })}
              className="input-field"
            />
          </div>
        </div>
      </div>

      {/*Key Metrics */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {metrics.map((metric) => {
          const Icon = metric.icon;
          return (
            <div key={metric.name} className="card">
              <div className="flex items-center">
                <div className={`flex-shrink-0 p-3 rounded-lg ${metric.bgColor}`}>
                  <Icon className={`h-6 w-6 ${metric.color}`} />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-500">{metric.name}</p>
                  <p className="text-2xl font-semibold text-gray-900">{metric.value}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/*Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/*Productivity Trend */}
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
                <AreaChart data={productivityData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis domain={[0, 100]} />
                  <Tooltip />
                  <Area 
                    type="monotone" 
                    dataKey="score" 
                    stroke="#3B82F6" 
                    fill="#3B82F6"
                    fillOpacity={0.3}
                    strokeWidth={2}
                  />
                </AreaChart>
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

      {/*Completion Trends */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-medium text-gray-900">Weekly Completion Trends</h3>
          <CheckCircle className="h-5 w-5 text-gray-400" />
        </div>
        {completionLoading ? (
          <div className="flex items-center justify-center h-64">
            <div className="loading-spinner"></div>
          </div>
        ) : (
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={completionTrends}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="week_start" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="completion_rate" fill="#10B981" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/*Task Status Breakdown */}
      {taskAnalytics && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="card">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Task Status Breakdown</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <div className="w-3 h-3 rounded-full bg-green-500 mr-3"></div>
                  <span className="text-sm font-medium text-gray-700">Completed</span>
                </div>
                <span className="text-sm font-medium text-gray-900">
                  {taskAnalytics.completed_tasks} ({Math.round((taskAnalytics.completed_tasks / taskAnalytics.total_tasks) * 100)}%)
                </span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <div className="w-3 h-3 rounded-full bg-blue-500 mr-3"></div>
                  <span className="text-sm font-medium text-gray-700">In Progress</span>
                </div>
                <span className="text-sm font-medium text-gray-900">
                  {taskAnalytics.in_progress_tasks} ({Math.round((taskAnalytics.in_progress_tasks / taskAnalytics.total_tasks) * 100)}%)
                </span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <div className="w-3 h-3 rounded-full bg-yellow-500 mr-3"></div>
                  <span className="text-sm font-medium text-gray-700">Pending</span>
                </div>
                <span className="text-sm font-medium text-gray-900">
                  {taskAnalytics.pending_tasks} ({Math.round((taskAnalytics.pending_tasks / taskAnalytics.total_tasks) * 100)}%)
                </span>
              </div>
              {taskAnalytics.overdue_tasks > 0 && (
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <div className="w-3 h-3 rounded-full bg-red-500 mr-3"></div>
                    <span className="text-sm font-medium text-gray-700">Overdue</span>
                  </div>
                  <span className="text-sm font-medium text-gray-900">
                    {taskAnalytics.overdue_tasks} ({Math.round((taskAnalytics.overdue_tasks / taskAnalytics.total_tasks) * 100)}%)
                  </span>
                </div>
              )}
            </div>
          </div>

          <div className="card">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Time Tracking</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-700">Estimated Hours</span>
                <span className="text-sm font-medium text-gray-900">{taskAnalytics.total_hours_estimated}h</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-700">Actual Hours</span>
                <span className="text-sm font-medium text-gray-900">{taskAnalytics.total_hours_actual}h</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-700">Efficiency</span>
                <span className="text-sm font-medium text-gray-900">
                  {taskAnalytics.total_hours_estimated > 0 
                    ? Math.round((taskAnalytics.total_hours_actual / taskAnalytics.total_hours_estimated) * 100)
                    : 0}%
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Analytics;





