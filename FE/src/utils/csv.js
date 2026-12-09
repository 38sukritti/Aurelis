function splitCSVLine(line) {
    const result = [];
    let current = '';
    let inQuotes = false;

    for (let i = 0; i < line.length; i++) {
        const char = line[i];
        if (char === '"' || char === "'") {
            inQuotes = !inQuotes;
        } else if (char === ',' && !inQuotes) {
            result.push(current.trim().replace(/^["']|["']$/g, ''));
            current = '';
        } else {
            current += char;
        }
    }
    result.push(current.trim().replace(/^["']|["']$/g, ''));
    return result;
}

export function parseCSVText(csvText, userId) {
    if (!csvText || !csvText.trim()) {
        return { valid: [], invalidCount: 0, errors: ['CSV content is empty.'] };
    }

    const lines = csvText.trim().split(/\r\n|\r|\n/);
    const errors = [];

    if (lines.length < 2) {
        return { valid: [], invalidCount: 0, errors: ['CSV must have a header row and at least one transaction row.'] };
    }

    const rawHeaders = splitCSVLine(lines[0]);
    const headers = rawHeaders.map((h) => h.toLowerCase().trim());

    const findHeaderIndex = (aliases) => {
        for (const alias of aliases) {
            const idx = headers.findIndex(
                (h) => h === alias || h.replace(/[^a-z0-9]/g, '') === alias.replace(/[^a-z0-9]/g, '')
            );
            if (idx !== -1) return idx;
        }
        return -1;
    };

    const dateIdx = findHeaderIndex(['date', 'transaction_date', 'tx_date', 'timestamp', 'datetime', 'time']);
    const amountIdx = findHeaderIndex(['amount', 'amt', 'cost', 'price', 'total', 'value', 'transaction_amount']);
    const categoryIdx = findHeaderIndex(['category', 'cat', 'spending_category', 'category_name', 'type']);
    const merchantIdx = findHeaderIndex(['merchant', 'merchant_name', 'description', 'desc', 'details', 'name', 'location', 'customer_id']);
    const idIdx = findHeaderIndex(['transaction_id', 'tx_id', 'id', 'txn_id', 'reference']);
    const paymentMethodIdx = findHeaderIndex(['payment_method', 'paymentmethod', 'method', 'payment_type', 'mode']);
    const recurringIdx = findHeaderIndex(['recurring', 'is_recurring', 'isrecurring']);
    const anomalyTypeIdx = findHeaderIndex(['anomaly_type', 'anomalytype', 'notes', 'reason']);

    if (dateIdx === -1 || amountIdx === -1) {
        return {
            valid: [],
            invalidCount: 0,
            errors: ['Missing essential CSV columns. Please include at least "Date" and "Amount" columns.']
        };
    }

    const valid = [];
    let invalidCount = 0;
    const now = Date.now();

    for (let i = 1; i < lines.length; i++) {
        const line = lines[i].trim();
        if (!line) continue;

        const cols = splitCSVLine(line);
        if (cols.length < 2) {
            invalidCount++;
            continue;
        }

        const rawDate = cols[dateIdx] || '';
        let dateStr = '';
        let timestamp = now;

        let parsedDate = new Date(rawDate.replace(' ', 'T'));
        if (Number.isNaN(parsedDate.getTime())) {
            parsedDate = new Date(rawDate);
        }

        if (!Number.isNaN(parsedDate.getTime())) {
            dateStr = parsedDate.toISOString().split('T')[0];
            timestamp = parsedDate.getTime();
        } else {
            const parts = rawDate.split(/[-/]/);
            if (parts.length === 3) {
                if (parts[0].length === 4) {
                    dateStr = `${parts[0]}-${parts[1].padStart(2, '0')}-${parts[2].split(' ')[0].padStart(2, '0')}`;
                } else if (parts[2].length === 4) {
                    dateStr = `${parts[2].split(' ')[0]}-${parts[1].padStart(2, '0')}-${parts[0].padStart(2, '0')}`;
                }
                const testD = new Date(dateStr);
                if (!Number.isNaN(testD.getTime())) timestamp = testD.getTime();
            }
        }

        if (!dateStr) {
            dateStr = new Date().toISOString().split('T')[0];
        }

        const rawAmount = (cols[amountIdx] || '').replace(/[$,₹€£]/g, '').trim();
        const amount = parseFloat(rawAmount);

        if (Number.isNaN(amount) || amount <= 0) {
            invalidCount++;
            errors.push(`Row ${i + 1}: invalid or zero amount "${cols[amountIdx]}".`);
            continue;
        }

        const category = (categoryIdx !== -1 && cols[categoryIdx] ? cols[categoryIdx].trim() : '') || 'Other';
        const merchant = (merchantIdx !== -1 && cols[merchantIdx] ? cols[merchantIdx].trim() : '') || `${category} Purchase`;
        const paymentMethod = paymentMethodIdx !== -1 && cols[paymentMethodIdx] ? cols[paymentMethodIdx].trim() : 'Credit Card';

        let recurring = false;
        if (recurringIdx !== -1) {
            const recVal = (cols[recurringIdx] || '').toLowerCase();
            recurring = recVal === 'true' || recVal === '1' || recVal === 'yes';
        }

        const notes = anomalyTypeIdx !== -1 && cols[anomalyTypeIdx] ? cols[anomalyTypeIdx].trim() : '';

        valid.push({
            importRef: idIdx !== -1 && cols[idIdx] ? cols[idIdx].trim() : undefined,
            userId,
            amount,
            category,
            merchant,
            description: merchant,
            paymentMethod,
            recurring,
            date: dateStr,
            timestamp,
            notes
        });
    }

    return { valid, invalidCount, errors };
}

export function buildTransactionsCsv(transactions) {
    const headers = ['date', 'merchant', 'category', 'amount', 'paymentMethod', 'recurring', 'notes'];
    const rows = transactions.map((t) => [
        t.date || new Date(t.timestamp).toISOString().split('T')[0],
        `"${(t.merchant || t.description || '').replace(/"/g, '""')}"`,
        `"${(t.category || 'Other').replace(/"/g, '""')}"`,
        t.amount,
        `"${(t.paymentMethod || 'Credit Card').replace(/"/g, '""')}"`,
        t.recurring ? 'true' : 'false',
        `"${(t.notes || t.description || '').replace(/"/g, '""')}"`
    ]);

    return [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
}

export const SAMPLE_CSV_TEMPLATE = `date,category,amount,description
2026-08-01,Food,220,Morning Breakfast & Coffee
2026-08-02,Food,250,Lunch at Bistro
2026-08-03,Food,210,Dinner Takeaway
2026-08-04,Food,240,Cafeteria Lunch
2026-08-05,Food,230,Sandwich & Juice
2026-08-06,Food,260,Groceries Mini-Market
2026-08-07,Food,215,Quick Snack
2026-08-08,Food,245,Office Lunch
2026-08-09,Food,1850,Weekend Luxury Dining (Outlier)
2026-08-01,Transport,120,Metro Card Recharge
2026-08-03,Transport,150,Cab to Office
2026-08-05,Transport,135,Evening Auto Ride
2026-08-02,Shopping,850,Books & Stationery
2026-08-04,Shopping,920,Home Essentials
2026-08-06,Shopping,780,Personal Care
2026-08-12,Shopping,4500,Designer Electronics (Outlier)`;

export function downloadCsvFile(content, filename) {
    const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
}
