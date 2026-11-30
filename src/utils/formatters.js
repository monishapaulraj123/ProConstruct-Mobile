/**
 * ProConstruct Display Formatters
 */

export function formatCurrencyINR(value) {
  if (
    value === null ||
    value === undefined ||
    value === '' ||
    Number.isNaN(Number(value))
  ) {
    return '—';
  }
  return '₹' + Number(value).toLocaleString('en-IN');
}

export function formatShortINR(value) {
  if (
    value === null ||
    value === undefined ||
    value === '' ||
    Number.isNaN(Number(value))
  ) {
    return '—';
  }
  const num = Number(value);
  const absVal = Math.abs(num);
  const sign = num < 0 ? '-' : '';
  if (absVal >= 10000000) {
    return `${sign}₹${(absVal / 10000000).toFixed(2)} Cr`;
  }
  if (absVal >= 100000) {
    return `${sign}₹${(absVal / 100000).toFixed(2)} L`;
  }
  return `${sign}₹${absVal.toLocaleString('en-IN')}`;
}

export function formatDate(value) {
  if (!value) return '—';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return String(value);
  return d.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function formatDateTime(value) {
  if (!value) return '—';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return String(value);
  return d.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatTime(value) {
  if (!value) return '—';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return String(value);
  return d.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function getInitials(name = '') {
  return String(name)
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('') || 'PC';
}

export function getStatusTone(status = '') {
  const s = String(status).trim().toLowerCase();
  if (
    [
      'active',
      'approved',
      'completed',
      'delivered',
      'confirmed',
      'healthy',
      'in stock',
      'present',
      'verified',
      'checked out',
      'paid',
      'on track',
    ].includes(s)
  ) {
    return 'success';
  }
  if (
    [
      'in progress',
      'near completion',
      'on site',
      'checked in',
      'assigned',
      'dispatched',
      'ordered',
      'negotiation',
      'processing',
    ].includes(s)
  ) {
    return 'gold';
  }
  if (
    [
      'pending',
      'scheduled',
      'planning',
      'in transit',
      'low stock',
      'submitted',
      'under review',
      'under verification',
      'late',
      'due soon',
    ].includes(s)
  ) {
    return 'warning';
  }
  if (
    [
      'rework required',
      'delayed',
      'overdue',
      'rejected',
      'absent',
      'out of stock',
      'critical',
    ].includes(s)
  ) {
    return 'error';
  }
  return 'neutral';
}
