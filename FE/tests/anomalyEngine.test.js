import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
    calculateMean,
    calculateVariance,
    calculateStandardDeviation,
    calculateCategoryBaselines,
    calculateLeaveOneOutBaseline
} from '../src/utils/statistics.js';
import { classifySeverity, detectAnomalies } from '../src/utils/anomalyEngine.js';
import { generateInsights } from '../src/utils/insights.js';

describe('Statistical helpers and anomaly engine', () => {
    it('computes mean, variance, and population standard deviation accurately', () => {
        const values = [100, 200, 300];
        assert.equal(calculateMean(values), 200);
        assert.equal(calculateVariance(values), 20000 / 3);
        assert.ok(Math.abs(calculateStandardDeviation(values) - 81.6496) < 0.01);
        assert.equal(calculateMean([]), 0);
        assert.equal(calculateStandardDeviation([100]), 0);
    });

    it('marks categories with fewer than 3 transactions as insufficient data', () => {
        const baselines = calculateCategoryBaselines([
            { id: '1', category: 'Travel', amount: 500 },
            { id: '2', category: 'Travel', amount: 600 }
        ]);
        assert.equal(baselines.Travel.insufficientData, true);
        assert.equal(baselines.Travel.count, 2);

        const result = detectAnomalies([
            { id: '1', category: 'Travel', amount: 500 },
            { id: '2', category: 'Travel', amount: 600 }
        ]);
        assert.equal(result.anomalies.length, 0);
        assert.equal(result.decoratedTransactions[0].insufficientData, true);
    });

    it('flags extreme spikes in small categories using leave-one-out baselines', () => {
        const txs = [
            { id: '1', category: 'Subscriptions', amount: 499 },
            { id: '2', category: 'Subscriptions', amount: 502 },
            { id: '3', category: 'Subscriptions', amount: 495 },
            { id: '4', category: 'Subscriptions', amount: 501 },
            { id: '5', category: 'Subscriptions', amount: 200000 }
        ];

        const result = detectAnomalies(txs, 3.0);
        assert.equal(result.anomalies.length, 1);
        assert.equal(result.anomalies[0].transaction.id, '5');
        assert.equal(result.anomalies[0].severity, 'Critical');
        assert.ok(result.anomalies[0].zScore > 3.0);
    });

    it('handles identical baseline amounts without false positives on matching charges', () => {
        const txs = [
            { id: '1', category: 'Subscriptions', amount: 499 },
            { id: '2', category: 'Subscriptions', amount: 499 },
            { id: '3', category: 'Subscriptions', amount: 499 },
            { id: '4', category: 'Subscriptions', amount: 200000 }
        ];

        const result = detectAnomalies(txs, 3.0);
        assert.equal(result.anomalies.length, 1);
        assert.equal(result.anomalies[0].transaction.id, '4');

        const allEqual = detectAnomalies([
            { id: '1', category: 'Bills', amount: 1000 },
            { id: '2', category: 'Bills', amount: 1000 },
            { id: '3', category: 'Bills', amount: 1000 }
        ]);
        assert.equal(allEqual.anomalies.length, 0);
        assert.equal(calculateLeaveOneOutBaseline([], 0).insufficientData, true);
    });

    it('classifies severity bands relative to configured threshold', () => {
        assert.equal(classifySeverity(2.5, 3.0), 'Normal');
        assert.equal(classifySeverity(3.2, 3.0), 'Moderate');
        assert.equal(classifySeverity(4.1, 3.0), 'High');
        assert.equal(classifySeverity(5.0, 3.0), 'Critical');
    });

    it('generates spending insights safely for small and active datasets', () => {
        const small = generateInsights([{ amount: 100, timestamp: Date.now() }], {});
        assert.equal(small.length, 1);
        assert.equal(small[0].type, 'neutral');

        const now = Date.now();
        const day = 24 * 60 * 60 * 1000;
        const txs = Array.from({ length: 12 }, (_, idx) => ({
            amount: idx === 0 ? 15000 : 300,
            category: 'Food',
            recurring: idx % 2 === 0,
            timestamp: now - idx * 3 * day
        }));
        const baselines = calculateCategoryBaselines(txs);
        const insights = generateInsights(txs, baselines);
        assert.ok(Array.isArray(insights));
        assert.ok(insights.length >= 1);
    });
});
