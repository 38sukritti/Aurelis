import { useEffect, useState } from 'react';
import { CATEGORIES, PAYMENT_METHODS } from '../utils/format';
import { useWorkspace } from '../context/WorkspaceContext';
import { useToast } from '../context/ToastContext';

function getTodayStr() {
    return new Date().toISOString().split('T')[0];
}

export default function TransactionModal() {
    const {
        txModalState,
        closeTxModal,
        addTransaction,
        updateTransaction,
        deleteTransaction
    } = useWorkspace();
    const { showToast } = useToast();

    const { open, transaction } = txModalState;
    const isEdit = Boolean(transaction);

    const [merchant, setMerchant] = useState('');
    const [amount, setAmount] = useState('');
    const [category, setCategory] = useState('Food');
    const [date, setDate] = useState(getTodayStr());
    const [paymentMethod, setPaymentMethod] = useState('Credit Card');
    const [notes, setNotes] = useState('');
    const [recurring, setRecurring] = useState(false);
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        if (!open) return;

        if (transaction) {
            setMerchant(transaction.merchant || transaction.description || '');
            setAmount(String(transaction.amount || ''));
            setCategory(transaction.category || 'Food');
            const dateVal = transaction.date
                || (transaction.timestamp ? new Date(transaction.timestamp).toISOString().split('T')[0] : getTodayStr());
            setDate(dateVal);
            setPaymentMethod(transaction.paymentMethod || 'Credit Card');
            setNotes(transaction.notes || transaction.description || '');
            setRecurring(Boolean(transaction.recurring));
        } else {
            setMerchant('');
            setAmount('');
            setCategory('Food');
            setDate(getTodayStr());
            setPaymentMethod('Credit Card');
            setNotes('');
            setRecurring(false);
        }
        setSubmitting(false);
    }, [open, transaction]);

    useEffect(() => {
        if (!open) return;
        const handleKeyDown = (e) => {
            if (e.key === 'Escape') closeTxModal();
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [open, closeTxModal]);

    if (!open) return null;

    const handleSubmit = async (e) => {
        e.preventDefault();
        const parsedAmount = parseFloat(amount);
        if (!parsedAmount || Number.isNaN(parsedAmount) || parsedAmount <= 0) {
            showToast('Please enter a valid amount greater than 0.', 'danger');
            return;
        }

        const trimmedMerchant = merchant.trim();
        if (!trimmedMerchant) {
            showToast('Please enter a merchant or description.', 'danger');
            return;
        }
        const trimmedNotes = notes.trim();
        const payload = {
            merchant: trimmedMerchant,
            description: isEdit ? trimmedNotes || trimmedMerchant : trimmedMerchant,
            amount: parsedAmount,
            category,
            date,
            paymentMethod,
            recurring,
            notes: trimmedNotes
        };

        setSubmitting(true);
        try {
            if (isEdit) {
                await updateTransaction(transaction.id, payload);
            } else {
                await addTransaction(payload);
            }
            closeTxModal();
        } catch (error) {
            showToast(`Could not save transaction: ${error.message}`, 'error');
            setSubmitting(false);
        }
    };

    const handleDelete = async () => {
        if (!transaction) return;
        const confirmed = window.confirm(
            'Are you sure you want to delete this transaction? This will automatically update your statistical baselines.'
        );
        if (!confirmed) return;

        setSubmitting(true);
        try {
            await deleteTransaction(transaction.id);
            closeTxModal();
        } catch (error) {
            showToast(`Could not delete transaction: ${error.message}`, 'error');
            setSubmitting(false);
        }
    };

    return (
        <div
            className="modal-overlay"
            onClick={(e) => {
                if (e.target === e.currentTarget) closeTxModal();
            }}
        >
            <div className="modal" role="dialog" aria-modal="true" aria-labelledby="tx-modal-title">
                <div className="modal-header">
                    <h3 id="tx-modal-title" className="modal-title">{isEdit ? 'Edit Transaction' : 'Add Transaction'}</h3>
                    <button type="button" className="close-btn" onClick={closeTxModal} aria-label="Close modal">
                        &times;
                    </button>
                </div>
                <div className="modal-body">
                    <form onSubmit={handleSubmit}>
                        <div className="form-group">
                            <label className="form-label">Merchant / Description</label>
                            <input
                                type="text"
                                className="form-input"
                                required
                                value={merchant}
                                onChange={(e) => setMerchant(e.target.value)}
                                placeholder="e.g., Apple Store, Netflix, Grocery"
                            />
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                            <div className="form-group">
                                <label className="form-label">Amount (₹)</label>
                                <input
                                    type="number"
                                    className="form-input"
                                    required
                                    min="0.01"
                                    step="0.01"
                                    value={amount}
                                    onChange={(e) => setAmount(e.target.value)}
                                    placeholder="e.g., 2500"
                                />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Category</label>
                                <select
                                    className="form-select"
                                    required
                                    value={category}
                                    onChange={(e) => setCategory(e.target.value)}
                                >
                                    {CATEGORIES.map((c) => (
                                        <option key={c} value={c}>
                                            {c}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                            <div className="form-group">
                                <label className="form-label">Date</label>
                                <input
                                    type="date"
                                    className="form-input"
                                    required
                                    value={date}
                                    onChange={(e) => setDate(e.target.value)}
                                />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Payment Method</label>
                                <select
                                    className="form-select"
                                    value={paymentMethod}
                                    onChange={(e) => setPaymentMethod(e.target.value)}
                                >
                                    {PAYMENT_METHODS.map((method) => (
                                        <option key={method} value={method}>
                                            {method}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        <div className="form-group">
                            <label className="form-label">Notes (Optional)</label>
                            <input
                                type="text"
                                className="form-input"
                                value={notes}
                                onChange={(e) => setNotes(e.target.value)}
                                placeholder="e.g., Dinner with friends"
                            />
                        </div>

                        <div className="form-group" style={{ flexDirection: 'row', alignItems: 'center', gap: '0.5rem', marginTop: '0.5rem' }}>
                            <input
                                id="tx-recurring-checkbox"
                                type="checkbox"
                                checked={recurring}
                                onChange={(e) => setRecurring(e.target.checked)}
                            />
                            <label htmlFor="tx-recurring-checkbox" style={{ fontSize: '0.875rem', cursor: 'pointer' }}>
                                {isEdit ? 'This is a recurring expense' : 'This is a recurring expense (Subscription/Utility)'}
                            </label>
                        </div>

                        <div style={{ display: 'flex', justifyContent: isEdit ? 'space-between' : 'flex-end', alignItems: 'center', marginTop: '1.75rem', gap: '0.75rem' }}>
                            {isEdit && (
                                <button
                                    type="button"
                                    className="btn"
                                    style={{ color: 'var(--status-danger)', borderColor: 'rgba(239,68,68,0.3)' }}
                                    disabled={submitting}
                                    onClick={handleDelete}
                                >
                                    Delete
                                </button>
                            )}
                            <div style={{ display: 'flex', gap: '0.75rem' }}>
                                <button type="button" className="btn" onClick={closeTxModal} disabled={submitting}>
                                    Cancel
                                </button>
                                <button type="submit" className="btn btn-primary" disabled={submitting}>
                                    {submitting ? 'Saving...' : isEdit ? 'Save Changes' : 'Create Transaction'}
                                </button>
                            </div>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}
