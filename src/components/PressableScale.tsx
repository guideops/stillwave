import { type ReactNode } from 'react';
import { Pressable, type StyleProp, type ViewStyle } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';

import { buzz } from '@/engine/haptics';

interface Props {
  children: ReactNode;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
  /** How far the press sinks the element. */
  pressedScale?: number;
  haptic?: boolean;
  disabled?: boolean;
  accessibilityLabel?: string;
}

/** The app-wide touchable: a soft spring press with a whisper of haptic. */
export function PressableScale({
  children,
  onPress,
  style,
  pressedScale = 0.97,
  haptic = true,
  disabled,
  accessibilityLabel,
}: Props) {
  const scale = useSharedValue(1);

  const animated = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      disabled={disabled}
      onPressIn={() => {
        scale.value = withSpring(pressedScale, { damping: 20, stiffness: 400 });
      }}
      onPressOut={() => {
        scale.value = withSpring(1, { damping: 14, stiffness: 300 });
      }}
      onPress={() => {
        if (haptic) buzz('press');
        onPress?.();
      }}
    >
      <Animated.View style={[style, animated]}>{children}</Animated.View>
    </Pressable>
  );
}
