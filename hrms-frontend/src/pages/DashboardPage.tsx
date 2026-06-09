import { useEffect, useState } from 'react';
import { getDashboardStats } from '../api/performance';
import type { DashboardStats } from '../types';
import Header from '../components/layout/Header';
import { formatCurrency, getMonthName } from '../utils/helpers';
import { Users, Building2, TrendingUp, DollarSign, UserCheck, UserX, Loader2 } from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend, LineChart, Line, AreaChart, Area
} from 'recharts';

const COLORS = ['#2563eb', '#7c3aed', '#db2777', '#ea580c', '#16a34a'];

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getDashboardStats().then(r => setStats(r.data)).finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="flex items-center justify-center h-full min-h-[400px]">
      <Loader2 size={32} className="animate-spin text-primary-600" />
    </div>
  );

  if (!stats) return null;

  const statCards = [
    { label: 'Total Employees', value: stats.totalEmployees, icon: Users, color: 'bg-blue-500', sub: `${stats.activeEmployees} active` },
    { label: 'Departments', value: stats.totalDepartments, icon: Building2, color: 'bg-violet-500', sub: 'Active departments' },
    { label: 'Present Today', value: stats.todayPresent, icon: UserCheck, color: 'bg-green-500', sub: `${stats.attendanceRate}% rate` },
    { label: 'Absent Today', value: stats.todayAbsent, icon: UserX, color: 'bg-red-500', sub: 'Marked absent' },
    { label: 'New Hires', value: stats.newHiresThisMonth, icon: TrendingUp, color: 'bg-orange-500', sub: 'This month' },
    { label: 'Total Payroll', value: formatCurrency(stats.totalPayroll), icon: DollarSign, color: 'bg-teal-500', sub: 'Monthly payroll' },
  ];

  const hiresData = [...stats.monthlyHires].reverse().map(h => ({
    name: `${getMonthName(h.month)} ${h.year}`,
    hires: h.count,
  }));

  return (
    <div className="p-6 space-y-6">
      <Header title="Dashboard" subtitle={`Overview as of ${new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}`} />

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        {statCards.map(({ label, value, icon: Icon, color, sub }) => (
          <div key={label} className="card flex items-center gap-4">
            <div className={`${color} w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0`}>
              <Icon size={22} className="text-white" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{value}</p>
              <p className="text-sm font-medium text-gray-700">{label}</p>
              <p className="text-xs text-gray-500">{sub}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Department Headcount */}
        <div className="card">
          <h3 className="text-base font-semibold text-gray-900 mb-4">Headcount by Department</h3>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={stats.departmentHeadcounts} margin={{ left: -10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="department" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip formatter={(v) => [v, 'Employees']} />
              <Bar dataKey="count" fill="#2563eb" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Salary Distribution Donut */}
        <div className="card">
          <h3 className="text-base font-semibold text-gray-900 mb-4">Salary Distribution</h3>
          <div className="flex items-center gap-4">
            <ResponsiveContainer width="55%" height={200}>
              <PieChart>
                <Pie
                  data={stats.salaryDistribution}
                  dataKey="count"
                  cx="50%" cy="50%"
                  innerRadius={55}
                  outerRadius={90}
                  paddingAngle={3}
                  labelLine={false}
                  label={({ cx, cy, midAngle, innerRadius, outerRadius, percent }: any) => {
                    if (percent < 0.06) return null;
                    const RADIAN = Math.PI / 180;
                    const r = innerRadius + (outerRadius - innerRadius) * 0.5;
                    const x = cx + r * Math.cos(-midAngle * RADIAN);
                    const y = cy + r * Math.sin(-midAngle * RADIAN);
                    return <text x={x} y={y} fill="white" textAnchor="middle" dominantBaseline="central" fontSize={11} fontWeight={600}>{`${(percent * 100).toFixed(0)}%`}</text>;
                  }}
                >
                  {stats.salaryDistribution.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip formatter={(v) => [v, 'Employees']} />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex-1 space-y-2">
              {stats.salaryDistribution.map((d, i) => (
                <div key={d.range} className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                    <span className="text-xs text-gray-600 truncate">{d.range}</span>
                  </div>
                  <span className="text-xs font-semibold text-gray-800 flex-shrink-0">{d.count}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Hiring Trend */}
        <div className="card">
          <h3 className="text-base font-semibold text-gray-900 mb-4">Monthly Hiring Trend</h3>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={hiresData} margin={{ left: -10 }}>
              <defs>
                <linearGradient id="colorHires" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#2563eb" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#2563eb" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="name" tick={{ fontSize: 10 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Area type="monotone" dataKey="hires" stroke="#2563eb" fill="url(#colorHires)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Attendance Trend */}
        <div className="card">
          <h3 className="text-base font-semibold text-gray-900 mb-4">Attendance Trend (30 days)</h3>
          {stats.attendanceTrend.length === 0
            ? <div className="flex items-center justify-center h-52 text-gray-400 text-sm">No attendance data yet</div>
            : <ResponsiveContainer width="100%" height={220}>
                <LineChart data={stats.attendanceTrend} margin={{ left: -10 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="date" tick={{ fontSize: 9 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="present" stroke="#16a34a" strokeWidth={2} dot={false} />
                  <Line type="monotone" dataKey="absent" stroke="#dc2626" strokeWidth={2} dot={false} />
                  <Line type="monotone" dataKey="late" stroke="#d97706" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
          }
        </div>
      </div>

      {/* Department Table */}
      <div className="card">
        <h3 className="text-base font-semibold text-gray-900 mb-4">Department Overview</h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100">
                <th className="table-header">Department</th>
                <th className="table-header">Employees</th>
                <th className="table-header">Avg Salary</th>
                <th className="table-header">Share</th>
              </tr>
            </thead>
            <tbody>
              {stats.departmentHeadcounts.map(d => (
                <tr key={d.department} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                  <td className="table-cell font-medium">{d.department}</td>
                  <td className="table-cell">{d.count}</td>
                  <td className="table-cell">{formatCurrency(d.averageSalary)}</td>
                  <td className="table-cell">
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-primary-600 rounded-full"
                          style={{ width: `${stats.totalEmployees ? (d.count / stats.totalEmployees) * 100 : 0}%` }}
                        />
                      </div>
                      <span className="text-xs text-gray-500">
                        {stats.totalEmployees ? ((d.count / stats.totalEmployees) * 100).toFixed(0) : 0}%
                      </span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
