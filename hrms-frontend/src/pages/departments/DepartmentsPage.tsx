import { useEffect, useState } from 'react';
import type { Department } from '../../types';
import { getDepartments, createDepartment, updateDepartment, deleteDepartment } from '../../api/departments';
import Header from '../../components/layout/Header';
import Modal from '../../components/common/Modal';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import { formatCurrency } from '../../utils/helpers';
import { Plus, Pencil, Trash2, Building2, Users, DollarSign, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../../contexts/AuthContext';

export default function DepartmentsPage() {
  const { can } = useAuth();
  const canManage = can('manageDepartments');
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [editDept, setEditDept] = useState<Department | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [form, setForm] = useState({ name: '', description: '', managerName: '' });

  const load = () => getDepartments().then(r => setDepartments(r.data)).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const openEdit = (d: Department) => {
    setEditDept(d);
    setForm({ name: d.name, description: d.description || '', managerName: d.managerName || '' });
  };

  const openAdd = () => {
    setForm({ name: '', description: '', managerName: '' });
    setShowAdd(true);
  };

  const handleSubmit = async (e: React.FormEvent, isEdit: boolean) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (isEdit && editDept) { await updateDepartment(editDept.id, form); setEditDept(null); toast.success('Department updated'); }
      else { await createDepartment(form); setShowAdd(false); toast.success('Department created'); }
      load();
    } catch (err: any) { toast.error(err.response?.data?.message || 'Failed'); }
    finally { setSaving(false); }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    setDeleting(true);
    try { await deleteDepartment(deleteId); setDeleteId(null); toast.success('Department deleted'); load(); }
    catch { toast.error('Cannot delete — department has employees'); }
    finally { setDeleting(false); }
  };

  const DeptForm = ({ isEdit }: { isEdit: boolean }) => (
    <form onSubmit={e => handleSubmit(e, isEdit)} className="space-y-4">
      <div>
        <label className="label">Department Name *</label>
        <input className="input" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} required />
      </div>
      <div>
        <label className="label">Manager Name</label>
        <input className="input" value={form.managerName} onChange={e => setForm(f => ({ ...f, managerName: e.target.value }))} />
      </div>
      <div>
        <label className="label">Description</label>
        <textarea className="input h-20 resize-none" value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} />
      </div>
      <div className="flex justify-end">
        <button type="submit" disabled={saving} className="btn-primary">
          {saving ? <Loader2 size={16} className="animate-spin" /> : null} {isEdit ? 'Update' : 'Create'} Department
        </button>
      </div>
    </form>
  );

  return (
    <div className="p-6 space-y-4">
      <Header title="Departments" subtitle={`${departments.length} departments`} />

      {canManage && (
        <div className="flex justify-end">
          <button onClick={openAdd} className="btn-primary"><Plus size={16} /> Add Department</button>
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-20"><Loader2 size={28} className="animate-spin text-primary-600" /></div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {departments.map(d => (
            <div key={d.id} className="card hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 bg-primary-100 rounded-xl flex items-center justify-center">
                    <Building2 size={20} className="text-primary-700" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">{d.name}</h3>
                    {d.managerName && <p className="text-xs text-gray-500">Manager: {d.managerName}</p>}
                  </div>
                </div>
                {canManage && (
                  <div className="flex gap-1">
                    <button onClick={() => openEdit(d)} className="p-1.5 hover:bg-amber-50 text-amber-600 rounded-lg transition-colors"><Pencil size={14} /></button>
                    <button onClick={() => setDeleteId(d.id)} className="p-1.5 hover:bg-red-50 text-red-500 rounded-lg transition-colors"><Trash2 size={14} /></button>
                  </div>
                )}
              </div>

              {d.description && <p className="text-sm text-gray-500 mb-4 line-clamp-2">{d.description}</p>}

              <div className="grid grid-cols-2 gap-3 pt-3 border-t border-gray-100">
                <div className="flex items-center gap-2">
                  <Users size={14} className="text-primary-500" />
                  <span className="text-sm text-gray-600"><span className="font-semibold text-gray-900">{d.employeeCount}</span> employees</span>
                </div>
                <div className="flex items-center gap-2">
                  <DollarSign size={14} className="text-green-500" />
                  <span className="text-sm text-gray-600">{formatCurrency(d.averageSalary)} avg</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={showAdd} onClose={() => setShowAdd(false)} title="Add Department"><DeptForm isEdit={false} /></Modal>
      <Modal open={!!editDept} onClose={() => setEditDept(null)} title="Edit Department"><DeptForm isEdit={true} /></Modal>
      <ConfirmDialog open={!!deleteId} onClose={() => setDeleteId(null)} onConfirm={handleDelete} loading={deleting} />
    </div>
  );
}
