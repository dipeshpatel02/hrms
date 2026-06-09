import { useEffect, useState } from 'react';
import type { Employee, Attendance, PagedResult } from '../types';
import { getMyProfile } from '../api/employees';
import { getAttendance } from '../api/attendance';
import { useAuth } from '../contexts/AuthContext';
import { formatDate, getStatusBadge } from '../utils/helpers';
import Pagination from '../components/common/Pagination';
import { Clock, CalendarDays, CheckCircle2, XCircle, AlertTriangle, Loader2, Mail, Phone, Building2, Briefcase, LogOut } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function MyAttendancePage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const handleLogout = () => { logout(); navigate('/login'); };
  const [profile, setProfile] = useState<Employee | null>(null);
  const [attendance, setAttendance] = useState<PagedResult<Attendance> | null>(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [profileError, setProfileError] = useState(false);

  useEffect(() => {
    getMyProfile()
      .then(r => setProfile(r.data))
      .catch(() => setProfileError(true))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!profile) return;
    getAttendance({ page, pageSize: 15 }).then(r => setAttendance(r.data));
  }, [profile, page]);

  if (loading) return (
    <div className="flex items-center justify-center min-h-screen bg-gray-50">
      <Loader2 size={28} className="animate-spin text-primary-600" />
    </div>
  );

  const absent   = attendance?.items.filter(a => a.status === 'Absent').length ?? 0;
  const late     = attendance?.items.filter(a => a.status === 'Late').length ?? 0;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Top bar */}
      <header className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 bg-primary-700 rounded-md flex items-center justify-center text-white font-bold text-xs">H</div>
          <span className="font-semibold text-gray-900 text-sm">HRMS</span>
        </div>
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 bg-primary-100 text-primary-700 rounded-full flex items-center justify-center text-xs font-bold">
            {user?.username?.[0]?.toUpperCase()}
          </div>
          <span className="text-sm font-medium text-gray-700">{user?.username}</span>
          <span className="text-[10px] bg-gray-100 text-gray-600 px-1.5 py-0.5 rounded font-medium">Employee</span>
          <button onClick={handleLogout} className="ml-2 flex items-center gap-1.5 text-xs text-gray-500 hover:text-red-500 transition-colors">
            <LogOut size={13} /> Sign out
          </button>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 py-8 space-y-6">
        {/* Profile card */}
        {profileError ? (
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-5 text-amber-800 text-sm">
            <strong>No employee profile found.</strong> Ask your HR to link your account to an employee record.
          </div>
        ) : profile ? (
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
            <div className="flex items-center gap-5">
              <div className="w-14 h-14 bg-primary-100 text-primary-700 rounded-full flex items-center justify-center text-xl font-bold flex-shrink-0">
                {profile.firstName[0]}{profile.lastName[0]}
              </div>
              <div className="flex-1 min-w-0">
                <h1 className="text-lg font-bold text-gray-900">{profile.fullName}</h1>
                <p className="text-sm text-gray-500">{profile.employeeCode} · {profile.position}</p>
              </div>
              <span className={`badge ${profile.status === 'Active' ? 'badge-green' : 'badge-gray'}`}>{profile.status}</span>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-5 pt-5 border-t border-gray-100">
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <Building2 size={14} className="text-gray-400 flex-shrink-0" />
                <span className="truncate">{profile.departmentName}</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <Mail size={14} className="text-gray-400 flex-shrink-0" />
                <span className="truncate">{profile.email}</span>
              </div>
              {profile.phone && (
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Phone size={14} className="text-gray-400 flex-shrink-0" />
                  <span>{profile.phone}</span>
                </div>
              )}
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <Briefcase size={14} className="text-gray-400 flex-shrink-0" />
                <span>Joined {formatDate(profile.hireDate)}</span>
              </div>
            </div>
          </div>
        ) : null}

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4">
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 flex items-center gap-3">
            <div className="w-10 h-10 bg-green-50 rounded-lg flex items-center justify-center flex-shrink-0">
              <CheckCircle2 size={18} className="text-green-600" />
            </div>
            <div>
              <p className="text-xl font-bold text-gray-900">{profile?.attendanceThisMonth ?? 0}</p>
              <p className="text-xs text-gray-500">Present this month</p>
            </div>
          </div>
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 flex items-center gap-3">
            <div className="w-10 h-10 bg-red-50 rounded-lg flex items-center justify-center flex-shrink-0">
              <XCircle size={18} className="text-red-500" />
            </div>
            <div>
              <p className="text-xl font-bold text-gray-900">{absent}</p>
              <p className="text-xs text-gray-500">Absences (shown)</p>
            </div>
          </div>
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 flex items-center gap-3">
            <div className="w-10 h-10 bg-amber-50 rounded-lg flex items-center justify-center flex-shrink-0">
              <AlertTriangle size={18} className="text-amber-500" />
            </div>
            <div>
              <p className="text-xl font-bold text-gray-900">{late}</p>
              <p className="text-xs text-gray-500">Late arrivals (shown)</p>
            </div>
          </div>
        </div>

        {/* Attendance table */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-100 flex items-center gap-2">
            <CalendarDays size={16} className="text-primary-600" />
            <h2 className="font-semibold text-gray-900 text-sm">My Attendance Records</h2>
          </div>

          {!attendance || attendance.items.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-14 text-gray-400">
              <Clock size={36} className="mb-2 opacity-40" />
              <p className="text-sm">No attendance records yet</p>
            </div>
          ) : (
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  <th className="table-header">Date</th>
                  <th className="table-header">Check In</th>
                  <th className="table-header">Check Out</th>
                  <th className="table-header">Hours</th>
                  <th className="table-header">Status</th>
                  <th className="table-header">Notes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {attendance.items.map(a => (
                  <tr key={a.id} className="hover:bg-gray-50 transition-colors">
                    <td className="table-cell font-medium">{a.date}</td>
                    <td className="table-cell">{a.checkIn?.slice(0, 5) || '—'}</td>
                    <td className="table-cell">{a.checkOut?.slice(0, 5) || '—'}</td>
                    <td className="table-cell">{a.workingHours ? `${a.workingHours.toFixed(1)}h` : '—'}</td>
                    <td className="table-cell"><span className={getStatusBadge(a.status)}>{a.status}</span></td>
                    <td className="table-cell text-gray-500">{a.notes || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          {attendance && attendance.totalPages > 1 && (
            <Pagination page={page} totalPages={attendance.totalPages} totalCount={attendance.totalCount} pageSize={15} onChange={setPage} />
          )}
        </div>
      </div>
    </div>
  );
}
