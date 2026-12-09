import { useMemo, useState } from 'react';
import { useWorkspace } from '../context/WorkspaceContext';
import VideoModal from '../components/VideoModal';

const VIDEO_LIBRARY = [
    {
        id: 'video-1',
        youtubeId: '67gEoDuSuLE',
        embedUrl: 'https://www.youtube.com/embed/67gEoDuSuLE?si=TE1A5b7aqXaRGCAt',
        title: 'How to Treat Compulsive Shopping & Stop Impulse Spends',
        channel: 'Uncommon Knowledge',
        duration: '11 mins',
        category: 'ANOMALY_CONTROL',
        tags: ['Impulse Control', 'Shopping Spikes', 'Habits'],
        targetAnomaly: 'Shopping',
        description: 'Psychological and practical techniques to dismantle compulsive buying triggers and eliminate shopping outliers.'
    },
    {
        id: 'video-2',
        youtubeId: 'HQzoZfc3GwQ',
        embedUrl: 'https://www.youtube.com/embed/HQzoZfc3GwQ?si=Z7dZA_j4X_LHUndp',
        title: 'How to Build an Unshakeable Budget (The 50/30/20 Rule)',
        channel: 'Ali Abdaal',
        duration: '14 mins',
        category: 'BUDGETING',
        tags: ['50/30/20 Rule', 'Cashflow', 'Personal Finance'],
        targetAnomaly: 'Food',
        description: 'Step-by-step masterclass on tracking fixed essentials vs variable costs and avoiding sudden lifestyle creep.'
    },
    {
        id: 'video-3',
        youtubeId: 'BTXKZpv0U6A',
        embedUrl: 'https://www.youtube.com/embed/BTXKZpv0U6A?si=m2xU1fdon2TDXmTZ',
        title: 'The Zombie Subscription Audit: Kill the Hidden Annual Leaks',
        channel: 'The Sketchbook Economy',
        duration: '12 mins',
        category: 'ANOMALY_CONTROL',
        tags: ['Subscriptions', 'Recurring Bills', 'Auditing'],
        targetAnomaly: 'Subscriptions',
        description: 'How small recurring monthly charges silently inflate your expense baseline and how to systematically purge them.'
    },
    {
        id: 'video-4',
        youtubeId: 'y9sANTpOMmc',
        embedUrl: 'https://www.youtube.com/embed/y9sANTpOMmc?si=Sc8bBl3wPj6dYKmS',
        title: 'Sinking Funds vs Emergency Funds: Smoothing Expense Spikes',
        channel: 'Financial Education',
        duration: '13 mins',
        category: 'BUDGETING',
        tags: ['Sinking Funds', 'Travel Spikes', 'Smoothing'],
        targetAnomaly: 'Travel',
        description: 'How to mathematically smooth annual insurance, flight, and healthcare expenses to prevent budget volatility.'
    },
    {
        id: 'video-5',
        youtubeId: 'TJDcGv9OH4Q',
        embedUrl: 'https://www.youtube.com/embed/TJDcGv9OH4Q?si=PhctGzRyd-dqvhYs',
        title: 'The Psychology of Money (Morgan Housel) - Core Principles',
        channel: 'The Swedish Investor',
        duration: '15 mins',
        category: 'INVESTING',
        tags: ['Wealth Mindset', 'Long-term', 'Discipline'],
        targetAnomaly: 'Electronics',
        description: 'Top insights on controlling financial impulses, maintaining long-term baselines, and building lasting wealth.'
    },
    {
        id: 'video-6',
        youtubeId: 'VrVatDbo64c',
        embedUrl: 'https://www.youtube.com/embed/VrVatDbo64c?si=Ck8W3QwNxg_bIVwN',
        title: 'Where Does Your Money Go? The Hidden Leaks Draining You',
        channel: 'The Sketchbook Economy',
        duration: '11 mins',
        category: 'INVESTING',
        tags: ['Cashflow Leaks', 'Auditing', 'Automation'],
        targetAnomaly: 'General',
        description: 'Diagnose where your money leaks away each month and redirect savings into automated investments.'
    }
];

