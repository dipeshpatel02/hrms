export const formatCurrency = (val: number) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(val);

export const formatDate = (date: string) =>
  new Date(date).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: '2-digit' });

export const getStatusBadge = (status: string) => {
  const map: Record<string, string> = {
    Active: 'badge-green',
    Inactive: 'badge-gray',
    OnLeave: 'badge-yellow',
    Terminated: 'badge-red',
    Present: 'badge-green',
    Absent: 'badge-red',
    Late: 'badge-yellow',
    HalfDay: 'badge-blue',
  };
  return map[status] || 'badge-gray';
};

export const getMonthName = (month: string) => {
  const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const idx = parseInt(month) - 1;
  return months[idx] ?? month;
};

export const downloadBlob = (blob: Blob, filename: string) => {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
};
