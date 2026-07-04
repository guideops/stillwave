import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

const canBuzz = Platform.OS === 'ios' || Platform.OS === 'android';

export type BuzzKind = 'phase' | 'segment' | 'complete' | 'tap' | 'press';

/** Fire-and-forget haptic; silently no-ops on web. */
export function buzz(kind: BuzzKind): void {
  if (!canBuzz) return;
  try {
    switch (kind) {
      case 'phase':
        void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        break;
      case 'segment':
        void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        break;
      case 'complete':
        void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        break;
      case 'tap':
        void Haptics.selectionAsync();
        break;
      case 'press':
        void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Soft);
        break;
    }
  } catch {
    // Haptics are decoration, never let them crash a breath.
  }
}
