import useCogniStore from '../store/useCogniStore';
import { API_BASE } from '../utils/apiClient.js';
import React, { useState, useEffect, useRef } from 'react';
import GameIcon from './GameIcon';
import Phaser from 'phaser';
import PriorityQueueScene from '../games/PriorityQueueScene';
import PauseOverlay from './PauseOverlay';
import { usePhaserEngine } from '../hooks/usePhaserEngine';

export default function PriorityQueueGame({
    username = 'default_player',
    apiUrl   = API_BASE,
    onGameFinished
}) {
    const gameContainerRef  = useRef(null);

    const [sessionId,        setSessionId]        = useState(null);
    const [ddaParameters,    setDdaParameters]    = useState(null);
    const [gameState,        setGameState]        = useState('IDLE');
    const [inputUsername,    setInputUsername]    = useState(username);
    const [finalStats,       setFinalStats]       = useState(null);
    const [cognitiveProfile, setCognitiveProfile] = useState(null);
    const [error,            setError]            = useState(null);
    const [isPaused,         setIsPaused]         = useState(false);

    const startTrainingSession = async () => {
        setGameState('LOADING');
        setError(null);
        try {
            const response = await fetch(`${apiUrl}/api/start-session`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json',
                            'Authorization': `Bearer ${useCogniStore.getState().token}`},
                body: JSON.stringify({ username: inputUsername, game_type: 'PriorityQueue' })
            });
            if (!response.ok) throw new Error(`Server status: ${response.status}`);
            const data = await response.json();
            if (data.status === 'success') {
                setSessionId(data.session_id);
                setDdaParameters(data.dda_parameters);
                if (data.cognitive_profile) setCognitiveProfile(data.cognitive_profile);
                setGameState('PLAYING');
            } else {
                throw new Error(data.message || 'Unknown server error');
            }
        } catch (err) {
            setError('Could not connect to the training server. Ensure the Flask server is running.');
            setGameState('IDLE');
        }
    };

    // Handle Phaser engine initialization and lifecycle via generic hook
    const sceneData = React.useMemo(() => ({
        sessionId: sessionId,
        apiUrl: apiUrl,
        ddaParameters: ddaParameters,
        cognitiveProfile: cognitiveProfile,
        onGameOver: async (stats) => {
            setFinalStats(stats);
            setGameState('FINISHED');
            let profileInfo = null;
            try {
                const profileRes = await fetch(`${apiUrl}/api/dda`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${useCogniStore.getState().token}`},
                    body: JSON.stringify({ session_id: sessionId })
                });
                if (profileRes.ok) {
                    const profileData = await profileRes.json();
                    if (profileData.status === 'success' && profileData.cognitive_profile) {
                        setCognitiveProfile(profileData.cognitive_profile);
                        profileInfo = profileData.cognitive_profile;
                    }
                }
            } catch (e) {
                console.warn('[React Wrapper] Failed to fetch final cognitive profile:', e);
            }

            if (onGameFinished) {
                onGameFinished({ ...stats, cognitiveProfile: profileInfo });
            }
        }
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }), [sessionId, apiUrl, ddaParameters]);

    const phaserInstanceRef = usePhaserEngine(
        gameContainerRef, 
        gameState, 
        PriorityQueueScene, 
        'PriorityQueueScene', 
        sceneData
    );


    // Pause handler
    useEffect(() => {
        if (phaserInstanceRef.current && gameState === 'PLAYING') {
            const game = phaserInstanceRef.current;
            if (isPaused) {
                game.scene.scenes.forEach(s => { if (s.scene.isActive()) { s.scene.pause(); s.time.paused = true; } });
            } else {
                game.scene.scenes.forEach(s => { if (s.scene.isPaused()) { s.scene.resume(); s.time.paused = false; } });
            }
        }
    }, [isPaused, gameState]);

    useEffect(() => {
        if (gameState !== 'PLAYING') { setIsPaused(false); return; }
        const handleKey = (e) => { if (e.key === 'p' || e.key === 'P') setIsPaused(prev => !prev); };
        window.addEventListener('keydown', handleKey);
        return () => window.removeEventListener('keydown', handleKey);
    }, [gameState]);

    const handleRestart = () => {
        setGameState('IDLE');
        setSessionId(null);
        setDdaParameters(null);
        setFinalStats(null);
        setCognitiveProfile(null);
    };

    // ── Styles ── (green-tinted executive theme) ─────────────
    const S = {
        overlay: {
            display: 'flex', flexDirection: 'column',
            alignItems: 'center', justifyContent: 'center',
            width: '100%', maxWidth: '1200px', minHeight: 'auto',
            background: 'linear-gradient(135deg, #0b0f19 0%, #0b0f19 50%, #0b0f19 100%)',
            color: '#ffffff', fontFamily: 'system-ui, -apple-system, sans-serif',
            borderRadius: '12px',
            boxShadow: '0 10px 30px rgba(0, 0, 0,0.6), inset 0 1px 1px rgba(0, 240, 255,0.06)',
            border: '1px solid rgba(0, 240, 255,0.12)',
            padding: '2rem', textAlign: 'center', boxSizing: 'border-box'
        },
        card: {
            background: 'rgba(11, 15, 25,0.7)', backdropFilter: 'blur(16px)',
            borderRadius: '18px', border: '1px solid rgba(0, 240, 255,0.14)',
            padding: '2.5rem', width: '100%', maxWidth: '520px',
            boxShadow: '0 20px 50px rgba(0, 0, 0,0.5)'
        },
        title: {
            fontSize: '2.4rem', fontWeight: '800',
            background: 'linear-gradient(to right, #00f0ff, #00f0ff)',
            WebkitBackgroundClip: 'text', backgroundClip: 'text',
            WebkitTextFillColor: 'transparent', color: 'transparent',
            marginBottom: '0.4rem', letterSpacing: '-0.02em', display: 'inline-block'
        },
        subtitle: { fontSize: '0.92rem', color: 'rgba(255, 255, 255, 0.72)', marginBottom: '0.5rem', lineHeight: '1.5' },
        badge: {
            display: 'inline-block', padding: '0.2rem 0.8rem', borderRadius: '9999px',
            background: 'rgba(0, 240, 255,0.08)', border: '1px solid rgba(0, 240, 255,0.2)',
            color: '#00f0ff', fontSize: '0.75rem', fontWeight: '600',
            marginBottom: '1.8rem', letterSpacing: '0.05em'
        },
        featureGrid: {
            display: 'grid', gridTemplateColumns: '1fr 1fr',
            gap: '0.75rem', marginBottom: '2rem', textAlign: 'left'
        },
        featureItem: {
            background: 'rgba(0, 240, 255,0.04)', border: '1px solid rgba(0, 240, 255,0.1)',
            borderRadius: '10px', padding: '0.75rem',
            fontSize: '0.78rem', color: 'rgba(255, 255, 255, 0.72)'
        },
        featureIcon: { fontSize: '1.1rem', display: 'block', marginBottom: '0.3rem' },
        inputLabel: {
            display: 'block', fontSize: '0.8rem', color: 'rgba(255, 255, 255, 0.72)',
            fontWeight: '600', marginBottom: '0.4rem',
            textAlign: 'left', textTransform: 'uppercase', letterSpacing: '0.06em'
        },
        input: {
            width: '100%', padding: '0.75rem 1rem',
            background: '#0b0f19', border: '1.5px solid #0b0f19',
            borderRadius: '8px', color: '#ffffff', fontSize: '1rem',
            marginBottom: '1.25rem', outline: 'none', boxSizing: 'border-box'
        },
        button: {
            width: '100%', padding: '0.85rem 1.5rem',
            background: '#00f0ff',
            border: 'none', borderRadius: '10px', color: '#0b0f19',
            fontSize: '1rem', fontWeight: '700', cursor: 'pointer',
            boxShadow: '0 4px 20px rgba(0, 240, 255,0.2)', letterSpacing: '0.03em'
        },
        errorMsg: {
            color: '#00f0ff', background: 'rgba(0, 240, 255,0.08)',
            border: '1px solid rgba(0, 240, 255,0.2)',
            padding: '0.75rem', borderRadius: '8px',
            fontSize: '0.85rem', marginBottom: '1.25rem'
        },
        canvasWrapper: {
            width: '100%', height: '85vh', 
            borderRadius: '14px', overflow: 'hidden',
            border: '1px solid rgba(0, 240, 255,0.18)',
            boxShadow: '0 20px 40px rgba(0, 0, 0,0.5), 0 0 60px rgba(0, 240, 255,0.04)'
        },
        statRow: {
            display: 'flex', justifyContent: 'space-between',
            padding: '0.75rem 0', borderBottom: '1px solid rgba(255, 255, 255,0.04)'
        },
        statVal: { fontWeight: '700', color: '#00f0ff' },
        archetypeBadge: {
            display: 'inline-block', padding: '0.5rem 1.2rem', borderRadius: '9999px',
            background: 'rgba(0, 240, 255,0.1)', border: '1px solid rgba(0, 240, 255,0.28)',
            color: '#00f0ff', fontWeight: 'bold', marginTop: '0.5rem', fontSize: '1.05rem'
        }
    };

    if (gameState === 'IDLE') return (
        <div style={S.overlay}>
            <div style={S.card}>
                <h1 style={S.title}>PRIORITY QUEUE</h1>
                <p style={S.subtitle}>Executive Triage &amp; Resource Allocation Under Pressure</p>
                <div style={S.badge}><GameIcon name="compass" inline />EXECUTIVE STRATEGY · TRIAGE TRAINING</div>

                <div style={S.featureGrid}>
                    <div style={S.featureItem}><span style={S.featureIcon}>👆</span>Tactile Drag &amp; Drop Triage</div>
                    <div style={S.featureItem}><span style={S.featureIcon}>🎯</span>Rapid Decision-Making Under Pressure</div>
                    <div style={S.featureItem}><span style={S.featureIcon}>🚨</span>Crisis cards &amp; streak multipliers</div>
                    <div style={S.featureItem}><span style={S.featureIcon}>📈</span>Adaptive IRT dynamic speed</div>
                    <div style={S.featureItem}><span style={S.featureIcon}><GameIcon name="run" /></span>Animated conveyor belt</div>
                    <div style={S.featureItem}><span style={S.featureIcon}><GameIcon name="hand" /></span>Drag &amp; drop sorting</div>
                    <div style={S.featureItem}><span style={S.featureIcon}><GameIcon name="target" /></span>Eisenhower matrix logic</div>
                    <div style={S.featureItem}><span style={S.featureIcon}><svg width="16" height="16" viewBox="0 0 24 24" fill="none" style={{filter:'drop-shadow(0 0 4px rgba(0, 240, 255,0.9))'}} xmlns="http://www.w3.org/2000/svg"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" fill="#00f0ff"/></svg></span>Speed-bonus scoring</div>
                </div>

                {error && <div style={S.errorMsg}>{error}</div>}

                <label style={S.inputLabel}>Player Username</label>
                <input
                    type="text" value={inputUsername}
                    onChange={e => setInputUsername(e.target.value)}
                    placeholder="Enter username" style={S.input}
                />
                <button onClick={startTrainingSession} style={S.button}>
                    Begin Triage Training
                </button>
            </div>
        </div>
    );

    if (gameState === 'LOADING') return (
        <div style={S.overlay}>
            <div style={S.card}>
                <div style={{
                    width: '42px', height: '42px',
                    border: '4px solid rgba(0, 240, 255,0.15)',
                    borderTop: '4px solid #00f0ff',
                    borderRadius: '50%', margin: '0 auto 1.5rem auto',
                    animation: 'spin 1s linear infinite'
                }} />
                <style>{`@keyframes spin{0%{transform:rotate(0deg)}100%{transform:rotate(360deg)}}`}</style>
                <h3 style={{ color: '#00f0ff', marginBottom: '0.5rem' }}>Loading Task Queue...</h3>
                <p style={{ color: 'rgba(255, 255, 255, 0.72)', fontSize: '0.875rem' }}>Calibrating triage difficulty...</p>
            </div>
        </div>
    );

    if (gameState === 'PLAYING') return (
        <div style={{ position: 'relative', width: '100%', height: '85vh', margin: '0 auto' }}>
            <div style={S.canvasWrapper} ref={gameContainerRef} className="game-canvas-wrapper" />
            <PauseOverlay isPaused={isPaused} onTogglePause={() => setIsPaused(false)} onPauseRequest={() => setIsPaused(true)} />
        </div>
    );

    if (gameState === 'FINISHED') {
        const acc   = Math.round((finalStats?.accuracy || 0) * 100);
        const grade = acc >= 80 ? '#00f0ff' : acc >= 50 ? '#00f0ff' : '#00f0ff';
        return (
            <div style={S.overlay}>
                <div style={S.card}>
                    <h1 style={{ ...S.title }}>TRIAGE COMPLETE</h1>
                    <p style={S.subtitle}>Task allocation metrics synchronized to cognitive profile.</p>

                    <div style={{ marginBottom: '2rem', textAlign: 'left' }}>
                        {[
                            ['trophy', 'Final Score',         finalStats?.score,              '#00f0ff'],
                            ['check',  'Correct Triage',      finalStats?.hits,               '#00f0ff'],
                            ['x',      'Missed / Wrong Bin',  finalStats?.misses,             '#00f0ff'],
                            ['target', 'Triage Accuracy',     `${acc}%`,                      grade],
                            ['trend',  'Peak DDA Level',      `Level ${finalStats?.peakDifficulty ?? finalStats?.difficultyLevel ?? finalStats?.difficulty ?? 1}`, '#00f0ff'],
                        ].map(([icon, label, val, col]) => (
                            <div key={label} style={S.statRow}>
                                <span><GameIcon name={icon} inline /> {label}</span>
                                <span style={{ ...S.statVal, color: col }}>{val}</span>
                            </div>
                        ))}
                    </div>

                    {cognitiveProfile && (
                        <div style={{ marginBottom: '2rem' }}>
                            <div style={{ fontSize: '0.8rem', color: 'rgba(255, 255, 255, 0.72)', marginBottom: '0.4rem' }}>
                                Predicted Cognitive Archetype
                            </div>
                            <div style={S.archetypeBadge}>{cognitiveProfile.archetype}</div>
                            <div style={{ fontSize: '0.72rem', color: 'rgba(255, 255, 255, 0.72)', marginTop: '0.3rem' }}>
                                Confidence: {Math.round(cognitiveProfile.confidence_score * 100)}%
                            </div>
                        </div>
                    )}

                    <button onClick={handleRestart} style={S.button}>
                        Begin Next Session
                    </button>
                </div>
            </div>
        );
    }

    return null;
}

