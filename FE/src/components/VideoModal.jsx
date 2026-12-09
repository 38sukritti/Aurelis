import { useEffect } from 'react';

export default function VideoModal({ video, onClose }) {
    useEffect(() => {
        if (!video) return;
        const handleKeyDown = (e) => {
            if (e.key === 'Escape') onClose();
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [video, onClose]);

    if (!video) return null;

    const url = video.embedUrl || `https://www.youtube.com/embed/${video.youtubeId}?autoplay=1&rel=0`;

    return (
        <div
            className="modal-overlay"
            onClick={(e) => {
                if (e.target === e.currentTarget) onClose();
            }}
        >
            <div className="modal" role="dialog" aria-modal="true" style={{ maxWidth: '720px' }}>
                <div className="modal-header">
                    <h3 className="modal-title">{video.title}</h3>
                    <button type="button" className="close-btn" onClick={onClose} aria-label="Close modal">
                        &times;
                    </button>
                </div>
                <div className="modal-body">
                    <div style={{ position: 'relative', paddingBottom: '56.25%', height: 0, overflow: 'hidden', borderRadius: '8px', background: '#000', marginBottom: '1.25rem' }}>
                        <iframe
                            src={url}
                            title={video.title}
                            style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', border: 0 }}
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                            referrerPolicy="strict-origin-when-cross-origin"
                            allowFullScreen
                        />
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
                        <button type="button" className="btn" onClick={onClose}>
                            Close Player
                        </button>
                        <a
                            href={`https://www.youtube.com/watch?v=${video.youtubeId}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn btn-primary"
                            style={{ fontSize: '0.8125rem' }}
                        >
                            Open on YouTube ↗
                        </a>
                    </div>
                </div>
            </div>
        </div>
    );
}
