import { StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { useAnimatedStyle, type SharedValue } from 'react-native-reanimated';

import { TWO_PI, useAmbientClock, useBreathValue, useShimmer, type VisualProps } from './common';

const PETALS = 6;

function Petal({
  index,
  breath,
  clock,
  size,
  color,
}: {
  index: number;
  breath: SharedValue<number>;
  clock: SharedValue<number>;
  size: number;
  color: string;
}) {
  const style = useAnimatedStyle(() => {
    const angle = (index / PETALS) * TWO_PI + clock.value * TWO_PI * 0.08;
    const radius = size * (0.16 + 0.15 * breath.value);
    return {
      transform: [
        { translateX: Math.cos(angle) * radius },
        { translateY: Math.sin(angle) * radius },
        { scale: 0.7 + 0.5 * breath.value },
      ],
      opacity: 0.45 + 0.4 * breath.value,
    };
  });

  return <Animated.View style={[styles.petal, { backgroundColor: color, width: size * 0.17, height: size * 0.17, borderRadius: size }, style]} />;
}

/** Mindful Breath — a soft flower of light that blooms open and settles closed. */
export default function BloomVisual({ progress, phaseKind, size, palette }: VisualProps) {
  const breath = useBreathValue(progress, phaseKind);
  const clock = useAmbientClock(30000);
  const shimmer = useShimmer(3600);

  const ringOuter = useAnimatedStyle(() => ({
    transform: [{ scale: 0.55 + 0.45 * breath.value }],
    opacity: 0.35 + 0.15 * breath.value + 0.08 * shimmer.value,
  }));
  const ringMid = useAnimatedStyle(() => ({
    transform: [{ scale: 0.5 + 0.42 * breath.value }],
    opacity: 0.4 + 0.2 * breath.value,
  }));
  const core = useAnimatedStyle(() => ({
    transform: [{ scale: 0.62 + 0.38 * breath.value }],
  }));

  return (
    <View style={[styles.stage, { width: size, height: size }]}>
      <Animated.View
        style={[styles.abs, { width: size * 0.92, height: size * 0.92, borderRadius: size, backgroundColor: palette.glowSoft }, ringOuter]}
      />
      <Animated.View
        style={[styles.abs, { width: size * 0.7, height: size * 0.7, borderRadius: size, backgroundColor: palette.glow, opacity: 0.5 }, ringMid]}
      />
      {Array.from({ length: PETALS }, (_, i) => (
        <Petal key={i} index={i} breath={breath} clock={clock} size={size} color={palette.glowSoft} />
      ))}
      <Animated.View style={[styles.abs, core]}>
        <LinearGradient
          colors={[palette.glow, palette.accent]}
          start={{ x: 0.2, y: 0.1 }}
          end={{ x: 0.8, y: 1 }}
          style={{ width: size * 0.34, height: size * 0.34, borderRadius: size }}
        />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  stage: { alignItems: 'center', justifyContent: 'center' },
  abs: { position: 'absolute' },
  petal: { position: 'absolute' },
});
