export function calculateMean(values) {
    if (!values || values.length === 0) return 0;
    const sum = values.reduce((acc, val) => acc + parseFloat(val), 0);
    return sum / values.length;
}

export function calculateVariance(values, mean) {
    if (!values || values.length === 0) return 0;
    const m = mean !== undefined ? mean : calculateMean(values);
    const sumSqDiffs = values.reduce((acc, val) => {
        const diff = parseFloat(val) - m;
        return acc + diff * diff;
    }, 0);
    return sumSqDiffs / values.length;
}

export function calculateStandardDeviation(values, mean) {
    if (!values || values.length <= 1) return 0;
    return Math.sqrt(calculateVariance(values, mean));
}

export function calculateLeaveOneOutBaseline(amounts, excludeIndex, minCategorySize = 3) {
    if (!Array.isArray(amounts) || amounts.length === 0) {
        return {
            count: 0,
            mean: 0,
            standardDeviation: 0,
            insufficientData: true
        };
    }
    const others = amounts.filter((_, idx) => idx !== excludeIndex);
    if (others.length < minCategorySize - 1) {
        return {
            count: amounts.length,
            mean: calculateMean(amounts),
            standardDeviation: 0,
            insufficientData: true
        };
    }

    let reference = others;
    if (others.length >= 4) {
        const sorted = [...others].sort((a, b) => a - b);
        const q1 = sorted[Math.floor((sorted.length - 1) * 0.25)];
        const q3 = sorted[Math.floor((sorted.length - 1) * 0.75)];
        const iqr = q3 - q1;

        if (iqr > 0) {
            const lowerFence = q1 - 3 * iqr;
            const upperFence = q3 + 3 * iqr;
            const filtered = others.filter((val) => val >= lowerFence && val <= upperFence);
            if (filtered.length >= minCategorySize - 1) {
                reference = filtered;
            }
        }
    }

    const mean = calculateMean(reference);
    const standardDeviation = calculateStandardDeviation(reference, mean);

    return {
        count: amounts.length,
        mean,
        standardDeviation,
        insufficientData: false
    };
}

export function calculateCategoryBaselines(transactions, minCategorySize = 3) {
    const baselines = {};
    const groups = {};

    transactions.forEach((tx) => {
        const cat = tx.category || 'Other';
        if (!groups[cat]) groups[cat] = [];
        groups[cat].push(parseFloat(tx.amount) || 0);
    });

    for (const [category, amounts] of Object.entries(groups)) {
        const count = amounts.length;
        const total = amounts.reduce((a, b) => a + b, 0);
        const mean = calculateMean(amounts);

        if (count < minCategorySize) {
            baselines[category] = {
                count,
                total,
                mean,
                standardDeviation: 0,
                insufficientData: true
            };
        } else {
            baselines[category] = {
                count,
                total,
                mean,
                standardDeviation: calculateStandardDeviation(amounts, mean),
                insufficientData: false
            };
        }
    }

    return baselines;
}
