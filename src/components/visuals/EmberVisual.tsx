import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';

import { TWO_PI, useAmbientClock, useBreathValue, useShimmer, type VisualProps } from './common';

const RAYS = 8;
const SPARKS = 6;

function Ray({
  index,
  breath,
  mood,
  size,
  color,
}: {
  index: number;
  breath: SharedValue<number>;
  mood: SharedValue<number>;
  size: number;
  color: string;
}) {
  const angle = (index / RAYS) * 360;
  const rad = (index / RAYS) * TWO_PI;
  const style = useAnimatedStyle(() => {
    const reach = size * (0.27 + 0.09 * breath.value * mood.value);
    return {
      transform: [
        { translateX: Math.cos(rad) * reach },
        { translateY: Math.sin(rad) * reach },
        { rotate: `${angle + 90}deg` },
        { scaleY: 0.6 + 0.55 * breath.value * mood.value },
      ],
      opacity: 0.15 + 0.75 * breath.value * mood.value,
    };
  });
  return (
    <Animated.View
      style={[
        { position: 'absolute', width: size * 0.034, height: size * 0.14, borderRadius: size, backgroundColor: color },
        style,
      ]}
    />
  );
}

function Spark({
  index,
  clock,
  mood,
  size,
  color,
}: {
  index: number;
  clock: SharedValue<number>;
  mood: SharedValue<number>;
  size: number;
  color: string;
}) {
  const offset = (index / SPARKS) * TWO_PI;
  const style = useAnimatedStyle(() => {
    const a = clock.value * TWO_PI * 2 + offset;
    const r = size * (0.36 + 0.05 * Math.sin(a * 3));
    return {
      transform: [{ translateX: Math.cos(a) * r }, { translateY: Math.sin(a) * r }],
      opacity: (0.25 + 0.55 * Math.abs(Math.sin(a * 2))) * mood.value,
    };
  });
  return (
    <Animated.View
      style={[{ position: 'absolute', width: 7, height: 7, borderRadius: 4, backgroundColor: color }, style]}
    />
  );
}

/**
 * Power Breath — an ember that flares with every power breath, then falls
 * perfectly still during retention, ringed by slow expanding halos.
 */
export default function EmberVisual({ progress, phaseKind, size, palette, mood }: VisualProps) {
  const breath = useBreathValue(progress, phaseKind);
  const clock = useAmbientClock(6000);
  const shimmer = useShimmer(5200);

  // 1 = active flare, 0 = still retention.
  const moodSv = useSharedValue(mood === 'still' ? 0 : 1);
  useEffect(() => {
    moodSv.value = withTiming(mood === 'still' ? 0 : 1, { duration: 900, easing: Easing.inOut(Easing.quad) });
  }, [mood, moodSv]);

  const core = useAnimatedStyle(() => {
    const active = 0.5 + 0.5 * breath.value;
    const still = 0.42 + 0.06 * breath.value;
    const s = still + (active - still) * moodSv.value;
    return { transform: [{ scale: s }] };
  });
  const halo = useAnimatedStyle(() => ({
    transform: [{ scale: 0.55 + 0.4 * breath.value * moodSv.value + 0.12 * shimmer.value * (1 - moodSv.value) }],
    opacity: 0.3 + 0.2 * breath.value * moodSv.value + 0.1 * shimmer.value,
  }));
  // Two slow rings that only breathe during stillness.
  const ringA = useAnimatedStyle(() => ({
    transform: [{ scale: (0.7 + shimmer.value * 0.75) }],
    opacity: (0.45 - 0.45 * shimmer.value) * (1 - moodSv.value),
  }));
  const ringB = useAnimatedStyle(() => ({
    transform: [{ scale: (1.05 + shimmer.value * 0.55) }],
    opacity: (0.28 - 0.28 * shimmer.value) * (1 - moodSv.value),
  }));

  return (
    <View style={[styles.stage, { width: size, height: size }]}>
      <Animated.View
        style={[styles.abs, { width: size * 0.86, height: size * 0.86, borderRadius: size, backgroundColor: palette.glowSoft }, halo]}
      />
      <Animated.View
        style={[styles.ring, { width: size * 0.6, height: size * 0.6, borderRadius: size, borderColor: palette.glow }, ringA]}
      />
      <Animated.View
        style={[styles.ring, { width: size * 0.6, height: size * 0.6, borderRadius: size, borderColor: palette.glowSoft }, ringB]}
      />
      {Array.from({ length: RAYS }, (_, i) => (
        <Ray key={i} index={i} breath={breath} mood={moodSv} size={size} color={palette.glow} />
      ))}
      {Array.from({ length: SPARKS }, (_, i) => (
        <Spark key={i} index={i} clock={clock} mood={moodSv} size={size} color={palette.accent} />
      ))}
      <Animated.View style={[styles.abs, core]}>
        <LinearGradient
          colors={[palette.glow, palette.accent]}
          start={{ x: 0.3, y: 0.1 }}
          end={{ x: 0.7, y: 1 }}
          style={{ width: size * 0.4, height: size * 0.4, borderRadius: size }}
        />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  stage: { alignItems: 'center', justifyContent: 'center' },
  abs: { position: 'absolute' },
  ring: { position: 'absolute', borderWidth: 2 },
});
