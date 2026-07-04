import { StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { useAnimatedStyle, type SharedValue } from 'react-native-reanimated';

import { TWO_PI, useAmbientClock, useBreathValue, type VisualProps } from './common';

const LEAVES = 5;

function Leaf({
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
  const baseX = (index - (LEAVES - 1) / 2) * size * 0.16;
  const phase = index * 1.3;
  const style = useAnimatedStyle(() => {
    const sway = Math.sin(clock.value * TWO_PI * 2 + phase) * size * 0.035;
    const lift = (1 - breath.value) * size * 0.16 - size * 0.05;
    return {
      transform: [
        { translateX: baseX + sway },
        { translateY: lift + index * 4 },
        { rotate: `${Math.sin(clock.value * TWO_PI + phase) * 16 + (index % 2 ? 24 : -20)}deg` },
      ],
      opacity: 0.4 + 0.45 * breath.value,
    };
  });

  return (
    <Animated.View
      style={[
        styles.leaf,
        { backgroundColor: color, width: size * 0.19, height: size * 0.065, borderRadius: size * 0.04 },
        style,
      ]}
    />
  );
}

/** Soft Landing — a warm low sun and drifting leaves that settle as you exhale. */
export default function FeatherVisual({ progress, phaseKind, size, palette }: VisualProps) {
  const breath = useBreathValue(progress, phaseKind);
  const clock = useAmbientClock(26000);

  const halo = useAnimatedStyle(() => ({
    transform: [{ scale: 0.6 + 0.4 * breath.value }],
    opacity: 0.3 + 0.25 * breath.value,
  }));
  const orb = useAnimatedStyle(() => ({
    transform: [{ scale: 0.66 + 0.34 * breath.value }, { translateY: (1 - breath.value) * size * 0.05 }],
  }));
  const ground = useAnimatedStyle(() => ({
    opacity: 0.35 + 0.3 * (1 - breath.value),
    transform: [{ scaleX: 1 + 0.15 * (1 - breath.value) }],
  }));

  return (
    <View style={[styles.stage, { width: size, height: size }]}>
      <Animated.View
        style={[styles.abs, { width: size * 0.8, height: size * 0.8, borderRadius: size, backgroundColor: palette.glowSoft }, halo]}
      />
      <Animated.View style={[styles.abs, orb]}>
        <LinearGradient
          colors={[palette.glowSoft, palette.glow]}
          start={{ x: 0.3, y: 0 }}
          end={{ x: 0.7, y: 1 }}
          style={{ width: size * 0.4, height: size * 0.4, borderRadius: size }}
        />
      </Animated.View>
      {Array.from({ length: LEAVES }, (_, i) => (
        <Leaf key={i} index={i} breath={breath} clock={clock} size={size} color={palette.glow} />
      ))}
      <Animated.View
        style={[
          styles.abs,
          {
            width: size * 0.5,
            height: size * 0.08,
            borderRadius: size,
            backgroundColor: palette.glowSoft,
            top: size * 0.78,
          },
          ground,
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  stage: { alignItems: 'center', justifyContent: 'center' },
  abs: { position: 'absolute' },
  leaf: { position: 'absolute' },
});
