import { useEffect, useState } from 'react';
import { getDashboardStats } from '../../api/performance';
import { getAttendanceSummary } from '../../api/attendance';
import { getDepartments } from '../../api/departments';
import type { DashboardStats, Department, AttendanceSummary } from '../../types';
import Header from '../../components/layout/Header';
import { formatCurrency, getMonthName } from '../../utils/helpers';
import { Loader2, TrendingUp, Users, Award, BarChart2 } from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line, Legend
} from 'recharts';

export default function PerformancePage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [attendance, setAttendance] = useState<AttendanceSummary[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [deptFilter, setDeptFilter] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([getDashboardStats(), getDepartments()])
      .then(([s, d]) => { setStats(s.data); setDepartments(d.data); })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    const today = new Date();
    const from = new Date(today.getFullYear(), today.getMonth(), 1).toISOString().slice(0, 10);
    const to = today.toISOString().slice(0, 10);
    getAttendanceSummary({ departmentId: deptFilter || undefined, from, to }).then(r => setAttendance(r.data));
  }, [deptFilter]);

  if (loading) return <div className="flex items-center justify-center h-64"><Loader2 size={28} className="animate-spin text-primary-600" /></div>;
  if (!stats) return null;

  const hiresData = [...stats.monthlyHires].reverse().map(h => ({ name: `${getMonthName(h.month)}'${h.year.toString().slice(2)}`, hires: h.count }));

  const avgSalaryByDept = stats.departmentHeadcounts.map(d => ({
    dept: d.department.slice(0, 8),
    avg: Math.round(d.averageSalary),
    count: d.count,
  }));

  const topAttendees = [...attendance].sort((a, b) => b.attendancePercentage - a.attendancePercentage).slice(0, 10);

  return (
    <div className="p-6 space-y-6">
      <Header title="Analytics & Performance" subtitle="Hiring trends, department growth, attendance patterns" />

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="card text-center">
          <p className="text-3xl font-bold text-primary-700">{stats.totalEmployees}</p>
          <p className="text-sm text-gray-600 mt-1">Total Headcount</p>
        </div>
        <div className="card text-center">
          <p className="text-3xl font-bold text-green-600">{stats.attendanceRate}%</p>
          <p className="text-sm text-gray-600 mt-1">Today's Attendance</p>
        </div>
        <div className="card text-center">
          <p className="text-3xl font-bold text-violet-600">{stats.newHiresThisMonth}</p>
          <p className="text-sm text-gray-600 mt-1">New Hires This Month</p>
        </div>
        <div className="card text-center">
          <p className="text-3xl font-bold text-orange-600">{formatCurrency(stats.totalPayroll)}</p>
          <p className="text-sm text-gray-600 mt-1">Total Payroll</p>
        </div>
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Hiring Trend */}
        <div className="card">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp size={18} className="text-primary-600" />
            <h3 className="font-semibold text-gray-900">Hiring Trend</h3>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={hiresData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="name" tick={{ fontSize: 10 }} />
              <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
              <Tooltip formatter={(v) => [v, 'New Hires']} />
              <Bar dataKey="hires" fill="#2563eb" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Avg Salary by Dept */}
        <div className="card">
          <div className="flex items-center gap-2 mb-4">
            <BarChart2 size={18} className="text-violet-600" />
            <h3 className="font-semibold text-gray-900">Avg Salary by Department</h3>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={avgSalaryByDept} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis type="number" tick={{ fontSize: 10 }} tickFormatter={v => `$${(v / 1000).toFixed(0)}k`} />
              <YAxis dataKey="dept" type="category" tick={{ fontSize: 11 }} width={72} />
              <Tooltip formatter={(v) => [formatCurrency(v as number), 'Avg Salary']} />
              <Bar dataKey="avg" fill="#7c3aed" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Attendance Pattern */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Award size={18} className="text-green-600" />
            <h3 className="font-semibold text-gray-900">Attendance Patterns (This Month)</h3>
          </div>
          <select className="input w-44" value={deptFilter} onChange={e => setDeptFilter(e.target.value)}>
            <option value="">All Departments</option>
            {departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
          </select>
        </div>

        {attendance.length === 0
          ? <p className="text-center text-gray-400 py-8">No attendance data for selected period</p>
          : <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-100">
                    <th className="table-header">Employee</th>
                    <th className="table-header">Present</th>
                    <th className="table-header">Absent</th>
                    <th className="table-header">Late</th>
                    <th className="table-header">Leave</th>
                    <th className="table-header">Attendance %</th>
                  </tr>
                </thead>
                <tbody>
                  {topAttendees.map(a => (
                    <tr key={a.employeeId} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                      <td className="table-cell font-medium">{a.employeeName}</td>
                      <td className="table-cell text-green-600 font-semibold">{a.presentDays}</td>
                      <td className="table-cell text-red-500">{a.absentDays}</td>
                      <td className="table-cell text-yellow-600">{a.lateDays}</td>
                      <td className="table-cell text-blue-500">{a.leaveDays}</td>
                      <td className="table-cell">
                        <div className="flex items-center gap-2">
                          <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                            <div
                              className={`h-full rounded-full ${a.attendancePercentage >= 90 ? 'bg-green-500' : a.attendancePercentage >= 70 ? 'bg-yellow-500' : 'bg-red-500'}`}
                              style={{ width: `${a.attendancePercentage}%` }}
                            />
                          </div>
                          <span className="text-sm font-medium">{a.attendancePercentage.toFixed(0)}%</span>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
        }
      </div>

      {/* 30-day Trend */}
      <div className="card">
        <div className="flex items-center gap-2 mb-4">
          <Users size={18} className="text-orange-600" />
          <h3 className="font-semibold text-gray-900">30-Day Attendance Trend</h3>
        </div>
        {stats.attendanceTrend.length === 0
          ? <p className="text-center text-gray-400 py-8">No attendance data yet</p>
          : <ResponsiveContainer width="100%" height={220}>
              <LineChart data={stats.attendanceTrend}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="date" tick={{ fontSize: 9 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="present" stroke="#16a34a" strokeWidth={2} dot={false} name="Present" />
                <Line type="monotone" dataKey="absent" stroke="#dc2626" strokeWidth={2} dot={false} name="Absent" />
                <Line type="monotone" dataKey="late" stroke="#d97706" strokeWidth={2} dot={false} name="Late" />
              </LineChart>
            </ResponsiveContainer>
        }
      </div>
    </div>
  );
}
