import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { login as apiLogin } from '../api/auth';
import { Eye, EyeOff, Loader2, Users, BarChart3, Shield } from 'lucide-react';
import toast from 'react-hot-toast';

const features = [
  { icon: Users, text: 'Manage employees across departments' },
  { icon: BarChart3, text: 'Real-time analytics & reports' },
  { icon: Shield, text: 'Role-based secure access' },
];

export default function LoginPage() {
  const [email, setEmail] = useState('admin@hrms.com');
  const [password, setPassword] = useState('Admin@123');
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await apiLogin(email, password);
      login(data.token, { id: 0, username: data.username, email: data.email, role: data.role });
      toast.success(`Welcome, ${data.username}!`);
      navigate('/');
    } catch {
      toast.error('Invalid email or password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* Left panel — branding */}
      <div className="hidden lg:flex lg:w-1/2 bg-gray-950 flex-col justify-between p-12">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center text-white font-bold text-sm">H</div>
          <span className="text-white font-semibold text-lg">HRMS</span>
        </div>

        <div>
          <h1 className="text-4xl font-bold text-white leading-snug mb-4">
            Modern HR,<br />
            <span className="text-primary-400">simplified.</span>
          </h1>
          <p className="text-gray-400 text-base mb-10 leading-relaxed max-w-sm">
            One platform to manage your people, track attendance, run payroll reports, and grow your organisation.
          </p>
          <div className="space-y-4">
            {features.map(({ icon: Icon, text }) => (
              <div key={text} className="flex items-center gap-3">
                <div className="w-8 h-8 bg-gray-800 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Icon size={15} className="text-primary-400" />
                </div>
                <span className="text-gray-300 text-sm">{text}</span>
              </div>
            ))}
          </div>
        </div>

        <p className="text-gray-600 text-xs">© {new Date().getFullYear()} HRMS. All rights reserved.</p>
      </div>

      {/* Right panel — form */}
      <div className="flex-1 flex items-center justify-center bg-white px-6 py-12">
        <div className="w-full max-w-sm">
          {/* Mobile logo */}
          <div className="flex items-center gap-2 mb-8 lg:hidden">
            <div className="w-7 h-7 bg-primary-600 rounded-md flex items-center justify-center text-white font-bold text-xs">H</div>
            <span className="font-semibold text-gray-900">HRMS</span>
          </div>

          <h2 className="text-2xl font-bold text-gray-900 mb-1">Sign in</h2>
          <p className="text-sm text-gray-500 mb-8">Enter your credentials to access the dashboard.</p>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Email</label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="w-full border border-gray-200 rounded-lg px-3.5 py-2.5 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all bg-gray-50 focus:bg-white"
                placeholder="you@company.com"
                required
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-sm font-medium text-gray-700">Password</label>
              </div>
              <div className="relative">
                <input
                  type={showPw ? 'text' : 'password'}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  className="w-full border border-gray-200 rounded-lg px-3.5 py-2.5 pr-10 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all bg-gray-50 focus:bg-white"
                  placeholder="••••••••"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPw(!showPw)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                >
                  {showPw ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gray-900 hover:bg-gray-800 text-white font-medium py-2.5 px-4 rounded-lg transition-colors text-sm flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? <><Loader2 size={15} className="animate-spin" /> Signing in…</> : 'Sign in'}
            </button>
          </form>

          {/* Demo accounts */}
          <div className="mt-8 border border-gray-100 rounded-lg p-4 bg-gray-50">
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">Demo accounts</p>
            <div className="space-y-2">
              {[
                { role: 'Admin',    color: 'bg-violet-100 text-violet-700', email: 'admin@hrms.com',   pwd: 'Admin@123' },
                { role: 'HR',       color: 'bg-blue-100 text-blue-700',     email: 'hr@hrms.com',      pwd: 'Hr@123' },
                { role: 'Manager',  color: 'bg-emerald-100 text-emerald-700', email: 'manager@hrms.com', pwd: 'Manager@123' },
                { role: 'Employee', color: 'bg-gray-100 text-gray-600',     email: 'employee@hrms.com', pwd: 'Employee@123' },
              ].map(a => (
                <button
                  key={a.role}
                  type="button"
                  onClick={() => { setEmail(a.email); setPassword(a.pwd); }}
                  className="w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-md hover:bg-white border border-transparent hover:border-gray-200 transition-all text-left"
                >
                  <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded ${a.color} flex-shrink-0 w-16 text-center`}>{a.role}</span>
                  <span className="text-xs text-gray-500 truncate">{a.email}</span>
                </button>
              ))}
            </div>
            <p className="text-[10px] text-gray-400 mt-2">Click any row to auto-fill credentials</p>
          </div>
        </div>
      </div>
    </div>
  );
}
