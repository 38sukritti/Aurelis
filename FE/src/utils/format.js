export const CATEGORIES = [
    'Food',
    'Transport',
    'Shopping',
    'Subscriptions',
    'Entertainment',
    'Utilities',
    'Healthcare',
    'Travel',
    'Education',
    'Other'
];

export const PAYMENT_METHODS = [
    'Credit Card',
    'Debit Card',
    'UPI',
    'Net Banking',
    'Cash'
];

export const CATEGORY_COLORS = [
    '#3b82f6',
    '#10b981',
    '#f59e0b',
    '#8b5cf6',
    '#ec4899',
    '#14b8a6',
    '#f43f5e',
    '#6366f1',
    '#84cc16',
    '#64748b'
];

export function formatCurrency(amount) {
    const num = Number(amount);
    if (!Number.isFinite(num)) return '₹0.00';
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 2
    }).format(num);
}

export function formatDate(dateStr) {
    if (!dateStr) return '—';
    const d = new Date(dateStr);
    if (Number.isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
}

export function getTransactionDateStr(tx) {
    if (tx.date) return tx.date;
    if (tx.timestamp) return new Date(tx.timestamp).toISOString().split('T')[0];
    return '—';
}
