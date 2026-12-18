import React, { useState, useEffect, useCallback } from 'react';
import { Radar, Line, Bar, Scatter } from 'react-chartjs-2';
import HoverTooltip from './HoverTooltip';
import { API_BASE } from '../utils/apiClient.js';
import useCogniStore from '../store/useCogniStore';
import PretestResults from './PretestResults';
import { formatCohortValidationMetrics } from '../utils/cohortFormatters.js';
import IsoEvaluationModal from './IsoEvaluationModal';

const ProgressRing = ({ radius, stroke, progress, color }) => {
  const normalizedRadius = radius - stroke * 2;
  const circumference = normalizedRadius * 2 * Math.PI;
  const strokeDashoffset = circumference - (Math.min(1, Math.max(0, progress)) * circumference);

  return (
    <svg
      height={radius * 2}
      width={radius * 2}
      style={{ transform: 'rotate(-90deg)', display: 'block' }}
    >
      <circle
        stroke="rgba(255, 255, 255, 0.05)"
        fill="transparent"
        strokeWidth={stroke}
        r={normalizedRadius}
        cx={radius}
        cy={radius}
      />
      <circle
        stroke={color}
        fill="transparent"
        strokeWidth={stroke}
        strokeDasharray={circumference + ' ' + circumference}
        style={{ strokeDashoffset, transition: 'stroke-dashoffset 0.5s ease-in-out' }}
        r={normalizedRadius}
        cx={radius}
        cy={radius}
      />
    </svg>
  );
};

