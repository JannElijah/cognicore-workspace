import React, { useState, useRef } from 'react';
import useDeviceDetect from '../hooks/useDeviceDetect';

export default function LoginFlow({
  usernameInput,
  setUsernameInput,
  assessmentError,
  assessmentLoading,
  handleCheckUserStatus,
  authSuccessMessage,
  isMobile: isMobileProp
}) {
  const device = useDeviceDetect();
  const isMobile = isMobileProp !== undefined ? isMobileProp : device.isMobile;
  const [agreed, setAgreed] = useState(false);
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [isSignUp, setIsSignUp] = useState(false);
  const [passwordInput, setPasswordInput] = useState('');
  const [confirmPasswordInput, setConfirmPasswordInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [course, setCourse] = useState('');
  const [age, setAge] = useState('');
  const [gender, setGender] = useState('');
  const [pwdStatus, setPwdStatus] = useState('');
  const [formError, setFormError] = useState('');

  const usernameRef = useRef(null);

  const submitLogin = () => {
    setFormError('');
    if (!agreed) {
      setFormError("Please agree to the Data Privacy Agreement before proceeding.");
      return;
    }
    if (isAnonymous) {
      if (!course || !age || !gender || !pwdStatus) {
        setFormError("Please fill in Course, Age, Gender, and PWD Status. You may select 'Prefer not to say'.");
        return;
      }
      const guestId = 'Anon_' + Math.random().toString(36).substring(2, 6).toUpperCase();
      setUsernameInput(guestId);
      handleCheckUserStatus(guestId, course, age, gender, pwdStatus, null, false);
    } else {
      if (!usernameInput) {
        setFormError("Subject username is required.");
        return;
      }
      if (!passwordInput) {
        setFormError("Password is required.");
        return;
      }
      if (isSignUp && passwordInput !== confirmPasswordInput) {
        setFormError("Passwords do not match.");
        return;
      }
      handleCheckUserStatus(usernameInput, null, null, null, null, passwordInput, isSignUp);
    }
  };

  return (
    <div style={{
      maxWidth: '1360px',
      margin: '0.35rem auto 1rem auto',
      padding: '0 1rem',
      position: 'relative',
      fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Inter", sans-serif',
      boxSizing: 'border-box'
    }}>
      {/* Responsive Styles for Desktop vs Mobile */}
      <style>{`
        @media (max-width: 1023px) {
          .cognicore-portal-column {
            width: 100% !important;
            max-width: 440px !important;
            margin: 0 auto !important;
          }
        }
      `}</style>

      {/* Background Cyber Constellation Network */}
      <div style={{
        position: 'absolute',
        top: '-10px',
        left: '0',
        right: '0',
        bottom: '-10px',
        pointerEvents: 'none',
        zIndex: 0,
        opacity: 0.22,
        overflow: 'hidden'
      }}>
        <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <radialGradient id="cyberGlow" cx="50%" cy="35%" r="60%">
              <stop offset="0%" stopColor="#00f0ff" stopOpacity="0.32" />
              <stop offset="45%" stopColor="#00f0ff" stopOpacity="0.12" />
              <stop offset="100%" stopColor="#0b0f19" stopOpacity="0" />
            </radialGradient>
            <pattern id="dotGrid" width="28" height="28" patternUnits="userSpaceOnUse">
              <circle cx="2" cy="2" r="1.1" fill="#00f0ff" fillOpacity="0.35" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#dotGrid)" />
          <rect width="100%" height="100%" fill="url(#cyberGlow)" />
          <line x1="8%" y1="18%" x2="28%" y2="42%" stroke="#00f0ff" strokeWidth="1" strokeOpacity="0.3" />
          <line x1="28%" y1="42%" x2="48%" y2="24%" stroke="#00f0ff" strokeWidth="1" strokeOpacity="0.3" />
          <line x1="48%" y1="24%" x2="68%" y2="48%" stroke="#00f0ff" strokeWidth="1" strokeOpacity="0.25" />
          <line x1="68%" y1="48%" x2="92%" y2="32%" stroke="#00f0ff" strokeWidth="1" strokeOpacity="0.25" />
          <circle cx="28%" cy="42%" r="3" fill="#00f0ff" />
          <circle cx="48%" cy="24%" r="3" fill="#00f0ff" />
          <circle cx="68%" cy="48%" r="3" fill="#00f0ff" />
        </svg>
      </div>

      <div style={{
        position: 'relative',
        zIndex: 1,
        display: 'flex',
        gap: '1.35rem',
        alignItems: 'stretch',
        justifyContent: 'center',
        flexWrap: 'wrap'
      }}>
        {/* ========================================================================= */}
        {/* TRAINING PORTAL (AUTHENTICATION & ONBOARDING) - Primary on Mobile & PC     */}
        {/* ========================================================================= */}
        <div className="cognicore-portal-column" style={{ width: "100%", maxWidth: "460px", margin: "0 auto", display: "flex", flexDirection: "column" }}>
          {/* Header Title aligned with left on desktop */}
          <div style={{
            fontSize: '1.05rem',
            fontWeight: '900',
            letterSpacing: '0.12em',
            color: 'transparent',
            marginBottom: '0.5rem',
            textTransform: 'uppercase',
            userSelect: 'none',
            padding: '0 0.25rem',
            display: isMobile ? 'none' : 'block'
          }}>
            PORTAL ACCESS
          </div>

          <div style={{
            position: 'relative',
            background: '#0b0f19',
            border: '1.5px solid rgba(0, 240, 255, 0.45)',
            borderRadius: '16px',
            padding: '1.25rem 1.4rem 1rem 1.4rem',
            boxShadow: '0 0 25px rgba(0, 240, 255, 0.15), inset 0 1px 0 rgba(255, 255, 255, 0.1), 0 20px 50px rgba(0, 0, 0, 0.85)',
            backdropFilter: 'blur(20px)',
            WebkitBackdropFilter: 'blur(20px)',
            transition: 'all 0.3s ease',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            flex: 1
          }}>
            {/* Top Logo */}
            <div style={{ textAlign: 'center', marginBottom: '0.4rem' }}>
              <img
                src="/logo.png"
                alt="CogniCore"
                style={{
                  maxHeight: '38px',
                  width: 'auto',
                  margin: '0 auto',
                  display: 'block',
                  filter: 'drop-shadow(0 0 16px rgba(0, 240, 255, 0.6))'
                }}
              />
            </div>

            <h2 style={{
              color: '#ffffff',
              margin: '0 0 0.65rem 0',
              textAlign: 'center',
              fontSize: '1.05rem',
              letterSpacing: '0.12em',
              fontWeight: '900',
              textTransform: 'uppercase',
              textShadow: '0 2px 10px rgba(0, 0, 0,0.8)'
            }}>
              TRAINING PORTAL
            </h2>

            {/* Segmented Control: Standard Login vs Anonymous Participant */}
            <div style={{
              display: 'flex',
              gap: '0.35rem',
              marginBottom: '0.65rem',
              background: 'rgba(11, 15, 25, 0.8)',
              borderRadius: '8px',
              padding: '0.25rem',
              border: '1px solid rgba(255, 255, 255, 0.08)'
            }}>
              <button
                type="button"
                onClick={() => setIsAnonymous(false)}
                style={{
                  flex: 1,
                  padding: '0.45rem 0.3rem',
                  border: !isAnonymous ? '1px solid #00f0ff' : '1px solid transparent',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontWeight: '800',
                  fontSize: '0.76rem',
                  letterSpacing: '0.03em',
                  background: !isAnonymous ? 'rgba(0, 240, 255, 0.2)' : 'transparent',
                  color: !isAnonymous ? '#ffffff' : 'rgba(255, 255, 255, 0.72)',
                  boxShadow: !isAnonymous ? '0 0 10px rgba(0, 240, 255, 0.3)' : 'none',
                  transition: 'all 0.2s ease'
                }}
              >
                Standard Login
              </button>
              <button
                type="button"
                onClick={() => setIsAnonymous(true)}
                style={{
                  flex: 1,
                  padding: '0.45rem 0.3rem',
                  border: isAnonymous ? '1px solid #00f0ff' : '1px solid transparent',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontWeight: '800',
                  fontSize: '0.76rem',
                  letterSpacing: '0.03em',
                  background: isAnonymous ? 'rgba(0, 240, 255, 0.2)' : 'transparent',
                  color: isAnonymous ? '#ffffff' : 'rgba(255, 255, 255, 0.72)',
                  boxShadow: isAnonymous ? '0 0 10px rgba(0, 240, 255, 0.3)' : 'none',
                  transition: 'all 0.2s ease'
                }}
              >
                Anonymous Participant
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
              {!isAnonymous ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
                  {/* Sub-Toggle: Log In vs Create Account */}
                  <div style={{
                    display: 'flex',
                    gap: '0.25rem',
                    background: 'rgba(11, 15, 25, 0.6)',
                    borderRadius: '6px',
                    padding: '0.2rem',
                    border: '1px solid rgba(255, 255, 255, 0.06)'
                  }}>
                    <button
                      type="button"
                      onClick={() => setIsSignUp(false)}
                      style={{
                        flex: 1,
                        padding: '0.35rem',
                        border: 'none',
                        borderRadius: '4px',
                        cursor: 'pointer',
                        fontWeight: '800',
                        fontSize: '0.74rem',
                        background: !isSignUp ? 'rgba(255, 255, 255, 0.16)' : 'transparent',
                        color: !isSignUp ? '#ffffff' : 'rgba(255, 255, 255, 0.72)'
                      }}
                    >
                      Log In
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsSignUp(true)}
                      style={{
                        flex: 1,
                        padding: '0.35rem',
                        border: 'none',
                        borderRadius: '4px',
                        cursor: 'pointer',
                        fontWeight: '800',
                        fontSize: '0.74rem',
                        background: isSignUp ? 'rgba(255, 255, 255, 0.16)' : 'transparent',
                        color: isSignUp ? '#ffffff' : 'rgba(255, 255, 255, 0.72)'
                      }}
                    >
                      Create Account
                    </button>
                  </div>

                  {/* Subject Username Input */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
                    <label style={{ fontSize: '0.7rem', color: 'rgba(255, 255, 255, 0.72)', fontWeight: '900', letterSpacing: '0.06em', textTransform: 'uppercase' }}>
                      SUBJECT USERNAME
                    </label>
                    <input
                      ref={usernameRef}
                      type="text"
                      value={usernameInput}
                      onChange={(e) => setUsernameInput(e.target.value)}
                      placeholder="e.g. subject_01"
                      style={{
                        height: '38px',
                        background: 'rgba(11, 15, 25, 0.85)',
                        border: '1px solid rgba(0, 240, 255, 0.5)',
                        borderRadius: '6px',
                        color: '#ffffff',
                        padding: '0 0.75rem',
                        fontSize: '0.88rem',
                        fontWeight: '600',
                        outline: 'none',
                        width: '100%',
                        boxSizing: 'border-box',
                        boxShadow: 'inset 0 1px 4px rgba(0, 0, 0,0.6)'
                      }}
                      onFocus={e => e.currentTarget.style.borderColor = '#00f0ff'}
                      onBlur={e => e.currentTarget.style.borderColor = 'rgba(0, 240, 255, 0.5)'}
                    />
                  </div>

                  {/* Password Input */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
                    <label style={{ fontSize: '0.7rem', color: 'rgba(255, 255, 255, 0.72)', fontWeight: '900', letterSpacing: '0.06em', textTransform: 'uppercase' }}>
                      PASSWORD
                    </label>
                    <div style={{ position: 'relative', display: 'flex', alignItems: 'center', width: '100%' }}>
                      <input
                        type={showPassword ? "text" : "password"}
                        value={passwordInput}
                        onChange={(e) => setPasswordInput(e.target.value)}
                        placeholder="Enter password"
                        style={{
                          height: '38px',
                          background: 'rgba(11, 15, 25, 0.85)',
                          border: '1px solid rgba(0, 240, 255, 0.5)',
                          borderRadius: '6px',
                          color: '#ffffff',
                          padding: '0 2.2rem 0 0.75rem',
                          fontSize: '0.88rem',
                          fontWeight: '600',
                          outline: 'none',
                          width: '100%',
                          boxSizing: 'border-box',
                          boxShadow: 'inset 0 1px 4px rgba(0, 0, 0,0.6)'
                        }}
                        onFocus={e => e.currentTarget.style.borderColor = '#00f0ff'}
                        onBlur={e => e.currentTarget.style.borderColor = 'rgba(0, 240, 255, 0.5)'}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' && !assessmentLoading && agreed) {
                            submitLogin();
                          }
                        }}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        style={{
                          position: 'absolute',
                          right: '0.45rem',
                          background: 'transparent',
                          border: 'none',
                          color: 'rgba(255, 255, 255, 0.72)',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          padding: '0.25rem',
                          outline: 'none'
                        }}
                        title={showPassword ? "Hide password" : "Show password"}
                      >
                        {showPassword ? (
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path>
                            <line x1="1" y1="23" x2="23" y2="23"></line>
                          </svg>
                        ) : (
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                            <circle cx="12" cy="12" r="3"></circle>
                          </svg>
                        )}
                      </button>
                    </div>
                  </div>

                  {isSignUp && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
                      <label style={{ fontSize: '0.7rem', color: 'rgba(255, 255, 255, 0.72)', fontWeight: '900', letterSpacing: '0.06em', textTransform: 'uppercase' }}>
                        CONFIRM PASSWORD
                      </label>
                      <div style={{ position: 'relative', display: 'flex', alignItems: 'center', width: '100%' }}>
                        <input
                          type={showConfirmPassword ? "text" : "password"}
                          value={confirmPasswordInput}
                          onChange={(e) => setConfirmPasswordInput(e.target.value)}
                          placeholder="Confirm password"
                          style={{
                            height: '38px',
                            background: 'rgba(11, 15, 25, 0.85)',
                            border: '1px solid rgba(0, 240, 255, 0.5)',
                            borderRadius: '6px',
                            color: '#ffffff',
                            padding: '0 2.2rem 0 0.75rem',
                            fontSize: '0.88rem',
                            fontWeight: '600',
                            outline: 'none',
                            width: '100%',
                            boxSizing: 'border-box'
                          }}
                          onFocus={e => e.currentTarget.style.borderColor = '#00f0ff'}
                          onBlur={e => e.currentTarget.style.borderColor = 'rgba(0, 240, 255, 0.5)'}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' && !assessmentLoading && agreed) {
                              submitLogin();
                            }
                          }}
                        />
                        <button
                          type="button"
                          onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                          style={{
                            position: 'absolute',
                            right: '0.45rem',
                            background: 'transparent',
                            border: 'none',
                            color: 'rgba(255, 255, 255, 0.72)',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            padding: '0.25rem',
                            outline: 'none'
                          }}
                          title={showConfirmPassword ? "Hide password" : "Show password"}
                        >
                          {showConfirmPassword ? (
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                              <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path>
                              <line x1="1" y1="23" x2="23" y2="23"></line>
                            </svg>
                          ) : (
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                              <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                              <circle cx="12" cy="12" r="3"></circle>
                            </svg>
                          )}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
                  <p style={{ color: 'rgba(255, 255, 255, 0.72)', fontSize: '0.76rem', margin: '0', lineHeight: '1.35' }}>
                    Demographic data below is collected strictly for cohort analysis.
                  </p>
                  <input
                    type="text"
                    placeholder="Course / Program (e.g. BSCS)"
                    value={course}
                    onChange={e => setCourse(e.target.value)}
                    style={{ height: '36px', background: 'rgba(11, 15, 25, 0.85)', border: '1px solid rgba(0, 240, 255, 0.45)', borderRadius: '6px', color: '#ffffff', padding: '0 0.7rem', fontSize: '0.85rem', outline: 'none', width: '100%', boxSizing: 'border-box' }}
                  />
                  <div style={{ display: 'flex', gap: '0.45rem', width: '100%', boxSizing: 'border-box' }}>
                    <input
                      type="number"
                      placeholder="Age"
                      value={age}
                      onChange={e => setAge(e.target.value)}
                      style={{ height: '36px', flex: 1, width: '100%', minWidth: 0, background: 'rgba(11, 15, 25, 0.85)', border: '1px solid rgba(0, 240, 255, 0.45)', borderRadius: '6px', color: '#ffffff', padding: '0 0.7rem', fontSize: '0.85rem', outline: 'none', boxSizing: 'border-box' }}
                    />
                    <select
                      value={gender}
                      onChange={e => setGender(e.target.value)}
                      style={{ height: '36px', flex: 1, width: '100%', minWidth: 0, background: '#0b0f19', border: '1px solid rgba(0, 240, 255, 0.45)', borderRadius: '6px', color: '#ffffff', padding: '0 0.5rem', fontSize: '0.82rem', outline: 'none', boxSizing: 'border-box' }}
                    >
                      <option value="" disabled>Gender</option>
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Other">Other</option>
                      <option value="Prefer not to say">Prefer not to say</option>
                    </select>
                  </div>
                  <select
                    value={pwdStatus}
                    onChange={e => setPwdStatus(e.target.value)}
                    style={{ height: '36px', background: '#0b0f19', border: '1px solid rgba(0, 240, 255, 0.45)', borderRadius: '6px', color: '#ffffff', padding: '0 0.5rem', fontSize: '0.82rem', outline: 'none', width: '100%', boxSizing: 'border-box' }}
                  >
                    <option value="" disabled>PWD Status</option>
                    <option value="None">None</option>
                    <option value="Visual Impairment">Visual Impairment</option>
                    <option value="Hearing Impairment">Hearing Impairment</option>
                    <option value="Motor/Physical Disability">Motor/Physical Disability</option>
                    <option value="Cognitive/Learning Disability">Cognitive/Learning Disability</option>
                    <option value="Other">Other</option>
                    <option value="Prefer not to say">Prefer not to say</option>
                  </select>
                </div>
              )}

              {/* Data Privacy Agreement Checkbox Card */}
              <div style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: '0.65rem',
                margin: '0.15rem 0',
                background: 'rgba(0, 240, 255, 0.05)',
                padding: '0.65rem 0.85rem',
                borderRadius: '8px',
                border: '1px solid rgba(0, 240, 255, 0.25)'
              }}>
                <input
                  type="checkbox"
                  id="disclaimerAgree"
                  checked={agreed}
                  onChange={(e) => setAgreed(e.target.checked)}
                  style={{
                    minWidth: '18px',
                    minHeight: '18px',
                    accentColor: '#00f0ff',
                    cursor: 'pointer',
                    marginTop: '2px',
                    flexShrink: 0
                  }}
                />
                <label htmlFor="disclaimerAgree" style={{ fontSize: '0.76rem', color: '#ffffff', lineHeight: '1.4', cursor: 'pointer' }}>
                  <strong style={{ color: '#ffffff' }}>Data Privacy Agreement:</strong> I acknowledge that my performance telemetry and assessment results will be collected and strictly used for academic research purposes only.
                </label>
              </div>

              {formError && (
                <div style={{ background: 'rgba(0, 240, 255, 0.15)', border: '1px solid #00f0ff', color: '#ffffff', padding: '0.45rem', borderRadius: '6px', fontSize: '0.76rem', textAlign: 'center', fontWeight: '700' }}>
                  ⚠️ {formError}
                </div>
              )}

              {assessmentError && (
                <div style={{ color: '#00f0ff', fontSize: '0.76rem', fontWeight: 'bold', textAlign: 'center' }}>
                  ⚠️ {assessmentError}
                </div>
              )}

              {/* Action Button: Log In & Begin */}
              <button
                type="button"
                onClick={submitLogin}
                disabled={assessmentLoading || !agreed}
                style={{
                  background: agreed
                    ? '#00f0ff'
                    : '#0b0f19',
                  color: agreed ? '#0b0f19' : 'rgba(255, 255, 255, 0.45)',
                  border: agreed ? 'none' : '1px solid rgba(255, 255, 255, 0.16)',
                  borderRadius: '8px',
                  padding: '0.68rem',
                  fontSize: '0.92rem',
                  fontWeight: '900',
                  letterSpacing: '0.05em',
                  cursor: agreed ? 'pointer' : 'not-allowed',
                  transition: 'all 0.2s ease',
                  width: '100%',
                  boxShadow: agreed 
                    ? '0 0 20px rgba(0, 240, 255, 0.45), 0 4px 12px rgba(0, 0, 0,0.6)' 
                    : 'none',
                  marginTop: '0.1rem',
                  textTransform: 'uppercase'
                }}
                onMouseOver={(e) => {
                  if (agreed) {
                    e.currentTarget.style.filter = 'brightness(1.15)';
                    e.currentTarget.style.transform = 'translateY(-1px)';
                  }
                }}
                onMouseOut={(e) => {
                  if (agreed) {
                    e.currentTarget.style.filter = 'brightness(1.0)';
                    e.currentTarget.style.transform = 'none';
                  }
                }}
              >
                {assessmentLoading ? 'Verifying Profile...' : (isAnonymous || isSignUp ? 'Create Account & Begin →' : 'Log In & Begin →')}
              </button>

              {/* Bottom Footer Callout: PARTICIPANT ACCESS SECURED */}
              <div style={{
                textAlign: 'center',
                marginTop: '0.35rem',
                paddingTop: '0.45rem',
                borderTop: '1px solid rgba(255, 255, 255, 0.08)'
              }}>
                <div style={{ fontSize: '0.65rem', fontWeight: '900', color: 'rgba(255, 255, 255, 0.72)', letterSpacing: '0.12em', textTransform: 'uppercase' }}>
                  PARTICIPANT ACCESS SECURED
                </div>
                <div style={{ display: 'flex', justifyContent: 'center', gap: '4px', marginTop: '4px' }}>
                  <span style={{ width: '4px', height: '4px', borderRadius: '50%', background: '#00f0ff', boxShadow: '0 0 5px #00f0ff' }} />
                  <span style={{ width: '4px', height: '4px', borderRadius: '50%', background: '#00f0ff', boxShadow: '0 0 5px #00f0ff' }} />
                  <span style={{ width: '4px', height: '4px', borderRadius: '50%', background: '#00f0ff', boxShadow: '0 0 5px #00f0ff' }} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
