import { useEffect, useRef } from 'react';

export default function AnomalyGauge({ ratePercent = 0, status = 'NORMAL', width = 280, height = 150 }) {
    const canvasRef = useRef(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        const centerX = width / 2;
        const centerY = height * 0.78;
        const radius = Math.min(width, height) * 0.58;

        ctx.clearRect(0, 0, width, height);

        ctx.beginPath();
        ctx.arc(centerX, centerY, radius, Math.PI, 0);
        ctx.lineWidth = 14;
        ctx.strokeStyle = '#27272a';
        ctx.lineCap = 'round';
        ctx.stroke();

        const clampedRate = Math.min(Math.max(parseFloat(ratePercent) || 0, 0), 100);
        const progressFraction = clampedRate === 0 ? 0 : Math.max(clampedRate / 100, 0.03);
        const endAngle = Math.PI + progressFraction * Math.PI;

        if (progressFraction > 0) {
            ctx.beginPath();
            ctx.arc(centerX, centerY, radius, Math.PI, endAngle);
            ctx.lineWidth = 14;
            ctx.lineCap = 'round';

            if (status === 'CRITICAL ANOMALIES' || status === 'HIGH ATTENTION' || clampedRate > 20) {
                ctx.strokeStyle = '#ef4444';
            } else if (status === 'ATTENTION REQUIRED' || status === 'REVIEW REQUIRED' || clampedRate > 0) {
                ctx.strokeStyle = '#f59e0b';
            } else {
                ctx.strokeStyle = '#10b981';
            }
            ctx.stroke();
        }
    }, [ratePercent, status, width, height]);

    const roundedRate = Math.round(Math.min(Math.max(parseFloat(ratePercent) || 0, 0), 100));

    return (
        <canvas
            ref={canvasRef}
            width={width}
            height={height}
            role="img"
            aria-label={`Anomaly rate gauge: ${roundedRate}% (${status})`}
        />
    );
}
