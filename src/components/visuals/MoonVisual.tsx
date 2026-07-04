import { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import Animated, { useAnimatedStyle, type SharedValue } from 'react-native-reanimated';

import { TWO_PI, useAmbientClock, useBreathValue, useShimmer, type VisualProps } from './common';

const STAR_COUNT = 14;

/** Deterministic pseudo-random helper so the sky is stable between renders. */
function starField(size: number) {
  const stars = [];
  for (let i = 0; i < STAR_COUNT; i += 1) {
    const a = Math.sin(i * 127.1) * 43758.5453;
    const b = Math.sin(i * 311.7) * 12543.123;
    const fx = a - Math.floor(a);
    const fy = b - Math.floor(b);
    stars.push({
      x: (fx - 0.5) * size * 0.95,
      y: (fy - 0.5) * size * 0.95,
      r: 1.5 + (i % 3),
      speed: 0.6 + (i % 5) * 0.35,
      offset: i * 1.7,
    });
  }
  return stars;
}

function Star({
  x,
  y,
  r,
  speed,
  offset,
  clock,
  color,
}: {
  x: number;
  y: number;
  r: number;
  speed: number;
  offset: number;
  clock: SharedValue<number>;
  color: string;
}) {
  const style = useAnimatedStyle(() => ({
    opacity: 0.2 + 0.65 * Math.abs(Math.sin(clock.value * TWO_PI * speed + offset)),
  }));
  return (
    <Animated.View
      style={[
        {
          position: 'absolute',
          width: r * 2,
          height: r * 2,
          borderRadius: r,
          backgroundColor: color,
          transform: [{ translateX: x }, { translateY: y }],
        },
        style,
      ]}
    />
  );
}

/** 4·7·8 — a crescent moon whose halo swells for four, glows for seven, and dims for eight. */
export default function MoonVisual({ progress, phaseKind, size, palette }: VisualProps) {
  const breath = useBreathValue(progress, phaseKind);
  const clock = useAmbientClock(36000);
  const shimmer = useShimmer(4200);
  const stars = useMemo(() => starField(size), [size]);

  const moonSize = size * 0.34;

  const halo = useAnimatedStyle(() => ({
    transform: [{ scale: 0.55 + 0.45 * breath.value }],
    opacity: 0.22 + 0.3 * breath.value,
  }));
  const haloRing = useAnimatedStyle(() => ({
    transform: [{ scale: (0.6 + 0.45 * breath.value) * (1 + 0.22 * shimmer.value) }],
    opacity: (0.5 - 0.5 * shimmer.value) * breath.value,
  }));
  const moon = useAnimatedStyle(() => ({
    transform: [
      { rotate: `${-14 + Math.sin(clock.value * TWO_PI) * 5}deg` },
      { scale: 0.94 + 0.09 * breath.value },
    ],
  }));

  return (
    <View style={[styles.stage, { width: size, height: size }]}>
      {stars.map((s, i) => (
        <Star key={i} {...s} clock={clock} color={palette.onBackdrop} />
      ))}
      <Animated.View
        style={[styles.abs, { width: size * 0.78, height: size * 0.78, borderRadius: size, backgroundColor: palette.glowSoft }, halo]}
      />
      <Animated.View
        style={[
          styles.abs,
          {
            width: size * 0.78,
            height: size * 0.78,
            borderRadius: size,
            borderWidth: 1.5,
            borderColor: palette.glow,
          },
          haloRing,
        ]}
      />
      <Animated.View style={[styles.abs, moon]}>
        {/* Single-path crescent so the halo behind stays untouched */}
        <Svg width={moonSize} height={moonSize} viewBox="0 0 110 100">
          <Path d="M55 10 A40 40 0 1 0 55 90 A48 48 0 1 1 55 10 Z" fill={palette.onBackdrop} />
          <Circle cx="38" cy="34" r="4" fill={palette.glow} opacity={0.55} />
          <Circle cx="30" cy="58" r="6" fill={palette.glow} opacity={0.4} />
        </Svg>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  stage: { alignItems: 'center', justifyContent: 'center' },
  abs: { position: 'absolute' },
});
