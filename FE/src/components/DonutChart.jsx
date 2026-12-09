import { useEffect, useRef } from 'react';
import { CATEGORY_COLORS } from '../utils/format';

export default function DonutChart({ data }) {
    const canvasRef = useRef(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        const width = canvas.width;
        const height = canvas.height;
        const centerX = width / 2;
        const centerY = height / 2;
        const radius = Math.min(width, height) / 2.5;
        const innerRadius = radius * 0.6;

        ctx.clearRect(0, 0, width, height);

        const entries = Object.entries(data || {});
        if (entries.length === 0) {
            ctx.beginPath();
            ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
            ctx.arc(centerX, centerY, innerRadius, Math.PI * 2, 0, true);
            ctx.closePath();
            ctx.fillStyle = '#27272a';
            ctx.fill();

            ctx.fillStyle = '#a1a1aa';
            ctx.font = '600 18px Inter, sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText('₹0', centerX, centerY);
            return;
        }

        const total = entries.reduce((sum, [, val]) => sum + val, 0);
        let startAngle = -Math.PI / 2;

        entries.forEach(([, value], idx) => {
            const sliceAngle = total > 0 ? (value / total) * 2 * Math.PI : 0;

            ctx.beginPath();
            ctx.arc(centerX, centerY, radius, startAngle, startAngle + sliceAngle);
            ctx.arc(centerX, centerY, innerRadius, startAngle + sliceAngle, startAngle, true);
            ctx.closePath();

            ctx.fillStyle = CATEGORY_COLORS[idx % CATEGORY_COLORS.length];
            ctx.fill();

            startAngle += sliceAngle;
        });

        ctx.fillStyle = '#f4f4f5';
        ctx.font = '600 20px Inter, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        let displayTotal = total;
        if (total >= 100000) displayTotal = `${(total / 100000).toFixed(1)}L`;
        else if (total >= 1000) displayTotal = `${(total / 1000).toFixed(1)}k`;
        else displayTotal = Math.round(total).toString();

        ctx.fillText(`₹${displayTotal}`, centerX, centerY);
    }, [data]);

    const categoryCount = Object.keys(data || {}).length;

    return (
        <canvas
            ref={canvasRef}
            width={300}
            height={300}
            role="img"
            aria-label={`Category spending distribution donut chart across ${categoryCount} categories`}
        />
    );
}
