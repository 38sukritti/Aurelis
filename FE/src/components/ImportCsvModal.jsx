import { useEffect, useState } from 'react';
import { parseCSVText } from '../utils/csv';
import { useWorkspace } from '../context/WorkspaceContext';
import { useToast } from '../context/ToastContext';

export default function ImportCsvModal() {
    const {
        user,
        importModalOpen,
        setImportModalOpen,
        importTransactions,
        downloadSampleCsv
    } = useWorkspace();
    const { showToast } = useToast();

    const [csvText, setCsvText] = useState('');
    const [importing, setImporting] = useState(false);

    useEffect(() => {
        if (!importModalOpen) return;
        setCsvText('');
        setImporting(false);

        const handleKeyDown = (e) => {
            if (e.key === 'Escape') setImportModalOpen(false);
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [importModalOpen, setImportModalOpen]);

    if (!importModalOpen) return null;

    const previewSummary = csvText.trim()
        ? parseCSVText(csvText, user?.email || 'demo@aurelis.io')
        : null;

    const handleFileChange = (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (event) => {
            setCsvText(String(event.target.result || ''));
        };
        reader.onerror = () => {
            showToast('Error reading file. Please try again.', 'danger');
        };
        reader.readAsText(file);
        e.target.value = '';
    };

    const handleImport = async () => {
        if (!csvText.trim()) {
            showToast('Please paste or upload CSV data first.', 'warning');
            return;
        }

        const userEmail = user?.email || 'demo@aurelis.io';
        const parsed = parseCSVText(csvText, userEmail);

        if (!parsed.valid || parsed.valid.length === 0) {
            const errMsg = parsed.errors?.[0] || 'Failed to parse CSV. Please check columns: Date, Amount, Category.';
            showToast(errMsg, 'error');
            return;
        }

        setImporting(true);
        try {
            const summary = await importTransactions(parsed.valid, 'csv');
            const imported = summary.importedCount;
            const totalInvalid = (parsed.invalidCount || 0) + (summary.invalidCount || 0);
            let msg = `Imported ${imported} transaction${imported !== 1 ? 's' : ''} successfully!`;
            if (totalInvalid > 0) {
                msg += ` (${totalInvalid} invalid rows skipped)`;
            }
            if (summary.duplicateCount > 0) {
                msg += ` (${summary.duplicateCount} already imported)`;
            }
            showToast(msg, 'success');
            setImportModalOpen(false);
        } catch (error) {
            showToast(`Import failed: ${error.message}`, 'error');
            setImporting(false);
        }
    };

    return (
        <div
            className="modal-overlay"
            onClick={(e) => {
                if (e.target === e.currentTarget) setImportModalOpen(false);
            }}
        >
            <div className="modal" role="dialog" aria-modal="true" aria-labelledby="import-csv-modal-title">
                <div className="modal-header">
                    <h3 id="import-csv-modal-title" className="modal-title">Import CSV Data</h3>
                    <button
                        type="button"
                        className="close-btn"
                        onClick={() => setImportModalOpen(false)}
                        aria-label="Close modal"
                    >
                        &times;
                    </button>
                </div>
                <div className="modal-body">
                    <div style={{ marginBottom: '1.5rem' }}>
                        <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '0.75rem' }}>
                            Upload a <code>.csv</code> file or paste CSV text below. Standard columns (
                            <code>Date, Category, Amount</code>) are automatically mapped.
                        </p>
                        <div style={{ marginBottom: '1rem' }}>
                            <input
                                type="file"
                                accept=".csv,text/csv"
                                className="form-input"
                                style={{ padding: '0.5rem' }}
                                onChange={handleFileChange}
                            />
                        </div>
                        <div style={{ textAlign: 'center', color: 'var(--text-tertiary)', fontSize: '0.75rem', marginBottom: '0.75rem' }}>
                            — OR PASTE RAW CSV CONTENT —
                        </div>
                        <textarea
                            className="form-input"
                            style={{ height: '150px', fontFamily: 'monospace', fontSize: '0.75rem' }}
                            value={csvText}
                            onChange={(e) => setCsvText(e.target.value)}
                            placeholder={'Transaction_ID,Date,Amount,Category,Merchant,Payment_Method\nTXN01,2026-01-01,150.00,Food,Local Diner,UPI'}
                        />
                        {previewSummary && (
                            <div style={{ marginTop: '0.5rem', fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                                {previewSummary.valid.length > 0
                                    ? `Ready to import ${previewSummary.valid.length} valid row(s)${previewSummary.invalidCount > 0 ? ` (${previewSummary.invalidCount} invalid skipped)` : ''}.`
                                    : previewSummary.errors?.[0] || 'No valid rows detected.'}
                            </div>
                        )}
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
                        <button type="button" className="btn" onClick={downloadSampleCsv}>
                            Download Sample CSV
                        </button>
                        <div style={{ display: 'flex', gap: '0.75rem' }}>
                            <button type="button" className="btn" onClick={() => setImportModalOpen(false)} disabled={importing}>
                                Cancel
                            </button>
                            <button type="button" className="btn btn-primary" onClick={handleImport} disabled={importing}>
                                {importing ? 'Importing...' : 'Import Data'}
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
