import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Easing,
  cancelAnimation,
  useSharedValue,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';

import { buzz } from '@/engine/haptics';
import { defaultCue, type Phase, type Segment } from '@/data/methods';

export type SessionStatus = 'ready' | 'countdown' | 'running' | 'paused' | 'complete';

export interface SessionSnapshot {
  status: SessionStatus;
  segmentIndex: number;
  segment: Segment | null;
  phase: Phase | null;
  cue: string;
  /** Whole seconds remaining in the current phase (counts down). */
  phaseSecondsLeft: number;
  /** Seconds spent in the current segment (counts up — used for retention). */
  segmentSeconds: number;
  /** 0..1 across the whole session (estimated). */
  overallProgress: number;
  /** Completed inhale count across the session. */
  breaths: number;
  /** Total practised seconds. */
  elapsedSeconds: number;
  countdownValue: number;
  /** True while an untilTap retention segment waits for the user. */
  awaitingTap: boolean;
}

export interface BreathSessionControls {
  start: () => void;
  pause: () => void;
  resume: () => void;
  /** Ends an untilTap retention segment (or skips ahead). */
  continueFromHold: () => void;
  reset: () => void;
}

export interface BreathSession extends SessionSnapshot, BreathSessionControls {
  /** 0→1 within the current phase, eased for breathing. */
  progress: SharedValue<number>;
  /** Duration of the current phase in ms (for visuals that need pacing). */
  phaseDurationMs: SharedValue<number>;
  /** 1 while running, 0 while paused/idle — lets visuals freeze gracefully. */
  isLive: SharedValue<number>;
}

const breathEasing = Easing.bezier(0.42, 0, 0.4, 1);
const COUNTDOWN_SECONDS = 3;

function loopSeconds(seg: Segment): number {
  return seg.loop.reduce((acc, p) => acc + p.seconds, 0);
}

/** Estimated seconds for a segment (untilTap retention guessed at 60s). */
function segmentEstimate(seg: Segment): number {
  if (seg.untilTap) return 60;
  if (seg.cycles) return seg.cycles * loopSeconds(seg);
  return seg.durationSeconds ?? loopSeconds(seg);
}

