import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { navAccess } from '../../utils/permissions';
import type { Role } from '../../utils/permissions';
import {
  LayoutDashboard, Users, Building2, Clock,
  FileText, LogOut, Award, ChevronRight
} from 'lucide-react';

const allNavItems = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/employees', label: 'Employees', icon: Users },
  { to: '/departments', label: 'Departments', icon: Building2 },
  { to: '/attendance', label: 'Attendance', icon: Clock },
  { to: '/performance', label: 'Analytics', icon: Award },
  { to: '/reports', label: 'Reports', icon: FileText },
];

const roleBadgeColor: Record<string, string> = {
  Admin:    'bg-violet-500/20 text-violet-300',
  HR:       'bg-blue-500/20 text-blue-300',
  Employee: 'bg-gray-500/20 text-gray-300',
};

export default function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const role = user?.role as Role | undefined;

  const navItems = allNavItems.filter(item => {
    const allowed = navAccess[item.to];
    return !allowed || !role || allowed.includes(role);
  });

  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <aside className="w-60 bg-gray-950 text-white flex flex-col h-screen fixed left-0 top-0 z-40 border-r border-gray-800">
      {/* Logo */}
      <div className="px-5 py-5 border-b border-gray-800">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 bg-primary-600 rounded-md flex items-center justify-center font-bold text-sm">H</div>
          <div>
            <p className="font-semibold text-sm leading-tight">HRMS</p>
            <p className="text-gray-500 text-[10px]">Management System</p>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 overflow-y-auto space-y-0.5">
        {navItems.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              `flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition-all group
              ${isActive
                ? 'bg-white/10 text-white'
                : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`
            }
          >
            <Icon size={16} />
            <span className="flex-1">{label}</span>
            <ChevronRight size={12} className="opacity-0 group-hover:opacity-40 transition-opacity" />
          </NavLink>
        ))}
      </nav>

      {/* User */}
      <div className="px-3 py-3 border-t border-gray-800">
        <div className="flex items-center gap-2.5 px-2 py-2 mb-1 rounded-lg">
          <div className="w-7 h-7 bg-primary-700 rounded-full flex items-center justify-center text-xs font-semibold flex-shrink-0">
            {user?.username?.[0]?.toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium truncate leading-tight">{user?.username}</p>
            <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded ${roleBadgeColor[user?.role ?? ''] ?? 'bg-gray-500/20 text-gray-400'}`}>
              {user?.role}
            </span>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-gray-400 hover:text-red-400 hover:bg-red-500/10 transition-all"
        >
          <LogOut size={15} />
          Sign out
        </button>
      </div>
    </aside>
  );
}
