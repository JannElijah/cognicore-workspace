import React from 'react';
import { render, screen, fireEvent, act } from '@testing-library/react';
import '@testing-library/jest-dom';

jest.mock('phaser', () => ({
  __esModule: true,
  default: {},
}));

jest.mock('../utils/apiClient.js', () => ({
  API_BASE: 'http://localhost:5000',
}));

jest.mock('../hooks/useDeviceDetect', () => ({
  __esModule: true,
  default: () => ({ isMobile: false }),
}));

import LiveDdaHud from '../components/LiveDdaHud';
import RewardModal from '../components/RewardModal';
import PostTestResults from '../components/PostTestResults';
import PretestResults from '../components/PretestResults';
import AssessmentFlow from '../components/AssessmentFlow';
import LoginFlow from '../components/LoginFlow';
import CyberDashboard from '../components/CyberDashboard';
import PauseOverlay from '../components/PauseOverlay';
import { createMlHud, updateMlHud } from '../games/seriousGameOverlay';

describe('Post-Defense UI Revisions (#8, #9, #12)', () => {
  it('LiveDdaHud renders streamlined companion without live confidence or developer telemetry', () => {
    const { container } = render(
      <LiveDdaHud
        gameType="StroopShift"
        ddaParameters={{ difficulty_level: 2 }}
        cognitiveProfile={{ archetype: 'Steady Improver', confidence_score: 0.78 }}
        liveMetrics={[{ accuracy: 1, rt: 750, hesitation: 300, spamClicks: 0 }]}
        isMuted={false}
        onToggleMute={jest.fn()}
      />
    );

    expect(screen.getByText('LIVE COMPANION')).toBeInTheDocument();
    expect(screen.getByText('Steady Improver')).toBeInTheDocument();
    expect(screen.getByText('Flow Zone')).toBeInTheDocument();
    expect(screen.queryByText(/DECISION CONFIDENCE/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/DEVELOPER TELEMETRY/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/LONGITUDINAL PROGRESS SLOPES/i)).not.toBeInTheDocument();
    expect(container.textContent).not.toContain('%');
  });

  it('RewardModal displays Decision Confidence percentage at the end of a session', () => {
    render(
      <RewardModal
        rewards={{ xp: 120, coins: 35, leveled_up: false, confidence: 88 }}
        onClose={jest.fn()}
      />
    );

    expect(screen.getByText(/Decision Confidence/i)).toBeInTheDocument();
    expect(screen.getByText('88%')).toBeInTheDocument();
  });

  it('PostTestResults displays Assessment Decision Confidence at the end of post-test', () => {
    render(
      <PostTestResults
        preScores={{
          spatial_visual_memory: 70,
          logical_mathematical: 65,
          reflexes_and_focus: 60,
          executive_strategy: 55,
        }}
        postScores={{
          spatial_visual_memory: 85,
          logical_mathematical: 80,
          reflexes_and_focus: 75,
          executive_strategy: 75,
        }}
        evaluationReport={{ confidence_score: 0.91 }}
        aiFeedback="**Significant Advancements:** Strong gains observed."
        currentUser="subject_01"
        onReturn={jest.fn()}
        isMobile={false}
      />
    );

    expect(screen.getByText(/Assessment Decision Confidence/i)).toBeInTheDocument();
    expect(screen.getByText('91%')).toBeInTheDocument();
  });

  it('LoginFlow renders clean centered TRAINING PORTAL without Cognitive Research Pipeline clutter', () => {
    render(
      <LoginFlow
        usernameInput=""
        setUsernameInput={jest.fn()}
        assessmentError=""
        assessmentLoading={false}
        handleCheckUserStatus={jest.fn()}
        isMobile={false}
      />
    );

    expect(screen.getByText('TRAINING PORTAL')).toBeInTheDocument();
    expect(screen.queryByText(/COGNITIVE RESEARCH PIPELINE/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/RESEARCH ROADMAP/i)).not.toBeInTheDocument();
  });

  it('CyberDashboard omits Daily Quests and View Scientific Validity buttons', () => {
    render(
      <CyberDashboard
        currentUser="subject_01"
        preTestScores={{
          spatial_visual_memory: 80,
          logical_mathematical: 70,
          reflexes_and_focus: 65,
          executive_strategy: 60,
        }}
        weakestDomain="executive_strategy"
        prescribedGame="PriorityQueue"
        personalizedReport={{ archetype: 'Steady Improver' }}
        hasPlayedPrescribed={false}
        onStartPostTest={jest.fn()}
        onLaunchGame={jest.fn()}
        isMobile={false}
      />
    );

    expect(screen.getByText(/DAILY PRESCRIBED WORKOUT/i)).toBeInTheDocument();
    expect(screen.queryByText(/VIEW SCIENTIFIC VALIDITY/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/DAILY QUESTS/i)).not.toBeInTheDocument();
  });

  it('PauseOverlay omits academic citations and telemetry jargon when paused', () => {
    render(
      <PauseOverlay
        isPaused={true}
        onTogglePause={jest.fn()}
        onPauseRequest={jest.fn()}
      />
    );

    expect(screen.getByText('TRAINING PAUSED')).toBeInTheDocument();
    expect(screen.queryByText(/Moon & Seo/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Telemetry capture/i)).not.toBeInTheDocument();
  });

  it('createMlHud and updateMlHud do not render live confidence text on Phaser canvas', () => {
    const mockScene = {
      scale: { height: 720 },
      archetype: 'Fast Learner',
      archetypeConfidence: 0.92,
      difficultyLevel: 3,
      add: {
        text: jest.fn(),
      },
    };

    createMlHud(mockScene, 0x00f0ff);
    updateMlHud(mockScene);

    expect(mockScene.add.text).not.toHaveBeenCalled();
    expect(mockScene.mlHudText).toBeNull();
  });

  it('PretestResults uses high-contrast dark cards and places TARGET FOCUS on the weakest domain', () => {
    const { container } = render(
      <PretestResults
        preTestScores={{
          executive_strategy: 60,
          logical_mathematical: 70,
          reflexes_and_focus: 40,
          spatial_visual_memory: 75,
        }}
        weakestDomain="reflexes_and_focus"
        prescribedGame="speed_tap"
        personalizedReport={{ archetype: 'The Learner' }}
        onStartPrescribedGame={jest.fn()}
        onProceedToDashboard={jest.fn()}
        isMobile={false}
      />
    );

    expect(screen.getByText('TARGET FOCUS')).toBeInTheDocument();
    const weakestCard = screen.getByText('TARGET FOCUS').closest('div').parentElement;
    expect(weakestCard.textContent).toContain('Reflexes & Focus');
    expect(container.innerHTML).not.toContain('rgba(0, 240, 255, 0.75)');
  });

  it('AssessmentFlow omits the confidence meter during pre-test and advances directly', () => {
    jest.useFakeTimers();
    const { container } = render(
      <AssessmentFlow
        assessmentStage="pre-test"
        handleSubmitAssessment={jest.fn()}
        assessmentError=""
        currentUser="subject_01"
        assessmentLoading={false}
      />
    );

    expect(screen.queryByText(/2\. Confidence Rating/i)).not.toBeInTheDocument();
    expect(screen.getByText(/2\. Dynamic Calibration/i)).toBeInTheDocument();

    fireEvent.click(screen.getByText(/Begin Assessment/i));
    const firstOption = container.querySelector('.assessment-option-row');
    expect(firstOption).toBeTruthy();
    fireEvent.click(firstOption);
    fireEvent.click(screen.getByText(/Submit Answer/i));

    expect(screen.queryByText(/CONFIDENCE CALIBRATION/i)).not.toBeInTheDocument();

    act(() => {
      jest.advanceTimersByTime(500);
    });

    expect(screen.queryByText(/CONFIDENCE CALIBRATION/i)).not.toBeInTheDocument();
    expect(screen.getByText(/DECISION CONSOLE/i)).toBeInTheDocument();
    jest.useRealTimers();
  });

  it('AssessmentFlow displays the confidence meter only during post-test', () => {
    render(
      <AssessmentFlow
        assessmentStage="post-test"
        handleSubmitAssessment={jest.fn()}
        assessmentError=""
        currentUser="subject_01"
        assessmentLoading={false}
      />
    );

    expect(screen.getByText(/2\. Confidence Rating/i)).toBeInTheDocument();
    expect(screen.getByText(/3\. Dynamic Calibration/i)).toBeInTheDocument();

    fireEvent.click(screen.getByText(/Begin Assessment/i));
    const firstOption = document.querySelector('.assessment-option-row');
    expect(firstOption).toBeTruthy();
    fireEvent.click(firstOption);
    fireEvent.click(screen.getByText(/Submit Answer/i));

    expect(screen.getByText(/CONFIDENCE CALIBRATION/i)).toBeInTheDocument();
    expect(screen.getByText(/SELECT YOUR CERTAINTY/i)).toBeInTheDocument();
  });
});