export function useBreathSession(segments: Segment[], onComplete?: (stats: { seconds: number; breaths: number }) => void): BreathSession {
  const [status, setStatus] = useState<SessionStatus>('ready');
  const [segmentIndex, setSegmentIndex] = useState(0);
  const [phaseIndex, setPhaseIndex] = useState(0);
  const [phaseSecondsLeft, setPhaseSecondsLeft] = useState(0);
  const [segmentSeconds, setSegmentSeconds] = useState(0);
  const [breaths, setBreaths] = useState(0);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [countdownValue, setCountdownValue] = useState(COUNTDOWN_SECONDS);

  const progress = useSharedValue(0);
  const phaseDurationMs = useSharedValue(4000);
  const isLive = useSharedValue(0);

  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const tickRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const phaseEndsAt = useRef(0);
  const phaseRemainingMs = useRef(0);
  const segmentStartedAt = useRef(0);
  const segmentAccumulated = useRef(0);
  const sessionStartedAt = useRef(0);
  const sessionAccumulated = useRef(0);
  const cycleRef = useRef(0);
  const segElapsedRef = useRef(0);
  const breathsRef = useRef(0);
  const positionRef = useRef({ seg: 0, phase: 0 });
  const statusRef = useRef<SessionStatus>('ready');
  const onCompleteRef = useRef(onComplete);
  useEffect(() => {
    onCompleteRef.current = onComplete;
  });

  const totalEstimate = useMemo(
    () => Math.max(1, segments.reduce((acc, s) => acc + segmentEstimate(s), 0)),
    [segments]
  );

  const setStatusBoth = (s: SessionStatus) => {
    statusRef.current = s;
    setStatus(s);
  };

  const clearTimers = () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    if (tickRef.current) clearInterval(tickRef.current);
    timeoutRef.current = null;
    tickRef.current = null;
  };

  const startTicker = () => {
    if (tickRef.current) clearInterval(tickRef.current);
    tickRef.current = setInterval(() => {
      if (statusRef.current !== 'running') return;
      const now = Date.now();
      setPhaseSecondsLeft(Math.max(0, Math.ceil((phaseEndsAt.current - now) / 1000)));
      setSegmentSeconds(Math.floor((segmentAccumulated.current + (now - segmentStartedAt.current)) / 1000));
      setElapsedSeconds(Math.floor((sessionAccumulated.current + (now - sessionStartedAt.current)) / 1000));
    }, 200);
  };

  const finish = useCallback(() => {
    clearTimers();
    const seconds = Math.floor((sessionAccumulated.current + (Date.now() - sessionStartedAt.current)) / 1000);
    setElapsedSeconds(seconds);
    isLive.value = 0;
    progress.value = withTiming(0, { duration: 900, easing: breathEasing });
    setStatusBoth('complete');
    buzz('complete');
    onCompleteRef.current?.({ seconds, breaths: breathsRef.current });
  }, [isLive, progress]);

  // runPhase and advance are mutually recursive; the ref breaks the cycle
  // without stale-closure risk across re-renders.
  const advanceRef = useRef<() => void>(() => {});

  /** Begin the phase at positionRef, animating progress and scheduling the advance. */
  const runPhase = useCallback(() => {
    const { seg: si, phase: pi } = positionRef.current;
    const seg = segments[si];
    if (!seg) {
      finish();
      return;
    }
    const ph = seg.loop[pi];
    if (!ph) return;

    setSegmentIndex(si);
    setPhaseIndex(pi);

    const ms = ph.seconds * 1000;
    phaseDurationMs.value = ms;
    phaseEndsAt.current = Date.now() + ms;
    setPhaseSecondsLeft(Math.ceil(ph.seconds));

    progress.value = 0;
    progress.value = withTiming(1, { duration: ms, easing: breathEasing });

    timeoutRef.current = setTimeout(() => advanceRef.current(), ms);
  }, [segments, finish, phaseDurationMs, progress]);

  const advance = useCallback(() => {
    const { seg: si, phase: pi } = positionRef.current;
    const seg = segments[si];
    if (!seg) {
      finish();
      return;
    }

    const finished = seg.loop[pi];
    if (finished?.kind === 'inhale') {
      breathsRef.current += 1;
      setBreaths((b) => b + 1);
    }

    const nextPhase = pi + 1;
    if (nextPhase < seg.loop.length) {
      positionRef.current = { seg: si, phase: nextPhase };
      buzz('phase');
      runPhase();
      return;
    }

    // Loop finished — one full cycle done.
    cycleRef.current += 1;
    segElapsedRef.current += loopSeconds(seg);

    const segmentDone = seg.untilTap
      ? false // retention keeps looping until the user taps
      : seg.cycles
        ? cycleRef.current >= seg.cycles
        : segElapsedRef.current >= (seg.durationSeconds ?? loopSeconds(seg));

    if (!segmentDone) {
      positionRef.current = { seg: si, phase: 0 };
      buzz('phase');
      runPhase();
      return;
    }

    const nextSeg = si + 1;
    if (nextSeg >= segments.length) {
      finish();
      return;
    }
    positionRef.current = { seg: nextSeg, phase: 0 };
    cycleRef.current = 0;
    segElapsedRef.current = 0;
    segmentAccumulated.current = 0;
    segmentStartedAt.current = Date.now();
    setSegmentSeconds(0);
    buzz('segment');
    runPhase();
  }, [segments, finish, runPhase]);
  useEffect(() => {
    advanceRef.current = advance;
  }, [advance]);

  const start = useCallback(() => {
    if (statusRef.current !== 'ready') return;
    setStatusBoth('countdown');
    setCountdownValue(COUNTDOWN_SECONDS);
    let n = COUNTDOWN_SECONDS;
    buzz('tap');
    const step = () => {
      n -= 1;
      if (n > 0) {
        setCountdownValue(n);
        buzz('tap');
        timeoutRef.current = setTimeout(step, 1000);
      } else {
        positionRef.current = { seg: 0, phase: 0 };
        cycleRef.current = 0;
        segElapsedRef.current = 0;
        sessionStartedAt.current = Date.now();
        sessionAccumulated.current = 0;
        segmentStartedAt.current = Date.now();
        segmentAccumulated.current = 0;
        isLive.value = withTiming(1, { duration: 600 });
        setStatusBoth('running');
        buzz('segment');
        startTicker();
        runPhase();
      }
    };
    timeoutRef.current = setTimeout(step, 1000);
  }, [isLive, runPhase]);

  const pause = useCallback(() => {
    if (statusRef.current !== 'running') return;
    clearTimers();
    const now = Date.now();
    phaseRemainingMs.current = Math.max(0, phaseEndsAt.current - now);
    segmentAccumulated.current += now - segmentStartedAt.current;
    sessionAccumulated.current += now - sessionStartedAt.current;
    cancelAnimation(progress);
    isLive.value = withTiming(0, { duration: 400 });
    setStatusBoth('paused');
    buzz('tap');
  }, [isLive, progress]);

  const resume = useCallback(() => {
    if (statusRef.current !== 'paused') return;
    const now = Date.now();
    segmentStartedAt.current = now;
    sessionStartedAt.current = now;
    phaseEndsAt.current = now + phaseRemainingMs.current;

    const { seg: si, phase: pi } = positionRef.current;
    const ph = segments[si]?.loop[pi];
    const fullMs = (ph?.seconds ?? 4) * 1000;
    const already = fullMs > 0 ? 1 - phaseRemainingMs.current / fullMs : 0;
    progress.value = Math.min(1, Math.max(0, already));
    progress.value = withTiming(1, { duration: phaseRemainingMs.current, easing: Easing.out(Easing.quad) });

    isLive.value = withTiming(1, { duration: 400 });
    setStatusBoth('running');
    buzz('tap');
    startTicker();
    timeoutRef.current = setTimeout(() => advance(), phaseRemainingMs.current);
  }, [segments, advance, isLive, progress]);

  const continueFromHold = useCallback(() => {
    if (statusRef.current !== 'running') return;
    const seg = segments[positionRef.current.seg];
    if (!seg?.untilTap) return;
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    cancelAnimation(progress);
    const nextSeg = positionRef.current.seg + 1;
    if (nextSeg >= segments.length) {
      finish();
      return;
    }
    positionRef.current = { seg: nextSeg, phase: 0 };
    cycleRef.current = 0;
    segElapsedRef.current = 0;
    segmentAccumulated.current = 0;
    segmentStartedAt.current = Date.now();
    setSegmentSeconds(0);
    buzz('segment');
    runPhase();
  }, [segments, finish, progress, runPhase]);

  const reset = useCallback(() => {
    clearTimers();
    cancelAnimation(progress);
    progress.value = 0;
    isLive.value = 0;
    positionRef.current = { seg: 0, phase: 0 };
    cycleRef.current = 0;
    segElapsedRef.current = 0;
    breathsRef.current = 0;
    sessionAccumulated.current = 0;
    segmentAccumulated.current = 0;
    setSegmentIndex(0);
    setPhaseIndex(0);
    setBreaths(0);
    setElapsedSeconds(0);
    setSegmentSeconds(0);
    setStatusBoth('ready');
  }, [isLive, progress]);

  useEffect(() => () => clearTimers(), []);

  const segment = segments[segmentIndex] ?? null;
  const phase = segment?.loop[phaseIndex] ?? null;
  const cue = phase ? (phase.cue ?? defaultCue[phase.kind]) : '';
  const awaitingTap = Boolean(segment?.untilTap && status === 'running');

  const doneEstimate =
    segments.slice(0, segmentIndex).reduce((acc, s) => acc + segmentEstimate(s), 0) +
    Math.min(segmentSeconds, segmentEstimate(segment ?? segments[0] ?? { id: '', loop: [] }));
  const overallProgress = status === 'complete' ? 1 : Math.min(0.99, doneEstimate / totalEstimate);

  return {
    status,
    segmentIndex,
    segment,
    phase,
    cue,
    phaseSecondsLeft,
    segmentSeconds,
    overallProgress,
    breaths,
    elapsedSeconds,
    countdownValue,
    awaitingTap,
    progress,
    phaseDurationMs,
    isLive,
    start,
    pause,
    resume,
    continueFromHold,
    reset,
  };
}
