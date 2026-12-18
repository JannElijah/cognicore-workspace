import { API_BASE } from './utils/apiClient.js';
import React, { useState, useEffect, useRef, useCallback, Suspense, lazy, useMemo } from 'react';
import GameIcon from './components/GameIcon';
import {
  Chart as ChartJS,
  RadialLinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  ScatterController
} from 'chart.js';
import { Radar, Line, Bar, Scatter } from 'react-chartjs-2';

import LiveDdaHud from './components/LiveDdaHud';
import ErrorBoundary from './components/ErrorBoundary';
import useCogniStore from './store/useCogniStore';
import useApiInterceptor from './hooks/useApiInterceptor';
import { supabase } from './utils/supabaseClient';
import {
  clearLegacyLocalAuth,
  clearSessionAuth,
  getStoredToken,
  getStoredUser,
  setStoredToken,
  setStoredUser,
} from './utils/authSession.js';
import Shop from './components/Shop';
import RewardModal from './components/RewardModal';
import LeaderboardModal from './components/LeaderboardModal';
import ProfileModal from './components/ProfileModal';
import DailyRewardModal from './components/DailyRewardModal';
import AchievementToast from './components/AchievementToast';
import PretestResults from './components/PretestResults';
import PostTestResults from './components/PostTestResults';
import SeizureDisclaimerModal from './components/SeizureDisclaimerModal';
import AccessibilityMenu from './components/AccessibilityMenu';
import LoginFlow from './components/LoginFlow';
import AssessmentFlow from './components/AssessmentFlow';
import AdminDashboard from './components/AdminDashboard';
import Dashboard from './components/Dashboard';
import CyberDashboard from './components/CyberDashboard';
import KnowledgeBase from './components/KnowledgeBase';
import AppNavigation from './components/AppNavigation';
import HoverTooltip from './components/HoverTooltip';
import GameRenderer from './components/GameRenderer';
import useDeviceDetect from './hooks/useDeviceDetect';
import DesktopRequiredModal from './components/DesktopRequiredModal';

import { audioDda } from './utils/audioSynth';
import audioEngine from './utils/audioEngine';


// Register Chart.js modules
ChartJS.register(
  RadialLinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  ScatterController
);

ChartJS.defaults.color = 'rgba(255, 255, 255, 0.72)';
ChartJS.defaults.font.family = 'system-ui, -apple-system, sans-serif';
ChartJS.defaults.plugins.tooltip.backgroundColor = 'rgba(11, 15, 25, 0.95)';
ChartJS.defaults.plugins.tooltip.titleColor = '#ffffff';
ChartJS.defaults.plugins.tooltip.bodyColor = '#ffffff';
ChartJS.defaults.plugins.tooltip.borderColor = 'rgba(0, 240, 255, 0.35)';
ChartJS.defaults.plugins.tooltip.borderWidth = 1;
ChartJS.defaults.plugins.tooltip.padding = 12;
ChartJS.defaults.plugins.tooltip.cornerRadius = 8;
ChartJS.defaults.plugins.tooltip.displayColors = true;
ChartJS.defaults.plugins.tooltip.boxPadding = 6;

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

const SvgLauncherIcon = ({ name, style }) => {
  const defaultStyle = { filter: 'drop-shadow(0 0 5px rgba(255, 255, 255,0.5))', flexShrink: 0, ...style };
  
  if (name === 'timed') {
    return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={defaultStyle}><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>;
  } else if (name === 'zen') {
    return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={defaultStyle}><circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M1 12h2M21 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4"/></svg>;
  } else if (name === 'survival') {
    return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={defaultStyle}><path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z"/></svg>;
  } else if (name === 'target') {
    return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={defaultStyle}><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></svg>;
  } else if (name === 'time_attack') {
    return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={defaultStyle}><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>;
  } else if (name === 'endurance') {
    return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={defaultStyle}><rect x="1" y="6" width="18" height="12" rx="2" ry="2"/><line x1="23" y1="13" x2="23" y2="11"/><line x1="6" y1="10" x2="6" y2="14"/><line x1="10" y1="10" x2="10" y2="14"/><line x1="14" y1="10" x2="14" y2="14"/></svg>;
  } else if (name === 'start') {
    return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={defaultStyle}><path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z"/></svg>;
  }
  return null;
};

const OfflineCacheWarningBanner = ({ isVisible, onClose }) => {
  if (!isVisible) return null;
  return (
    <div style={{
      position: 'fixed', top: '1.5rem', left: '50%', transform: 'translateX(-50%)',
      zIndex: 99999, background: 'rgba(11, 15, 25, 0.96)', border: '2px solid #00f0ff',
      borderRadius: '16px', padding: '1rem 1.5rem', display: 'flex', alignItems: 'center', gap: '1rem',
      boxShadow: '0 0 30px rgba(0, 240, 255, 0.5), 0 20px 40px rgba(0, 0, 0,0.4)',
      backdropFilter: 'blur(12px)', animation: 'achieveSlideIn 0.6s cubic-bezier(0.34, 1.56, 0.64, 1) forwards'
    }}>
      <div style={{ fontSize: '1.8rem', animation: 'achievePulse 2s infinite' }} aria-hidden="true">!</div>
      <div>
        <div style={{ color: '#ffffff', fontSize: '1.05rem', fontWeight: 'bold' }}>Offline Storage Full!</div>
        <div style={{ color: '#ffffff', fontSize: '0.85rem', marginTop: '0.2rem' }}>
          Please reconnect to Wi-Fi. Further gameplay telemetry cannot be saved.
        </div>
      </div>
      <button onClick={onClose} style={{
        background: 'rgba(255, 255, 255,0.2)', border: 'none', color: '#ffffff', 
        borderRadius: '8px', padding: '0.5rem', cursor: 'pointer', marginLeft: '0.5rem'
      }}>Close</button>
    </div>
  );
};

import { DOMAIN_INFO, DOMAIN_THEMES, DOMAINS_LIST, COGNITIVE_QUESTIONS, DOMAIN_LABELS } from './utils/constants.jsx';

