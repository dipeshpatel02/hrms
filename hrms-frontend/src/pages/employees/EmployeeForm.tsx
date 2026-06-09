import { useEffect, useState } from 'react';
import type { Department, Employee } from '../../types';
import { getDepartments } from '../../api/departments';
import { Loader2 } from 'lucide-react';

interface Props {
  initial?: Employee | null;
  onSubmit: (data: any) => Promise<void>;
  loading: boolean;
}

export default function EmployeeForm({ initial, onSubmit, loading }: Props) {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [form, setForm] = useState({
    firstName: '', lastName: '', email: '', phone: '', gender: 'Male',
    dateOfBirth: '', address: '', position: '', salary: '',
    hireDate: new Date().toISOString().slice(0, 10),
    status: 'Active', departmentId: '',
  });

  useEffect(() => {
    getDepartments().then(r => setDepartments(r.data));
    if (initial) {
      setForm({
        firstName: initial.firstName,
        lastName: initial.lastName,
        email: initial.email,
        phone: initial.phone || '',
        gender: initial.gender,
        dateOfBirth: initial.dateOfBirth?.slice(0, 10) || '',
        address: initial.address || '',
        position: initial.position,
        salary: initial.salary.toString(),
        hireDate: initial.hireDate?.slice(0, 10) || '',
        status: initial.status,
        departmentId: initial.departmentId.toString(),
      });
    }
  }, [initial]);

  const set = (field: string, value: string) => setForm(f => ({ ...f, [field]: value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSubmit({
      ...form,
      salary: parseFloat(form.salary),
      departmentId: parseInt(form.departmentId),
      dateOfBirth: new Date(form.dateOfBirth).toISOString(),
      hireDate: new Date(form.hireDate).toISOString(),
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="label">First Name *</label>
          <input className="input" value={form.firstName} onChange={e => set('firstName', e.target.value)} required />
        </div>
        <div>
          <label className="label">Last Name *</label>
          <input className="input" value={form.lastName} onChange={e => set('lastName', e.target.value)} required />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="label">Email *</label>
          <input type="email" className="input" value={form.email} onChange={e => set('email', e.target.value)} required />
        </div>
        <div>
          <label className="label">Phone</label>
          <input className="input" value={form.phone} onChange={e => set('phone', e.target.value)} />
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div>
          <label className="label">Gender *</label>
          <select className="input" value={form.gender} onChange={e => set('gender', e.target.value)}>
            <option>Male</option><option>Female</option><option>Other</option>
          </select>
        </div>
        <div>
          <label className="label">Date of Birth *</label>
          <input type="date" className="input" value={form.dateOfBirth} onChange={e => set('dateOfBirth', e.target.value)} required />
        </div>
        <div>
          <label className="label">Status</label>
          <select className="input" value={form.status} onChange={e => set('status', e.target.value)}>
            <option>Active</option><option>Inactive</option><option>OnLeave</option><option>Terminated</option>
          </select>
        </div>
      </div>

      <div>
        <label className="label">Address</label>
        <input className="input" value={form.address} onChange={e => set('address', e.target.value)} />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="label">Position *</label>
          <input className="input" value={form.position} onChange={e => set('position', e.target.value)} required />
        </div>
        <div>
          <label className="label">Department *</label>
          <select className="input" value={form.departmentId} onChange={e => set('departmentId', e.target.value)} required>
            <option value="">Select department</option>
            {departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="label">Salary (INR) *</label>
          <input type="number" className="input" value={form.salary} onChange={e => set('salary', e.target.value)} min="0" required />
        </div>
        <div>
          <label className="label">Hire Date *</label>
          <input type="date" className="input" value={form.hireDate} onChange={e => set('hireDate', e.target.value)} required />
        </div>
      </div>

      <div className="flex justify-end gap-3 pt-2">
        <button type="submit" disabled={loading} className="btn-primary">
          {loading ? <><Loader2 size={16} className="animate-spin" /> Saving...</> : initial ? 'Update Employee' : 'Add Employee'}
        </button>
      </div>
    </form>
  );
}