export default function LearningPage() {
    const { analysis } = useWorkspace();
    const [activeFilter, setActiveFilter] = useState('ALL');
    const [selectedVideo, setSelectedVideo] = useState(null);

    const anomalyCategories = useMemo(
        () => [...new Set(analysis.anomalies.map((a) => a.transaction.category))],
        [analysis.anomalies]
    );

    const filteredVideos = useMemo(() => {
        if (activeFilter === 'ALL') return VIDEO_LIBRARY;
        return VIDEO_LIBRARY.filter((v) => v.category === activeFilter);
    }, [activeFilter]);

    return (
        <div>
            <div style={{ marginBottom: '2rem' }}>
                <h1 style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.25rem', flexWrap: 'wrap' }}>
                    Financial Intelligence Academy
                    <span
                        className="badge"
                        style={{
                            background: 'rgba(59, 130, 246, 0.12)',
                            color: 'var(--accent-primary)',
                            border: '1px solid rgba(59, 130, 246, 0.3)'
                        }}
                    >
                        CURATED PLAYBOOKS
                    </span>
                </h1>
                <p className="subtitle" style={{ marginBottom: 0 }}>
                    Expert strategies, video masterclasses, and anomaly prevention techniques to optimize your personal cashflow.
                </p>
            </div>

            {anomalyCategories.length > 0 && (
                <div
                    className="card"
                    style={{
                        marginBottom: '2rem',
                        borderLeft: '4px solid var(--status-warning)',
                        background: 'linear-gradient(to right, rgba(245, 158, 11, 0.08), transparent)'
                    }}
                >
                    <span className="badge badge-warning" style={{ marginBottom: '0.5rem', fontSize: '0.7rem' }}>
                        AI ANOMALY ADVISORY
                    </span>
                    <h3 style={{ marginBottom: '0.35rem', color: 'var(--text-primary)' }}>
                        Detected Spending Spikes in:{' '}
                        {anomalyCategories.map((cat, idx) => (
                            <span key={cat}>
                                {idx > 0 && ', '}
                                <strong>{cat}</strong>
                            </span>
                        ))}
                    </h3>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginBottom: 0 }}>
                        Based on your recent transactions, our statistical engine identified deviations in these categories.
                        We have highlighted the top tactical guides below to help you regain control.
                    </p>
                </div>
            )}

            <div style={{ marginBottom: '1.75rem', display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                {[
                    { key: 'ALL', label: `All Masterclasses (${VIDEO_LIBRARY.length})` },
                    { key: 'ANOMALY_CONTROL', label: 'Anomaly & Impulse Control' },
                    { key: 'BUDGETING', label: 'Budgeting & Sinking Funds' },
                    { key: 'INVESTING', label: 'Investing & Long-Term Wealth' }
                ].map((tab) => (
                    <button
                        key={tab.key}
                        type="button"
                        className="btn"
                        style={{
                            borderRadius: '9999px',
                            fontSize: '0.8125rem',
                            ...(activeFilter === tab.key
                                ? { background: 'var(--text-primary)', color: 'var(--bg-base)', fontWeight: 600 }
                                : {})
                        }}
                        onClick={() => setActiveFilter(tab.key)}
                    >
                        {tab.label}
                    </button>
                ))}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: '1.5rem' }}>
                {filteredVideos.map((video) => {
                    const isRelevant = anomalyCategories.includes(video.targetAnomaly);

                    return (
                        <div
                            key={video.id}
                            className="card"
                            style={{
                                padding: 0,
                                overflow: 'hidden',
                                display: 'flex',
                                flexDirection: 'column',
                                justifyContent: 'space-between',
                                ...(isRelevant
                                    ? { border: '1px solid var(--accent-primary)', boxShadow: '0 0 15px rgba(59, 130, 246, 0.15)' }
                                    : {})
                            }}
                        >
                            <div style={{ position: 'relative', paddingBottom: '56.25%', height: 0, overflow: 'hidden', background: '#000' }}>
                                <iframe
                                    src={video.embedUrl}
                                    title={video.title}
                                    style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', border: 0 }}
                                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                                    referrerPolicy="strict-origin-when-cross-origin"
                                    allowFullScreen
                                />
                            </div>

                            <div style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', flex: 1 }}>
                                <div>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                                        <span className="badge" style={{ background: 'rgba(255,255,255,0.06)', fontSize: '0.65rem' }}>
                                            {video.channel} • {video.duration}
                                        </span>
                                        {isRelevant && (
                                            <span className="badge badge-warning" style={{ fontSize: '0.65rem' }}>
                                                Recommended for You
                                            </span>
                                        )}
                                    </div>
                                    <h3 style={{ fontSize: '0.95rem', fontWeight: 600, lineHeight: 1.4, marginBottom: '0.5rem', color: 'var(--text-primary)' }}>
                                        {video.title}
                                    </h3>
                                    <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', lineHeight: 1.5, marginBottom: '1rem' }}>
                                        {video.description}
                                    </p>
                                </div>

                                <div>
                                    <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
                                        {video.tags.map((tag) => (
                                            <span key={tag} className="badge badge-outline" style={{ fontSize: '0.65rem' }}>
                                                {tag}
                                            </span>
                                        ))}
                                    </div>
                                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                                        <button
                                            type="button"
                                            className="btn"
                                            style={{ flex: 1, fontSize: '0.8125rem', justifyContent: 'center' }}
                                            onClick={() => setSelectedVideo(video)}
                                        >
                                            Expand Player
                                        </button>
                                        <a
                                            href={`https://www.youtube.com/watch?v=${video.youtubeId}`}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="btn btn-primary"
                                            style={{ fontSize: '0.8125rem', padding: '0.5rem 0.85rem' }}
                                        >
                                            Watch on YouTube ↗
                                        </a>
                                    </div>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>

            <VideoModal video={selectedVideo} onClose={() => setSelectedVideo(null)} />
        </div>
    );
}
