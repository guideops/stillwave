import { StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';

import { useBreathValue, usePhaseKindValue, type VisualProps } from './common';

/**
 * Box Breathing — a dot travels one side of a rounded square per phase
 * (up the left, across the top, down the right, back along the bottom)
 * while the inner square inflates and deflates.
 */
export default function BoxVisual({ progress, phaseKind, size, palette }: VisualProps) {
  const breath = useBreathValue(progress, phaseKind);
  const kind = usePhaseKindValue(phaseKind);

  const box = size * 0.68;
  const half = box / 2;

  const dotStyle = useAnimatedStyle(() => {
    const p = progress.value;
    let x = -half;
    let y = -half;
    switch (kind.value) {
      case 0: // inhale — climb the left side
        x = -half;
        y = half - p * box;
        break;
      case 1: // hold — glide across the top
        x = -half + p * box;
        y = -half;
        break;
      case 2: // exhale — descend the right side
        x = half;
        y = -half + p * box;
        break;
      default: // rest — return along the bottom
        x = half - p * box;
        y = half;
        break;
    }
    return { transform: [{ translateX: x }, { translateY: y }] };
  });

  const fillStyle = useAnimatedStyle(() => ({
    transform: [{ scale: 0.42 + 0.5 * breath.value }],
    opacity: 0.55 + 0.35 * breath.value,
  }));

  const frameStyle = useAnimatedStyle(() => ({
    transform: [{ scale: 0.98 + 0.02 * breath.value }],
  }));

  return (
    <View style={[styles.stage, { width: size, height: size }]}>
      <Animated.View
        style={[
          styles.frame,
          { width: box, height: box, borderRadius: box * 0.24, borderColor: palette.glow },
          frameStyle,
        ]}
      />
      <Animated.View style={[styles.fillWrap, fillStyle]}>
        <LinearGradient
          colors={[palette.glowSoft, palette.glow]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={{ width: box * 0.86, height: box * 0.86, borderRadius: box * 0.2 }}
        />
      </Animated.View>
      {/* Corner seeds mark the four turns of the breath */}
      {([
        [-half, -half],
        [half, -half],
        [half, half],
        [-half, half],
      ] as const).map(([cx, cy], i) => (
        <View
          key={i}
          style={[
            styles.corner,
            { backgroundColor: palette.glow, transform: [{ translateX: cx }, { translateY: cy }] },
          ]}
        />
      ))}
      <Animated.View style={[styles.dot, { backgroundColor: palette.accent }, dotStyle]} />
    </View>
  );
}

const styles = StyleSheet.create({
  stage: { alignItems: 'center', justifyContent: 'center' },
  frame: { position: 'absolute', borderWidth: 2.5 },
  fillWrap: { position: 'absolute' },
  corner: { position: 'absolute', width: 8, height: 8, borderRadius: 4, opacity: 0.9 },
  dot: {
    position: 'absolute',
    width: 20,
    height: 20,
    borderRadius: 10,
  },
});
