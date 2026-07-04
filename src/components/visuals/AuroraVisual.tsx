import { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, type SharedValue } from 'react-native-reanimated';

import { TWO_PI, useAmbientClock, useBreathValue, type VisualProps } from './common';

const STARS = 10;

function starField(size: number) {
  const stars = [];
  for (let i = 0; i < STARS; i += 1) {
    const a = Math.sin(i * 91.7) * 47453.5453;
    const b = Math.sin(i * 269.5) * 21783.123;
    stars.push({
      x: ((a - Math.floor(a)) - 0.5) * size,
      y: ((b - Math.floor(b)) - 0.5) * size,
      r: 1.5 + (i % 2),
      speed: 0.5 + (i % 4) * 0.3,
      offset: i * 2.1,
    });
  }
  return stars;
}

function Blob({
  breath,
  clock,
  size,
  color,
  phaseOffset,
  baseX,
  baseY,
  w,
  h,
  drift,
}: {
  breath: SharedValue<number>;
  clock: SharedValue<number>;
  size: number;
  color: string;
  phaseOffset: number;
  baseX: number;
  baseY: number;
  w: number;
  h: number;
  drift: number;
}) {
  const style = useAnimatedStyle(() => {
    const t = clock.value * TWO_PI + phaseOffset;
    return {
      transform: [
        { translateX: baseX + Math.sin(t) * drift },
        { translateY: baseY + Math.cos(t * 0.8) * drift * 0.7 },
        { rotate: `${Math.sin(t * 0.5) * 14 + phaseOffset * 8}deg` },
        { scale: 0.92 + 0.14 * breath.value },
      ],
      opacity: 0.3 + 0.12 * Math.sin(t * 1.3) + 0.12 * breath.value,
    };
  });
  return (
    <Animated.View
      style={[
        { position: 'absolute', width: w, height: h, borderRadius: size, backgroundColor: color },
        style,
      ]}
    />
  );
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
    opacity: 0.15 + 0.55 * Math.abs(Math.sin(clock.value * TWO_PI * speed + offset)),
  }));
  return (
    <Animated.View
      style={[
        { position: 'absolute', width: r * 2, height: r * 2, borderRadius: r, backgroundColor: color, transform: [{ translateX: x }, { translateY: y }] },
        style,
      ]}
    />
  );
}

/** Deep Rest — slow northern lights: three ribbons of colour drifting through a night sky. */
export default function AuroraVisual({ progress, phaseKind, size, palette }: VisualProps) {
  const breath = useBreathValue(progress, phaseKind);
  const clock = useAmbientClock(42000);
  const stars = useMemo(() => starField(size), [size]);

  const moonGlow = useAnimatedStyle(() => ({
    transform: [{ scale: 0.5 + 0.42 * breath.value }],
    opacity: 0.5 + 0.3 * breath.value,
  }));

  return (
    <View style={[styles.stage, { width: size, height: size }]}>
      {stars.map((s, i) => (
        <Star key={i} {...s} clock={clock} color={palette.onBackdrop} />
      ))}
      <Blob
        breath={breath}
        clock={clock}
        size={size}
        color={palette.glowSoft}
        phaseOffset={0}
        baseX={-size * 0.12}
        baseY={-size * 0.16}
        w={size * 0.78}
        h={size * 0.4}
        drift={size * 0.07}
      />
      <Blob
        breath={breath}
        clock={clock}
        size={size}
        color={palette.glow}
        phaseOffset={2.1}
        baseX={size * 0.1}
        baseY={size * 0.02}
        w={size * 0.85}
        h={size * 0.36}
        drift={size * 0.09}
      />
      <Blob
        breath={breath}
        clock={clock}
        size={size}
        color={palette.accent}
        phaseOffset={4.2}
        baseX={-size * 0.04}
        baseY={size * 0.2}
        w={size * 0.68}
        h={size * 0.3}
        drift={size * 0.08}
      />
      <Animated.View
        style={[styles.abs, { width: size * 0.24, height: size * 0.24, borderRadius: size, backgroundColor: palette.onBackdrop }, moonGlow]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  stage: { alignItems: 'center', justifyContent: 'center' },
  abs: { position: 'absolute' },
});