export default function Dashboard({
  currentUser,
  activeDashboardUser, setActiveDashboardUser, fetchDashboardData, chartsLoading, chartsError,
  cohortComparison, latestSessionMetrics, getRadarChartData, radarOptions, getPerformanceTrendData,
  performanceTrendOptions, getConsistencyTrendData, sessionHistory, archetypeHistory, setActiveGame, prescribedGame,
  radarDataEnhanced,
  lineChartData, lineChartOptions,
  barChartData, barChartOptions,
  sessionTrendData, sessionTrendOptions,
  domainAccData, domainAccOptions,
  perGameScoreData, perGameScoreOptions,
  scatterData, scatterOptions,
  skills, domainDeltas, rec, personalizedReport, preTestScores, weakestDomain,
  lastGameStats, cognitiveProfile,
  isMobile, onRequireDesktop
}) {
  const { inventory } = useCogniStore();
  const activeVisualizer = inventory?.find(i => i.item_type === 'visualizer' && i.is_equipped)?.item_id || 'default-visualizer';

  let customRadarOptions = { ...radarOptions };
  let radarContainerStyle = { position: 'relative', height: '240px' };
  
  if (activeVisualizer === 'vis-terminal') {
      customRadarOptions = {
          ...radarOptions,
          scales: {
              ...radarOptions.scales,
              r: {
                  ...radarOptions.scales.r,
                  grid: { color: 'rgba(0, 240, 255, 0.2)' },
                  angleLines: { color: 'rgba(0, 240, 255, 0.2)' },
                  pointLabels: { ...radarOptions.scales.r.pointLabels, color: '#00f0ff', font: { family: 'monospace', size: 10 } },
                  ticks: { ...radarOptions.scales.r.ticks, color: '#00f0ff' }
              }
          }
      };
      radarContainerStyle.filter = 'drop-shadow(0 0 4px rgba(0, 240, 255,0.5)) hue-rotate(90deg)';
  } else if (activeVisualizer === 'vis-hologram') {
      customRadarOptions = {
          ...radarOptions,
          scales: {
              ...radarOptions.scales,
              r: {
                  ...radarOptions.scales.r,
                  grid: { color: 'rgba(0, 240, 255, 0.4)' },
                  angleLines: { color: 'rgba(0, 240, 255, 0.4)' },
                  pointLabels: { ...radarOptions.scales.r.pointLabels, color: '#ffffff', font: { size: 12, weight: 'bold' } },
              }
          }
      };
      radarContainerStyle.filter = 'drop-shadow(0 0 10px rgba(0, 240, 255,0.8)) brightness(1.2)';
      radarContainerStyle.transform = 'perspective(500px) rotateX(15deg)';
  }

  const [activeTab, setActiveTab] = useState('participant');
  const [cohortData, setCohortData] = useState(null);
  const [cohortLoading, setCohortLoading] = useState(false);
  const [showIsoModal, setShowIsoModal] = useState(false);

  const fetchCohortData = useCallback(() => {
    setCohortLoading(true);
    fetch(`${API_BASE}/api/research/cohort-data`)
      .then(res => res.json())
      .then(data => {
        if (data.status === 'success') {
          setCohortData(data);
        }
        setCohortLoading(false);
      })
      .catch(err => {
        console.error(err);
        setCohortLoading(false);
      });
  }, []);

  useEffect(() => {
    if (activeTab === 'cohort') {
      fetchCohortData();
    }
  }, [activeTab, fetchCohortData]);

  const cohortMetrics = formatCohortValidationMetrics(cohortData);

  return (
    <div className="dashboard-content" style={{ animation: 'fadeIn 0.4s ease-out' }}>
      
      {/* Mobile Companion Mode Header Notice */}
      {isMobile && (
        <div style={{
          background: 'linear-gradient(135deg, rgba(0, 240, 255, 0.12), rgba(0, 240, 255, 0.12))',
          border: '1px solid rgba(0, 240, 255, 0.35)',
          borderRadius: '16px',
          padding: '1.25rem',
          marginBottom: '2rem',
          display: 'flex',
          flexDirection: 'column',
          gap: '0.75rem',
          boxShadow: '0 10px 30px rgba(0, 0, 0, 0.35)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#00f0ff', fontWeight: 'bold', fontSize: '1rem' }}>
              <span style={{ fontSize: '1.25rem' }}>📱</span>
              <span>Mobile Companion Portal</span>
            </div>
            <span style={{ fontSize: '0.72rem', padding: '0.2rem 0.5rem', background: 'rgba(0, 240, 255, 0.2)', color: '#00f0ff', borderRadius: '12px', fontWeight: 'bold', textTransform: 'uppercase' }}>
              Companion Active
            </span>
          </div>
          <p style={{ margin: 0, fontSize: '0.88rem', color: 'rgba(255, 255, 255, 0.72)', lineHeight: '1.5' }}>
            You are currently viewing scores, cognitive telemetry, and quest milestones. <strong style={{ color: '#ffffff' }}>Go to Desktop to unlock your full cognitive potential</strong> — serious training games require physical input precision.
          </p>
          <button
            onClick={() => onRequireDesktop ? onRequireDesktop('Full Cognitive Training Suite') : null}
            style={{
              background: 'linear-gradient(90deg, #00f0ff, #00f0ff)',
              color: '#0b0f19',
              border: 'none',
              borderRadius: '10px',
              padding: '0.75rem 1rem',
              fontWeight: 'bold',
              fontSize: '0.88rem',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.5rem',
              marginTop: '0.25rem',
              boxShadow: '0 4px 15px rgba(0, 240, 255, 0.35)'
            }}
          >
            <span>🖥️</span> <span>Go to Desktop to Train Potential</span>
          </button>
        </div>
      )}

      <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem' }}>
        <button 
          onClick={() => setActiveTab('participant')}
          style={{ flex: 1, padding: '1rem', background: activeTab === 'participant' ? 'rgba(var(--rgb-primary), 0.2)' : 'rgba(0, 0, 0,0.3)', border: activeTab === 'participant' ? '1px solid var(--color-primary)' : '1px solid rgba(255, 255, 255,0.1)', color: activeTab === 'participant' ? '#ffffff' : 'rgba(255, 255, 255, 0.72)', borderRadius: '12px', cursor: 'pointer', fontWeight: 'bold', fontSize: '1.1rem', transition: 'all 0.2s' }}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{verticalAlign: "middle", marginRight: "6px"}}><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/></svg> Participant Analytics
        </button>
        <button 
          onClick={() => setActiveTab('cohort')}
          style={{ flex: 1, padding: '1rem', background: activeTab === 'cohort' ? 'rgba(var(--rgb-secondary), 0.2)' : 'rgba(0, 0, 0,0.3)', border: activeTab === 'cohort' ? '1px solid var(--color-secondary)' : '1px solid rgba(255, 255, 255,0.1)', color: activeTab === 'cohort' ? '#ffffff' : 'rgba(255, 255, 255, 0.72)', borderRadius: '12px', cursor: 'pointer', fontWeight: 'bold', fontSize: '1.1rem', transition: 'all 0.2s' }}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{verticalAlign: "middle", marginRight: "6px"}}><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8z"/></svg> Research Cohort Analysis
        </button>
      </div>

      {activeTab === 'participant' ? (
        <>
          {preTestScores && (
            <div style={{ marginBottom: '2.5rem' }}>
              <PretestResults
                preTestScores={preTestScores}
                weakestDomain={weakestDomain}
                prescribedGame={prescribedGame}
                personalizedReport={personalizedReport}
                onStartPrescribedGame={() => {
                  if (isMobile) {
                    if (onRequireDesktop) onRequireDesktop(prescribedGame);
                    return;
                  }
                  setActiveGame(prescribedGame);
                }}
                isMobile={isMobile}
              />
            </div>
          )}
            <div className="intro-card" style={{ padding: '2rem', marginBottom: '2rem', display: 'flex', flexDirection: 'column', gap: '1.25rem', alignItems: 'stretch' }}>
              <div>
                <h1 style={{ fontSize: '2.25rem', margin: 0 }}>Cognitive Performance Analytics</h1>
                <p style={{ margin: '0.5rem 0 0 0' }}>Real-time analytics collected across validated cognitive tracks. Evaluate skill scores, track multi-session trends, and view personalized reports.</p>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '1rem', background: 'rgba(255, 255, 255, 0.03)', border: '1px solid rgba(255, 255, 255, 0.08)', padding: '0.75rem 1.25rem', borderRadius: '10px', width: 'fit-content', marginTop: '0.25rem' }}>
                <span style={{ fontSize: '0.85rem', color: 'rgba(255, 255, 255, 0.72)', fontWeight: 'bold' }}><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{verticalAlign: "middle", marginRight: "6px"}}><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/></svg> Participant Selector:</span>
                <input 
                  type="text" 
                  value={activeDashboardUser} 
                  onChange={(e) => setActiveDashboardUser(e.target.value)} 
                  placeholder={currentUser || activeDashboardUser || "e.g. subject_demo"} 
                  style={{
                    background: '#0b0f19',
                    border: '1.5px solid #0b0f19',
                    borderRadius: '6px',
                    color: '#ffffff',
                    padding: '0.4rem 0.75rem',
                    fontSize: '0.875rem',
                    outline: 'none',
                    width: '180px',
                    transition: 'border-color 0.2s'
                  }}
                />
                <button
                  onClick={() => fetchDashboardData(activeDashboardUser)}
                  disabled={chartsLoading}
                  style={{
                    background: '#00f0ff',
                    color: '#0b0f19',
                    border: 'none',
                    borderRadius: '6px',
                    padding: '0.45rem 1.25rem',
                    fontSize: '0.875rem',
                    fontWeight: 'bold',
                    cursor: 'pointer',
                    opacity: chartsLoading ? 0.6 : 1,
                    transition: 'all 0.2s',
                    boxShadow: '0 4px 10px rgba(var(--rgb-secondary), 0.2)'
                  }}
                  onMouseOver={(e) => e.target.style.filter = 'brightness(1.1)'}
                  onMouseOut={(e) => e.target.style.filter = 'brightness(1.0)'}
                >
                  {chartsLoading ? 'Loading...' : <><svg width="14" height="14" viewBox="0 0 24 24" fill="none" style={{filter:'drop-shadow(0 0 3px rgba(255, 255, 255,0.8))', marginRight:'6px', verticalAlign:'middle'}} xmlns="http://www.w3.org/2000/svg"><path d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/></svg>Load Metrics</>}
                </button>
              </div>
            </div>



            {/* Permanent Cognitive Profile */}
            {cognitiveProfile && (
              <div className="game-card" style={{ marginBottom: '3rem', padding: '1.5rem', display: 'flex', gap: '2rem', flexWrap: 'wrap', alignItems: 'center' }}>
                <div style={{ flex: '1', minWidth: '200px' }}>
                  <h3 style={{ margin: '0 0 0.5rem 0', color: 'var(--color-primary)' }}>Your Cognitive Archetype</h3>
                  <div style={{ fontSize: '2rem', fontWeight: '900', color: '#ffffff', textTransform: 'uppercase', letterSpacing: '2px', textShadow: '0 0 10px rgba(255, 255, 255,0.3)' }}>
                    {cognitiveProfile.archetype || 'Unclassified'}
                  </div>
                  <p style={{ fontSize: '0.9rem', color: 'rgba(255, 255, 255, 0.72)', marginTop: '0.5rem', lineHeight: '1.5' }}>
                    {personalizedReport?.summary_message || cognitiveProfile.insight_text || "Complete more sessions to generate an archetype summary."}
                  </p>
                </div>
                <div style={{ flex: '1', minWidth: '250px', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  <div style={{ background: 'rgba(0, 240, 255, 0.1)', border: '1px solid rgba(0, 240, 255, 0.2)', padding: '1rem', borderRadius: '8px' }}>
                    <h4 style={{ margin: '0 0 0.5rem 0', color: '#00f0ff', display: 'flex', alignItems: 'center', gap: '0.5rem' }}><span aria-hidden="true">+</span> Core Strengths</h4>
                    <ul style={{ margin: 0, paddingLeft: '1.25rem', color: '#ffffff', fontSize: '0.85rem' }}>
                      {(personalizedReport?.pros || (cognitiveProfile.top_strength ? [`Primary strength: ${cognitiveProfile.top_strength.replace(/_/g, ' ')}`] : [])).map((s, i) => <li key={i}>{s}</li>)}
                    </ul>
                  </div>
                  <div style={{ background: 'rgba(0, 240, 255, 0.1)', border: '1px solid rgba(0, 240, 255, 0.2)', padding: '1rem', borderRadius: '8px' }}>
                    <h4 style={{ margin: '0 0 0.5rem 0', color: '#00f0ff', display: 'flex', alignItems: 'center', gap: '0.5rem' }}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg> Growth Opportunities</h4>
                    <ul style={{ margin: 0, paddingLeft: '1.25rem', color: '#ffffff', fontSize: '0.85rem' }}>
                      {(personalizedReport?.weaknesses || (cognitiveProfile.primary_bottleneck ? [`Focus area: ${cognitiveProfile.primary_bottleneck.replace(/_/g, ' ')}`] : [])).map((w, i) => <li key={i}>{w}</li>)}
                    </ul>
                  </div>
                </div>
              </div>
            )}

            {/* Cognitive Skills Score Row */}
            <h2 className="section-title">Cognitive Domain Profiling <span title="Scoring system based on standardized normative psychometric baselines for reaction time and accuracy." style={{fontSize: '1rem', cursor: 'help'}}>ⓘ</span></h2>
            <div className="game-grid" style={{ marginBottom: '3rem' }}>
              
              {/* Spatial-Visual Memory Card */}
              <HoverTooltip text="Scored based on your highest performance in memory-based games" content="Scored based on your highest performance in memory-based games" delay={200}>
              <div className="game-card" style={{ 
                padding: '1.25rem 1.5rem', 
                borderLeft: '4px solid var(--color-primary)', 
                display: 'flex', 
                flexDirection: 'row', 
                justifyContent: 'space-between', 
                alignItems: 'center',
                gap: '1rem',
                boxSizing: 'border-box'
              }}>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
                    <span style={{ fontSize: '0.75rem', color: 'rgba(255, 255, 255, 0.72)', fontWeight: 'bold', textTransform: 'uppercase' }}>Spatial-Visual Memory</span>
                    {domainDeltas.spatial_visual_memory !== 0 && (
                      <span style={{
                        background: domainDeltas.spatial_visual_memory > 0 ? 'rgba(0, 240, 255, 0.15)' : 'rgba(0, 240, 255, 0.15)',
                        border: domainDeltas.spatial_visual_memory > 0 ? '1px solid rgba(0, 240, 255, 0.3)' : '1px solid rgba(0, 240, 255, 0.3)',
                        color: domainDeltas.spatial_visual_memory > 0 ? '#00f0ff' : '#00f0ff',
                        fontSize: '0.65rem',
                        padding: '0.05rem 0.35rem',
                        borderRadius: '9999px',
                        fontWeight: 'bold',
                        boxShadow: domainDeltas.spatial_visual_memory > 0 ? '0 0 6px rgba(0, 240, 255, 0.15)' : '0 0 6px rgba(0, 240, 255, 0.15)'
                      }}>
                        {domainDeltas.spatial_visual_memory > 0 ? `+${domainDeltas.spatial_visual_memory}` : domainDeltas.spatial_visual_memory}
                      </span>
                    )}
                  </div>
                  <h3 style={{ fontSize: '1.85rem', margin: '0.25rem 0', color: 'var(--color-primary)', fontWeight: '800' }}>
                    {skills.spatial_visual_memory}<span style={{ fontSize: '0.9rem', color: 'rgba(255, 255, 255, 0.72)' }}>/100</span>
                  </h3>
                  <p style={{ margin: '0', fontSize: '0.8rem', color: 'rgba(255, 255, 255, 0.72)', lineHeight: '1.35' }}>
                    Short-Term grid sequence recall and spatial working capacity.
                  </p>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', flexShrink: 0 }}>
                  <ProgressRing radius={30} stroke={3.5} progress={skills.spatial_visual_memory / 100} color="var(--color-primary)" />
                   <span style={{ position: 'absolute', fontSize: '1.1rem' }}><svg width="18" height="18" viewBox="0 0 24 24" fill="none" style={{filter:'drop-shadow(0 0 4px rgba(var(--rgb-primary),0.7))'}} xmlns="http://www.w3.org/2000/svg"><ellipse cx="12" cy="7" rx="7" ry="5" stroke="var(--color-primary)" strokeWidth="1.8"/><path d="M5 10c0 3 3 6 7 6s7-3 7-6" stroke="var(--color-primary)" strokeWidth="1.8" strokeLinecap="round"/><line x1="9" y1="13" x2="9" y2="19" stroke="var(--color-primary)" strokeWidth="1.5" strokeLinecap="round"/><line x1="15" y1="13" x2="15" y2="19" stroke="var(--color-primary)" strokeWidth="1.5" strokeLinecap="round"/><line x1="7" y1="19" x2="17" y2="19" stroke="var(--color-primary)" strokeWidth="1.5" strokeLinecap="round"/></svg></span>
                </div>
              </div>
              </HoverTooltip>

              {/* Logical Reasoning Card */}
              <HoverTooltip text="Scored based on your highest performance in logic-based games" content="Scored based on your highest performance in logic-based games" delay={200}>
              <div className="game-card" style={{ 
                padding: '1.25rem 1.5rem', 
                borderLeft: '4px solid #00f0ff', 
                display: 'flex', 
                flexDirection: 'row', 
                justifyContent: 'space-between', 
                alignItems: 'center',
                gap: '1rem',
                boxSizing: 'border-box'
              }}>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
                    <span style={{ fontSize: '0.75rem', color: 'rgba(255, 255, 255, 0.72)', fontWeight: 'bold', textTransform: 'uppercase' }}>Logical Reasoning</span>
                    {domainDeltas.logical_mathematical !== 0 && (
                      <span style={{
                        background: domainDeltas.logical_mathematical > 0 ? 'rgba(0, 240, 255, 0.15)' : 'rgba(0, 240, 255, 0.15)',
                        border: domainDeltas.logical_mathematical > 0 ? '1px solid rgba(0, 240, 255, 0.3)' : '1px solid rgba(0, 240, 255, 0.3)',
                        color: domainDeltas.logical_mathematical > 0 ? '#00f0ff' : '#00f0ff',
                        fontSize: '0.65rem',
                        padding: '0.05rem 0.35rem',
                        borderRadius: '9999px',
                        fontWeight: 'bold',
                        boxShadow: domainDeltas.logical_mathematical > 0 ? '0 0 6px rgba(0, 240, 255, 0.15)' : '0 0 6px rgba(0, 240, 255, 0.15)'
                      }}>
                        {domainDeltas.logical_mathematical > 0 ? `+${domainDeltas.logical_mathematical}` : domainDeltas.logical_mathematical}
                      </span>
                    )}
                  </div>
                  <h3 style={{ fontSize: '1.85rem', margin: '0.25rem 0', color: '#00f0ff', fontWeight: '800' }}>
                    {skills.logical_mathematical}<span style={{ fontSize: '0.9rem', color: 'rgba(255, 255, 255, 0.72)' }}>/100</span>
                  </h3>
                  <p style={{ margin: '0', fontSize: '0.8rem', color: 'rgba(255, 255, 255, 0.72)', lineHeight: '1.35' }}>
                    Logical sequencing, path optimization, and relational connections.
                  </p>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', flexShrink: 0 }}>
                  <ProgressRing radius={30} stroke={3.5} progress={skills.logical_mathematical / 100} color="#00f0ff" />
                   <span style={{ position: 'absolute', fontSize: '1.1rem' }}><svg width="18" height="18" viewBox="0 0 24 24" fill="none" style={{filter:'drop-shadow(0 0 4px rgba(0, 240, 255,0.7))'}} xmlns="http://www.w3.org/2000/svg"><text x="3" y="17" fontSize="14" fontWeight="bold" fill="#00f0ff" fontFamily="monospace">12</text></svg></span>
                </div>
              </div>
              </HoverTooltip>

              {/* Reflexes & Focus Card */}
              <HoverTooltip text="Scored based on your highest performance in reflex-based games" content="Scored based on your highest performance in reflex-based games" delay={200}>
              <div className="game-card" style={{ 
                padding: '1.25rem 1.5rem', 
                borderLeft: '4px solid var(--color-secondary)', 
                display: 'flex', 
                flexDirection: 'row', 
                justifyContent: 'space-between', 
                alignItems: 'center',
                gap: '1rem',
                boxSizing: 'border-box'
              }}>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
                    <span style={{ fontSize: '0.75rem', color: 'rgba(255, 255, 255, 0.72)', fontWeight: 'bold', textTransform: 'uppercase' }}>Reflexes & Focus</span>
                    {domainDeltas.reflexes_and_focus !== 0 && (
                      <span style={{
                        background: domainDeltas.reflexes_and_focus > 0 ? 'rgba(0, 240, 255, 0.15)' : 'rgba(0, 240, 255, 0.15)',
                        border: domainDeltas.reflexes_and_focus > 0 ? '1px solid rgba(0, 240, 255, 0.3)' : '1px solid rgba(0, 240, 255, 0.3)',
                        color: domainDeltas.reflexes_and_focus > 0 ? '#00f0ff' : '#00f0ff',
                        fontSize: '0.65rem',
                        padding: '0.05rem 0.35rem',
                        borderRadius: '9999px',
                        fontWeight: 'bold',
                        boxShadow: domainDeltas.reflexes_and_focus > 0 ? '0 0 6px rgba(0, 240, 255, 0.15)' : '0 0 6px rgba(0, 240, 255, 0.15)'
                      }}>
                        {domainDeltas.reflexes_and_focus > 0 ? `+${domainDeltas.reflexes_and_focus}` : domainDeltas.reflexes_and_focus}
                      </span>
                    )}
                  </div>
                  <h3 style={{ fontSize: '1.85rem', margin: '0.25rem 0', color: 'var(--color-secondary)', fontWeight: '800' }}>
                    {skills.reflexes_and_focus}<span style={{ fontSize: '0.9rem', color: 'rgba(255, 255, 255, 0.72)' }}>/100</span>
                  </h3>
                  <p style={{ margin: '0', fontSize: '0.8rem', color: 'rgba(255, 255, 255, 0.72)', lineHeight: '1.35' }}>
                    Continuous visual search, rapid target identification, and motor response.
                  </p>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', flexShrink: 0 }}>
                  <ProgressRing radius={30} stroke={3.5} progress={skills.reflexes_and_focus / 100} color="var(--color-secondary)" />
                   <span style={{ position: 'absolute', fontSize: '1.1rem' }}><svg width="18" height="18" viewBox="0 0 24 24" fill="none" style={{filter:'drop-shadow(0 0 4px rgba(0, 240, 255,0.9))'}} xmlns="http://www.w3.org/2000/svg"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" fill="#00f0ff"/></svg></span>
                </div>
              </div>
              </HoverTooltip>

              {/* Executive Strategy Card */}
              <HoverTooltip text="Scored based on your highest performance in strategy-based games" content="Scored based on your highest performance in strategy-based games" delay={200}>
              <div className="game-card" style={{ 
                padding: '1.25rem 1.5rem', 
                borderLeft: '4px solid #00f0ff', 
                display: 'flex', 
                flexDirection: 'row', 
                justifyContent: 'space-between', 
                alignItems: 'center',
                gap: '1rem',
                boxSizing: 'border-box'
              }}>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
                    <span style={{ fontSize: '0.75rem', color: 'rgba(255, 255, 255, 0.72)', fontWeight: 'bold', textTransform: 'uppercase' }}>Executive Strategy</span>
                    {domainDeltas.executive_strategy !== 0 && (
                      <span style={{
                        background: domainDeltas.executive_strategy > 0 ? 'rgba(0, 240, 255, 0.15)' : 'rgba(0, 240, 255, 0.15)',
                        border: domainDeltas.executive_strategy > 0 ? '1px solid rgba(0, 240, 255, 0.3)' : '1px solid rgba(0, 240, 255, 0.3)',
                        color: domainDeltas.executive_strategy > 0 ? '#00f0ff' : '#00f0ff',
                        fontSize: '0.65rem',
                        padding: '0.05rem 0.35rem',
                        borderRadius: '9999px',
                        fontWeight: 'bold',
                        boxShadow: domainDeltas.executive_strategy > 0 ? '0 0 6px rgba(0, 240, 255, 0.15)' : '0 0 6px rgba(0, 240, 255, 0.15)'
                      }}>
                        {domainDeltas.executive_strategy > 0 ? `+${domainDeltas.executive_strategy}` : domainDeltas.executive_strategy}
                      </span>
                    )}
                  </div>
                  <h3 style={{ fontSize: '1.85rem', margin: '0.25rem 0', color: '#00f0ff', fontWeight: '800' }}>
                    {skills.executive_strategy}<span style={{ fontSize: '0.9rem', color: 'rgba(255, 255, 255, 0.72)' }}>/100</span>
                  </h3>
                  <p style={{ margin: '0', fontSize: '0.8rem', color: 'rgba(255, 255, 255, 0.72)', lineHeight: '1.35' }}>
                    Planning, cognitive flexibility, rule shifting, and multi-step execution.
                  </p>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', flexShrink: 0 }}>
                  <ProgressRing radius={30} stroke={3.5} progress={skills.executive_strategy / 100} color="#00f0ff" />
                   <span style={{ position: 'absolute', fontSize: '1.1rem' }}><svg width="18" height="18" viewBox="0 0 24 24" fill="none" style={{filter:'drop-shadow(0 0 4px rgba(0, 240, 255,0.7))'}} xmlns="http://www.w3.org/2000/svg"><circle cx="12" cy="12" r="5" stroke="#00f0ff" strokeWidth="1.8"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1l2.1-2.1M17 7l2.1-2.1" stroke="#00f0ff" strokeWidth="1.8" strokeLinecap="round"/></svg></span>
                </div>
              </div>
              </HoverTooltip>

            </div>

            {/* Middle Row: Trend Vector SVG + Radar Chart */}
            <div className="dashboard-row-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem', marginBottom: '3rem' }}>
              
              {/* Difficulty Adaptation Plot */}
              <div className="game-card" style={{ width: '100%', alignItems: 'stretch', boxSizing: 'border-box' }}>
                <h3 style={{ fontSize: '1.25rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}><svg width="16" height="16" viewBox="0 0 24 24" fill="none" style={{filter:'drop-shadow(0 0 4px rgba(0, 240, 255,0.7))',flexShrink:0}} xmlns="http://www.w3.org/2000/svg"><polyline points="2,17 8,11 13,16 22,7" stroke="#00f0ff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/><polyline points="17,7 22,7 22,12" stroke="#00f0ff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg> Difficulty Adaptation History</h3>
                <div style={{ position: 'relative', height: '240px', background: 'rgba(0, 0, 0, 0.2)', borderRadius: '8px', padding: '10px' }}>
                  {chartsLoading ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', padding: '1rem', height: '100%' }}>
                      <div className="skeleton-box" style={{ height: '15px', width: '30%' }}></div>
                      <div className="skeleton-box" style={{ flex: 1, width: '100%' }}></div>
                    </div>
                  ) : latestSessionMetrics.length === 0 ? (
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'rgba(255, 255, 255, 0.72)', fontSize: '0.85rem', textAlign: 'center' }}>
                      <span>No play metrics found in current session.</span>
                      <span style={{ fontSize: '0.75rem', marginTop: '0.25rem', color: 'rgba(255, 255, 255, 0.72)' }}>Launch and play a game to stream DDA data.</span>
                    </div>
                  ) : (
                    <Line data={lineChartData} options={lineChartOptions} />
                  )}
                </div>
              </div>

              {/* Cohort Comparison Plot */}
              <div className="game-card" style={{ width: '100%', alignItems: 'stretch', boxSizing: 'border-box' }}>
                <h3 style={{ fontSize: '1.25rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}><svg width="16" height="16" viewBox="0 0 24 24" fill="none" style={{filter:'drop-shadow(0 0 4px rgba(var(--rgb-primary),0.7))',flexShrink:0}} xmlns="http://www.w3.org/2000/svg"><rect x="3" y="12" width="4" height="9" rx="1" fill="var(--color-primary)"/><rect x="10" y="6" width="4" height="15" rx="1" fill="var(--color-primary)"/><rect x="17" y="3" width="4" height="18" rx="1" fill="var(--color-primary)" fillOpacity="0.7"/></svg> Cohort Comparison (vs Normative Benchmark)</h3>
                <div style={{ position: 'relative', height: '240px', background: 'rgba(0, 0, 0, 0.2)', borderRadius: '8px', padding: '10px' }}>
                  {chartsLoading ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', padding: '1rem', height: '100%' }}>
                      <div className="skeleton-box" style={{ height: '15px', width: '40%' }}></div>
                      <div style={{ display: 'flex', gap: '1rem', flex: 1, alignItems: 'flex-end' }}>
                        <div className="skeleton-box" style={{ height: '60%', flex: 1 }}></div>
                        <div className="skeleton-box" style={{ height: '90%', flex: 1 }}></div>
                      </div>
                    </div>
                  ) : !cohortComparison || (cohortComparison.user_averages.reaction_time_ms === 0 && cohortComparison.user_averages.accuracy_rate === 0) ? (
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'rgba(255, 255, 255, 0.72)', fontSize: '0.85rem', textAlign: 'center' }}>
                      <span>No user averages computed yet.</span>
                      <span style={{ fontSize: '0.75rem', marginTop: '0.25rem', color: 'rgba(255, 255, 255, 0.72)' }}>Complete sessions to compare vs normative benchmark cohort.</span>
                    </div>
                  ) : (
                    <Bar data={barChartData} options={barChartOptions} />
                  )}
                </div>
              </div>

              {/* Cognitive Radar Chart */}
              <div className="game-card" style={{ width: '100%', alignItems: 'stretch', boxSizing: 'border-box' }}>
                <h3 style={{ fontSize: '1.25rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}><svg width="16" height="16" viewBox="0 0 24 24" fill="none" style={{filter:'drop-shadow(0 0 4px rgba(var(--rgb-secondary),0.7))',flexShrink:0}} xmlns="http://www.w3.org/2000/svg"><polygon points="12,2 20,8 17,19 7,19 4,8" stroke="var(--color-secondary)" strokeWidth="1.5" fill="rgba(var(--rgb-secondary),0.1)"/><polygon points="12,6 17,10 15,16 9,16 7,10" stroke="var(--color-secondary)" strokeWidth="1" fill="rgba(var(--rgb-secondary),0.15)"/></svg> Cognitive Domain Radar Chart</h3>
                <div style={radarContainerStyle}>
                  <Radar data={radarDataEnhanced} options={customRadarOptions} />
                </div>
              </div>
            </div>

            {/* Premium Analytics row */}
            <h2 className="section-title">Premium Cognitive Analytics</h2>
            <div className="dashboard-row-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '2rem', marginBottom: '3rem' }}>
              
              {/* Multi-Session Reaction Time Trend */}
              <div className="game-card" style={{ width: '100%', alignItems: 'stretch', boxSizing: 'border-box' }}>
                <h3 style={{ fontSize: '1.2rem', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <span><svg width="14" height="14" viewBox="0 0 24 24" fill="none" style={{filter:'drop-shadow(0 0 4px rgba(0, 240, 255,0.7))',verticalAlign:'middle'}} xmlns="http://www.w3.org/2000/svg"><polyline points="2,17 8,11 13,16 22,7" stroke="#00f0ff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/><polyline points="17,7 22,7 22,12" stroke="#00f0ff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg></span> Multi-Session RT Trend
                </h3>
                <p style={{ color: 'rgba(255, 255, 255, 0.72)', fontSize: '0.8rem', margin: '0 0 1.25rem 0', lineHeight: '1.3' }}>
                  Progression of speed and EMA trend over previous active game sessions.
                </p>
                <div style={{ position: 'relative', height: '220px', background: 'rgba(0, 0, 0, 0.2)', borderRadius: '8px', padding: '10px' }}>
                  {chartsLoading ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', padding: '1rem', height: '100%' }}>
                      <div className="skeleton-box" style={{ height: '15px', width: '30%' }}></div>
                      <div className="skeleton-box" style={{ flex: 1, width: '100%' }}></div>
                    </div>
                  ) : (!sessionTrendData || sessionTrendData.labels.length === 0) ? (
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'rgba(255, 255, 255, 0.72)', fontSize: '0.8rem', textAlign: 'center' }}>
                      <span>No session history found.</span>
                      <span style={{ fontSize: '0.75rem', marginTop: '0.25rem', color: 'rgba(255, 255, 255, 0.72)' }}>Complete sessions to plot learning trends.</span>
                    </div>
                  ) : (
                    <Line data={sessionTrendData} options={sessionTrendOptions} />
                  )}
                </div>
              </div>

              {/* Per-Domain Accuracy Breakdown */}
              <div className="game-card" style={{ width: '100%', alignItems: 'stretch', boxSizing: 'border-box' }}>
                <h3 style={{ fontSize: '1.2rem', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                   <span><svg width="14" height="14" viewBox="0 0 24 24" fill="none" style={{filter:'drop-shadow(0 0 4px rgba(var(--rgb-primary),0.7))',verticalAlign:'middle'}} xmlns="http://www.w3.org/2000/svg"><circle cx="12" cy="12" r="9" stroke="var(--color-primary)" strokeWidth="1.5"/><circle cx="12" cy="12" r="5" stroke="var(--color-primary)" strokeWidth="1.5"/><circle cx="12" cy="12" r="2" fill="var(--color-primary)"/></svg></span> Per-Domain Accuracy
                </h3>
                <p style={{ color: 'rgba(255, 255, 255, 0.72)', fontSize: '0.8rem', margin: '0 0 1.25rem 0', lineHeight: '1.3' }}>
                  Average task precision and success rate percentages across cognitive domains.
                </p>
                <div style={{ position: 'relative', height: '220px', background: 'rgba(0, 0, 0, 0.2)', borderRadius: '8px', padding: '10px' }}>
                  {chartsLoading ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', padding: '1rem', height: '100%', justifyContent: 'space-around' }}>
                      <div className="skeleton-box" style={{ height: '20px', width: '70%' }}></div>
                      <div className="skeleton-box" style={{ height: '20px', width: '90%' }}></div>
                      <div className="skeleton-box" style={{ height: '20px', width: '50%' }}></div>
                      <div className="skeleton-box" style={{ height: '20px', width: '80%' }}></div>
                    </div>
                  ) : sessionHistory.length === 0 ? (
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'rgba(255, 255, 255, 0.72)', fontSize: '0.8rem', textAlign: 'center' }}>
                      <span>No domain accuracy data.</span>
                    </div>
                  ) : (
                    <Bar data={domainAccData} options={domainAccOptions} />
                  )}
                </div>
              </div>

              {/* Per-Game Score Breakdown */}
              <div className="game-card" style={{ width: '100%', alignItems: 'stretch', boxSizing: 'border-box' }}>
                <h3 style={{ fontSize: '1.2rem', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                   <span><svg width="14" height="14" viewBox="0 0 24 24" fill="none" style={{filter:'drop-shadow(0 0 4px rgba(0, 240, 255,0.8))',verticalAlign:'middle'}} xmlns="http://www.w3.org/2000/svg"><path d="M6 2h12v10a6 6 0 01-12 0V2z" fill="#00f0ff"/><path d="M5 7H2a4 4 0 004 4M19 7h3a4 4 0 01-4 4" stroke="#00f0ff" strokeWidth="1.5" strokeLinecap="round"/><line x1="12" y1="18" x2="12" y2="21" stroke="#00f0ff" strokeWidth="1.5" strokeLinecap="round"/><line x1="8" y1="21" x2="16" y2="21" stroke="#00f0ff" strokeWidth="1.5" strokeLinecap="round"/></svg></span> Per-Game Best Scores
                </h3>
                <p style={{ color: 'rgba(255, 255, 255, 0.72)', fontSize: '0.8rem', margin: '0 0 1.25rem 0', lineHeight: '1.3' }}>
                  Highest performance index achieved across specific game modules.
                </p>
                <div style={{ position: 'relative', height: '220px', background: 'rgba(0, 0, 0, 0.2)', borderRadius: '8px', padding: '10px' }}>
                  {chartsLoading ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', padding: '1rem', height: '100%', justifyContent: 'space-around' }}>
                      <div className="skeleton-box" style={{ height: '20px', width: '85%' }}></div>
                      <div className="skeleton-box" style={{ height: '20px', width: '65%' }}></div>
                      <div className="skeleton-box" style={{ height: '20px', width: '95%' }}></div>
                      <div className="skeleton-box" style={{ height: '20px', width: '45%' }}></div>
                    </div>
                  ) : (!perGameScoreData || perGameScoreData.labels.length === 0) ? (
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'rgba(255, 255, 255, 0.72)', fontSize: '0.8rem', textAlign: 'center' }}>
                      <span>No high scores recorded.</span>
                    </div>
                  ) : (
                    <Bar data={perGameScoreData} options={perGameScoreOptions} />
                  )}
                </div>
              </div>

              {/* Accuracy vs RT Scatter Plot */}
              <div className="game-card" style={{ width: '100%', alignItems: 'stretch', boxSizing: 'border-box' }}>
                <h3 style={{ fontSize: '1.2rem', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <span><svg width="14" height="14" viewBox="0 0 24 24" fill="none" style={{filter:'drop-shadow(0 0 4px rgba(0, 240, 255,0.8))',verticalAlign:'middle'}} xmlns="http://www.w3.org/2000/svg"><polygon points="12,2 15,9 22,9 16,14 18,21 12,17 6,21 8,14 2,9 9,9" fill="#00f0ff"/></svg></span> Reaction Time vs Accuracy
                </h3>
                <p style={{ color: 'rgba(255, 255, 255, 0.72)', fontSize: '0.8rem', margin: '0 0 1.25rem 0', lineHeight: '1.3' }}>
                  Execution speed mapped against success rate for the current session.
                </p>
                <div style={{ position: 'relative', height: '220px', background: 'rgba(0, 0, 0, 0.2)', borderRadius: '8px', padding: '10px' }}>
                  {chartsLoading ? (
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'rgba(255, 255, 255, 0.72)' }}>
                      Loading scatter distribution...
                    </div>
                  ) : latestSessionMetrics.length === 0 ? (
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'rgba(255, 255, 255, 0.72)', fontSize: '0.8rem', textAlign: 'center' }}>
                      <span>No metrics in current session.</span>
                      <span style={{ fontSize: '0.75rem', marginTop: '0.25rem', color: 'rgba(255, 255, 255, 0.72)' }}>Complete a training round to populate.</span>
                    </div>
                  ) : (
                    <Scatter data={scatterData} options={scatterOptions} />
                  )}
                </div>
              </div>

            </div>

            {/* Bottom Row: Behavioral Insights and Recommendations */}
            <div className="dashboard-row-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem', marginBottom: '3rem' }}>
              
              {/* Cognitive Profile Card & Behavioral Insights */}
              <div className="game-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', boxSizing: 'border-box' }}>
                <div>
                  <h3 style={{ fontSize: '1.25rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}><svg width="16" height="16" viewBox="0 0 24 24" fill="none" style={{filter:'drop-shadow(0 0 4px rgba(var(--rgb-primary),0.6))',flexShrink:0}} xmlns="http://www.w3.org/2000/svg"><circle cx="12" cy="8" r="4" fill="var(--color-primary)"/><path d="M4 20c0-4 3.582-7 8-7s8 3 8 7" stroke="var(--color-primary)" strokeWidth="2" strokeLinecap="round"/></svg> Classifier Profile &amp; Behavioral Insights</h3>
                  <div style={{ textAlign: 'center', padding: '1rem 0 1.5rem 0', borderBottom: '1px solid rgba(255, 255, 255, 0.05)' }}>
                    <div style={{ fontSize: '0.85rem', color: 'rgba(255, 255, 255, 0.72)' }}>Your Cognitive Playstyle</div>
                    <div style={{
                      display: 'inline-block',
                      padding: '0.5rem 1.5rem',
                      borderRadius: '9999px',
                      background: 'rgba(var(--rgb-primary), 0.15)',
                      border: '1px solid rgba(var(--rgb-primary), 0.3)',
                      color: 'var(--color-primary)',
                      fontWeight: 'bold',
                      marginTop: '0.5rem',
                      fontSize: '1.3rem'
                    }}>
                      {cognitiveProfile ? cognitiveProfile.archetype : 'Assessing...'}
                    </div>
                    <div style={{ fontSize: '0.8rem', color: 'rgba(255, 255, 255, 0.72)', marginTop: '0.4rem', fontWeight: '500' }}>
                      AI Prediction Confidence: {cognitiveProfile ? Math.round(cognitiveProfile.confidence_score * 100) : 0}%
                    </div>
                  </div>

                  {/* Behavioral Analytics Insight Alerts */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginTop: '1.25rem' }}>
                    <div style={{ fontSize: '0.8rem', color: 'rgba(255, 255, 255, 0.72)', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: 'bold', marginBottom: '-0.25rem' }}>Latest Session Insights</div>
                    {lastGameStats && lastGameStats.hesitation_ms >= 800 && lastGameStats.accuracy >= 0.85 && (
                      <div style={{ 
                        background: 'rgba(0, 240, 255, 0.08)', 
                        border: '1px solid rgba(0, 240, 255, 0.25)', 
                        padding: '0.85rem', 
                        borderRadius: '8px', 
                        color: '#00f0ff', 
                        fontSize: '0.825rem',
                        textAlign: 'left',
                        boxShadow: '0 0 10px rgba(0, 240, 255, 0.15)',
                        lineHeight: '1.4'
                      }}>
                        <strong>⚡ Methodical Assessment:</strong> Exhibits careful & accurate planning, prioritizing low-error execution over speed.
                      </div>
                    )}
                    {lastGameStats && lastGameStats.spam_click_count >= 3 && (
                      <div style={{ 
                        background: 'rgba(0, 240, 255, 0.08)', 
                        border: '1px solid rgba(0, 240, 255, 0.25)', 
                        padding: '0.85rem', 
                        borderRadius: '8px', 
                        color: '#00f0ff', 
                        fontSize: '0.825rem',
                        textAlign: 'left',
                        boxShadow: '0 0 10px rgba(0, 240, 255, 0.15)',
                        lineHeight: '1.4'
                      }}>
                        <strong><svg width="16" height="16" viewBox="0 0 24 24" fill="none" style={{filter:'drop-shadow(0 0 5px rgba(0, 240, 255,0.8))', verticalAlign:'text-bottom', marginRight:'4px'}} xmlns="http://www.w3.org/2000/svg"><path d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" stroke="#00f0ff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg> Frustration Alert:</strong> Impulsive Task Friction Identified in your latest session. Real-time kinetic feedback indicates panic-driven or non-target execution behaviors.
                      </div>
                    )}
                    {(!lastGameStats || (lastGameStats.hesitation_ms < 800 && lastGameStats.spam_click_count < 3)) && (
                      <div style={{ fontSize: '0.825rem', color: 'rgba(255, 255, 255, 0.72)', textAlign: 'center', padding: '1rem 0' }}>
                        No acute behavioral anomalies registered in current session. Play modules to stream live telemetry.
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Skill Diagnostics & Recommendations */}
              <div className="game-card" style={{ justifyContent: 'space-between', boxSizing: 'border-box' }}>
                <div>
                  <h3 style={{ fontSize: '1.25rem', marginBottom: '1rem' }}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{verticalAlign: "middle", marginRight: "8px"}}><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg> Diagnostic Report</h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                    <div style={{ background: 'rgba(0, 240, 255, 0.1)', border: '1px solid rgba(0, 240, 255, 0.2)', padding: '0.75rem', borderRadius: '8px' }}>
                      <span style={{ fontWeight: 'bold', color: '#00f0ff', fontSize: '0.85rem' }}><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{verticalAlign: "middle", marginRight: "4px"}}><path d="M22 11.08V12a10 10 0 11-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg> SKILL STRENGTH:</span>
                      <p style={{ margin: '0.25rem 0 0 0', fontSize: '0.85rem', color: '#ffffff' }}>
                        {skills.reflexes_and_focus >= 70 ? 'Rapid Visuomotor Attentional Focus. High reflexive reaction times and rapid target selection.' : 'Standard motor control latency. Stabilizing baseline performance.'}
                      </p>
                    </div>
                    <div style={{ background: 'rgba(0, 240, 255, 0.1)', border: '1px solid rgba(0, 240, 255, 0.2)', padding: '0.75rem', borderRadius: '8px' }}>
                      <span style={{ fontWeight: 'bold', color: '#00f0ff', fontSize: '0.85rem' }}><svg width="16" height="16" viewBox="0 0 24 24" fill="none" style={{filter:'drop-shadow(0 0 5px rgba(0, 240, 255,0.8))', verticalAlign:'text-bottom', marginRight:'4px'}} xmlns="http://www.w3.org/2000/svg"><path d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" stroke="#00f0ff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg> SKILL WEAKNESS:</span>
                      <p style={{ margin: '0.25rem 0 0 0', fontSize: '0.85rem', color: '#ffffff' }}>
                        {skills.spatial_visual_memory < 70 ? 'Short-Term Spatial sequence recall vigilance can be optimized under distractor noise.' : 'Working Memory retention logic is currently your secondary optimization track.'}
                      </p>
                    </div>
                  </div>
                </div>

                <div style={{ borderTop: '1px solid rgba(255, 255, 255,0.05)', paddingTop: '1rem', marginTop: '1rem' }}>
                  <div style={{ fontSize: '0.8rem', color: 'rgba(255, 255, 255, 0.72)', textTransform: 'uppercase', fontWeight: 'bold' }}><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{verticalAlign: "middle", marginRight: "6px"}}><path d="M9 21h6"/><path d="M10 21v-2a4 4 0 01-4-4 7 7 0 1112 0 4 4 0 01-4 4v2"/></svg> Personalized Adviser Recommendation</div>
                  {isMobile && (
                    <div style={{ fontSize: '0.8rem', color: '#00f0ff', margin: '0.4rem 0', lineHeight: '1.4' }}>
                      💡 <strong>Go to Desktop to unlock potential:</strong> Standardized benchmarks require PC precision.
                    </div>
                  )}
                  <button 
                    onClick={() => {
                      if (isMobile) {
                        if (onRequireDesktop) onRequireDesktop(rec?.game || prescribedGame);
                        return;
                      }
                      setActiveGame && setActiveGame(prescribedGame);
                    }} 
                    style={{ width: '100%', padding: '0.75rem', marginTop: '0.5rem', background: 'linear-gradient(90deg, var(--color-secondary), #00f0ff)', color: 'white', border: 'none', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer' }}
                  >
                    {isMobile ? `🖥️ Go to Desktop to Play ${rec?.game || prescribedGame}` : `▶ Start Recommended Training: ${rec.game}`}
                  </button>
                  <p style={{ margin: '0.5rem 0 0 0', fontSize: '0.85rem', color: 'rgba(255, 255, 255, 0.72)' }}>
                    {rec.reason}. Launch module to {rec.action}.
                  </p>
                </div>
              </div>

              {/* Archetype Progression Timeline Card (Option 3) */}
              <div className="game-card" style={{ display: 'flex', flexDirection: 'column', boxSizing: 'border-box', minHeight: '320px', justifyContent: 'flex-start' }}>
                <h3 style={{ fontSize: '1.25rem', marginBottom: '1rem' }}>Archetype Progression Timeline</h3>
                
                {chartsLoading ? (
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'rgba(255, 255, 255, 0.72)' }}>
                    Loading progression timeline...
                  </div>
                ) : archetypeHistory.length === 0 ? (
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'rgba(255, 255, 255, 0.72)', fontSize: '0.85rem', textAlign: 'center', padding: '1rem', flex: 1 }}>
                    <span>No historical progression logs recorded.</span>
                    <span style={{ fontSize: '0.75rem', marginTop: '0.25rem', color: 'rgba(255, 255, 255, 0.72)' }}>Complete adaptive training sessions to trace profile progression.</span>
                  </div>
                ) : (
                  <div style={{ 
                    display: 'flex', 
                    flexDirection: 'column', 
                    gap: '1.25rem', 
                    maxHeight: '260px', 
                    overflowY: 'auto', 
                    paddingRight: '0.5rem',
                    textAlign: 'left',
                    flex: 1
                  }}>
                    {archetypeHistory.map((item, idx) => {
                      // Color mapping for archetypes
                      let badgeColor = 'rgba(var(--rgb-secondary), 0.15)'; // purple
                      let textColor = '#00f0ff';
                      let borderColor = 'rgba(var(--rgb-secondary), 0.3)';

                      if (item.archetype_name === 'Advanced') {
                        badgeColor = 'rgba(0, 240, 255, 0.15)'; // green
                        textColor = '#00f0ff';
                        borderColor = 'rgba(0, 240, 255, 0.3)';
                      } else if (item.archetype_name === 'Beginner') {
                        badgeColor = 'rgba(0, 240, 255, 0.15)'; // red
                        textColor = '#00f0ff';
                        borderColor = 'rgba(0, 240, 255, 0.3)';
                      } else if (item.archetype_name === 'Standard') {
                        badgeColor = 'rgba(var(--rgb-primary), 0.15)'; // blue
                        textColor = 'var(--color-primary)';
                        borderColor = 'rgba(var(--rgb-primary), 0.3)';
                      }

                      return (
                        <div key={item.id} style={{ display: 'flex', gap: '0.75rem', position: 'relative' }}>
                          {/* Timeline vertical connector line */}
                          {idx < archetypeHistory.length - 1 && (
                            <div style={{
                              position: 'absolute',
                              left: '9px',
                              top: '20px',
                              bottom: '-25px',
                              width: '2px',
                              background: 'rgba(255, 255, 255, 0.08)'
                            }} />
                          )}

                          {/* Dot indicator */}
                          <div style={{
                            width: '8px',
                            height: '8px',
                            borderRadius: '50%',
                            background: textColor,
                            marginTop: '6px',
                            boxShadow: `0 0 8px ${textColor}`,
                            flexShrink: 0,
                            marginLeft: '5px'
                          }} />

                          {/* Content block */}
                          <div style={{ flex: 1 }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                              <span style={{ 
                                display: 'inline-block',
                                padding: '0.15rem 0.5rem',
                                borderRadius: '4px',
                                background: badgeColor,
                                border: `1.5px solid ${borderColor}`,
                                color: textColor,
                                fontSize: '0.725rem',
                                fontWeight: 'bold'
                              }}>
                                {item.archetype_name}
                              </span>
                              <span style={{ fontSize: '0.675rem', color: 'rgba(255, 255, 255, 0.72)' }}>
                                {item.timestamp ? item.timestamp.split(' ')[0] : ''}
                              </span>
                            </div>
                            <div style={{ fontSize: '0.8rem', color: '#ffffff', marginTop: '0.25rem' }}>
                              Played <strong style={{ color: '#ffffff' }}>{item.game_type}</strong> (Session {item.session_id})
                            </div>
                            <div style={{ fontSize: '0.7rem', color: 'rgba(255, 255, 255, 0.72)' }}>
                              Model Confidence: {Math.round(item.confidence_score * 100)}%
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
        </>
      ) : (
        <div style={{ animation: 'fadeIn 0.3s ease-out', maxWidth: '1440px', margin: '0 auto' }}>
          {/* Header Banner - Compact, Academic, Publication-Ready */}
          <div style={{ 
            background: 'linear-gradient(150deg, rgba(11, 15, 25, 0.96), rgba(11, 15, 25, 0.88))', 
            borderRadius: '14px', 
            border: '1px solid rgba(0, 240, 255, 0.28)', 
            padding: '1.25rem 1.75rem', 
            marginBottom: '1.25rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '1rem',
            boxShadow: '0 8px 30px rgba(0, 0, 0, 0.5)'
          }}>
            <div>
              <h1 style={{ fontSize: '1.85rem', fontWeight: '800', margin: 0, color: '#ffffff', letterSpacing: '0.02em', display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                <span style={{ color: '#00f0ff' }}>📊</span> Research Cohort Analytics
              </h1>
              <p style={{ color: 'rgba(255, 255, 255, 0.72)', fontSize: '0.9rem', margin: '0.35rem 0 0 0' }}>
                Empirical cross-sectional telemetry, pre/post intervention deltas, and demographic distributions across study participants.
              </p>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
              <span style={{ 
                background: 'rgba(0, 240, 255, 0.12)', 
                border: '1px solid rgba(0, 240, 255, 0.3)', 
                color: '#00f0ff', 
                fontSize: '0.75rem', 
                fontWeight: '700', 
                padding: '0.35rem 0.75rem', 
                borderRadius: '6px',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.4rem'
              }}>
                <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#00f0ff', boxShadow: '0 0 6px #00f0ff' }}></span>
                Cloud DB Synchronized
              </span>
              <span style={{ 
                background: 'rgba(0, 240, 255, 0.12)', 
                border: '1px solid rgba(0, 240, 255, 0.3)', 
                color: '#00f0ff', 
                fontSize: '0.75rem', 
                fontWeight: '700', 
                padding: '0.35rem 0.75rem', 
                borderRadius: '6px'
              }}>
                {cohortMetrics.cohortSizeText}
              </span>
              <button
                type="button"
                onClick={() => setShowIsoModal(true)}
                style={{
                  background: 'rgba(0, 240, 255, 0.14)',
                  border: '1px solid rgba(0, 240, 255, 0.4)',
                  color: '#00f0ff',
                  fontSize: '0.75rem',
                  fontWeight: '700',
                  padding: '0.35rem 0.75rem',
                  borderRadius: '6px',
                  cursor: 'pointer'
                }}
              >
                Evaluate System (ISO 25010)
              </button>
            </div>
          </div>
          
          {cohortLoading ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem' }}>
                {[1, 2, 3, 4].map(i => (
                  <div key={i} className="skeleton-box" style={{ height: '90px', borderRadius: '12px' }}></div>
                ))}
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1.15fr 1fr', gap: '1.25rem' }}>
                <div className="skeleton-box" style={{ height: '360px', borderRadius: '14px' }}></div>
                <div className="skeleton-box" style={{ height: '360px', borderRadius: '14px' }}></div>
              </div>
            </div>
          ) : cohortData ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              
              {/* Row 1: 4 High-Density KPI Cards (No Waste Space) */}
              <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr 1fr' : 'repeat(4, 1fr)', gap: '1rem' }}>
                <div style={{ 
                  background: 'linear-gradient(135deg, rgba(0, 240, 255, 0.12) 0%, rgba(11, 15, 25, 0.75) 100%)', 
                  border: '1px solid rgba(0, 240, 255, 0.32)', 
                  borderRadius: '12px', 
                  padding: '0.9rem 1.15rem',
                  boxShadow: '0 4px 15px rgba(0, 0, 0,0.3)'
                }}>
                  <div style={{ color: 'rgba(255, 255, 255, 0.72)', fontSize: '0.72rem', textTransform: 'uppercase', fontWeight: '700', letterSpacing: '0.04em' }}>
                    Total Participants
                  </div>
                  <div style={{ color: '#00f0ff', fontSize: '2.1rem', fontWeight: '800', lineHeight: 1.1, marginTop: '0.2rem' }}>
                    {cohortData.total_participants}
                  </div>
                  <div style={{ color: 'rgba(255, 255, 255, 0.72)', fontSize: '0.72rem', marginTop: '0.2rem' }}>Registered Study Sample</div>
                </div>

                <div style={{ 
                  background: 'linear-gradient(135deg, rgba(0, 240, 255, 0.12) 0%, rgba(11, 15, 25, 0.75) 100%)', 
                  border: '1px solid rgba(0, 240, 255, 0.32)', 
                  borderRadius: '12px', 
                  padding: '0.9rem 1.15rem',
                  boxShadow: '0 4px 15px rgba(0, 0, 0,0.3)'
                }}>
                  <div style={{ color: 'rgba(255, 255, 255, 0.72)', fontSize: '0.72rem', textTransform: 'uppercase', fontWeight: '700', letterSpacing: '0.04em' }}>
                    Pre-Tests Completed
                  </div>
                  <div style={{ color: '#00f0ff', fontSize: '2.1rem', fontWeight: '800', lineHeight: 1.1, marginTop: '0.2rem' }}>
                    {cohortData.pre_test_count}
                  </div>
                  <div style={{ color: 'rgba(255, 255, 255, 0.72)', fontSize: '0.72rem', marginTop: '0.2rem' }}>Baseline Diagnostic Battery</div>
                </div>

                <div style={{ 
                  background: 'linear-gradient(135deg, rgba(0, 240, 255, 0.12) 0%, rgba(11, 15, 25, 0.75) 100%)', 
                  border: '1px solid rgba(0, 240, 255, 0.32)', 
                  borderRadius: '12px', 
                  padding: '0.9rem 1.15rem',
                  boxShadow: '0 4px 15px rgba(0, 0, 0,0.3)'
                }}>
                  <div style={{ color: 'rgba(255, 255, 255, 0.72)', fontSize: '0.72rem', textTransform: 'uppercase', fontWeight: '700', letterSpacing: '0.04em' }}>
                    Post-Tests Completed
                  </div>
                  <div style={{ color: '#00f0ff', fontSize: '2.1rem', fontWeight: '800', lineHeight: 1.1, marginTop: '0.2rem' }}>
                    {cohortData.post_test_count}
                  </div>
                  <div style={{ color: 'rgba(255, 255, 255, 0.72)', fontSize: '0.72rem', marginTop: '0.2rem' }}>Intervention Evaluated</div>
                </div>

                <div style={{ 
                  background: 'linear-gradient(135deg, rgba(0, 240, 255, 0.12) 0%, rgba(11, 15, 25, 0.75) 100%)', 
                  border: '1px solid rgba(0, 240, 255, 0.32)', 
                  borderRadius: '12px', 
                  padding: '0.9rem 1.15rem',
                  boxShadow: '0 4px 15px rgba(0, 0, 0,0.3)'
                }}>
                  <div style={{ color: 'rgba(255, 255, 255, 0.72)', fontSize: '0.72rem', textTransform: 'uppercase', fontWeight: '700', letterSpacing: '0.04em' }}>
                    Mean Cohort Shift
                  </div>
                  <div style={{ color: '#00f0ff', fontSize: '2.1rem', fontWeight: '800', lineHeight: 1.1, marginTop: '0.2rem' }}>
                    {cohortMetrics.meanShiftText}
                  </div>
                  <div style={{ color: cohortMetrics.meanShiftSubtitleColor, fontSize: '0.72rem', marginTop: '0.2rem', fontWeight: '700' }}>
                    {cohortMetrics.meanShiftSubtitle}
                  </div>
                </div>
              </div>
              
              {/* Row 2: 2-Column Balanced Grid (Fits in Single Screen View) */}
              <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1.18fr 1fr', gap: '1.25rem', alignItems: 'stretch' }}>
                
                {/* Column A: Overall System Effectiveness Table */}
                <div style={{
                  background: 'linear-gradient(150deg, rgba(11, 15, 25, 0.96), rgba(11, 15, 25, 0.88))',
                  borderRadius: '14px',
                  border: '1px solid rgba(0, 240, 255, 0.28)',
                  padding: '1.25rem 1.5rem',
                  boxShadow: '0 8px 30px rgba(0, 0, 0, 0.5)',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between'
                }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
                      <h3 style={{ fontSize: '1.1rem', fontWeight: '800', color: '#ffffff', margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <span style={{ color: '#00f0ff' }}>📈</span> Overall System Effectiveness
                      </h3>
                      <span style={{ 
                        background: 'rgba(0, 240, 255, 0.15)', 
                        border: '1px solid rgba(0, 240, 255, 0.35)', 
                        color: '#00f0ff', 
                        fontSize: '0.74rem', 
                        fontWeight: '800', 
                        padding: '0.22rem 0.65rem', 
                        borderRadius: '5px' 
                      }}>
                        Pre vs Post Intervention
                      </span>
                    </div>

                    <div style={{ width: '100%', overflowX: 'auto' }}>
                      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.86rem' }}>
                        <thead>
                          <tr style={{ borderBottom: '1px solid rgba(255, 255, 255,0.1)', color: 'rgba(255, 255, 255, 0.72)', fontSize: '0.74rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                            <th style={{ textAlign: 'left', paddingBottom: '0.65rem' }}>Cognitive Domain</th>
                            <th style={{ textAlign: 'center', paddingBottom: '0.65rem' }}>Baseline</th>
                            <th style={{ textAlign: 'center', paddingBottom: '0.65rem' }}>Post-Test</th>
                            <th style={{ textAlign: 'right', paddingBottom: '0.65rem' }}>Net Delta</th>
                          </tr>
                        </thead>
                        <tbody>
                          {[
                            { key: 'sv', label: 'Spatial-Visual Memory', color: '#00f0ff' },
                            { key: 'lm', label: 'Logical-Mathematical', color: '#00f0ff' },
                            { key: 'at', label: 'Reflexes & Focus', color: '#00f0ff' },
                            { key: 'ex', label: 'Executive Strategy', color: '#00f0ff' },
                            { key: 'overall', label: 'Overall Cognitive Index', color: '#ffffff' }
                          ].map((d) => {
                            const pre = cohortData.avg_pre_scores[d.key] || 0;
                            const post = cohortData.avg_post_scores[d.key] || 0;
                            const hasBoth = cohortData.pre_test_count > 0 && cohortData.post_test_count > 0;
                            const deltaNum = post - pre;
                            const delta = deltaNum.toFixed(2);
                            const isOverall = d.key === 'overall';
                            return (
                              <tr key={d.key} style={{ 
                                borderBottom: isOverall ? 'none' : '1px solid rgba(255, 255, 255,0.05)',
                                background: isOverall ? 'rgba(0, 240, 255, 0.08)' : 'transparent',
                                fontWeight: isOverall ? '800' : 'normal'
                              }}>
                                <td style={{ padding: '0.75rem 0.4rem', color: d.color }}>
                                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                                    <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: d.color, flexShrink: 0 }}></span>
                                    <span>{d.label}</span>
                                  </div>
                                </td>
                                <td style={{ textAlign: 'center', padding: '0.75rem 0.4rem', color: 'rgba(255, 255, 255, 0.72)' }}>
                                  {cohortData.pre_test_count > 0 ? `${pre}%` : '—'}
                                </td>
                                <td style={{ textAlign: 'center', padding: '0.75rem 0.4rem', color: '#ffffff', fontWeight: '700' }}>
                                  {cohortData.post_test_count > 0 ? `${post}%` : '—'}
                                </td>
                                <td style={{ textAlign: 'right', padding: '0.75rem 0.4rem', color: !hasBoth ? 'rgba(255, 255, 255, 0.72)' : (deltaNum >= 0 ? '#00f0ff' : '#00f0ff'), fontWeight: '800' }}>
                                  {!hasBoth ? '—' : (deltaNum > 0 ? `+${delta}% ↗` : `${delta}%`)}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  <div style={{ marginTop: '0.85rem', paddingTop: '0.65rem', borderTop: '1px solid rgba(255, 255, 255, 0.06)', display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'rgba(255, 255, 255, 0.72)' }}>
                    <span>Baseline Sample: {cohortData.pre_test_count} evaluations</span>
                    <span>Post-Intervention Sample: {cohortData.post_test_count} evaluations</span>
                  </div>
                </div>

                {/* Column B: Accessibility Demographics & Statistical Validation */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', justifyContent: 'space-between' }}>
                  
                  {/* Card B1: PWD Cohort Distribution */}
                  <div style={{
                    background: 'linear-gradient(150deg, rgba(11, 15, 25, 0.96), rgba(11, 15, 25, 0.88))',
                    borderRadius: '14px',
                    border: '1px solid rgba(0, 240, 255, 0.28)',
                    padding: '1.15rem 1.35rem',
                    boxShadow: '0 8px 30px rgba(0, 0, 0, 0.5)'
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
                      <h3 style={{ fontSize: '1.05rem', fontWeight: '800', color: '#ffffff', margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <span style={{ color: '#00f0ff' }}>♿</span> Inclusivity & Accessibility
                      </h3>
                      <span style={{ color: 'rgba(255, 255, 255, 0.72)', fontSize: '0.72rem' }}>ISO 25010 Usability</span>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.55rem' }}>
                      {Object.entries(cohortData.pwd_distribution).map(([status, count]) => {
                        const total = cohortData.total_participants || 1;
                        const pct = ((count / total) * 100).toFixed(1);
                        return (
                          <div key={status} style={{
                            background: 'rgba(255, 255, 255, 0.04)',
                            border: '1px solid rgba(255, 255, 255, 0.08)',
                            borderRadius: '8px',
                            padding: '0.55rem 0.75rem'
                          }}>
                            <div style={{ fontSize: '0.72rem', color: 'rgba(255, 255, 255, 0.72)', textTransform: 'capitalize', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                              {status === 'None' ? 'Standard (No Impairment)' : status}
                            </div>
                            <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.35rem', marginTop: '0.2rem' }}>
                              <span style={{ fontSize: '1.35rem', fontWeight: '800', color: '#ffffff' }}>{count}</span>
                              <span style={{ fontSize: '0.72rem', color: 'rgba(255, 255, 255, 0.72)' }}>({pct}%)</span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Card B2: Empirical Statistical Validation HUD */}
                  <div style={{
                    background: 'linear-gradient(150deg, rgba(11, 15, 25, 0.96), rgba(11, 15, 25, 0.88))',
                    borderRadius: '14px',
                    border: '1px solid rgba(0, 240, 255, 0.3)',
                    padding: '1.15rem 1.35rem',
                    boxShadow: '0 8px 30px rgba(0, 0, 0, 0.5)'
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
                      <h3 style={{ fontSize: '1.05rem', fontWeight: '800', color: '#ffffff', margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <span style={{ color: '#00f0ff' }}>🧪</span> Empirical Statistical Validation
                      </h3>
                      <span style={{ color: cohortMetrics.confidenceColor, fontSize: '0.72rem', fontWeight: '700' }}>
                        {cohortMetrics.confidenceText}
                      </span>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '0.45rem' }}>
                      <div style={{ background: 'rgba(255, 255, 255,0.04)', padding: '0.55rem 0.4rem', borderRadius: '8px', textAlign: 'center' }}>
                        <div style={{ color: 'rgba(255, 255, 255, 0.72)', fontSize: '0.65rem', textTransform: 'uppercase', fontWeight: '700' }}>Sample Power</div>
                        <div style={{ color: '#00f0ff', fontSize: '1.1rem', fontWeight: '800', marginTop: '0.2rem' }}>{cohortMetrics.pairedSampleText}</div>
                      </div>
                      <div style={{ background: 'rgba(255, 255, 255,0.04)', padding: '0.55rem 0.4rem', borderRadius: '8px', textAlign: 'center' }}>
                        <div style={{ color: 'rgba(255, 255, 255, 0.72)', fontSize: '0.65rem', textTransform: 'uppercase', fontWeight: '700' }}>Paired t-Test</div>
                        <div style={{ color: cohortMetrics.pValueColor, fontSize: '1.1rem', fontWeight: '800', marginTop: '0.2rem' }}>{cohortMetrics.pValueText}</div>
                      </div>
                      <div style={{ background: 'rgba(255, 255, 255,0.04)', padding: '0.55rem 0.4rem', borderRadius: '8px', textAlign: 'center' }}>
                        <div style={{ color: 'rgba(255, 255, 255, 0.72)', fontSize: '0.65rem', textTransform: 'uppercase', fontWeight: '700' }}>Effect Size</div>
                        <div style={{ color: cohortMetrics.effectSizeColor, fontSize: '1.1rem', fontWeight: '800', marginTop: '0.2rem' }}>{cohortMetrics.effectSizeText}</div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setShowIsoModal(true)}
                        style={{
                          background: 'rgba(0, 240, 255, 0.08)',
                          border: '1px solid rgba(0, 240, 255, 0.25)',
                          padding: '0.55rem 0.4rem',
                          borderRadius: '8px',
                          textAlign: 'center',
                          cursor: 'pointer'
                        }}
                      >
                        <div style={{ color: 'rgba(255, 255, 255, 0.72)', fontSize: '0.65rem', textTransform: 'uppercase', fontWeight: '700' }}>ISO 25010</div>
                        <div style={{ color: cohortMetrics.isoScoreColor, fontSize: '1.1rem', fontWeight: '800', marginTop: '0.2rem' }}>{cohortMetrics.isoScoreText}</div>
                      </button>
                    </div>
                  </div>

                </div>

              </div>

            </div>
          ) : (
            <div style={{ textAlign: 'center', color: '#00f0ff', padding: '2rem' }}>Failed to load cohort data.</div>
          )}
        </div>
      )}
      <IsoEvaluationModal
        isOpen={showIsoModal}
        onClose={() => setShowIsoModal(false)}
        onSubmitted={fetchCohortData}
      />
    </div>
  );
}
