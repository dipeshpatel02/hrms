import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import type { Employee, PerformanceReview } from '../../types';
import { getEmployee } from '../../api/employees';
import { getEmployeePerformance, createPerformanceReview, deletePerformanceReview } from '../../api/performance';
import Header from '../../components/layout/Header';
import Modal from '../../components/common/Modal';
import { formatCurrency, formatDate, getStatusBadge } from '../../utils/helpers';
import { ArrowLeft, Mail, Phone, MapPin, Building2, Calendar, DollarSign, Star, Plus, Trash2, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';

export default function EmployeeDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [employee, setEmployee] = useState<Employee | null>(null);
  const [reviews, setReviews] = useState<PerformanceReview[]>([]);
  const [loading, setLoading] = useState(true);
  const [showReview, setShowReview] = useState(false);
  const [saving, setSaving] = useState(false);
  const [reviewForm, setReviewForm] = useState({ year: new Date().getFullYear(), quarter: 1, score: 4, goals: '', achievements: '', feedback: '', reviewerName: '' });

  useEffect(() => {
    if (!id) return;
    Promise.all([getEmployee(+id), getEmployeePerformance(+id)])
      .then(([e, r]) => { setEmployee(e.data); setReviews(r.data); })
      .finally(() => setLoading(false));
  }, [id]);

  const loadReviews = () => getEmployeePerformance(+id!).then(r => setReviews(r.data));

  const handleAddReview = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await createPerformanceReview({ ...reviewForm, employeeId: +id! });
      setShowReview(false);
      toast.success('Review added');
      loadReviews();
    } catch { toast.error('Failed to add review'); }
    finally { setSaving(false); }
  };

  const handleDeleteReview = async (rid: number) => {
    if (!confirm('Delete this review?')) return;
    await deletePerformanceReview(rid);
    toast.success('Review deleted');
    loadReviews();
  };

  if (loading) return <div className="flex items-center justify-center h-64"><Loader2 size={28} className="animate-spin text-primary-600" /></div>;
  if (!employee) return <div className="p-6 text-red-500">Employee not found</div>;

  const scoreColor = (s: number) => s >= 4 ? 'text-green-600' : s >= 3 ? 'text-yellow-600' : 'text-red-600';

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center gap-3">
        <button onClick={() => navigate('/employees')} className="btn-secondary text-sm"><ArrowLeft size={15} /> Back</button>
        <Header title={employee.fullName} subtitle={`${employee.employeeCode} · ${employee.position}`} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Profile Card */}
        <div className="card text-center">
          <div className="w-20 h-20 bg-primary-100 text-primary-700 rounded-full flex items-center justify-center text-3xl font-bold mx-auto mb-4">
            {employee.firstName[0]}{employee.lastName[0]}
          </div>
          <h2 className="text-xl font-bold text-gray-900">{employee.fullName}</h2>
          <p className="text-gray-500 text-sm mt-1">{employee.position}</p>
          <span className={`${getStatusBadge(employee.status)} mt-3 inline-flex`}>{employee.status}</span>

          <div className="mt-6 space-y-3 text-left">
            <div className="flex items-center gap-2 text-sm text-gray-600"><Mail size={14} className="text-gray-400" />{employee.email}</div>
            {employee.phone && <div className="flex items-center gap-2 text-sm text-gray-600"><Phone size={14} className="text-gray-400" />{employee.phone}</div>}
            {employee.address && <div className="flex items-center gap-2 text-sm text-gray-600"><MapPin size={14} className="text-gray-400" />{employee.address}</div>}
            <div className="flex items-center gap-2 text-sm text-gray-600"><Building2 size={14} className="text-gray-400" />{employee.departmentName}</div>
            <div className="flex items-center gap-2 text-sm text-gray-600"><Calendar size={14} className="text-gray-400" />Hired {formatDate(employee.hireDate)}</div>
            <div className="flex items-center gap-2 text-sm text-gray-600"><DollarSign size={14} className="text-gray-400" />{formatCurrency(employee.salary)} / year</div>
          </div>
        </div>

        {/* Stats + Reviews */}
        <div className="lg:col-span-2 space-y-6">
          {/* Quick Stats */}
          <div className="grid grid-cols-3 gap-4">
            <div className="card text-center">
              <p className="text-2xl font-bold text-primary-700">{employee.attendanceThisMonth}</p>
              <p className="text-xs text-gray-500 mt-1">Present Days (This Month)</p>
            </div>
            <div className="card text-center">
              <p className="text-2xl font-bold text-primary-700">{employee.latestPerformanceScore?.toFixed(1) ?? '—'}</p>
              <p className="text-xs text-gray-500 mt-1">Latest Performance Score</p>
            </div>
            <div className="card text-center">
              <p className="text-2xl font-bold text-primary-700">{employee.gender}</p>
              <p className="text-xs text-gray-500 mt-1">Gender</p>
            </div>
          </div>

          {/* Performance Reviews */}
          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-gray-900">Performance Reviews</h3>
              <button onClick={() => setShowReview(true)} className="btn-primary text-sm"><Plus size={14} /> Add Review</button>
            </div>

            {reviews.length === 0
              ? <p className="text-gray-400 text-sm text-center py-8">No reviews yet</p>
              : <div className="space-y-3">
                  {reviews.map(r => (
                    <div key={r.id} className="border border-gray-100 rounded-lg p-4 flex items-start justify-between hover:bg-gray-50 transition-colors">
                      <div>
                        <div className="flex items-center gap-3">
                          <span className="font-semibold text-gray-900">{r.period}</span>
                          <span className={`flex items-center gap-1 font-bold text-lg ${scoreColor(r.score)}`}>
                            <Star size={15} />{r.score}/5
                          </span>
                        </div>
                        {r.achievements && <p className="text-sm text-gray-600 mt-1">{r.achievements}</p>}
                        <p className="text-xs text-gray-400 mt-1">By {r.reviewerName} · {formatDate(r.reviewDate)}</p>
                      </div>
                      <button onClick={() => handleDeleteReview(r.id)} className="p-1.5 text-red-400 hover:bg-red-50 rounded-lg transition-colors">
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ))}
                </div>
            }
          </div>
        </div>
      </div>

      {/* Add Review Modal */}
      <Modal open={showReview} onClose={() => setShowReview(false)} title="Add Performance Review">
        <form onSubmit={handleAddReview} className="space-y-4">
          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="label">Year</label>
              <input type="number" className="input" value={reviewForm.year} onChange={e => setReviewForm(f => ({ ...f, year: +e.target.value }))} required />
            </div>
            <div>
              <label className="label">Quarter</label>
              <select className="input" value={reviewForm.quarter} onChange={e => setReviewForm(f => ({ ...f, quarter: +e.target.value }))}>
                <option value={1}>Q1</option><option value={2}>Q2</option><option value={3}>Q3</option><option value={4}>Q4</option>
              </select>
            </div>
            <div>
              <label className="label">Score (1-5)</label>
              <input type="number" min="1" max="5" step="0.1" className="input" value={reviewForm.score} onChange={e => setReviewForm(f => ({ ...f, score: +e.target.value }))} required />
            </div>
          </div>
          <div>
            <label className="label">Reviewer Name *</label>
            <input className="input" value={reviewForm.reviewerName} onChange={e => setReviewForm(f => ({ ...f, reviewerName: e.target.value }))} required />
          </div>
          <div>
            <label className="label">Goals</label>
            <textarea className="input h-20 resize-none" value={reviewForm.goals} onChange={e => setReviewForm(f => ({ ...f, goals: e.target.value }))} />
          </div>
          <div>
            <label className="label">Achievements</label>
            <textarea className="input h-20 resize-none" value={reviewForm.achievements} onChange={e => setReviewForm(f => ({ ...f, achievements: e.target.value }))} />
          </div>
          <div>
            <label className="label">Feedback</label>
            <textarea className="input h-20 resize-none" value={reviewForm.feedback} onChange={e => setReviewForm(f => ({ ...f, feedback: e.target.value }))} />
          </div>
          <div className="flex justify-end">
            <button type="submit" disabled={saving} className="btn-primary">
              {saving ? <Loader2 size={16} className="animate-spin" /> : null} Save Review
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
