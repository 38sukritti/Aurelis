import { calculateCategoryBaselines, calculateLeaveOneOutBaseline } from './statistics.js';

export function classifySeverity(zScoreAbs, baseThreshold = 3.0) {
    const threshold = parseFloat(baseThreshold) || 3.0;
    if (zScoreAbs >= threshold + 2.0) return 'Critical';
    if (zScoreAbs >= threshold + 1.0) return 'High';
    if (zScoreAbs >= threshold) return 'Moderate';
    return 'Normal';
}

export function detectAnomalies(transactions = [], threshold = 3.0) {
    const numThreshold = parseFloat(threshold) || 3.0;
    const baselines = calculateCategoryBaselines(transactions, 3);
    const anomalies = [];
    const decoratedTransactions = [];

    const categoryAmounts = {};
    const txCategoryIndexes = new Map();

    transactions.forEach((tx) => {
        const category = tx.category || 'Other';
        if (!categoryAmounts[category]) categoryAmounts[category] = [];
        const index = categoryAmounts[category].length;
        categoryAmounts[category].push(parseFloat(tx.amount) || 0);
        txCategoryIndexes.set(tx, index);
    });

    transactions.forEach((tx) => {
        const category = tx.category || 'Other';
        const overallBaseline = baselines[category];
        const amounts = categoryAmounts[category] || [];
        const catIndex = txCategoryIndexes.get(tx);
        const amount = parseFloat(tx.amount) || 0;

        let zScore = 0;
        let severity = 'Normal';
        let isAnomaly = false;
        let insufficientData = false;
        let effectiveMean = overallBaseline ? overallBaseline.mean : amount;
        let effectiveStdDev = overallBaseline ? overallBaseline.standardDeviation : 0;

        if (overallBaseline && overallBaseline.insufficientData) {
            severity = 'Insufficient Data';
            insufficientData = true;
        } else if (overallBaseline) {
            const loo = calculateLeaveOneOutBaseline(amounts, catIndex, 3);
            effectiveMean = loo.mean;
            effectiveStdDev = Math.max(loo.standardDeviation, Math.abs(effectiveMean) * 0.05, 1);

            if (amount !== effectiveMean) {
                zScore = (amount - effectiveMean) / effectiveStdDev;
            }

            const absZScore = Math.abs(zScore);
            if (absZScore >= numThreshold) {
                isAnomaly = true;
                severity = classifySeverity(absZScore, numThreshold);

                anomalies.push({
                    transaction: tx,
                    baseline: {
                        ...overallBaseline,
                        mean: effectiveMean,
                        standardDeviation: effectiveStdDev
                    },
                    zScore,
                    severity,
                    deviationPercent: effectiveMean > 0 ? ((amount - effectiveMean) / effectiveMean) * 100 : 0,
                    reason: `Transaction of ₹${amount} is ${zScore > 0 ? '+' : ''}${zScore.toFixed(2)}σ from your ${category} baseline (Mean: ₹${Math.round(effectiveMean)}).`
                });
            }
        }

        decoratedTransactions.push({
            ...tx,
            amount,
            isAnomaly,
            insufficientData,
            severity,
            zScore,
            analysis: {
                baselineMean: effectiveMean,
                baselineStdDev: effectiveStdDev,
                zScore,
                isAnomaly,
                severity
            }
        });
    });

    anomalies.sort((a, b) => Math.abs(b.zScore) - Math.abs(a.zScore));

    return {
        baselines,
        anomalies,
        decoratedTransactions,
        threshold: numThreshold
    };
}
