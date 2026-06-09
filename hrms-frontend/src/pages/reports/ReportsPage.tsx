import { useState } from 'react';
import Header from '../../components/layout/Header';
import { getDepartments } from '../../api/departments';
import { useEffect } from 'react';
import type { Department } from '../../types';
import { downloadBlob } from '../../utils/helpers';
import api from '../../api/axios';
import { FileText, FileSpreadsheet, Loader2, Users, Building2, Clock, BarChart2 } from 'lucide-react';
import toast from 'react-hot-toast';

interface ReportCard {
  title: string;
  description: string;
  icon: any;
  color: string;
  onPdf?: () => Promise<void>;
  onExcel?: () => Promise<void>;
}

export default function ReportsPage() {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [filters, setFilters] = useState({ departmentId: '', status: '', fromDate: '', toDate: '' });
  const [loading, setLoading] = useState<string | null>(null);

  useEffect(() => { getDepartments().then(r => setDepartments(r.data)); }, []);

  const dl = async (key: string, url: string, params: any, filename: string) => {
    setLoading(key);
    try {
      const res = await api.get(url, { params, responseType: 'blob' });
      downloadBlob(res.data, filename);
      toast.success(`${filename} downloaded`);
    } catch { toast.error('Download failed'); }
    finally { setLoading(null); }
  };

  const p = { departmentId: filters.departmentId || undefined, status: filters.status || undefined, fromDate: filters.fromDate || undefined, toDate: filters.toDate || undefined };

  const reports: ReportCard[] = [
    {
      title: 'Employee Directory',
      description: 'Full list of employees with contact, department, salary, and status info.',
      icon: Users,
      color: 'bg-blue-500',
      onPdf: () => dl('emp-pdf', '/reports/employees/pdf', p, 'employees.pdf'),
      onExcel: () => dl('emp-xls', '/reports/employees/excel', p, 'employees.xlsx'),
    },
    {
      title: 'Department Report',
      description: 'Department headcount, average salary, and manager information.',
      icon: Building2,
      color: 'bg-violet-500',
      onExcel: () => dl('dept-xls', '/reports/departments/excel', {}, 'departments.xlsx'),
    },
    {
      title: 'Attendance Report',
      description: 'Daily attendance records with check-in/out times and working hours.',
      icon: Clock,
      color: 'bg-green-500',
      onPdf: () => dl('att-pdf', '/reports/attendance/pdf', p, 'attendance.pdf'),
      onExcel: () => dl('att-xls', '/reports/attendance/excel', p, 'attendance.xlsx'),
    },
  ];

  return (
    <div className="p-6 space-y-6">
      <Header title="Reports" subtitle="Generate and download PDF & Excel reports" />

      {/* Filters */}
      <div className="card">
        <h3 className="font-semibold text-gray-900 mb-4">Report Filters</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div>
            <label className="label">Department</label>
            <select className="input" value={filters.departmentId} onChange={e => setFilters(f => ({ ...f, departmentId: e.target.value }))}>
              <option value="">All Departments</option>
              {departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Status</label>
            <select className="input" value={filters.status} onChange={e => setFilters(f => ({ ...f, status: e.target.value }))}>
              <option value="">All Status</option>
              <option>Active</option><option>Inactive</option><option>OnLeave</option><option>Terminated</option>
            </select>
          </div>
          <div>
            <label className="label">From Date</label>
            <input type="date" className="input" value={filters.fromDate} onChange={e => setFilters(f => ({ ...f, fromDate: e.target.value }))} />
          </div>
          <div>
            <label className="label">To Date</label>
            <input type="date" className="input" value={filters.toDate} onChange={e => setFilters(f => ({ ...f, toDate: e.target.value }))} />
          </div>
        </div>
      </div>

      {/* Report Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {reports.map(r => (
          <div key={r.title} className="card hover:shadow-md transition-shadow">
            <div className="flex items-center gap-4 mb-4">
              <div className={`${r.color} w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0`}>
                <r.icon size={22} className="text-white" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">{r.title}</h3>
                <p className="text-xs text-gray-500 mt-0.5">{r.description}</p>
              </div>
            </div>

            <div className="flex gap-3 pt-3 border-t border-gray-100">
              {r.onPdf && (
                <button
                  onClick={r.onPdf}
                  disabled={!!loading}
                  className="flex-1 btn-secondary text-sm justify-center"
                >
                  {loading?.includes('pdf') ? <Loader2 size={14} className="animate-spin" /> : <FileText size={14} className="text-red-500" />}
                  PDF
                </button>
              )}
              {r.onExcel && (
                <button
                  onClick={r.onExcel}
                  disabled={!!loading}
                  className="flex-1 btn-secondary text-sm justify-center"
                >
                  {loading?.includes('xls') ? <Loader2 size={14} className="animate-spin" /> : <FileSpreadsheet size={14} className="text-green-600" />}
                  Excel
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Info */}
      <div className="card bg-blue-50 border-blue-200">
        <div className="flex items-start gap-3">
          <BarChart2 size={20} className="text-blue-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="font-medium text-blue-900">Report Tips</p>
            <ul className="text-sm text-blue-700 mt-1 space-y-1 list-disc list-inside">
              <li>Use filters above to narrow down data before generating reports</li>
              <li>Date filters apply to Attendance reports</li>
              <li>Department and Status filters apply to Employee reports</li>
              <li>Large datasets may take a few seconds to generate</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
