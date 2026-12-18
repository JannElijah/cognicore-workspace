import React, { memo } from 'react';

// Line-art SVG icons
const ICON_PATHS = {
    bolt: <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />,
    brain: <><path d="M9.5 2A2.5 2.5 0 0 0 7 4.5v0A2.5 2.5 0 0 0 4.5 7 3 3 0 0 0 3 9.5c0 1 .5 1.9 1.2 2.4A3 3 0 0 0 5 17a3 3 0 0 0 4 2.8 2.5 2.5 0 0 0 3 .2V4.5A2.5 2.5 0 0 0 9.5 2z" /><path d="M14.5 2A2.5 2.5 0 0 1 17 4.5 2.5 2.5 0 0 1 19.5 7 3 3 0 0 1 21 9.5c0 1-.5 1.9-1.2 2.4A3 3 0 0 1 19 17a3 3 0 0 1-4 2.8 2.5 2.5 0 0 1-3 .2" /></>,
    bot: <><rect x="4" y="8" width="16" height="12" rx="3" /><path d="M12 8V4" /><circle cx="12" cy="3" r="1" /><circle cx="9" cy="14" r="1" /><circle cx="15" cy="14" r="1" /></>,
    volumeOn: <><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" /><path d="M15.5 8.5a5 5 0 0 1 0 7" /><path d="M19 5a10 10 0 0 1 0 14" /></>,
    volumeOff: <><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" /><line x1="23" y1="9" x2="17" y2="15" /><line x1="17" y1="9" x2="23" y2="15" /></>
};

const Icon = ({ name, size = 14 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ verticalAlign: '-2px', marginRight: '0.3rem', flexShrink: 0 }}>
        {ICON_PATHS[name]}
    </svg>
);

