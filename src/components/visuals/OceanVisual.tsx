import { useEffect, useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import Animated, {
  Easing,
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';

import { TWO_PI, useAmbientClock, useBreathValue, type VisualProps } from './common';

function surfacePath(width: number, amplitude: number, depth: number): string {
  const period = width / 2;
  let d = `M 0 ${amplitude * 2}`;
  const steps = 40;
  for (let i = 1; i <= steps; i += 1) {
    const x = (i / steps) * width * 2;
    const y = amplitude * 2 + Math.sin((x / period) * Math.PI * 2) * amplitude;
    d += ` L ${x.toFixed(2)} ${y.toFixed(2)}`;
  }
  d += ` L ${width * 2} ${depth} L 0 ${depth} Z`;
  return d;
}

function Bubble({
  index,
  clock,
  bowl,
  color,
}: {
  index: number;
  clock: SharedValue<number>;
  bowl: number;
  color: string;
}) {
  const x = ((index * 37) % 60) - 30;
  const speed = 1 + (index % 3) * 0.5;
  const offset = index * 0.23;
  const style = useAnimatedStyle(() => {
    const t = (clock.value * speed + offset) % 1;
    return {
      transform: [
        { translateX: x + Math.sin(t * TWO_PI) * 6 },
        { translateY: bowl * 0.3 - t * bowl * 0.5 },
      ],
      opacity: t < 0.15 ? t * 4 : 0.7 - t * 0.6,
    };
  });
  return (
    <Animated.View
      style={[
        { position: 'absolute', width: 7 + (index % 3) * 3, height: 7 + (index % 3) * 3, borderRadius: 8, backgroundColor: color },
        style,
      ]}
    />
  );
}

/** Ocean Breath — a round tide pool: the water rises with the inhale, falls with the exhale. */
export default function OceanVisual({ progress, phaseKind, size, palette }: VisualProps) {
  const breath = useBreathValue(progress, phaseKind);
  const clock = useAmbientClock(11000);

  const bowl = size * 0.76;
  const waveAmp = bowl * 0.045;
  const deep = bowl * 1.2;

  const drift = useSharedValue(0);
  useEffect(() => {
    drift.value = 0;
    drift.value = withRepeat(withTiming(1, { duration: 7000, easing: Easing.linear }), -1, false);
    return () => cancelAnimation(drift);
  }, [drift]);

  const frontPath = useMemo(() => surfacePath(bowl, waveAmp, deep), [bowl, waveAmp, deep]);
  const backPath = useMemo(() => surfacePath(bowl, waveAmp * 1.5, deep), [bowl, waveAmp, deep]);

  // Water level: exhale ≈ 62% down the bowl, inhale ≈ 18%.
  const backWater = useAnimatedStyle(() => ({
    transform: [
      { translateY: bowl * (0.62 - 0.44 * breath.value) - waveAmp * 3 },
      { translateX: -bowl + drift.value * bowl },
    ],
  }));
  const frontWater = useAnimatedStyle(() => ({
    transform: [
      { translateY: bowl * (0.62 - 0.44 * breath.value) - waveAmp * 2 },
      { translateX: -drift.value * bowl },
    ],
  }));
  const rim = useAnimatedStyle(() => ({
    transform: [{ scale: 0.985 + 0.025 * breath.value }],
  }));

  return (
    <View style={[styles.stage, { width: size, height: size }]}>
      <Animated.View
        style={[
          styles.bowl,
          {
            width: bowl,
            height: bowl,
            borderRadius: bowl / 2,
            backgroundColor: 'rgba(255,255,255,0.45)',
            borderColor: palette.glow,
          },
          rim,
        ]}
      >
        <Animated.View style={[styles.water, { width: bowl * 2, height: deep }, backWater]}>
          <Svg width={bowl * 2} height={deep}>
            <Path d={backPath} fill={palette.glowSoft} opacity={0.9} />
          </Svg>
        </Animated.View>
        <Animated.View style={[styles.water, { width: bowl * 2, height: deep }, frontWater]}>
          <Svg width={bowl * 2} height={deep}>
            <Path d={frontPath} fill={palette.glow} opacity={0.85} />
          </Svg>
        </Animated.View>
        {Array.from({ length: 5 }, (_, i) => (
          <Bubble key={i} index={i} clock={clock} bowl={bowl} color="rgba(255,255,255,0.75)" />
        ))}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  stage: { alignItems: 'center', justifyContent: 'center' },
  bowl: {
    overflow: 'hidden',
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  water: { position: 'absolute', top: 0, left: 0 },
});
