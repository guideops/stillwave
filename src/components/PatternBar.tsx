import { StyleSheet, Text, View } from 'react-native';

import { fonts, type MethodPalette } from '@/constants/theme';
import { type Phase } from '@/data/methods';

const KIND_SHORT: Record<Phase['kind'], string> = {
  inhale: 'in',
  hold: 'hold',
  exhale: 'out',
  holdOut: 'rest',
};

/** The shape of one breath, drawn as proportional rounded blocks. */
export function PatternBar({ pattern, palette }: { pattern: Phase[]; palette: MethodPalette }) {
  const total = pattern.reduce((acc, p) => acc + p.seconds, 0);
  if (total === 0) return null;

  return (
    <View style={styles.row}>
      {pattern.map((p, i) => {
        const active = p.kind === 'inhale' || p.kind === 'exhale';
        return (
          <View key={i} style={[styles.blockWrap, { flex: p.seconds / total }]}>
            <View
              style={[
                styles.block,
                {
                  backgroundColor: active ? palette.glow : palette.glowSoft,
                  height: p.kind === 'inhale' ? 26 : p.kind === 'exhale' ? 18 : 10,
                },
              ]}
            />
            <Text style={[styles.label, { color: palette.deep }]} numberOfLines={1}>
              {p.seconds % 1 === 0 ? p.seconds : p.seconds.toFixed(1)}s {KIND_SHORT[p.kind]}
            </Text>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 6,
  },
  blockWrap: { alignItems: 'stretch', minWidth: 34 },
  block: { borderRadius: 7 },
  label: {
    marginTop: 6,
    fontSize: 11,
    fontFamily: fonts.bodySemi,
    opacity: 0.75,
    textAlign: 'center',
  },
});