export default function App() {
  const { user: storeUser, coins, totalXp, inventory, fetchInventory } = useCogniStore();
  const currentLevel = totalXp ? Math.floor(totalXp / 500) + 1 : 1;
  const currentLevelXp = totalXp ? totalXp % 500 : 0;
  const xpPercent = Math.floor((currentLevelXp / 500) * 100);
  const [activeGame, setActiveGame] = useState(null);
  const [selectedGameMode, setSelectedGameMode] = useState('timed');
  const [pendingGameToLaunch, setPendingGameToLaunch] = useState(null);
  const [hoveredMode, setHoveredMode] = useState(null);

  const [appBooting, setAppBooting] = useState(true);
  const [serverOnline, setServerOnline] = useState(true);
  const [offlineCacheFullWarning, setOfflineCacheFullWarning] = useState(false);

  useEffect(() => {
    // Fake boot sequence for presentation polish
    const timer = setTimeout(() => {
      setAppBooting(false);
    }, 1500);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const activeTheme = inventory.find(i => i.item_type === 'theme' && i.is_equipped);
    if (activeTheme) {
      document.body.setAttribute('data-theme', activeTheme.item_id);
    } else {
      document.body.removeAttribute('data-theme');
    }

    const activeBanner = inventory.find(i => i.item_type === 'banner' && i.is_equipped);
    if (activeBanner) {
      document.body.setAttribute('data-banner', activeBanner.item_id);
    } else {
      document.body.removeAttribute('data-banner');
    }
  }, [inventory]);

  useEffect(() => {
    // Poll server health using lightweight /api/health endpoint
    const checkServer = async () => {
      try {
        const res = await fetch(`${API_BASE}/api/health`);
        setServerOnline(res.ok);
      } catch (e) {
        setServerOnline(false);
      }
    };
    checkServer();
    const interval = setInterval(checkServer, 5000);

    const handleOfflineCacheFull = () => setOfflineCacheFullWarning(true);
    window.addEventListener('offline-cache-full', handleOfflineCacheFull);

    return () => {
      clearInterval(interval);
      window.removeEventListener('offline-cache-full', handleOfflineCacheFull);
    };
  }, []);

  useEffect(() => {
    window.currentGameMode = selectedGameMode;
  }, [selectedGameMode]);

  const [showDashboard, setShowDashboard] = useState(false);
  const [showShop, setShowShop] = useState(false);
  const [showLeaderboard, setShowLeaderboard] = useState(false);
  const handleToggleMute = useCallback(() => {
    setGlobalMuted(prev => {
      const nextMute = !prev;
      audioDda.setMuted(nextMute);
      return nextMute;
    });
  }, []);

  const handleCloseLeaderboard = useCallback(() => {
    setShowLeaderboard(false);
  }, []);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [gameRewardsModal, setGameRewardsModal] = useState(null);
  const sessionRewardsRef = useRef({ xp: 0, coins: 0, leveled_up: false });
  const [lastGameStats, setLastGameStats] = useState(null);
  const [portalView, setPortalView] = useState('participant'); // 'participant' | 'admin' | 'knowledge'
  const isAdminUser = Boolean(storeUser?.is_admin || String(storeUser?.role || '').toLowerCase() === 'admin');

  // Quasi-Experimental Research Pipeline States
  const [currentUser, setCurrentUser] = useState('');
  const [sessionRestoring, setSessionRestoring] = useState(() => {
    clearLegacyLocalAuth();
    return Boolean(getStoredUser());
  });

  useEffect(() => {
    if (portalView === 'admin' && (!currentUser || (storeUser && !isAdminUser))) {
      setPortalView('participant');
    }
  }, [portalView, currentUser, storeUser, isAdminUser]);
  const [usernameInput, setUsernameInput] = useState('');
  const [preTestScores, setPreTestScores] = useState(null);
  const [postTestScores, setPostTestScores] = useState(null);
  const [weakestDomain, setWeakestDomain] = useState(null);
  const [prescribedGame, setPrescribedGame] = useState(null);
  const [personalizedReport, setPersonalizedReport] = useState(null);
  const [hasPlayedPrescribed, setHasPlayedPrescribed] = useState(false);
  const [assessmentStage, setAssessmentStage] = useState('none'); // 'none' | 'pre-test' | 'post-test' | 'completed'
  const [evaluationReport, setEvaluationReport] = useState(null);
  const [aiFeedback, setAiFeedback] = useState(null);
  const [assessmentAnswers, setAssessmentAnswers] = useState({
    q1: '', q2: '', q3: '', q4: '',
    q5: '', q6: '', q7: '', q8: '',
    q9: '', q10: '', q11: '', q12: ''
  });
  const [assessmentLoading, setAssessmentLoading] = useState(false);
  const [assessmentError, setAssessmentError] = useState(null);
  const [authSuccessMessage, setAuthSuccessMessage] = useState(null);

  // Mobile Companion Mode (Steam-style: Desktop for gameplay, mobile for companion stats/tasks/inventory)
  const { isMobile } = useDeviceDetect();
  const [showDesktopRequiredModal, setShowDesktopRequiredModal] = useState(false);
  const [blockedGameTitle, setBlockedGameTitle] = useState('');

  const handleMobileGameAttempt = useCallback((gameTitle = '') => {
    setBlockedGameTitle(gameTitle);
    setShowDesktopRequiredModal(true);
  }, []);

  // Safety guard: Never mount Phaser game canvas on mobile viewport
  useEffect(() => {
    if (isMobile && activeGame) {
      setActiveGame(null);
      setShowDesktopRequiredModal(true);
    }
  }, [isMobile, activeGame]);

  // On mobile, default directly to Companion Dashboard when user logs in
  useEffect(() => {
    if (isMobile && currentUser) {
      setShowDashboard(true);
    }
  }, [isMobile, currentUser]);

  const getAuthToken = async () => {
    let token = useCogniStore.getState().token || getStoredToken();
    if (!token) {
      try {
        const { data: sessionData } = await supabase.auth.getSession();
        token = sessionData?.session?.access_token || null;
        if (token) {
          useCogniStore.setState({ token });
          setStoredToken(token);
        }
      } catch (err) {
        console.warn("Could not retrieve active session token:", err);
      }
    }
    return token || '';
  };

  // Tab-scoped session restoration (fresh visits/tabs always open on Login/Sign up)
  useEffect(() => {
    const resetToLogin = async () => {
      try {
        await supabase.auth.signOut({ scope: 'local' });
      } catch (_) {}
      useCogniStore.getState().logout();
      clearSessionAuth();
      setCurrentUser('');
      setActiveDashboardUser('');
    };

    const restoreSession = async () => {
      clearLegacyLocalAuth();
      const storedUser = getStoredUser();
      if (!storedUser) {
        await resetToLogin();
        setSessionRestoring(false);
        return;
      }

      try {
        const { data } = await supabase.auth.getSession();
        if (!data?.session?.user) {
          await resetToLogin();
          return;
        }

        const user = data.session.user;
        const username = user.user_metadata?.username || user.email?.split('@')[0];
        if (!username || username !== storedUser) {
          await resetToLogin();
          return;
        }

        const token = data.session.access_token;
        const syncRes = await fetch(API_BASE + '/api/sync-user', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          }
        });
        if (!syncRes.ok) {
          await resetToLogin();
          return;
        }
        const syncData = await syncRes.json();
        if (syncData?.status !== 'success') {
          await resetToLogin();
          return;
        }

        const res = await fetch(`${API_BASE}/api/assessment-status/${username}`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (!res.ok) {
          await resetToLogin();
          return;
        }
        const asmtData = await res.json();
        if (asmtData?.status !== 'success') {
          await resetToLogin();
          return;
        }

        useCogniStore.getState().login(syncData.user, token);
        useCogniStore.getState().fetchInventory();
        setCurrentUser(username);
        setActiveDashboardUser(username);

        if (asmtData.exists && asmtData.pre_test) {
          setPreTestScores(asmtData.pre_test);
          setWeakestDomain(asmtData.weakest_domain);
          setPrescribedGame(asmtData.prescribed_game);
          setPersonalizedReport(asmtData.personalized_report);

          if (asmtData.post_test) {
            setPostTestScores(asmtData.post_test);
            setAiFeedback(asmtData.ai_feedback);
            setAssessmentStage('completed');
            fetchEvaluationReport(username);
          } else {
            setAssessmentStage('none');
            const historyRes = await fetch(`${API_BASE}/api/user-session-history/${username}`, {
              headers: { 'Authorization': `Bearer ${token}` }
            });
            if (historyRes.ok) {
              const histData = await historyRes.json();
              const prescribedDomain = DOMAINS_LIST.find(domain => domain.id === asmtData.weakest_domain);
              const played = (histData.sessions || []).some(session =>
                prescribedDomain?.games.some(game => game.id === session.game_type)
              );
              setHasPlayedPrescribed(played);
            }
          }
        } else {
          setAssessmentStage('pre-test');
        }
      } catch (e) {
        console.error("Session restore failed", e);
        await resetToLogin();
      } finally {
        setSessionRestoring(false);
      }
    };
    restoreSession();
  }, []);

  const handleCheckUserStatus = async (username, course = null, age = null, gender = null, pwdStatus = null, password = null, isSignUp = false) => {
    if (!username || !username.trim()) {
      setAssessmentError("Please enter a valid username.");
      return;
    }
    setAssessmentLoading(true);
    setAssessmentError(null);
    setAuthSuccessMessage(null);
    
    // Timer to inform the user if the backend is waking up from a cold start
    const wakeTimer = setTimeout(() => {
        setAssessmentError("Backend server is waking up or resolving... please hold on.");
    }, 5000);

    try {
      const trimmedName = username.trim();
      const email = `${trimmedName}@cognicore.com`.toLowerCase();
      
      let authData;
      if (password) {
          if (isSignUp) {
              const { data, error } = await supabase.auth.signUp({ 
                  email, 
                  password,
                  options: { data: { username: trimmedName, course, age, gender, pwd_status: pwdStatus } }
              });
              if (error) throw new Error(error.message);
              if (!data.session) {
                  // Sometimes Supabase requires login after signup if auto-confirm is off, but for our setup it should return session.
                  // Try logging in just in case:
                  const { data: signInData, error: signInErr } = await supabase.auth.signInWithPassword({ email, password });
                  if (signInErr) throw new Error("Account created, but could not sign in automatically.");
                  authData = signInData;
              } else {
                  authData = data;
              }
          } else {
              const { data, error } = await supabase.auth.signInWithPassword({ email, password });
              if (error) throw new Error("Invalid username or password.");
              authData = data;
          }
      } else {
          const anonPassword = 'cogni-core-default-pw-123';
          const { data, error } = await supabase.auth.signUp({ 
              email, 
              password: anonPassword,
              options: { data: { username: trimmedName, course, age, gender, pwd_status: pwdStatus } }
          });
          if (error) throw new Error(error.message);
          authData = data;
      }
      
      if (password && isSignUp) {
        setAuthSuccessMessage("Account created successfully! Preparing your profile...");
      } else if (password && !isSignUp) {
        setAuthSuccessMessage("Login successful! Loading dashboard...");
      } else {
        setAuthSuccessMessage("Anonymous session prepared! Entering portal...");
      }
      // Brief delay to let the user see the success message
      await new Promise(resolve => setTimeout(resolve, 1200));

      const token = authData.session.access_token;
      
      // Sync user with backend to trigger daily rewards and streak
      const syncRes = await fetch(API_BASE + '/api/sync-user', {
          method: 'POST',
          headers: { 
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${token}`
          }
      });
      
      if (syncRes.ok) {
          const syncData = await syncRes.json();
          if (syncData.status === 'success') {
              useCogniStore.getState().login(syncData.user, token);
              if (syncData.daily_reward && syncData.daily_reward.granted) {
                  setDailyRewardData(syncData.daily_reward);
                  audioEngine.playSuccess();
              } else {
                  useCogniStore.getState().fetchInventory();
              }
          }
      } else {
          throw new Error("Failed to securely synchronize user with backend. Please try again.");
      }

      const res = await fetch(`${API_BASE}/api/assessment-status/${trimmedName}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (!res.ok) throw new Error("Failed to connect to backend server.");
      const data = await res.json();
      if (data.status === 'success') {
        setAssessmentError(null); // Clear waking up message if it appeared
        setStoredUser(trimmedName);
        setCurrentUser(trimmedName);
        setActiveDashboardUser(trimmedName);
        
        if (data.exists && data.pre_test) {
          setPreTestScores(data.pre_test);
          setWeakestDomain(data.weakest_domain);
          setPrescribedGame(data.prescribed_game);
          setPersonalizedReport(data.personalized_report);
          
          if (data.post_test) {
            setPostTestScores(data.post_test);
            setAiFeedback(data.ai_feedback);
            setAssessmentStage('completed');
            fetchEvaluationReport(trimmedName);
          } else {
            setAssessmentStage('none');
            // Fetch session history to check if they already played in the prescribed domain
            const historyRes = await fetch(`${API_BASE}/api/user-session-history/${trimmedName}`, {
              headers: { 'Authorization': `Bearer ${token}` }
            });
            if (historyRes.ok) {
              const histData = await historyRes.json();
              const prescribedDomain = DOMAINS_LIST.find(domain => domain.id === data.weakest_domain);
              const played = (histData.sessions || []).some(session =>
                prescribedDomain?.games.some(game => game.id === session.game_type)
              );
              setHasPlayedPrescribed(played);
            }
          }
        } else {
          setPreTestScores(null);
          setWeakestDomain(null);
          setPrescribedGame(null);
          setAssessmentAnswers({
            q1: '', q2: '', q3: '', q4: '',
            q5: '', q6: '', q7: '', q8: '',
            q9: '', q10: '', q11: '', q12: ''
          });
          setAssessmentStage('pre-test');
        }
      } else {
        throw new Error(data.message || "Unknown error occurred.");
      }
    } catch (err) {
      console.error(err);
      setAssessmentError(err.message);
    } finally {
      clearTimeout(wakeTimer);
      setAssessmentLoading(false);
    }
  };

  const handleSubmitAssessment = async (resultsPayload) => {
    setAssessmentLoading(true);
    setAssessmentError(null);
    setAuthSuccessMessage(null);
    try {
      const type = assessmentStage === 'pre-test' ? 'pre-test' : 'post-test';
      
      // Calculate scores based on the new payload
      let spatialScore = 0, logicalScore = 0, attentionScore = 0, executiveScore = 0;
      let spatialCount = 0, logicalCount = 0, attentionCount = 0, executiveCount = 0;

      const flatAnswers = {};
      
      for (const [qId, data] of Object.entries(resultsPayload)) {
        const qDomain = COGNITIVE_QUESTIONS.find(q => q.id === qId)?.domain;
        if (qDomain === 'spatial_visual_memory') { spatialScore += data.isCorrect ? 1 : 0; spatialCount++; }
        if (qDomain === 'logical_mathematical') { logicalScore += data.isCorrect ? 1 : 0; logicalCount++; }
        if (qDomain === 'reflexes_and_focus') { attentionScore += data.isCorrect ? 1 : 0; attentionCount++; }
        if (qDomain === 'executive_strategy') { executiveScore += data.isCorrect ? 1 : 0; executiveCount++; }
        
        flatAnswers[qId] = data.isCorrect ? 1 : 0;
      }
      
      const prevSpatial = type === 'post-test' ? preTestScores?.spatial_visual_memory : skills.spatial_visual_memory;
      const prevLogical = type === 'post-test' ? preTestScores?.logical_mathematical : skills.logical_mathematical;
      const prevAttention = type === 'post-test' ? preTestScores?.reflexes_and_focus : skills.reflexes_and_focus;
      const prevExecutive = type === 'post-test' ? preTestScores?.executive_strategy : skills.executive_strategy;

      const spatial_visual_score = spatialCount ? (spatialScore / spatialCount) * 100.0 : (prevSpatial || 0);
      const logical_math_score = logicalCount ? (logicalScore / logicalCount) * 100.0 : (prevLogical || 0);
      const attention_score = attentionCount ? (attentionScore / attentionCount) * 100.0 : (prevAttention || 0);
      const executive_score = executiveCount ? (executiveScore / executiveCount) * 100.0 : (prevExecutive || 0);

      const token = await getAuthToken();
      const res = await fetch(`${API_BASE}/api/submit-assessment`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          ...(token ? { 'Authorization': `Bearer ${token}` } : {})
        },
        body: JSON.stringify({
          username: currentUser,
          assessment_type: type,
          answers: {
            ...flatAnswers,
            spatial_visual_score,
            logical_math_score,
            attention_score,
            executive_score
          },
          metadata: resultsPayload
        })
      });
      if (!res.ok) {
        let errMessage = "Failed to submit assessment.";
        try {
          const errData = await res.json();
          if (errData?.message) errMessage = errData.message;
        } catch (_) {}
        throw new Error(errMessage);
      }
      const data = await res.json();
      if (data.status === 'success') {
        if (type === 'pre-test') {
          setPreTestScores(data.scores);
          setWeakestDomain(data.weakest_domain);
          setPrescribedGame(data.prescribed_game);
          setAssessmentStage('pre-test-results');
          setHasPlayedPrescribed(false);
          setSkills({
            spatial_visual_memory: data.scores.spatial_visual_memory,
            logical_mathematical: data.scores.logical_mathematical,
            reflexes_and_focus: data.scores.reflexes_and_focus,
            executive_strategy: data.scores.executive_strategy
          });
        } else {
          setPostTestScores(data.scores);
          setAiFeedback(data.ai_feedback);
          setAssessmentStage('completed');
          fetchEvaluationReport(currentUser);
        }
      } else {
        throw new Error(data.message || "Submit failed.");
      }
    } catch (err) {
      console.error(err);
      setAssessmentError(err.message);
    } finally {
      setAssessmentLoading(false);
    }
  };

  const fetchEvaluationReport = async (username) => {
    try {
      const token = await getAuthToken();
      const res = await fetch(`${API_BASE}/api/evaluate`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          ...(token ? { 'Authorization': `Bearer ${token}` } : {})
        },
        body: JSON.stringify({ username })
      });
      if (!res.ok) throw new Error("Failed to evaluate scores.");
      const data = await res.json();
      if (data.status === 'success') {
        setEvaluationReport(data);
      }
    } catch (err) {
      console.warn("Could not retrieve evaluation report:", err);
    }
  };

  // Classified cognitive profile archetype
  const [cognitiveProfile, setCognitiveProfile] = useState(null);

  // Dynamic Skill Scores mapped to 4 core academic domains
  const [skills, setSkills] = useState({
    spatial_visual_memory: 75,
    logical_mathematical: 70,
    reflexes_and_focus: 65,
    executive_strategy: 60
  });

  // Dashboard Visualizations (Option 2)
  const [activeDashboardUser, setActiveDashboardUser] = useState('');

  // Keep activeDashboardUser in sync with currentUser
  useEffect(() => {
    if (currentUser) {
      setStoredUser(currentUser);
      if (activeDashboardUser !== currentUser) setActiveDashboardUser(currentUser);
    }
  }, [currentUser]);
  const [sessionHistory, setSessionHistory] = useState([]);
  const [latestSessionMetrics, setLatestSessionMetrics] = useState([]);
  const [cohortComparison, setCohortComparison] = useState(null);
  const [archetypeHistory, setArchetypeHistory] = useState([]);
  const [chartsLoading, setChartsLoading] = useState(false);
  const [chartsError, setChartsError] = useState(null);

  // Live DDA Advisor States (Option D)
  const [ddaAdvisorLogs, setDdaAdvisorLogs] = useState([]);
  const [ddaAdvisorMessage, setDdaAdvisorMessage] = useState(null);
  const prevDdaParamsRef = useRef(null);

  // Live Game DDA HUD States (Phase 2)
  const [activeSessionId, setActiveSessionId] = useState(null);
  const [liveDdaParams, setLiveDdaParams] = useState(null);
  const [liveCognitiveProfile, setLiveCognitiveProfile] = useState(null);
  const [liveMetrics, setLiveMetrics] = useState([]);
  const [globalMuted, setGlobalMuted] = useState(audioDda.isMuted);
  const [oscillatorType, setOscillatorType] = useState(audioDda.oscillatorType);
  const [bpmMultiplier, setBpmMultiplier] = useState(audioDda.bpmMultiplier);
  const [showSoundTuner, setShowSoundTuner] = useState(false);
  const [smoothingAlpha, setSmoothingAlpha] = useState(1.0);
  const [dailyRewardData, setDailyRewardData] = useState(null);
  const [activeAchievements, setActiveAchievements] = useState([]);
  const smoothingAlphaRef = useRef(1.0);

  useEffect(() => {
    smoothingAlphaRef.current = smoothingAlpha;
  }, [smoothingAlpha]);

  useEffect(() => {
    const handleAchievementsUnlocked = (e) => {
      if (e.detail && e.detail.length > 0) {
        setActiveAchievements(prev => {
          // Prevent duplicates in current active list
          const uniqueNew = e.detail.filter(id => !prev.includes(id));
          return [...prev, ...uniqueNew];
        });
      }
    };
    window.addEventListener('achievements-unlocked', handleAchievementsUnlocked);
    return () => window.removeEventListener('achievements-unlocked', handleAchievementsUnlocked);
  }, []);

  useApiInterceptor({
    setActiveSessionId,
    setLiveDdaParams,
    setLiveCognitiveProfile,
    setLiveMetrics,
    setDdaAdvisorLogs,
    setDdaAdvisorMessage,
    liveDdaParams,
    sessionRewardsRef,
    smoothingAlphaRef
  });

  const fetchDashboardData = async (username) => {
    const targetUser = username || activeDashboardUser || currentUser || getStoredUser() || '';
    if (!targetUser) return;
    setChartsLoading(true);
    setChartsError(null);
    try {
      const token = useCogniStore.getState().token || '';
      const authHeaders = token ? { 'Authorization': `Bearer ${token}` } : {};
      // 1. Fetch user session history, cohort comparison, and archetype progression concurrently
      const [historyRes, compRes, progressionRes, analyticsRes] = await Promise.all([
        fetch(`${API_BASE}/api/user-session-history/${targetUser}`, { headers: authHeaders }),
        fetch(`${API_BASE}/api/cohort-comparison/${targetUser}`, { headers: authHeaders }),
        fetch(`${API_BASE}/api/archetype-progression/${targetUser}`, { headers: authHeaders }),
        fetch(`${API_BASE}/api/user-analytics/${targetUser}`, { headers: authHeaders })
      ]);

      if (!historyRes.ok) throw new Error('Failed to load session history.');
      if (!compRes.ok) throw new Error('Failed to load cohort comparison.');
      if (!progressionRes.ok) throw new Error('Failed to load archetype progression.');
      if (!analyticsRes.ok) throw new Error('Failed to load cognitive profile.');

      const [historyData, compData, progressionData, analyticsData] = await Promise.all([
        historyRes.json(),
        compRes.json(),
        progressionRes.json(),
        analyticsRes.json()
      ]);

      const sessions = historyData.sessions || [];
      setSessionHistory(sessions);
      setCohortComparison(compData);
      setArchetypeHistory(progressionData.history || []);
      if (analyticsData.cognitive_profile) {
        setCognitiveProfile({
          archetype: analyticsData.cognitive_profile.archetype_name || 'Unclassified',
          confidence_score: Number(analyticsData.cognitive_profile.confidence_score) || 0,
          top_strength: analyticsData.cognitive_profile.top_strength,
          primary_bottleneck: analyticsData.cognitive_profile.primary_bottleneck,
          insight_text: analyticsData.cognitive_profile.insight_text,
          recommended_game: analyticsData.cognitive_profile.recommended_game
        });
      } else {
        setCognitiveProfile({
          archetype: 'Unclassified',
          confidence_score: 0
        });
      }

      // 2. Fetch latest session metrics sequentially (dependent on latestSid from historyRes)
      if (sessions.length > 0) {
        const latestSid = sessions[0].session_id;
        const metricsRes = await fetch(`${API_BASE}/api/session-metrics/${latestSid}`, { headers: authHeaders });
        if (!metricsRes.ok) throw new Error('Failed to load latest session metrics.');
        const metricsData = await metricsRes.json();
        setLatestSessionMetrics(metricsData.metrics || []);
      } else {
        setLatestSessionMetrics([]);
      }

    } catch (err) {
      console.error('[Dashboard Charts] Data fetch failed:', err);
      setChartsError(err.message);
    } finally {
      setChartsLoading(false);
    }
  };

  // Fetch charts data when dashboard is opened or when new game is finished (updates stats) or activeUser changes
  useEffect(() => {
    if (showDashboard && activeDashboardUser) {
      fetchDashboardData(activeDashboardUser);
    }
  }, [showDashboard, activeDashboardUser, lastGameStats]);

  // Update dynamic skills based on player game telemetry
  useEffect(() => {
    if (lastGameStats) {
      const calculatedScore = Math.round(lastGameStats.accuracy * 70 + lastGameStats.difficultyLevel * 6);
      
      if (lastGameStats.gameType === 'MemoryMatch' || lastGameStats.gameType === 'MatrixRecall' || lastGameStats.gameType === 'SynapseSpin' || lastGameStats.gameType === 'NexusMapper') {
        setSkills(prev => ({
          ...prev,
          spatial_visual_memory: Math.max(calculatedScore, prev.spatial_visual_memory)
        }));
      } else if (lastGameStats.gameType === 'LogicLink' || lastGameStats.gameType === 'EquationBalance' || lastGameStats.gameType === 'SequenceDecoder' || lastGameStats.gameType === 'RouteOptimizer') {
        setSkills(prev => ({
          ...prev,
          logical_mathematical: Math.max(calculatedScore, prev.logical_mathematical)
        }));
      } else if (lastGameStats.gameType === 'SpeedTap' || lastGameStats.gameType === 'FocusFinder' || lastGameStats.gameType === 'StroopShift') {
        setSkills(prev => ({
          ...prev,
          reflexes_and_focus: Math.max(calculatedScore, prev.reflexes_and_focus)
        }));
      } else if (lastGameStats.gameType === 'MazeEscape' || lastGameStats.gameType === 'PriorityQueue' || lastGameStats.gameType === 'MentalFlex') {
        setSkills(prev => ({
          ...prev,
          executive_strategy: Math.max(calculatedScore, prev.executive_strategy)
        }));
      }

      // Update classifier profile info
      if (lastGameStats.cognitiveProfile) {
        setCognitiveProfile(lastGameStats.cognitiveProfile);
      }
    }
  }, [lastGameStats]);

  const handleGameFinished = useCallback((stats) => {
    setLastGameStats({ ...stats, gameType: activeGame });
    setActiveSessionId(null);
    setLiveDdaParams(null);
    setLiveCognitiveProfile(null);
    setLiveMetrics([]);
    audioDda.stop();
    const prescribedDomain = DOMAINS_LIST.find(domain => domain.id === weakestDomain);
    const playedInPrescribedDomain = prescribedDomain?.games.some(game => game.id === activeGame) ?? false;
    setHasPlayedPrescribed(playedInPrescribedDomain);

    const confidenceScore = liveCognitiveProfile?.confidence_score !== undefined 
      ? Math.round(liveCognitiveProfile.confidence_score * 100) 
      : (stats?.cognitiveProfile?.confidence_score !== undefined 
        ? Math.round(stats.cognitiveProfile.confidence_score * 100) 
        : 75);

    // Show session completion rewards and decision confidence modal
    if (sessionRewardsRef.current.leveled_up) {
      audioEngine.playLevelUp();
    } else {
      audioEngine.playSuccess();
    }
    setGameRewardsModal({ 
      ...sessionRewardsRef.current,
      confidence: confidenceScore,
      gameType: activeGame
    });
    sessionRewardsRef.current = { xp: 0, coins: 0, leveled_up: false };
  }, [activeGame, weakestDomain, liveCognitiveProfile]);

  const handleBackToLobby = () => {
    setActiveGame(null);
    setActiveSessionId(null);
    setLiveDdaParams(null);
    setLiveCognitiveProfile(null);
    setLiveMetrics([]);
    setDdaAdvisorMessage(null);
    setDdaAdvisorLogs([]);
    audioDda.stop();
  };

  // Determine lowest score for personalized recommendation
  const getRecommendation = () => {
    const lowestKey = Object.keys(skills).reduce((a, b) => skills[a] < skills[b] ? a : b);
    const recommendations = {
      spatial_visual_memory: {
        game: "Matrix Recall",
        reason: "Working spatial-visual memory capacity is below baseline",
        action: "train visual grid recall sequences"
      },
      logical_mathematical: {
        game: "Logic Link",
        reason: "Logical and sequential reasoning rate can be optimized",
        action: "train sequential node connection links"
      },
      reflexes_and_focus: {
        game: "Speed Tap",
        reason: "Vigilance reflexes and focus response time are your primary growth domains",
        action: "play speed tap target selection"
      },
      executive_strategy: {
        game: "Maze Escape",
        reason: "Executive spatial navigation and path planning show potential for optimization",
        action: "play maze escape spatial pathways"
      }
    };
    return recommendations[lowestKey] || recommendations.spatial_visual_memory;
  };

  const rec = getRecommendation();

  // Radar Chart Configuration data
  const radarData = {
    labels: [
      'Spatial-Visual Memory',
      'Logical-Mathematical Reasoning',
      'Reflexes & Attentional Focus',
      'Executive Strategy'
    ],
    datasets: [
      {
        label: 'Cognitive Proficiency',
        data: [
          skills.spatial_visual_memory,
          skills.logical_mathematical,
          skills.reflexes_and_focus,
          skills.executive_strategy
        ],
        backgroundColor: 'rgba(0, 240, 255, 0.25)',
        borderColor: '#00f0ff',
        borderWidth: 2,
        pointBackgroundColor: '#00f0ff',
        pointBorderColor: '#ffffff',
        pointHoverBackgroundColor: '#ffffff',
        pointHoverBorderColor: '#00f0ff'
      }
    ]
  };

  const radarOptions = {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      r: {
        grid: {
          color: 'rgba(255, 255, 255, 0.08)'
        },
        angleLines: {
          color: 'rgba(255, 255, 255, 0.08)'
        },
        pointLabels: {
          color: '#ffffff',
          font: {
            family: 'system-ui, -apple-system, sans-serif',
            size: 11,
            weight: 'bold'
          }
        },
        ticks: {
          color: 'rgba(255, 255, 255, 0.72)',
          backdropColor: 'transparent',
          font: {
            size: 9
          },
          stepSize: 20
        },
        min: 0,
        max: 100
      }
    },
    plugins: {
      legend: {
        display: true,
        position: 'top',
        labels: {
          color: 'rgba(255, 255, 255, 0.72)',
          boxWidth: 10,
          font: { size: 10 }
        }
      }
    }
  };

  const diffLevels = latestSessionMetrics.map(m => m.difficulty_level);
  const diffPointRadii = diffLevels.map((val, idx) => {
    if (idx === 0) return 4;
    return val !== diffLevels[idx - 1] ? 8 : 4;
  });
  const diffPointColors = diffLevels.map((val, idx) => {
    if (idx === 0) return '#00f0ff';
    return val !== diffLevels[idx - 1] ? '#00f0ff' : '#00f0ff';
  });

  const lineChartData = useMemo(() => ({
    labels: latestSessionMetrics.map((_, index) => `Round ${index + 1}`),
    datasets: [
      {
        label: 'Difficulty Level',
        data: latestSessionMetrics.map(m => m.difficulty_level || 1),
        borderColor: '#00f0ff',
        backgroundColor: 'rgba(0, 240, 255, 0.15)',
        pointBackgroundColor: diffPointColors,
        pointRadius: diffPointRadii,
        tension: 0.2,
        yAxisID: 'yDiff',
        fill: true,
        order: 2
      },
      {
        label: 'Reaction Time (ms)',
        data: latestSessionMetrics.map(m => m.reaction_time || m.reaction_time_ms || 0),
        borderColor: '#00f0ff',
        backgroundColor: 'transparent',
        pointBackgroundColor: '#00f0ff',
        pointRadius: 3,
        tension: 0.35,
        yAxisID: 'yRt',
        order: 1
      }
    ]
  }), [latestSessionMetrics, diffPointColors, diffPointRadii]);

  const lineChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
        labels: { color: '#ffffff', boxWidth: 10, font: { size: 10 } }
      }
    },
    scales: {
      x: {
        grid: { color: 'rgba(255, 255, 255, 0.05)' },
        ticks: { color: 'rgba(255, 255, 255, 0.72)', font: { size: 9 } }
      },
      yDiff: {
        type: 'linear',
        display: true,
        position: 'left',
        min: 1,
        max: 5,
        grid: { color: 'rgba(255, 255, 255, 0.05)' },
        ticks: { 
          color: '#00f0ff',
          stepSize: 1,
          font: { size: 9 }
        },
        title: {
          display: true,
          text: 'Level',
          color: '#00f0ff',
          font: { size: 10, weight: 'bold' }
        }
      },
      yRt: {
        type: 'linear',
        display: true,
        position: 'right',
        min: 0,
        grid: { drawOnChartArea: false },
        ticks: { color: '#00f0ff', font: { size: 9 } },
        title: {
          display: true,
          text: 'RT (ms)',
          color: '#00f0ff',
          font: { size: 10, weight: 'bold' }
        }
      }
    }
  };

  const userRt = cohortComparison?.user_averages?.reaction_time_ms || 0;
  const userAcc = (cohortComparison?.user_averages?.accuracy_rate || 0) * 100;
  const cohortRt = cohortComparison?.cohort_averages?.reaction_time_ms || 0;
  const cohortAcc = (cohortComparison?.cohort_averages?.accuracy_rate || 0) * 100;

  const barChartData = {
    labels: ['Active User', 'Cohort Avg'],
    datasets: [
      {
        label: 'RT (ms)',
        data: [userRt, cohortRt],
        backgroundColor: 'rgba(0, 240, 255, 0.75)',
        borderColor: '#00f0ff',
        borderWidth: 1.5,
        yAxisID: 'yRt',
        borderRadius: 4
      },
      {
        label: 'Accuracy (%)',
        data: [userAcc, cohortAcc],
        backgroundColor: 'rgba(0, 240, 255, 0.75)',
        borderColor: '#00f0ff',
        borderWidth: 1.5,
        yAxisID: 'yAcc',
        borderRadius: 4
      }
    ]
  };

  const barChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
        labels: { color: '#ffffff', boxWidth: 10, font: { size: 10 } }
      }
    },
    scales: {
      x: {
        grid: { color: 'rgba(255, 255, 255, 0.05)' },
        ticks: { color: 'rgba(255, 255, 255, 0.72)', font: { size: 10 } }
      },
      yRt: {
        type: 'linear',
        display: true,
        position: 'left',
        min: 0,
        grid: { color: 'rgba(255, 255, 255, 0.05)' },
        ticks: { color: '#00f0ff', font: { size: 9 } },
        title: {
          display: true,
          text: 'RT (ms)',
          color: '#00f0ff',
          font: { size: 10, weight: 'bold' }
        }
      },
      yAcc: {
        type: 'linear',
        display: true,
        position: 'right',
        min: 0,
        max: 100,
        grid: { drawOnChartArea: false },
        ticks: { color: '#00f0ff', font: { size: 9 } },
        title: {
          display: true,
          text: 'Accuracy (%)',
          color: '#00f0ff',
          font: { size: 10, weight: 'bold' }
        }
      }
    }
  };

  // â”€â”€â”€ GAME TYPE â†’ DOMAIN HELPER â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  const GAME_DOMAIN_MAP = {
    SpeedTap: 'Reflexes', FocusFinder: 'Reflexes', StroopShift: 'Reflexes',
    MemoryMatch: 'Memory', MatrixRecall: 'Memory',
    SynapseSpin: 'Memory', NexusMapper: 'Memory',
    LogicLink: 'Logic', EquationBalance: 'Logic', SequenceDecoder: 'Logic', RouteOptimizer: 'Logic',
    MazeEscape: 'Strategy', PriorityQueue: 'Strategy', MentalFlex: 'Strategy', NeuroMaze: 'Strategy'
  };

  // â”€â”€â”€ 1. MULTI-SESSION REACTION TIME TREND â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  const validSessions = sessionHistory.filter(s => s.avg_rt > 0 && s.rounds_count > 0);
  const reversedSessions = [...validSessions].reverse();
  const trendLabels = reversedSessions.map((_, i) => `S${i + 1}`);
  const trendRt = reversedSessions.map(s => Math.round(s.avg_rt));
  const trendEma = trendRt.reduce((acc, val, i) => {
    if (i === 0) return [val];
    acc.push(Math.round(acc[i - 1] + 0.35 * (val - acc[i - 1])));
    return acc;
  }, []);
  const sessionTrendData = {
    labels: trendLabels,
    datasets: [
      {
        label: 'Avg Reaction Time (ms)',
        data: trendRt,
        borderColor: '#00f0ff',
        backgroundColor: 'rgba(0, 240, 255, 0.15)',
        borderWidth: 2,
        pointBackgroundColor: '#00f0ff',
        pointBorderColor: '#ffffff',
        pointRadius: 4,
        pointHoverRadius: 6,
        tension: 0.35,
        fill: true,
        order: 2
      },
      {
        label: 'EMA Trend',
        data: trendEma,
        borderColor: '#00f0ff',
        backgroundColor: 'transparent',
        borderWidth: 2.5,
        borderDash: [6, 3],
        pointRadius: 0,
        tension: 0.45,
        fill: false,
        order: 1
      }
    ]
  };
  const sessionTrendOptions = {
    responsive: true, maintainAspectRatio: false,
    plugins: {
      legend: { position: 'top', labels: { color: 'rgba(255, 255, 255, 0.72)', boxWidth: 10, font: { size: 10 } } },
      tooltip: {
        callbacks: {
          title: (items) => {
            const idx = items[0]?.dataIndex;
            const s = reversedSessions[idx];
            return s ? `${s.game_type} — ${s.game_mode}` : `Session ${idx + 1}`;
          },
          label: (item) => ` ${item.dataset.label}: ${item.raw} ms`
        },
        backgroundColor: 'rgba(11, 15, 25,0.95)',
        borderColor: 'rgba(0, 240, 255, 0.4)', borderWidth: 1,
        titleColor: '#00f0ff', bodyColor: '#ffffff'
      }
    },
    scales: {
      x: { grid: { color: 'rgba(255, 255, 255,0.05)' }, ticks: { color: 'rgba(255, 255, 255, 0.72)', font: { size: 9 } } },
      y: {
        grid: { color: 'rgba(255, 255, 255,0.05)' },
        ticks: { color: '#00f0ff', font: { size: 9 } },
        title: { display: true, text: 'RT (ms)', color: '#00f0ff', font: { size: 10, weight: 'bold' } }
      }
    }
  };

  // ─── 2. PER-DOMAIN ACCURACY HORIZONTAL BAR CHART ──────────────────────────
  const domainAccMap_d = { Reflexes: [], Memory: [], Logic: [], Strategy: [] };
  sessionHistory.slice(0, 20).forEach(s => {
    const domain = GAME_DOMAIN_MAP[s.game_type];
    if (domain && s.avg_acc > 0) domainAccMap_d[domain].push(s.avg_acc * 100);
  });
  const domainAccAvg = ['Reflexes', 'Memory', 'Logic', 'Strategy'].map(d => {
    const vals = domainAccMap_d[d];
    return vals.length ? +(vals.reduce((a, b) => a + b, 0) / vals.length).toFixed(1) : 0;
  });
  const domainAccData = {
    labels: ['⚡ Reflexes', '🧠 Memory', '🔢 Logic', '🧭 Strategy'],
    datasets: [{
      label: 'Avg Accuracy (%)',
      data: domainAccAvg,
      backgroundColor: [
        'rgba(0, 240, 255, 0.75)',   // Reflexes: Rose Red
        'rgba(0, 240, 255, 0.75)',  // Memory: Sky Blue
        'rgba(0, 240, 255, 0.75)',  // Logic: Amber
        'rgba(0, 240, 255, 0.75)'   // Strategy: Emerald Green
      ],
      borderColor: [
        '#00f0ff',
        '#00f0ff',
        '#00f0ff',
        '#00f0ff'
      ],
      borderWidth: 1.5,
      borderRadius: 6,
    }]
  };
  const domainAccOptions = {
    responsive: true, maintainAspectRatio: false, indexAxis: 'y',
    plugins: {
      legend: { display: false },
      tooltip: {
        callbacks: { label: (item) => ` ${item.raw.toFixed(1)}% accuracy` },
        backgroundColor: 'rgba(11, 15, 25,0.95)', borderColor: 'rgba(255, 255, 255,0.1)', borderWidth: 1, bodyColor: '#ffffff'
      }
    },
    scales: {
      x: { min: 0, max: 100, grid: { color: 'rgba(255, 255, 255,0.05)' }, ticks: { color: 'rgba(255, 255, 255, 0.72)', font: { size: 9 } } },
      y: { grid: { display: false }, ticks: { color: '#ffffff', font: { size: 11, weight: 'bold' } } }
    }
  };

  // â”€â”€â”€ 3. PER-GAME SCORE BREAKDOWN â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  const gameScoreMap = {};
  sessionHistory.forEach(s => {
    if (!s.game_type) return;
    const proxy = Math.round((s.avg_acc || 0) * 70 + (s.max_diff || 1) * 6);
    if (!gameScoreMap[s.game_type] || proxy > gameScoreMap[s.game_type]) gameScoreMap[s.game_type] = proxy;
  });
  const sortedGames = Object.entries(gameScoreMap).sort((a, b) => b[1] - a[1]).slice(0, 12);
  const gameScoreColors = sortedGames.map((_, i, arr) => {
    const ratio = i / Math.max(arr.length - 1, 1);
    return `rgba(${Math.round(16+ratio*223)},${Math.round(185-ratio*117)},${Math.round(129-ratio*61)},0.78)`;
  });
  const perGameScoreData = {
    labels: sortedGames.map(([g]) => g),
    datasets: [{
      label: 'Best Score',
      data: sortedGames.map(([, v]) => v),
      backgroundColor: gameScoreColors,
      borderColor: gameScoreColors.map(c => c.replace('0.78','1')),
      borderWidth: 1.5, borderRadius: 5,
    }]
  };
  const perGameScoreOptions = {
    responsive: true, maintainAspectRatio: false, indexAxis: 'y',
    plugins: {
      legend: { display: false },
      tooltip: {
        callbacks: { label: (item) => ` Score: ${item.raw} / 100` },
        backgroundColor: 'rgba(11, 15, 25,0.95)', borderColor: 'rgba(255, 255, 255,0.1)', borderWidth: 1, bodyColor: '#ffffff'
      }
    },
    scales: {
      x: { min: 0, max: 100, grid: { color: 'rgba(255, 255, 255,0.05)' }, ticks: { color: 'rgba(255, 255, 255, 0.72)', font: { size: 9 } } },
      y: { grid: { display: false }, ticks: { color: '#ffffff', font: { size: 10 } } }
    }
  };

  // â”€â”€â”€ 4. ACCURACY vs REACTION TIME SCATTER â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  const DIFF_PALETTE = ['#00f0ff','#00f0ff','#00f0ff','#00f0ff','#00f0ff'];
  const scatterByDiff = [1,2,3,4,5].map(level => ({
    label: `Level ${level}`,
    data: latestSessionMetrics
      .filter(m => m.difficulty_level === level && m.reaction_time_ms > 0)
      .map(m => ({ x: Math.round(m.reaction_time_ms), y: +(m.accuracy_rate*100).toFixed(1) })),
    backgroundColor: DIFF_PALETTE[level-1] + 'bb',
    borderColor: DIFF_PALETTE[level-1],
    pointRadius: 6, pointHoverRadius: 9,
  }));
  const scatterData = { datasets: scatterByDiff.filter(d => d.data.length > 0) };
  const scatterOptions = {
    responsive: true, maintainAspectRatio: false,
    plugins: {
      legend: { position: 'top', labels: { color: 'rgba(255, 255, 255, 0.72)', boxWidth: 8, font: { size: 10 } } },
      tooltip: {
        callbacks: { label: (item) => ` RT: ${item.raw.x}ms   Acc: ${item.raw.y}%` },
        backgroundColor: 'rgba(11, 15, 25,0.95)', borderColor: 'rgba(255, 255, 255,0.1)', borderWidth: 1,
        titleColor: '#00f0ff', bodyColor: '#ffffff'
      }
    },
    scales: {
      x: {
        grid: { color: 'rgba(255, 255, 255,0.05)' }, ticks: { color: 'rgba(255, 255, 255, 0.72)', font: { size: 9 } },
        title: { display: true, text: 'Reaction Time (ms)', color: 'rgba(255, 255, 255, 0.72)', font: { size: 10 } }
      },
      y: {
        min: 0, max: 100,
        grid: { color: 'rgba(255, 255, 255,0.05)' }, ticks: { color: 'rgba(255, 255, 255, 0.72)', font: { size: 9 } },
        title: { display: true, text: 'Accuracy (%)', color: 'rgba(255, 255, 255, 0.72)', font: { size: 10 } }
      }
    }
  };

  // â”€â”€â”€ RADAR UPGRADED: archetype baseline ghost overlay â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  const ARCHETYPE_BASELINES = {
    'Advanced':        [88, 85, 90, 83],
    'Standard':        [65, 62, 68, 60],
    'Beginner':        [42, 40, 45, 38],
    'Initializing...': [55, 55, 55, 55],
  };
  const radarDataEnhanced = useMemo(() => {
    const baselineValues = ARCHETYPE_BASELINES[cognitiveProfile?.archetype] || ARCHETYPE_BASELINES['Initializing...'];
    return {
      labels: ['Spatial-Visual Memory','Logical-Mathematical','Reflexes & Focus','Executive Strategy'],
      datasets: [
        {
          label: 'Your Profile',
          data: [skills.spatial_visual_memory, skills.logical_mathematical, skills.reflexes_and_focus, skills.executive_strategy],
          backgroundColor: 'rgba(0, 240, 255, 0.28)',
          borderColor: '#00f0ff', borderWidth: 2.5,
          pointBackgroundColor: '#00f0ff', pointBorderColor: '#ffffff',
          pointRadius: 5, pointHoverRadius: 7, order: 1
        },
        {
          label: `${cognitiveProfile?.archetype || 'Archetype'} Baseline`,
          data: baselineValues,
          backgroundColor: 'rgba(255, 255, 255,0.05)',
          borderColor: 'rgba(255, 255, 255,0.35)', borderWidth: 1.5,
          borderDash: [5, 4],
          pointBackgroundColor: 'rgba(255, 255, 255,0.4)', pointBorderColor: 'transparent',
          pointRadius: 3, order: 2
        }
      ]
    };
  }, [cognitiveProfile, skills]);

  // â”€â”€â”€ DOMAIN DELTAS FOR SCORE CARDS â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  const domainDeltas = {
    spatial_visual_memory: 0,
    logical_mathematical: 0,
    reflexes_and_focus: 0,
    executive_strategy: 0
  };

  const domainSessionsMap = {
    spatial_visual_memory: [],
    logical_mathematical: [],
    reflexes_and_focus: [],
    executive_strategy: []
  };

  // Group session history by domain using the GAME_DOMAIN_MAP
  sessionHistory.forEach(s => {
    const domainName = GAME_DOMAIN_MAP[s.game_type];
    if (domainName === 'Memory') domainSessionsMap.spatial_visual_memory.push(s);
    if (domainName === 'Logic') domainSessionsMap.logical_mathematical.push(s);
    if (domainName === 'Reflexes') domainSessionsMap.reflexes_and_focus.push(s);
    if (domainName === 'Strategy') domainSessionsMap.executive_strategy.push(s);
  });

  // Calculate delta: latest session score minus previous session score
  Object.keys(domainSessionsMap).forEach(key => {
    const sList = domainSessionsMap[key];
    if (sList.length >= 2) {
      const latestScore = Math.round((sList[0].avg_acc || 0) * 70 + (sList[0].max_diff || 1) * 6);
      const prevScore = Math.round((sList[1].avg_acc || 0) * 70 + (sList[1].max_diff || 1) * 6);
      domainDeltas[key] = latestScore - prevScore;
    } else if (sList.length === 1) {
      // If there is only one session, the delta is the difference from baseline
      const latestScore = Math.round((sList[0].avg_acc || 0) * 70 + (sList[0].max_diff || 1) * 6);
      domainDeltas[key] = latestScore;
    }
  });

  return (
    <div className="portal-container" style={{ position: 'relative' }}>
      {appBooting ? (
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
          <div className="logo-glow" style={{ fontSize: '3rem', marginBottom: '2rem', animation: 'pulse 2s infinite' }}>
            CogniCore
          </div>
          <div style={{ color: 'rgba(255, 255, 255, 0.72)' }}>Initializing neural pathways...</div>
        </div>
      ) : (
        <>
          <SeizureDisclaimerModal />
        </>
      )}
      {!serverOnline && !appBooting && (
        <div style={{
          position: 'fixed', top: 0, left: 0, width: '100%', height: '100%',
          background: 'rgba(11, 15, 25, 0.85)', backdropFilter: 'blur(10px)',
          zIndex: 99999, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
          color: '#ffffff', fontFamily: 'system-ui'
        }}>
          <div style={{ borderTopColor: '#00f0ff', borderWidth: 4, borderStyle: 'solid', borderRadius: '50%', width: 50, height: 50, marginBottom: '1rem', animation: 'spin 2s linear infinite' }} />
          <h2 style={{ letterSpacing: '0.05em' }}>Server Offline</h2>
          <p style={{ color: 'rgba(255, 255, 255, 0.72)' }}>Awaiting secure telemetry connection to backend server.</p>
        </div>
      )}
      {ddaAdvisorMessage && (
        <div className="dda-advisor-overlay" style={{
          position: 'fixed',
          top: '90px',
          right: '20px',
          width: '320px',
          background: 'rgba(11, 15, 25, 0.85)',
          backdropFilter: 'blur(20px)',
          border: '1.5px solid var(--color-secondary)',
          boxShadow: '0 0 25px rgba(var(--rgb-secondary), 0.4), 0 10px 40px rgba(0, 0, 0,0.6)',
          borderRadius: '12px',
          padding: '1rem 1.25rem',
          color: '#ffffff',
          zIndex: 99999,
          display: 'flex',
          flexDirection: 'column',
          gap: '0.5rem'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', borderBottom: '1px solid rgba(255, 255, 255,0.1)', paddingBottom: '0.5rem' }}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#00f0ff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><path d="M12 16v-4"></path><path d="M12 8h.01"></path></svg>
            <strong style={{ fontSize: '0.9rem', color: '#00f0ff', letterSpacing: '0.05em' }}>DDA ADVISOR REPORT</strong>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem', fontSize: '0.8rem', fontWeight: 'bold' }}>
            {ddaAdvisorMessage.changes.map((ch, idx) => (
              <div key={idx} style={{ color: '#00f0ff', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14.7 6.3a1 1 0 000 1.4l1.6 1.6a1 1 0 001.4 0l3.77-3.77a6 6 0 01-7.94 7.94l-6.91 6.91a2.12 2.12 0 01-3-3l6.91-6.91a6 6 0 017.94-7.94l-3.76 3.76z"/></svg>
                <span>{ch}</span>
              </div>
            ))}
          </div>
          <p style={{ fontSize: '0.75rem', color: 'rgba(255, 255, 255, 0.72)', margin: '0.25rem 0 0 0', lineHeight: '1.4' }}>
            {ddaAdvisorMessage.reason}
          </p>
        </div>
      )}
      {/* Top Header */}
      <AppNavigation 
        currentUser={currentUser}
        setCurrentUser={setCurrentUser}
        portalView={portalView}
        setPortalView={setPortalView}
        setShowProfileModal={setShowProfileModal}
          setShowLeaderboard={setShowLeaderboard}
        activeGame={activeGame}
        setActiveGame={setActiveGame}
        showDashboard={showDashboard}
        setShowDashboard={setShowDashboard}
        coins={coins}
        totalXp={totalXp}
        currentLevel={currentLevel}
        dailyRewardData={dailyRewardData}
        xpPercent={xpPercent}
        inventory={inventory}
        globalMuted={globalMuted}
        setGlobalMuted={setGlobalMuted}
        audioDda={audioDda}
        setShowShop={setShowShop}
        showSoundTuner={showSoundTuner}
        setShowSoundTuner={setShowSoundTuner}
        isMobile={isMobile}
      />

      {/* Main Container */}
      <main className="portal-main" style={{ maxWidth: '1480px', width: '100%', margin: '0 auto', padding: '0.75rem 1rem', boxSizing: 'border-box' }} key={(activeGame && !isMobile) ? 'game' : showDashboard ? 'dash' : portalView === 'admin' ? 'admin' : 'select'}>
        {showSoundTuner && (
          <div className="game-card" style={{
            padding: '1.5rem',
            marginBottom: '2rem',
            background: 'rgba(11, 15, 25, 0.6)',
            backdropFilter: 'blur(16px)',
            border: '1px solid rgba(var(--rgb-secondary), 0.3)',
            boxShadow: '0 8px 32px rgba(0, 0, 0, 0.4)',
            animation: 'fadeInDown 0.3s ease-out',
            display: 'flex',
            flexDirection: 'column',
            gap: '1rem',
            width: '100%',
            alignItems: 'stretch'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid rgba(255, 255, 255,0.05)', paddingBottom: '0.5rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ filter: 'drop-shadow(0 0 4px rgba(var(--rgb-secondary),0.7))' }}><line x1="4" y1="6" x2="20" y2="6" stroke="#00f0ff" strokeWidth="2" strokeLinecap="round"/><circle cx="8" cy="6" r="2.5" fill="#00f0ff"/><line x1="4" y1="12" x2="20" y2="12" stroke="#00f0ff" strokeWidth="2" strokeLinecap="round"/><circle cx="16" cy="12" r="2.5" fill="#00f0ff"/><line x1="4" y1="18" x2="20" y2="18" stroke="#00f0ff" strokeWidth="2" strokeLinecap="round"/><circle cx="10" cy="18" r="2.5" fill="#00f0ff"/></svg>
                <strong style={{ fontSize: '1rem', color: '#00f0ff', letterSpacing: '0.05em' }}>BACKGROUND AUDIO SETTINGS</strong>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '3px', height: '12px' }}>
                {[1, 2, 3, 4, 5].map(i => (
                  <div key={i} style={{
                    width: '3px',
                    height: '100%',
                    backgroundColor: 'var(--color-primary)',
                    borderRadius: '1px',
                    animation: `pulseGlow 1.2s infinite ease-in-out alternate`,
                    animationDelay: `${i * 0.15}s`
                  }} />
                ))}
              </div>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '2rem', alignItems: 'center' }}>
              <div style={{ flex: '1', minWidth: '240px', display: 'flex', flexDirection: 'column', gap: '0.5rem', alignItems: 'flex-start' }}>
                <span style={{ fontSize: '0.8rem', color: 'rgba(255, 255, 255, 0.72)', fontWeight: 'bold', textTransform: 'uppercase' }}>Sound Type</span>
                <div style={{ display: 'flex', gap: '0.5rem', width: '100%' }}>
                  {['sine', 'triangle', 'square'].map(type => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => {
                        audioDda.setOscillatorType(type);
                        setOscillatorType(type);
                      }}
                      style={{
                        flex: 1,
                        background: oscillatorType === type ? 'rgba(var(--rgb-primary), 0.15)' : 'rgba(255, 255, 255, 0.02)',
                        border: oscillatorType === type ? '1.5px solid var(--color-primary)' : '1.5px solid rgba(255, 255, 255, 0.08)',
                        borderRadius: '8px',
                        color: oscillatorType === type ? 'var(--color-primary)' : '#ffffff',
                        padding: '0.5rem',
                        fontSize: '0.85rem',
                        fontWeight: 'bold',
                        cursor: 'pointer',
                        transition: 'all 0.2s',
                        textTransform: 'uppercase'
                      }}
                    >
                      {type === 'sine' ? <svg width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' style={{marginRight:'4px'}}><path d='M4 12c4-8 12 8 16 0'/></svg> : type === 'triangle' ? <svg width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' style={{marginRight:'4px'}}><polygon points='12,4 4,20 20,20'/></svg> : <svg width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' style={{marginRight:'4px'}}><rect x='4' y='4' width='16' height='16'/></svg>} {type}
                    </button>
                  ))}
                </div>
              </div>

              <div style={{ flex: '2', minWidth: '280px', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                  <span style={{ fontSize: '0.8rem', color: 'rgba(255, 255, 255, 0.72)', fontWeight: 'bold', textTransform: 'uppercase' }}>Music Speed</span>
                  <span style={{ fontSize: '0.9rem', color: 'var(--color-primary)', fontWeight: 'bold' }}>{bpmMultiplier.toFixed(2)}x</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  <span style={{ fontSize: '0.75rem', color: 'rgba(255, 255, 255, 0.72)' }}>0.5x</span>
                  <input
                    type="range"
                    min="0.5"
                    max="2.0"
                    step="0.05"
                    value={bpmMultiplier}
                    onChange={(e) => {
                      const mult = parseFloat(e.target.value);
                      audioDda.setBpmMultiplier(mult);
                      setBpmMultiplier(mult);
                    }}
                    style={{
                      flex: 1,
                      accentColor: 'var(--color-primary)',
                      height: '5px',
                      borderRadius: '3px',
                      background: 'rgba(255, 255, 255,0.1)',
                      outline: 'none',
                      cursor: 'pointer'
                    }}
                  />
                  <span style={{ fontSize: '0.75rem', color: 'rgba(255, 255, 255, 0.72)' }}>2.0x</span>
                </div>
              </div>

              <div style={{ flex: '2', minWidth: '280px', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                  <span style={{ fontSize: '0.8rem', color: 'rgba(255, 255, 255, 0.72)', fontWeight: 'bold', textTransform: 'uppercase' }}>Difficulty Adjustment Speed</span>
                  <span style={{ fontSize: '0.9rem', color: 'var(--color-secondary)', fontWeight: 'bold' }}>
                    {smoothingAlpha === 1.0 ? 'Instant (1.0)' : smoothingAlpha <= 0.3 ? `Heavy Damping (${smoothingAlpha.toFixed(2)})` : `EMA Filter (${smoothingAlpha.toFixed(2)})`}
                  </span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  <span style={{ fontSize: '0.75rem', color: 'rgba(255, 255, 255, 0.72)' }}>0.1 (Heavy)</span>
                  <input
                    type="range"
                    min="0.1"
                    max="1.0"
                    step="0.05"
                    value={smoothingAlpha}
                    onChange={(e) => setSmoothingAlpha(parseFloat(e.target.value))}
                    style={{
                      flex: 1,
                      accentColor: 'var(--color-secondary)',
                      height: '5px',
                      borderRadius: '3px',
                      background: 'rgba(255, 255, 255,0.1)',
                      outline: 'none',
                      cursor: 'pointer'
                    }}
                  />
                  <span style={{ fontSize: '0.75rem', color: 'rgba(255, 255, 255, 0.72)' }}>1.0 (None)</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {sessionRestoring ? (
          <div style={{ textAlign: 'center', padding: '4rem 1rem', color: 'rgba(255, 255, 255, 0.72)' }}>
            Restoring session...
          </div>
        ) : currentUser === '' && portalView === 'participant' ? (
          <LoginFlow 
            usernameInput={usernameInput}
            setUsernameInput={setUsernameInput}
            assessmentError={assessmentError}
              authSuccessMessage={authSuccessMessage}
            assessmentLoading={assessmentLoading}
            handleCheckUserStatus={handleCheckUserStatus}
          />
        ) : assessmentStage === 'pre-test' || assessmentStage === 'post-test' ? (
          <AssessmentFlow 
            assessmentStage={assessmentStage}
            assessmentAnswers={assessmentAnswers}
            setAssessmentAnswers={setAssessmentAnswers}
            handleSubmitAssessment={handleSubmitAssessment}
            assessmentError={assessmentError}
              authSuccessMessage={authSuccessMessage}
            currentUser={currentUser}
            assessmentLoading={assessmentLoading}
          />
        ) : assessmentStage === 'pre-test-results' ? (
          <div style={{ maxWidth: '1360px', width: '100%', margin: '0.75rem auto', padding: '0 1rem', animation: 'fadeIn 0.5s ease-out' }}>
            <PretestResults 
              preTestScores={preTestScores} 
              weakestDomain={weakestDomain} 
              prescribedGame={prescribedGame}
              personalizedReport={personalizedReport}
              onProceedToDashboard={() => setAssessmentStage('none')}
              onStartPrescribedGame={() => {
                setAssessmentStage('none');
                if (isMobile) {
                  handleMobileGameAttempt(prescribedGame);
                  return;
                }
                const domain = DOMAINS_LIST.find(d => d.games.some(g => g.id === prescribedGame));
                const gameInfo = domain?.games.find(g => g.id === prescribedGame);
                if (gameInfo && domain) {
                  setPendingGameToLaunch({ ...gameInfo, themeClass: domain.themeClass });
                }
              }}
              isMobile={isMobile}
            />
          </div>
        ) : (activeGame && !isMobile) ? (

          <div className="game-screen-wrapper">
            <button className="back-btn" onClick={handleBackToLobby}>
              &larr; Back to Training Hub
            </button>
            <div style={{
              display: 'flex',
              flexDirection: 'row',
              gap: '1.25rem',
              width: '100%',
              maxWidth: '1600px',
              padding: '0 1rem',
              margin: '0.5rem auto 0 auto',
              alignItems: 'flex-start',
              justifyContent: 'center'
            }}>
              {/* Game-Centric Canvas Viewport (Taking primary focus >85%) */}
              <div style={{ flex: '1 1 auto', minWidth: 0, width: '100%' }}>
                <ErrorBoundary onReset={handleBackToLobby}>
                  <Suspense fallback={
                    <div style={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      width: '100%',
                      minHeight: '400px',
                      background: '#0b0f19',
                      borderRadius: '14px',
                      border: '1px solid rgba(0, 240, 255, 0.2)',
                      color: 'rgba(255, 255, 255, 0.72)'
                    }}>
                      <div style={{ fontSize: '2.5rem', marginBottom: '1.5rem', animation: 'pulse 1.5s infinite ease-in-out' }}><GameIcon name="brain" size="1em" /></div>
                      <div style={{ fontWeight: 'bold', fontSize: '1.1rem', letterSpacing: '0.05em', color: '#00f0ff' }}>LOADING GAME WORKSPACE...</div>
                    </div>
                  }>
                    <GameRenderer 
                      activeGame={activeGame} 
                      activeDashboardUser={activeDashboardUser} 
                      handleGameFinished={handleGameFinished} 
                    />
                  </Suspense>
                </ErrorBoundary>
              </div>
              
              {/* Streamlined Companion HUD */}
              {activeSessionId && (
                <div style={{ flex: '0 0 260px', width: '260px' }}>
                  <LiveDdaHud
                    gameType={activeGame}
                    ddaParameters={liveDdaParams}
                    cognitiveProfile={liveCognitiveProfile}
                    liveMetrics={liveMetrics}
                    isMuted={globalMuted}
                    onToggleMute={handleToggleMute}
                  />
                  <div id="active-game-pause-slot" style={{ display: 'flex', justifyContent: 'center', marginTop: '0.75rem' }} />
                </div>
              )}
            </div>
          </div>
        ) : portalView === 'admin' ? (
          <AdminDashboard />
        ) : showDashboard ? (
          <Dashboard 
            currentUser={currentUser}
            activeDashboardUser={activeDashboardUser}
            setActiveDashboardUser={setActiveDashboardUser}
            fetchDashboardData={fetchDashboardData}
            chartsLoading={chartsLoading}
            chartsError={chartsError}
            cohortComparison={cohortComparison}
            latestSessionMetrics={latestSessionMetrics}
            radarDataEnhanced={radarDataEnhanced}
            radarOptions={radarOptions}
            lineChartData={lineChartData}
            lineChartOptions={lineChartOptions}
            barChartData={barChartData}
            barChartOptions={barChartOptions}
            sessionTrendData={sessionTrendData}
            sessionTrendOptions={sessionTrendOptions}
            domainAccData={domainAccData}
            domainAccOptions={domainAccOptions}
            perGameScoreData={perGameScoreData}
            perGameScoreOptions={perGameScoreOptions}
            scatterData={scatterData}
            scatterOptions={scatterOptions}
            sessionHistory={sessionHistory}
            archetypeHistory={archetypeHistory}
            setActiveGame={setActiveGame}
            prescribedGame={prescribedGame}
            skills={skills}
            domainDeltas={domainDeltas}
            rec={rec}
            personalizedReport={personalizedReport}
            preTestScores={preTestScores}
            weakestDomain={weakestDomain}
            lastGameStats={lastGameStats}
            cognitiveProfile={cognitiveProfile}
            isMobile={isMobile}
            onRequireDesktop={handleMobileGameAttempt}
          />
        ) : portalView === 'knowledge' ? (
          <KnowledgeBase />
        ) : (
          // ==========================================
          // ORIGINAL GAME LOBBY
          // ==========================================
          <div className="lobby-content">
            
            {assessmentStage === 'completed' ? (
              <PostTestResults 
                preScores={preTestScores} 
                postScores={postTestScores} 
                evaluationReport={evaluationReport}
                aiFeedback={aiFeedback}
                currentUser={currentUser} 
                onReturn={() => setAssessmentStage('none')}
                isMobile={isMobile}
                onRequireDesktop={() => handleMobileGameAttempt('Post-Assessment Training')}
                onStartPrescribedGame={() => {
                  const targetGame = prescribedGame || (weakestDomain && DOMAINS_LIST.find(d => d.id === weakestDomain)?.games[0]?.id);
                  if (isMobile) {
                    handleMobileGameAttempt(targetGame || 'Recommended Training');
                    return;
                  }
                  if (targetGame) setActiveGame(targetGame);
                }}
              />
            ) : (
              <CyberDashboard
                currentUser={currentUser}
                preTestScores={preTestScores}
                weakestDomain={weakestDomain}
                prescribedGame={prescribedGame}
                personalizedReport={personalizedReport}
                hasPlayedPrescribed={hasPlayedPrescribed}
                onStartPostTest={() => {
                  setAssessmentAnswers({
                    q1: '', q2: '', q3: '', q4: '',
                    q5: '', q6: '', q7: '', q8: '',
                    q9: '', q10: '', q11: '', q12: ''
                  });
                  setAssessmentStage('post-test');
                }}
                onLaunchGame={(game, domain) => {
                  if (isMobile) {
                    handleMobileGameAttempt(game.title);
                    return;
                  }
                  setPendingGameToLaunch({
                    id: game.id,
                    title: game.title,
                    themeClass: domain?.themeClass || 'executive',
                    icon: game.icon
                  });
                }}
                isMobile={isMobile}
                audioEngine={audioEngine}
              />
            )}

            {/* Dynamic Game Launcher & Mode Config Selector Modal Overlay */}
            {pendingGameToLaunch && (
            <div style={{
              position: 'fixed',
              top: 0, left: 0, right: 0, bottom: 0,
              background: 'rgba(11, 15, 25, 0.85)',
              backdropFilter: 'blur(12px)',
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              zIndex: 1000,
              animation: 'fadeIn 0.25s ease-out'
            }} className="game-mode-modal-overlay">
              <div style={{
                background: 'rgba(11, 15, 25, 0.95)',
                border: `2px solid ${DOMAIN_THEMES[pendingGameToLaunch.themeClass]?.color || '#ffffff'}`,
                borderRadius: '16px',
                padding: '1.5rem',
                width: '90%',
                maxWidth: '700px',
                boxShadow: `0 0 45px ${DOMAIN_THEMES[pendingGameToLaunch.themeClass]?.glow || 'rgba(255, 255, 255,0.1)'}`,
                display: 'flex',
                flexDirection: 'column',
                gap: '1rem',
                  maxHeight: '90vh',
                  overflowY: 'auto',
                position: 'relative'
              }} className="game-mode-modal-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <span style={{ fontSize: '1.75rem' }}>{pendingGameToLaunch.icon}</span>
                    <div>
                      <h2 style={{ margin: 0, fontSize: '1.35rem', color: '#ffffff' }}>
                        Launch {pendingGameToLaunch.title}
                      </h2>
                      <span style={{ fontSize: '0.75rem', color: DOMAIN_THEMES[pendingGameToLaunch.themeClass]?.color, fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                        Setup Session Config
                      </span>
                    </div>
                  </div>
                  <button 
                    onClick={() => setPendingGameToLaunch(null)}
                    style={{
                      background: 'transparent',
                      border: 'none',
                      color: 'rgba(255, 255, 255, 0.72)',
                      fontSize: '1.5rem',
                      cursor: 'pointer',
                      padding: '0.5rem',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      transition: 'color 0.2s'
                    }}
                  >
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                  </button>
                </div>

                <div style={{ borderTop: '1px solid rgba(255, 255, 255, 0.08)', paddingTop: '1rem' }}>
                  <div style={{ fontWeight: 'bold', fontSize: '0.9rem', color: DOMAIN_THEMES[pendingGameToLaunch.themeClass]?.color, marginBottom: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    Select Gameplay Mode
                  </div>
                  
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }} className="game-mode-grid">
                    {[
                      { id: 'timed', label: 'Standard Timed', desc: 'Standard 1-minute timed session.' },
                      { id: 'zen', label: 'Zen Mode', desc: 'Unlimited time, counts up, no pressure.' },
                      { id: 'survival', label: 'Survival Mode', desc: 'Start with 3 lives. Errors deduct lives.' },
                      { id: 'target', label: 'Objective Target', desc: 'Ends after exactly 10 trials.' },
                      { id: 'time_attack', label: 'Time Attack', desc: 'Race to get 10 correct hits.' },
                      { id: 'endurance', label: 'Fatigue Endurance', desc: 'Start with 20s. Hit adds +2s, miss subtracts -5s.' }
                    ].map(mode => {
                      const isSelected = selectedGameMode === mode.id;
                      const isHovered = hoveredMode === mode.id;
                      const themeColor = DOMAIN_THEMES[pendingGameToLaunch.themeClass]?.color || '#ffffff';
                      
                      return (
                        <button
                          key={mode.id}
                          type="button"
                          onClick={() => setSelectedGameMode(mode.id)}
                          onMouseEnter={() => setHoveredMode(mode.id)}
                          onMouseLeave={() => setHoveredMode(null)}
                          className="game-mode-btn"
                          style={{
                            minHeight: '60px',
                            background: isSelected ? `rgba(255, 255, 255, 0.05)` : 'rgba(255, 255, 255, 0.02)',
                            border: isSelected ? `2px solid ${themeColor}` : '1.5px solid rgba(255, 255, 255, 0.08)',
                            borderRadius: '8px',
                            color: isSelected ? themeColor : '#ffffff',
                            padding: '0.6rem',
                            cursor: 'pointer',
                            transition: 'all 0.2s',
                            textAlign: 'left',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '0.25rem',
                            transform: isHovered ? 'translateY(-2px)' : 'none',
                            boxShadow: isSelected ? `0 0 10px ${DOMAIN_THEMES[pendingGameToLaunch.themeClass]?.glow}` : 'none'
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                            <SvgLauncherIcon name={mode.id} style={{ color: isSelected ? themeColor : 'rgba(255, 255, 255, 0.72)' }} />
                            <span style={{ fontWeight: 'bold', fontSize: '0.95rem' }}>{mode.label}</span>
                          </div>
                          <span className="game-mode-btn-desc" style={{ fontSize: '0.75rem', color: isSelected ? '#ffffff' : 'rgba(255, 255, 255, 0.72)' }}>{mode.desc}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Hover Rules & Explanation Panel */}
                <div style={{
                  background: 'rgba(11, 15, 25, 0.5)',
                  border: `1.5px solid ${(DOMAIN_THEMES[pendingGameToLaunch.themeClass]?.color || '#ffffff')}33`,
                  borderRadius: '10px',
                  padding: '0.75rem',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.5rem',
                  transition: 'all 0.3s'
                }}>
                  {(() => {
                    const activeModeId = hoveredMode || selectedGameMode || 'timed';
                    const modeDetails = {
                      timed: {
                        title: 'Standard Timed Rules',
                        explanation: 'Traditional cognitive evaluation mode.',
                        rules: 'You have exactly 1 minute (60 seconds) to complete as many correct trials as possible. Speed and accuracy are balanced in real-time by the DDA engine to calculate difficulty adjustments.'
                      },
                      zen: {
                        title: 'Zen Mode Rules',
                        explanation: 'Low-stress cognitive training & warmup practice.',
                        rules: 'Play at your own pace with no ticking timers or life counters. Perfect for warm-ups, learning the game mechanics, or relaxing without speed-accuracy time pressure.'
                      },
                      survival: {
                        title: 'Survival Mode Rules',
                        explanation: 'High-stakes precision focus training.',
                        rules: 'You start the session with exactly 3 lives. Every incorrect input or element timeout subtracts 1 life. The session continues indefinitely until all lives are depleted. Focus on high accuracy!'
                      },
                      target: {
                        title: 'Objective Target Rules',
                        explanation: 'Fixed-length cognitive efficiency benchmark.',
                        rules: 'The game concludes after exactly 10 trials. Your goal is to maximize accuracy rate and minimize average reaction time. Highly effective for clean pre/post benchmark scoring.'
                      },
                      time_attack: {
                        title: 'Time Attack Rules',
                        explanation: 'Rapid motor execution challenge.',
                        rules: 'Race against the clock to complete exactly 10 correct matches as fast as possible. Any mistakes will delay your timer progress. Speed is key!'
                      },
                      endurance: {
                        title: 'Fatigue Endurance Rules',
                        explanation: 'Adaptive threshold capacity training.',
                        rules: 'Start the session with a 20-second timer. Every correct trial adds +2 seconds of bonus time, while each incorrect trial subtracts -5 seconds. Survive and score as long as you can!'
                      }
                    }[activeModeId];

                    return (
                      <>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }} className="game-mode-rules-header">
                          <strong style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.95rem', color: DOMAIN_THEMES[pendingGameToLaunch.themeClass]?.color || '#ffffff' }}>
                            <SvgLauncherIcon name={activeModeId} />
                            {modeDetails.title} {hoveredMode && <span style={{ fontSize: '0.7rem', background: 'rgba(255, 255, 255,0.08)', padding: '0.1rem 0.4rem', borderRadius: '4px', color: 'rgba(255, 255, 255, 0.72)', marginLeft: '0.5rem' }}>Previewing</span>}
                          </strong>
                          <span style={{ fontSize: '0.75rem', fontStyle: 'italic', color: 'rgba(255, 255, 255, 0.72)' }}>
                            {modeDetails.explanation}
                          </span>
                        </div>
                        <p style={{ margin: 0, fontSize: '0.82rem', color: 'rgba(255, 255, 255, 0.72)', lineHeight: '1.5' }}>
                          {modeDetails.rules}
                        </p>
                      </>
                    );
                  })()}
                </div>

                <div style={{ display: 'flex', gap: '1rem', marginTop: '0.5rem' }} className="game-mode-actions">
                  <button
                    onClick={() => setPendingGameToLaunch(null)}
                    style={{
                      flex: 1,
                      padding: '0.75rem',
                      background: 'rgba(255, 255, 255, 0.05)',
                      border: '1px solid rgba(255, 255, 255, 0.08)',
                      borderRadius: '8px',
                      color: 'rgba(255, 255, 255, 0.72)',
                      fontWeight: 'bold',
                      cursor: 'pointer',
                      fontSize: '0.95rem',
                      transition: 'background 0.2s'
                    }}
                  >
                    Cancel
                  </button>
                  
                  <button
                    onClick={() => {
                      if (isMobile) {
                        handleMobileGameAttempt(pendingGameToLaunch.title);
                        setPendingGameToLaunch(null);
                        return;
                      }
                      setActiveGame(pendingGameToLaunch.id);
                      setPendingGameToLaunch(null);
                    }}
                    style={{
                      flex: 2,
                      padding: '0.75rem',
                      background: '#00f0ff',
                      border: 'none',
                      borderRadius: '8px',
                      color: '#0b0f19',
                      fontWeight: 'bold',
                      cursor: 'pointer',
                      fontSize: '0.95rem',
                      boxShadow: `0 4px 15px ${DOMAIN_THEMES[pendingGameToLaunch.themeClass]?.btnGlow || 'rgba(255, 255, 255,0.2)'}`,
                      transition: 'filter 0.2s'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
                      {isMobile ? (
                        <>
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="2" y="3" width="20" height="14" rx="2" /><line x1="8" y1="21" x2="16" y2="21" /><line x1="12" y1="17" x2="12" y2="21" /></svg>
                          <span>Desktop Platform Required</span>
                        </>
                      ) : (
                        <>
                          <span>Start Training Session</span>
                          <SvgLauncherIcon name="start" />
                        </>
                      )}
                    </div>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </main>

      {/* Footer */}
      <footer className="portal-footer">
        <p>&copy; {new Date().getFullYear()} CogniCore Cognitive Training Platform. All rights reserved.</p>
      </footer>
      
      {showShop && <Shop onClose={() => setShowShop(false)} />}
      {showProfileModal && <ErrorBoundary name="ProfileModal"><ProfileModal onClose={() => setShowProfileModal(false)} /></ErrorBoundary>}
      {dailyRewardData && dailyRewardData.granted && <DailyRewardModal rewardData={dailyRewardData} onClose={() => { setDailyRewardData({...dailyRewardData, granted: false}); fetchInventory(); }} />}
      {showLeaderboard && <LeaderboardModal onClose={handleCloseLeaderboard} />}
      {gameRewardsModal && <RewardModal rewards={gameRewardsModal} onClose={() => { setGameRewardsModal(null); fetchInventory(); }} />}
      {/* Offline Storage Warning Banner */}
      <OfflineCacheWarningBanner isVisible={offlineCacheFullWarning} onClose={() => setOfflineCacheFullWarning(false)} />

      {activeAchievements.length > 0 && <AchievementToast achievementIds={activeAchievements} onDone={() => setActiveAchievements([])} />}

      {/* Mobile Desktop-Required Redirection Modal */}
      <DesktopRequiredModal
        isOpen={showDesktopRequiredModal}
        onClose={() => setShowDesktopRequiredModal(false)}
        gameTitle={blockedGameTitle}
      />

      {/* PWD Accessibility Menu overlaid globally */}
      <AccessibilityMenu />
    </div>
  );
}
