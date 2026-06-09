import { useEffect, useState, useCallback } from 'react';
import type { Attendance, PagedResult, Department } from '../../types';
import { getAttendance, createAttendance, updateAttendance, deleteAttendance } from '../../api/attendance';
import { getDepartments } from '../../api/departments';
import { getEmployees } from '../../api/employees';
import Header from '../../components/layout/Header';
import Modal from '../../components/common/Modal';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import Pagination from '../../components/common/Pagination';
import { getStatusBadge } from '../../utils/helpers';
import { Plus, Pencil, Trash2, Clock, Loader2, Calendar } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../api/axios';
import { downloadBlob } from '../../utils/helpers';
import { useAuth } from '../../contexts/AuthContext';

const statusOptions = ['Present', 'Absent', 'Late', 'HalfDay', 'OnLeave'];

export default function AttendancePage() {
  const { can } = useAuth();
  const canManage = can('manageAttendance');
  const [data, setData] = useState<PagedResult<Attendance> | null>(null);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [employees, setEmployees] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [deptFilter, setDeptFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [showAdd, setShowAdd] = useState(false);
  const [editAtt, setEditAtt] = useState<Attendance | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const emptyForm = { employeeId: '', date: new Date().toISOString().slice(0, 10), checkIn: '09:00', checkOut: '18:00', status: 'Present', notes: '' };
  const [form, setForm] = useState(emptyForm);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getAttendance({
        departmentId: deptFilter || undefined,
        status: statusFilter || undefined,
        fromDate: dateFrom || undefined,
        toDate: dateTo || undefined,
        page, pageSize: 15
      });
      setData(res.data);
    } finally { setLoading(false); }
  }, [deptFilter, statusFilter, dateFrom, dateTo, page]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => {
    getDepartments().then(r => setDepartments(r.data));
    getEmployees({ pageSize: 200 }).then(r => setEmployees(r.data.items));
  }, []);
  useEffect(() => { setPage(1); }, [deptFilter, statusFilter, dateFrom, dateTo]);

  const openEdit = (a: Attendance) => {
    setEditAtt(a);
    setForm({
      employeeId: a.employeeId.toString(),
      date: a.date,
      checkIn: a.checkIn?.slice(0, 5) || '',
      checkOut: a.checkOut?.slice(0, 5) || '',
      status: a.status,
      notes: a.notes || ''
    });
  };

  const handleSubmit = async (e: React.FormEvent, isEdit: boolean) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        employeeId: +form.employeeId,
        date: form.date,
        checkIn: form.checkIn || null,
        checkOut: form.checkOut || null,
        status: form.status,
        notes: form.notes
      };
      if (isEdit && editAtt) {
        await updateAttendance(editAtt.id, { checkIn: payload.checkIn, checkOut: payload.checkOut, status: payload.status, notes: payload.notes });
        setEditAtt(null); toast.success('Updated');
      } else {
        await createAttendance(payload); setShowAdd(false); toast.success('Attendance recorded');
      }
      load();
    } catch (err: any) {
      const data = err.response?.data;
      const msg = data?.message || data?.title || JSON.stringify(data) || 'Request failed';
      toast.error(msg);
    }
    finally { setSaving(false); }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try { await deleteAttendance(deleteId!); setDeleteId(null); toast.success('Deleted'); load(); }
    catch { toast.error('Failed'); }
    finally { setDeleting(false); }
  };

  const exportExcel = async () => {
    const res = await api.get('/reports/attendance/excel', { params: { departmentId: deptFilter || undefined, status: statusFilter || undefined, fromDate: dateFrom || undefined, toDate: dateTo || undefined }, responseType: 'blob' });
    downloadBlob(res.data, 'attendance.xlsx');
    toast.success('Excel downloaded');
  };

  const exportPdf = async () => {
    const res = await api.get('/reports/attendance/pdf', { params: { departmentId: deptFilter || undefined, status: statusFilter || undefined, fromDate: dateFrom || undefined, toDate: dateTo || undefined }, responseType: 'blob' });
    downloadBlob(res.data, 'attendance.pdf');
    toast.success('PDF downloaded');
  };

  const AttForm = ({ isEdit }: { isEdit: boolean }) => (
    <form onSubmit={e => handleSubmit(e, isEdit)} className="space-y-4">
      {!isEdit && (
        <div>
          <label className="label">Employee *</label>
          <select className="input" value={form.employeeId} onChange={e => setForm(f => ({ ...f, employeeId: e.target.value }))} required>
            <option value="">Select employee</option>
            {employees.map(e => <option key={e.id} value={e.id}>{e.fullName} ({e.employeeCode})</option>)}
          </select>
        </div>
      )}
      <div className="grid grid-cols-2 gap-4">
        {!isEdit && <div><label className="label">Date *</label><input type="date" className="input" value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))} required /></div>}
        <div><label className="label">Status *</label>
          <select className="input" value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value }))}>
            {statusOptions.map(s => <option key={s}>{s}</option>)}
          </select>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div><label className="label">Check In</label><input type="time" className="input" value={form.checkIn} onChange={e => setForm(f => ({ ...f, checkIn: e.target.value }))} /></div>
        <div><label className="label">Check Out</label><input type="time" className="input" value={form.checkOut} onChange={e => setForm(f => ({ ...f, checkOut: e.target.value }))} /></div>
      </div>
      <div><label className="label">Notes</label><textarea className="input h-16 resize-none" value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} /></div>
      <div className="flex justify-end">
        <button type="submit" disabled={saving} className="btn-primary">{saving ? <Loader2 size={16} className="animate-spin" /> : null} Save</button>
      </div>
    </form>
  );

  return (
    <div className="p-6 space-y-4">
      <Header title="Attendance" subtitle={`${data?.totalCount ?? 0} records`} />

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <select className="input w-44" value={deptFilter} onChange={e => setDeptFilter(e.target.value)}>
          <option value="">All Departments</option>
          {departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
        </select>
        <select className="input w-36" value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
          <option value="">All Status</option>
          {statusOptions.map(s => <option key={s}>{s}</option>)}
        </select>
        <div className="flex items-center gap-2">
          <Calendar size={15} className="text-gray-400" />
          <input type="date" className="input w-36" value={dateFrom} onChange={e => setDateFrom(e.target.value)} />
          <span className="text-gray-400 text-sm">to</span>
          <input type="date" className="input w-36" value={dateTo} onChange={e => setDateTo(e.target.value)} />
        </div>
        <div className="flex gap-2 ml-auto">
          <button onClick={exportExcel} className="btn-secondary text-sm">Excel</button>
          <button onClick={exportPdf} className="btn-secondary text-sm">PDF</button>
          {canManage && <button onClick={() => { setForm(emptyForm); setShowAdd(true); }} className="btn-primary text-sm"><Plus size={15} /> Add Record</button>}
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-16"><Loader2 size={28} className="animate-spin text-primary-600" /></div>
        ) : data?.items.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-gray-400">
            <Clock size={40} className="mb-3 opacity-40" />
            <p className="font-medium">No attendance records found</p>
          </div>
        ) : (
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="table-header">Date</th>
                <th className="table-header">Employee</th>
                <th className="table-header">Department</th>
                <th className="table-header">Check In</th>
                <th className="table-header">Check Out</th>
                <th className="table-header">Hours</th>
                <th className="table-header">Status</th>
                <th className="table-header">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {data?.items.map(a => (
                <tr key={a.id} className="hover:bg-gray-50 transition-colors">
                  <td className="table-cell font-medium">{a.date}</td>
                  <td className="table-cell">
                    <p className="font-medium text-gray-900">{a.employeeName}</p>
                    <p className="text-xs text-gray-500">{a.employeeCode}</p>
                  </td>
                  <td className="table-cell">{a.departmentName}</td>
                  <td className="table-cell">{a.checkIn?.slice(0, 5) || '—'}</td>
                  <td className="table-cell">{a.checkOut?.slice(0, 5) || '—'}</td>
                  <td className="table-cell">{a.workingHours ? `${a.workingHours.toFixed(1)}h` : '—'}</td>
                  <td className="table-cell"><span className={getStatusBadge(a.status)}>{a.status}</span></td>
                  <td className="px-4 py-3">
                    {canManage && (
                      <div className="flex gap-1">
                        <button onClick={() => openEdit(a)} className="p-1.5 hover:bg-amber-50 text-amber-600 rounded-lg"><Pencil size={14} /></button>
                        <button onClick={() => setDeleteId(a.id)} className="p-1.5 hover:bg-red-50 text-red-500 rounded-lg"><Trash2 size={14} /></button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        {data && data.totalPages > 1 && (
          <Pagination page={page} totalPages={data.totalPages} totalCount={data.totalCount} pageSize={15} onChange={setPage} />
        )}
      </div>

      <Modal open={showAdd} onClose={() => setShowAdd(false)} title="Record Attendance"><AttForm isEdit={false} /></Modal>
      <Modal open={!!editAtt} onClose={() => setEditAtt(null)} title="Edit Attendance"><AttForm isEdit={true} /></Modal>
      <ConfirmDialog open={!!deleteId} onClose={() => setDeleteId(null)} onConfirm={handleDelete} loading={deleting} />
    </div>
  );
}
