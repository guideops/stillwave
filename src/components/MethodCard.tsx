import { StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

import { fonts, gentleShadow, radius, space } from '@/constants/theme';
import { estimateMinutes, type Method } from '@/data/methods';
import { Icon } from '@/components/Icon';
import { MethodGlyph } from '@/components/MethodGlyph';
import { PressableScale } from '@/components/PressableScale';

interface Props {
  method: Method;
  onPress: () => void;
  isFavorite: boolean;
  onToggleFavorite: () => void;
}

export function MethodCard({ method, onPress, isFavorite, onToggleFavorite }: Props) {
  const { palette } = method;
  const mins = estimateMinutes(method, method.defaultDuration);

  // The heart sits *beside* the card pressable (absolutely positioned), never
  // inside it — nested pressables render nested <button>s on web and break the DOM.
  return (
    <View style={[styles.card, gentleShadow]}>
      <PressableScale onPress={onPress} accessibilityLabel={`Open ${method.name}`}>
        <LinearGradient
          colors={palette.gradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.gradient}
        >
          <View style={[styles.glyphBadge, { backgroundColor: 'rgba(255,255,255,0.55)' }]}>
            <MethodGlyph kind={method.visual} color={palette.accent} size={30} />
          </View>

          <View style={styles.body}>
            <Text style={[styles.name, { color: palette.deep }]} numberOfLines={1}>
              {method.name}
            </Text>
            <Text style={[styles.tagline, { color: palette.deep }]} numberOfLines={1}>
              {method.tagline}
            </Text>
            <View style={styles.chipRow}>
              <View style={[styles.chip, { backgroundColor: 'rgba(255,255,255,0.6)' }]}>
                <Text style={[styles.chipText, { color: palette.deep }]}>{method.patternLabel}</Text>
              </View>
              <View style={[styles.chip, { backgroundColor: 'rgba(255,255,255,0.6)' }]}>
                <Icon name="clock" size={12} color={palette.deep} strokeWidth={2.2} />
                <Text style={[styles.chipText, { color: palette.deep }]}>~{mins} min</Text>
              </View>
              {method.intense ? (
                <View style={[styles.chip, { backgroundColor: 'rgba(255,255,255,0.6)' }]}>
                  <Icon name="flame" size={12} color={palette.accent} strokeWidth={2.2} />
                  <Text style={[styles.chipText, { color: palette.accent }]}>intense</Text>
                </View>
              ) : null}
            </View>
          </View>
        </LinearGradient>
      </PressableScale>

      <View style={styles.heartSlot}>
        <PressableScale
          onPress={onToggleFavorite}
          pressedScale={0.85}
          style={styles.heart}
          accessibilityLabel={isFavorite ? `Remove ${method.name} from rituals` : `Add ${method.name} to rituals`}
        >
          <Icon name={isFavorite ? 'heart-filled' : 'heart'} size={21} color={palette.accent} strokeWidth={1.8} />
        </PressableScale>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.lg,
  },
  gradient: {
    borderRadius: radius.lg,
    padding: space.md,
    paddingRight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
  },
  heartSlot: {
    position: 'absolute',
    right: 4,
    top: 0,
    bottom: 0,
    justifyContent: 'center',
  },
  glyphBadge: {
    width: 56,
    height: 56,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: { flex: 1, gap: 3 },
  name: { fontFamily: fonts.display, fontSize: 18 },
  tagline: { fontFamily: fonts.body, fontSize: 12.5, opacity: 0.72 },
  chipRow: { flexDirection: 'row', gap: 6, marginTop: 6, flexWrap: 'wrap' },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: radius.pill,
  },
  chipText: { fontFamily: fonts.bodySemi, fontSize: 11 },
  heart: { padding: 10 },
});
