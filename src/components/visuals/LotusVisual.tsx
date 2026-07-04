import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { useBreathValue, useShimmer, type VisualProps } from './common';

const PETAL_D =
  'M55 150 C 12 122, 2 62, 55 2 C 108 62, 98 122, 55 150 Z';

/**
 * Alternate Nostril — twin lotus petals. The side carrying the breath
 * glows and swells; during holds both rest evenly around the bud.
 */
export default function LotusVisual({ progress, phaseKind, size, palette, side }: VisualProps) {
  const breath = useBreathValue(progress, phaseKind);
  const shimmer = useShimmer(3000);

  // 1 = active, 0 = resting; holds ease both toward the middle.
  const left = useSharedValue(0.5);
  const right = useSharedValue(0.5);
  useEffect(() => {
    const cfg = { duration: 700, easing: Easing.inOut(Easing.quad) };
    if (phaseKind === 'hold' || phaseKind === 'holdOut' || !side) {
      left.value = withTiming(0.5, cfg);
      right.value = withTiming(0.5, cfg);
    } else {
      left.value = withTiming(side === 'left' ? 1 : 0, cfg);
      right.value = withTiming(side === 'right' ? 1 : 0, cfg);
    }
  }, [side, phaseKind, left, right]);

  const petalW = size * 0.42;
  const petalH = size * 0.57;

  const leftStyle = useAnimatedStyle(() => ({
    opacity: 0.35 + 0.55 * left.value,
    transform: [
      { translateX: -size * 0.16 },
      { rotate: '-32deg' },
      { scale: 0.92 + 0.1 * left.value * breath.value + 0.04 * left.value },
    ],
  }));
  const rightStyle = useAnimatedStyle(() => ({
    opacity: 0.35 + 0.55 * right.value,
    transform: [
      { translateX: size * 0.16 },
      { rotate: '32deg' },
      { scale: 0.92 + 0.1 * right.value * breath.value + 0.04 * right.value },
    ],
  }));
  const budStyle = useAnimatedStyle(() => ({
    transform: [{ scale: 0.85 + 0.2 * breath.value + 0.05 * shimmer.value }],
  }));
  const haloStyle = useAnimatedStyle(() => ({
    transform: [{ scale: 0.7 + 0.3 * breath.value }],
    opacity: 0.25 + 0.2 * breath.value,
  }));

  return (
    <View style={[styles.stage, { width: size, height: size }]}>
      <Animated.View
        style={[styles.abs, { width: size * 0.9, height: size * 0.9, borderRadius: size, backgroundColor: palette.glowSoft }, haloStyle]}
      />
      <Animated.View style={[styles.abs, leftStyle]}>
        <Svg width={petalW} height={petalH} viewBox="0 0 110 152">
          <Path d={PETAL_D} fill={palette.glow} />
        </Svg>
      </Animated.View>
      <Animated.View style={[styles.abs, rightStyle]}>
        <Svg width={petalW} height={petalH} viewBox="0 0 110 152">
          <Path d={PETAL_D} fill={palette.glow} />
        </Svg>
      </Animated.View>
      <Animated.View style={[styles.abs, { top: size * 0.58 }, budStyle]}>
        <LinearGradient
          colors={[palette.glow, palette.accent]}
          start={{ x: 0.3, y: 0 }}
          end={{ x: 0.7, y: 1 }}
          style={{ width: size * 0.2, height: size * 0.2, borderRadius: size }}
        />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  stage: { alignItems: 'center', justifyContent: 'center' },
  abs: { position: 'absolute' },
});
