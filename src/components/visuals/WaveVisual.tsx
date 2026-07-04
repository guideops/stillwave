import { useEffect, useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  Easing,
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

import { useBreathValue, type VisualProps } from './common';

/** Build one seamless sine strip spanning 2× the stage width. */
function sinePath(width: number, amplitude: number, height: number): string {
  const period = width / 2;
  let d = `M 0 ${height / 2}`;
  const steps = 48;
  for (let i = 1; i <= steps; i += 1) {
    const x = (i / steps) * width * 2;
    const y = height / 2 + Math.sin((x / period) * Math.PI * 2) * amplitude;
    d += ` L ${x.toFixed(2)} ${y.toFixed(2)}`;
  }
  d += ` L ${width * 2} ${height} L 0 ${height} Z`;
  return d;
}

/** Coherent Breathing — an orb rides one slow, continuous wave; tide lines drift beneath. */
export default function WaveVisual({ progress, phaseKind, size, palette }: VisualProps) {
  const breath = useBreathValue(progress, phaseKind);

  const drift = useSharedValue(0);
  const driftSlow = useSharedValue(0);
  useEffect(() => {
    drift.value = 0;
    driftSlow.value = 0;
    drift.value = withRepeat(withTiming(1, { duration: 9000, easing: Easing.linear }), -1, false);
    driftSlow.value = withRepeat(withTiming(1, { duration: 15000, easing: Easing.linear }), -1, false);
    return () => {
      cancelAnimation(drift);
      cancelAnimation(driftSlow);
    };
  }, [drift, driftSlow]);

  const stripHeight = size * 0.3;
  const front = useMemo(() => sinePath(size, stripHeight * 0.18, stripHeight), [size, stripHeight]);
  const back = useMemo(() => sinePath(size, stripHeight * 0.26, stripHeight), [size, stripHeight]);

  const frontStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: -drift.value * size }],
  }));
  const backStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: -driftSlow.value * size }],
  }));

  const orbStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: (0.5 - breath.value) * size * 0.34 },
      { scale: 0.86 + 0.2 * breath.value },
    ],
  }));
  const orbGlow = useAnimatedStyle(() => ({
    transform: [
      { translateY: (0.5 - breath.value) * size * 0.34 },
      { scale: 1.1 + 0.35 * breath.value },
    ],
    opacity: 0.25 + 0.2 * breath.value,
  }));

  return (
    <View style={[styles.stage, { width: size, height: size }]}>
      <View style={[styles.waveBand, { top: size * 0.62, width: size, height: stripHeight }]}>
        <Animated.View style={[{ width: size * 2, height: stripHeight }, backStyle]}>
          <Svg width={size * 2} height={stripHeight}>
            <Path d={back} fill={palette.glowSoft} opacity={0.7} />
          </Svg>
        </Animated.View>
      </View>
      <View style={[styles.waveBand, { top: size * 0.68, width: size, height: stripHeight }]}>
        <Animated.View style={[{ width: size * 2, height: stripHeight }, frontStyle]}>
          <Svg width={size * 2} height={stripHeight}>
            <Path d={front} fill={palette.glow} opacity={0.75} />
          </Svg>
        </Animated.View>
      </View>
      <Animated.View
        style={[styles.abs, { width: size * 0.4, height: size * 0.4, borderRadius: size, backgroundColor: palette.glowSoft, top: size * 0.18 }, orbGlow]}
      />
      <Animated.View style={[styles.abs, { top: size * 0.21 }, orbStyle]}>
        <LinearGradient
          colors={[palette.glow, palette.accent]}
          start={{ x: 0.25, y: 0 }}
          end={{ x: 0.75, y: 1 }}
          style={{ width: size * 0.3, height: size * 0.3, borderRadius: size }}
        />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  stage: { alignItems: 'center', justifyContent: 'center' },
  abs: { position: 'absolute' },
  waveBand: { position: 'absolute', overflow: 'hidden', borderRadius: 24 },
});
