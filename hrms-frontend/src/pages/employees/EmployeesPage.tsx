import { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import type { Employee, PagedResult, Department } from '../../types';
import { getEmployees, deleteEmployee, bulkDeleteEmployees } from '../../api/employees';
import { getDepartments } from '../../api/departments';
import { createEmployee, updateEmployee } from '../../api/employees';
import Header from '../../components/layout/Header';
import Modal from '../../components/common/Modal';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import Pagination from '../../components/common/Pagination';
import EmployeeForm from './EmployeeForm';
import { getStatusBadge, formatCurrency, formatDate } from '../../utils/helpers';
import { Plus, Search, Eye, Pencil, Trash2, Download, Loader2, CheckSquare, Square, Users } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../api/axios';
import { downloadBlob } from '../../utils/helpers';
import { useAuth } from '../../contexts/AuthContext';

export default function EmployeesPage() {
  const navigate = useNavigate();
  const { can } = useAuth();
  const canManage = can('manageEmployees');
  const [data, setData] = useState<PagedResult<Employee> | null>(null);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [showAdd, setShowAdd] = useState(false);
  const [editEmployee, setEditEmployee] = useState<Employee | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [showBulkDelete, setShowBulkDelete] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getEmployees({ search, departmentId: deptFilter ? +deptFilter : undefined, status: statusFilter || undefined, page, pageSize: 10 });
      setData(res.data);
    } finally { setLoading(false); }
  }, [search, deptFilter, statusFilter, page]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => { getDepartments().then(r => setDepartments(r.data)); }, []);
  useEffect(() => { setPage(1); }, [search, deptFilter, statusFilter]);

  const toggleSelect = (id: number) => {
    setSelected(s => { const n = new Set(s); n.has(id) ? n.delete(id) : n.add(id); return n; });
  };

  const toggleAll = () => {
    if (selected.size === data?.items.length) setSelected(new Set());
    else setSelected(new Set(data?.items.map(e => e.id)));
  };

  const handleAdd = async (formData: any) => {
    setSaving(true);
    try { await createEmployee(formData); setShowAdd(false); toast.success('Employee added'); load(); }
    catch (e: any) { toast.error(e.response?.data?.message || 'Failed to add employee'); }
    finally { setSaving(false); }
  };

  const handleEdit = async (formData: any) => {
    if (!editEmployee) return;
    setSaving(true);
    try { await updateEmployee(editEmployee.id, formData); setEditEmployee(null); toast.success('Employee updated'); load(); }
    catch (e: any) { toast.error(e.response?.data?.message || 'Failed to update employee'); }
    finally { setSaving(false); }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    setDeleting(true);
    try { await deleteEmployee(deleteId); setDeleteId(null); toast.success('Employee deleted'); load(); }
    catch { toast.error('Failed to delete'); }
    finally { setDeleting(false); }
  };

  const handleBulkDelete = async () => {
    setDeleting(true);
    try { await bulkDeleteEmployees([...selected]); setSelected(new Set()); setShowBulkDelete(false); toast.success(`${selected.size} employees deleted`); load(); }
    catch { toast.error('Failed to delete'); }
    finally { setDeleting(false); }
  };

  const exportExcel = async () => {
    const res = await api.get('/reports/employees/excel', { params: { search, departmentId: deptFilter || undefined, status: statusFilter || undefined }, responseType: 'blob' });
    downloadBlob(res.data, 'employees.xlsx');
    toast.success('Excel downloaded');
  };

  const exportPdf = async () => {
    const res = await api.get('/reports/employees/pdf', { params: { search, departmentId: deptFilter || undefined, status: statusFilter || undefined }, responseType: 'blob' });
    downloadBlob(res.data, 'employees.pdf');
    toast.success('PDF downloaded');
  };

  return (
    <div className="p-6 space-y-4">
      <Header title="Employees" subtitle={`${data?.totalCount ?? 0} employees total`} />

      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input className="input pl-9" placeholder="Search name, email, code..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <select className="input w-44" value={deptFilter} onChange={e => setDeptFilter(e.target.value)}>
          <option value="">All Departments</option>
          {departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
        </select>
        <select className="input w-36" value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
          <option value="">All Status</option>
          <option>Active</option><option>Inactive</option><option>OnLeave</option><option>Terminated</option>
        </select>
        <div className="flex gap-2 ml-auto">
          {canManage && selected.size > 0 && (
            <button onClick={() => setShowBulkDelete(true)} className="btn-danger text-sm">
              <Trash2 size={15} /> Delete ({selected.size})
            </button>
          )}
          <button onClick={exportExcel} className="btn-secondary text-sm"><Download size={15} /> Excel</button>
          <button onClick={exportPdf} className="btn-secondary text-sm"><Download size={15} /> PDF</button>
          {canManage && <button onClick={() => setShowAdd(true)} className="btn-primary text-sm"><Plus size={15} /> Add Employee</button>}
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 size={28} className="animate-spin text-primary-600" />
          </div>
        ) : data?.items.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-gray-400">
            <Users size={40} className="mb-3 opacity-40" />
            <p className="font-medium">No employees found</p>
          </div>
        ) : (
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="px-4 py-3 w-10">
                  <button onClick={toggleAll} className="text-gray-400 hover:text-gray-600">
                    {selected.size === data?.items.length && data.items.length > 0 ? <CheckSquare size={16} /> : <Square size={16} />}
                  </button>
                </th>
                <th className="table-header">Employee</th>
                <th className="table-header">Department</th>
                <th className="table-header">Position</th>
                <th className="table-header">Salary</th>
                <th className="table-header">Hire Date</th>
                <th className="table-header">Status</th>
                <th className="table-header">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {data?.items.map(emp => (
                <tr key={emp.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3">
                    <button onClick={() => toggleSelect(emp.id)} className="text-gray-400 hover:text-primary-600">
                      {selected.has(emp.id) ? <CheckSquare size={16} className="text-primary-600" /> : <Square size={16} />}
                    </button>
                  </td>
                  <td className="table-cell">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-primary-100 text-primary-700 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0">
                        {emp.firstName[0]}{emp.lastName[0]}
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{emp.fullName}</p>
                        <p className="text-xs text-gray-500">{emp.employeeCode} · {emp.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="table-cell">{emp.departmentName}</td>
                  <td className="table-cell">{emp.position}</td>
                  <td className="table-cell font-medium">{formatCurrency(emp.salary)}</td>
                  <td className="table-cell">{formatDate(emp.hireDate)}</td>
                  <td className="table-cell">
                    <span className={getStatusBadge(emp.status)}>{emp.status}</span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1">
                      <button onClick={() => navigate(`/employees/${emp.id}`)} className="p-1.5 hover:bg-blue-50 text-blue-600 rounded-lg transition-colors" title="View">
                        <Eye size={15} />
                      </button>
                      {canManage && <button onClick={() => setEditEmployee(emp)} className="p-1.5 hover:bg-amber-50 text-amber-600 rounded-lg transition-colors" title="Edit">
                        <Pencil size={15} />
                      </button>}
                      {canManage && <button onClick={() => setDeleteId(emp.id)} className="p-1.5 hover:bg-red-50 text-red-500 rounded-lg transition-colors" title="Delete">
                        <Trash2 size={15} />
                      </button>}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        {data && data.totalPages > 1 && (
          <Pagination page={page} totalPages={data.totalPages} totalCount={data.totalCount} pageSize={10} onChange={setPage} />
        )}
      </div>

      {/* Modals */}
      <Modal open={showAdd} onClose={() => setShowAdd(false)} title="Add New Employee" size="lg">
        <EmployeeForm onSubmit={handleAdd} loading={saving} />
      </Modal>
      <Modal open={!!editEmployee} onClose={() => setEditEmployee(null)} title="Edit Employee" size="lg">
        <EmployeeForm initial={editEmployee} onSubmit={handleEdit} loading={saving} />
      </Modal>
      <ConfirmDialog open={!!deleteId} onClose={() => setDeleteId(null)} onConfirm={handleDelete} loading={deleting} />
      <ConfirmDialog
        open={showBulkDelete}
        onClose={() => setShowBulkDelete(false)}
        onConfirm={handleBulkDelete}
        loading={deleting}
        title="Delete Selected"
        message={`Delete ${selected.size} selected employees? This cannot be undone.`}
      />
    </div>
  );
}