const LiveDdaHud = memo(function LiveDdaHud({ gameType = 'Game', ddaParameters, cognitiveProfile, liveMetrics = [], isMuted = false, onToggleMute }) {
    // Determine archetype details
    const archetype = cognitiveProfile?.archetype || 'Adaptive Player';
    
    // Calculate real-time Cognitive State
    let loadLabel = 'Flow Zone';
    let coachMessage = 'Maintain a steady rhythm to stay in your flow zone.';

    if (liveMetrics && liveMetrics.length > 0) {
        const lastMetric = liveMetrics[liveMetrics.length - 1];
        const last3Metrics = liveMetrics.slice(-3);
        const avgAccuracy = last3Metrics.reduce((sum, m) => sum + m.accuracy, 0) / last3Metrics.length;

        const isHighFriction = lastMetric.spamClicks > 2 || avgAccuracy < 0.7;
        const isModerateFocus = !isHighFriction && avgAccuracy === 1.0 && (lastMetric.rt > 1500 || lastMetric.hesitation > 1200);

        if (isHighFriction) {
            loadLabel = 'High Challenge';
            coachMessage = 'Challenge scaling up. Focus on accuracy over speed.';
        } else if (isModerateFocus) {
            loadLabel = 'Deep Focus';
            coachMessage = 'Steady pacing detected. Scan before each selection.';
        } else {
            loadLabel = 'Flow Zone';
            const last2Metrics = liveMetrics.slice(-2);
            const isPerfectStreak = last2Metrics.length >= 2 && last2Metrics.every(m => m.accuracy === 1.0);
            if (isPerfectStreak && lastMetric.rt <= 1500) {
                coachMessage = 'Excellent momentum! Entering higher difficulty tier.';
            }
        }
    }

    // Current difficulty level (1-5)
    const diffLevel = ddaParameters?.difficulty_level || 1;

    return (
        <aside 
            className="telemetry-hud-container" 
            aria-label="Game Status and Adaptive Difficulty"
            style={{
                width: '100%',
                maxWidth: '260px',
                background: '#0b0f19',
                borderRadius: '14px',
                border: '1px solid rgba(0, 240, 255, 0.25)',
                boxShadow: '0 12px 28px rgba(0, 0, 0, 0.45)',
                padding: '1.15rem 1rem',
                color: '#ffffff',
                fontFamily: 'inherit',
                boxSizing: 'border-box',
                display: 'flex',
                flexDirection: 'column',
                gap: '1rem'
            }}
        >
            {/* Header: Title + Sound Toggle */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid rgba(255, 255, 255, 0.08)', paddingBottom: '0.65rem' }}>
                <div>
                    <h2 style={{ fontSize: '0.85rem', fontWeight: '800', letterSpacing: '0.06em', margin: 0, color: '#00f0ff', textTransform: 'uppercase' }}>
                        LIVE COMPANION
                    </h2>
                    <span style={{ fontSize: '0.72rem', color: 'rgba(255, 255, 255, 0.68)', fontWeight: '600' }}>
                        {gameType.toUpperCase()}
                    </span>
                </div>
                <button 
                    onClick={onToggleMute}
                    aria-label={isMuted ? "Unmute Sound" : "Mute Sound"}
                    title={isMuted ? "Unmute Sound" : "Mute Sound"}
                    style={{
                        background: 'transparent',
                        border: 'none',
                        cursor: 'pointer',
                        color: isMuted ? 'rgba(255, 255, 255, 0.68)' : '#00f0ff',
                        display: 'inline-flex',
                        alignItems: 'center',
                        padding: '4px',
                        borderRadius: '6px'
                    }}
                >
                    <Icon name={isMuted ? 'volumeOff' : 'volumeOn'} size={16} />
                </button>
            </div>

            {/* Challenge Level Gauge */}
            <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
                    <span style={{ fontSize: '0.72rem', color: 'rgba(255, 255, 255, 0.68)', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                        <Icon name="bolt" /> Level
                    </span>
                    <span style={{ fontSize: '0.9rem', color: '#00f0ff', fontWeight: '800' }}>
                        Lvl {diffLevel} <span style={{ fontSize: '0.72rem', color: 'rgba(255, 255, 255, 0.68)', fontWeight: '500' }}>/ 5</span>
                    </span>
                </div>
                <div style={{ display: 'flex', gap: '4px', width: '100%', height: '6px' }}>
                    {[1, 2, 3, 4, 5].map((lvl) => (
                        <div key={lvl} style={{
                            flex: 1,
                            borderRadius: '999px',
                            background: lvl <= diffLevel ? '#00f0ff' : 'rgba(255, 255, 255, 0.08)',
                            boxShadow: lvl <= diffLevel ? '0 0 8px rgba(0, 240, 255, 0.5)' : 'none',
                            transition: 'all 0.3s ease'
                        }} />
                    ))}
                </div>
            </div>

            {/* Cognitive State Badge */}
            <div style={{
                background: 'rgba(255, 255, 255, 0.03)',
                border: '1px solid rgba(255, 255, 255, 0.08)',
                borderRadius: '10px',
                padding: '0.65rem 0.75rem',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
            }}>
                <span style={{ fontSize: '0.72rem', color: 'rgba(255, 255, 255, 0.68)', fontWeight: '700', textTransform: 'uppercase' }}>
                    <Icon name="brain" /> State
                </span>
                <span style={{
                    fontSize: '0.76rem',
                    fontWeight: '800',
                    color: '#00f0ff',
                    letterSpacing: '0.03em'
                }}>
                    {loadLabel}
                </span>
            </div>

            {/* Cognitive Archetype */}
            <div style={{
                background: 'rgba(0, 240, 255, 0.04)',
                border: '1px solid rgba(0, 240, 255, 0.18)',
                borderRadius: '10px',
                padding: '0.65rem 0.75rem',
                textAlign: 'center'
            }}>
                <span style={{ fontSize: '0.68rem', color: 'rgba(255, 255, 255, 0.68)', display: 'block', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '0.2rem' }}>
                    Cognitive Archetype
                </span>
                <span style={{
                    fontSize: '0.9rem',
                    fontWeight: '800',
                    color: '#ffffff'
                }}>
                    {archetype}
                </span>
            </div>

            {/* Focus Coach Tip */}
            <div style={{
                background: 'rgba(255, 255, 255, 0.02)',
                border: '1px solid rgba(255, 255, 255, 0.06)',
                borderRadius: '10px',
                padding: '0.7rem 0.75rem',
                display: 'flex',
                gap: '0.5rem',
                alignItems: 'flex-start'
            }}>
                <div style={{
                    color: '#00f0ff',
                    marginTop: '1px',
                    flexShrink: 0
                }}>
                    <Icon name="bot" size={16} />
                </div>
                <p style={{
                    fontSize: '0.74rem',
                    color: 'rgba(255, 255, 255, 0.68)',
                    margin: 0,
                    lineHeight: '1.4'
                }}>
                    {coachMessage}
                </p>
            </div>
        </aside>
    );
});

export default LiveDdaHud;
