import { StatCard } from "../App";
import { BarChart, Bar, PieChart, Pie, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, Cell, ResponsiveContainer } from 'recharts';

export // Dashboard Page
const Dashboard = () => {
  const { customers } = useCRM();
  const stats = calculateStats(customers);
  const engagementData = getEngagementData(customers);
  const feedbackData = getFeedbackData(customers);
  const growthData = getGrowthData(customers);

  const ENGAGEMENT_COLORS = ['#EF4444', '#F59E0B', '#10B981'];
  const FEEDBACK_COLORS = ['#DC2626', '#6B7280', '#059669'];

  return (
    <div className="max-w-7xl mx-auto px-6 py-8">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
        <StatCard label="TOTAL CUSTOMERS" value={stats.total} />
        <StatCard label="RETURNING" value={stats.returning} subtitle="Visits > 1" />
        <StatCard label="NEW CUSTOMERS" value={stats.newCustomers} subtitle="First visit" />
        <StatCard label="AVG RATING" value={stats.avgRating} subtitle="Out of 5.0" />
      </div>

      {/* Charts Section */}
      {customers.length > 0 ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Engagement Chart */}
          <div className="border-4 border-black bg-white p-6">
            <h2 className="text-2xl font-black mb-6 tracking-tight">ENGAGEMENT LEVELS</h2>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={engagementData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis 
                  dataKey="name" 
                  tick={{ fill: '#1f2937', fontWeight: 'bold', fontSize: 12 }}
                  axisLine={{ stroke: '#000', strokeWidth: 2 }}
                />
                <YAxis 
                  tick={{ fill: '#1f2937', fontWeight: 'bold', fontSize: 12 }}
                  axisLine={{ stroke: '#000', strokeWidth: 2 }}
                />
                <Tooltip 
                  contentStyle={{ border: '2px solid #000', borderRadius: 0, fontWeight: 'bold' }}
                  cursor={{ fill: '#f3f4f6' }}
                />
                <Bar dataKey="value" radius={0}>
                  {engagementData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={ENGAGEMENT_COLORS[index]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Feedback Chart */}
          <div className="border-4 border-black bg-white p-6">
            <h2 className="text-2xl font-black mb-6 tracking-tight">FEEDBACK DISTRIBUTION</h2>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={feedbackData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                  stroke="#000"
                  strokeWidth={2}
                >
                  {feedbackData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={FEEDBACK_COLORS[index]} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ border: '2px solid #000', borderRadius: 0, fontWeight: 'bold' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          {/* Growth Chart */}
          {growthData.length > 0 && (
            <div className="border-4 border-black bg-white p-6 lg:col-span-2">
              <h2 className="text-2xl font-black mb-6 tracking-tight">CUSTOMER GROWTH</h2>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={growthData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis 
                    dataKey="month" 
                    tick={{ fill: '#1f2937', fontWeight: 'bold', fontSize: 12 }}
                    axisLine={{ stroke: '#000', strokeWidth: 2 }}
                  />
                  <YAxis 
                    tick={{ fill: '#1f2937', fontWeight: 'bold', fontSize: 12 }}
                    axisLine={{ stroke: '#000', strokeWidth: 2 }}
                  />
                  <Tooltip 
                    contentStyle={{ border: '2px solid #000', borderRadius: 0, fontWeight: 'bold' }}
                    cursor={{ stroke: '#000', strokeWidth: 2 }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="customers" 
                    stroke="#000" 
                    strokeWidth={3}
                    dot={{ fill: '#FBBF24', stroke: '#000', strokeWidth: 2, r: 6 }}
                    activeDot={{ r: 8 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      ) : (
        <div className="border-4 border-black bg-yellow-50 p-12 text-center">
          <p className="text-2xl font-black mb-2">NO DATA YET</p>
          <p className="text-gray-600 font-medium">Add your first customer to see analytics</p>
        </div>
      )}
    </div>
  );
};