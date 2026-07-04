import { useEffect } from 'react';
import {
  Easing,
  cancelAnimation,
  useDerivedValue,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';

import type { MethodPalette } from '@/constants/theme';
import type { PhaseKind } from '@/data/methods';

export interface VisualProps {
  /** 0→1 within the current phase. */
  progress: SharedValue<number>;
  phaseKind: PhaseKind;
  /** 1 while the session runs, 0 when idle/paused. */
  isLive: SharedValue<number>;
  size: number;
  palette: MethodPalette;
  /** Alternate-nostril: which side carries the breath. */
  side?: 'left' | 'right';
  /** Segment energy — lets a visual switch character (e.g. retention). */
  mood?: 'active' | 'still';
}

const KIND_NUM: Record<PhaseKind, number> = { inhale: 0, hold: 1, exhale: 2, holdOut: 3 };

/** Phase kind as a shared value (0 in, 1 hold, 2 out, 3 rest) for worklets. */
export function usePhaseKindValue(phaseKind: PhaseKind): SharedValue<number> {
  const kind = useSharedValue(KIND_NUM[phaseKind]);
  useEffect(() => {
    kind.value = KIND_NUM[phaseKind];
  }, [phaseKind, kind]);
  return kind;
}

/**
 * Fullness of the lungs, 0..1: rises on inhale, pegged high on hold,
 * falls on exhale, pegged low on holdOut. The heartbeat of every visual.
 */
export function useBreathValue(progress: SharedValue<number>, phaseKind: PhaseKind): SharedValue<number> {
  const kind = useSharedValue(KIND_NUM[phaseKind]);

  useEffect(() => {
    kind.value = KIND_NUM[phaseKind];
  }, [phaseKind, kind]);

  return useDerivedValue(() => {
    const p = progress.value;
    switch (kind.value) {
      case 0:
        return p;
      case 1:
        return 1;
      case 2:
        return 1 - p;
      default:
        return 0;
    }
  });
}

/** Endless slow clock 0→1 per `periodMs`, for ambient drift. */
export function useAmbientClock(periodMs = 24000): SharedValue<number> {
  const t = useSharedValue(0);
  useEffect(() => {
    t.value = 0;
    t.value = withRepeat(withTiming(1, { duration: periodMs, easing: Easing.linear }), -1, false);
    return () => cancelAnimation(t);
  }, [t, periodMs]);
  return t;
}

/** Gentle 0→1→0 shimmer loop, for holds and idle glows. */
export function useShimmer(periodMs = 3200): SharedValue<number> {
  const s = useSharedValue(0);
  useEffect(() => {
    s.value = 0;
    s.value = withRepeat(
      withSequence(
        withTiming(1, { duration: periodMs / 2, easing: Easing.inOut(Easing.sin) }),
        withTiming(0, { duration: periodMs / 2, easing: Easing.inOut(Easing.sin) })
      ),
      -1,
      false
    );
    return () => cancelAnimation(s);
  }, [s, periodMs]);
  return s;
}

export const TWO_PI = Math.PI * 2;
