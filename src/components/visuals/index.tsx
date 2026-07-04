import { useEffect } from 'react';
import {
  Easing,
  cancelAnimation,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';

import type { VisualKind } from '@/data/methods';
import AuroraVisual from './AuroraVisual';
import BloomVisual from './BloomVisual';
import BoxVisual from './BoxVisual';
import EmberVisual from './EmberVisual';
import FeatherVisual from './FeatherVisual';
import LotusVisual from './LotusVisual';
import MoonVisual from './MoonVisual';
import OceanVisual from './OceanVisual';
import WaveVisual from './WaveVisual';
import type { VisualProps } from './common';

const registry: Record<VisualKind, (props: VisualProps) => React.JSX.Element> = {
  bloom: BloomVisual,
  box: BoxVisual,
  feather: FeatherVisual,
  moon: MoonVisual,
  wave: WaveVisual,
  lotus: LotusVisual,
  ocean: OceanVisual,
  ember: EmberVisual,
  aurora: AuroraVisual,
};

export function BreathVisual({ kind, ...props }: VisualProps & { kind: VisualKind }) {
  const Component = registry[kind] ?? BloomVisual;
  return <Component {...props} />;
}

/**
 * A slow self-running breath (in 4s, out 4s) for hero previews and cards —
 * lets any visual live gently without a session.
 */
export function usePreviewBreath(): { progress: SharedValue<number>; isLive: SharedValue<number> } {
  const progress = useSharedValue(0.35);
  const isLive = useSharedValue(1);

  useEffect(() => {
    progress.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 4200, easing: Easing.inOut(Easing.sin) }),
        withTiming(0, { duration: 4600, easing: Easing.inOut(Easing.sin) })
      ),
      -1,
      false
    );
    return () => cancelAnimation(progress);
  }, [progress]);

  return { progress, isLive };
}
