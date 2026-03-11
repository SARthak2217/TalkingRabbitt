import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';
import { Sparkles } from 'lucide-react';

export default function ResultsPanel({ result }) {
  if (!result) return null;

  const { answer, chartType, labels, values } = result;

  const data = labels?.map((label, index) => ({
    name: label,
    value: values[index]
  })) || [];

  const COLORS = ['#6366f1', '#a855f7', '#ec4899', '#f43f5e', '#f97316', '#eab308', '#22c55e', '#06b6d4'];

  const formatNumber = (num) => {
    if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
    if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
    return num;
  };

  const renderChart = () => {
    if (!data || data.length === 0) return <div className="text-gray-500 text-center py-10">No chart data available.</div>;

    switch (chartType?.toLowerCase()) {
      case 'pie':
        return (
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                labelLine={false}
                outerRadius={100}
                fill="#8884d8"
                dataKey="value"
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
              >
                {data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{ backgroundColor: '#1e1e2f', borderColor: '#333' }}
                itemStyle={{ color: '#fff' }}
                formatter={(value) => new Intl.NumberFormat('en-US').format(value)}
              />
              <Legend wrapperStyle={{ color: '#ccc' }} />
            </PieChart>
          </ResponsiveContainer>
        );
      case 'line':
        return (
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={data}>
              <CartesianGrid strokeDasharray="3 3" stroke="#333" />
              <XAxis dataKey="name" stroke="#888" tick={{ fill: '#888', fontSize: 12 }} interval={0} angle={-45} textAnchor="end" height={60} />
              <YAxis stroke="#888" tick={{ fill: '#888' }} tickFormatter={formatNumber} width={60} />
              <Tooltip
                contentStyle={{ backgroundColor: '#1e1e2f', borderColor: '#333' }}
                itemStyle={{ color: '#fff' }}
                formatter={(value) => new Intl.NumberFormat('en-US').format(value)}
              />
              <Legend wrapperStyle={{ color: '#ccc' }} />
              <Line type="monotone" dataKey="value" stroke="#6366f1" activeDot={{ r: 8 }} strokeWidth={3} />
            </LineChart>
          </ResponsiveContainer>
        );
      case 'bar':
      default:
        return (
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={data}>
              <CartesianGrid strokeDasharray="3 3" stroke="#333" vertical={false} />
              <XAxis dataKey="name" stroke="#888" tick={{ fill: '#888', fontSize: 12 }} interval={0} angle={-45} textAnchor="end" height={60} />
              <YAxis stroke="#888" tick={{ fill: '#888' }} tickFormatter={formatNumber} width={60} />
              <Tooltip
                contentStyle={{ backgroundColor: '#1e1e2f', borderColor: '#333', borderRadius: '8px' }}
                itemStyle={{ color: '#fff' }}
                cursor={{ fill: 'rgba(255, 255, 255, 0.05)' }}
                formatter={(value) => new Intl.NumberFormat('en-US').format(value)}
              />
              <Legend wrapperStyle={{ color: '#ccc', paddingTop: '10px' }} />
              <Bar dataKey="value" fill="#a855f7" radius={[4, 4, 0, 0]}>
                {data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        );
    }
  };

  return (
    <div className="glass-panel p-6 mt-6 w-full flex flex-col gap-6 animate-fade-in">
      <div className="flex items-start gap-4 bg-indigo-900/20 p-5 rounded-xl border border-indigo-500/20">
        <div className="bg-indigo-500/20 p-2 rounded-lg mt-1">
          <Sparkles className="text-indigo-400" size={20} />
        </div>
        <div>
          <h3 className="text-sm font-semibold text-indigo-300 uppercase tracking-wider mb-2">AI Insight</h3>
          <p className="text-gray-100 leading-relaxed text-lg">{answer}</p>
        </div>
      </div>
      
      {data.length > 0 && (
        <div className="bg-gray-900/40 p-5 rounded-xl border border-gray-700/50">
          <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-6">Data Visualization</h3>
          {renderChart()}
        </div>
      )}
    </div>
  );
}
