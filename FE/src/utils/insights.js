export function generateInsights(transactions, baselines) {
    const insights = [];

    if (!transactions || transactions.length < 10) {
        return [{
            text: 'Not enough data yet to generate meaningful insights. Add more transactions to establish baselines.',
            type: 'neutral'
        }];
    }

    let highestVolCategory = null;
    let highestVol = -1;

    for (const [cat, data] of Object.entries(baselines)) {
        if (data.count > 3 && data.mean > 0) {
            const coefficientOfVariation = data.standardDeviation / data.mean;
            if (coefficientOfVariation > highestVol) {
                highestVol = coefficientOfVariation;
                highestVolCategory = cat;
            }
        }
    }

    if (highestVolCategory && highestVol > 0.4) {
        insights.push({
            text: `${highestVolCategory} has the highest spending volatility recently. Consider establishing a stricter budget for this category.`,
            type: 'warning'
        });
    }

    const recentCutoff = Date.now() - 7 * 24 * 60 * 60 * 1000;
    const recentTxs = transactions.filter((t) => (t.timestamp || 0) >= recentCutoff);
    const recentTotal = recentTxs.reduce((sum, t) => sum + (parseFloat(t.amount) || 0), 0);

    const timestamps = transactions.map((t) => t.timestamp || 0).filter(Boolean);
    const maxTs = timestamps.length > 0 ? Math.max(...timestamps) : Date.now();
    const minTs = timestamps.length > 0 ? Math.min(...timestamps) : Date.now();
    const totalDurationMs = Math.max(maxTs - minTs, 0);
    const totalDurationDays = Math.max(totalDurationMs / (1000 * 60 * 60 * 24), 1);
    const historicalDailyAverage = transactions.reduce((sum, t) => sum + (parseFloat(t.amount) || 0), 0) / totalDurationDays;
    const recentDailyAverage = recentTotal / 7;

    if (historicalDailyAverage > 0 && recentDailyAverage > historicalDailyAverage * 1.5) {
        const percentIncrease = Math.round(((recentDailyAverage - historicalDailyAverage) / historicalDailyAverage) * 100);
        insights.push({
            text: `High spending velocity detected. Your spending over the last 7 days is ${percentIncrease}% higher than your historical average.`,
            type: 'critical'
        });
    } else if (historicalDailyAverage > 0 && recentDailyAverage < historicalDailyAverage * 0.8) {
        insights.push({
            text: 'Excellent control. Your recent spending velocity is below your historical baseline.',
            type: 'success'
        });
    }

    const recurringTxs = transactions.filter((t) => t.recurring);
    if (recurringTxs.length > 0) {
        const monthlyRecurringEstimate = recurringTxs.reduce((sum, t) => sum + (parseFloat(t.amount) || 0), 0) / (totalDurationDays / 30);
        if (monthlyRecurringEstimate > 5000) {
            insights.push({
                text: `Your estimated monthly recurring expenses are approximately ₹${Math.round(monthlyRecurringEstimate).toLocaleString()}.`,
                type: 'neutral'
            });
        }
    }

    return insights;
}
