import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/Icon';
import { MethodCard } from '@/components/MethodCard';
import { MethodGlyph } from '@/components/MethodGlyph';
import { PressableScale } from '@/components/PressableScale';
import { BreathVisual, usePreviewBreath } from '@/components/visuals';
import { canvas, fonts, ink, radius, softShadow, space } from '@/constants/theme';
import { categoryMeta, methodById, methods, type Category } from '@/data/methods';
import { useFavorites, usePracticeStats } from '@/hooks/useStorage';

type Filter = 'all' | Category;

const FILTERS: { key: Filter; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'foundations', label: 'Foundations' },
  { key: 'balance', label: 'Balance' },
  { key: 'advanced', label: 'Advanced' },
  { key: 'sessions', label: 'Journeys' },
];

function greeting(): { hello: string; suggestionId: string; reason: string } {
  const h = new Date().getHours();
  if (h < 5) return { hello: 'Still awake?', suggestionId: 'four-seven-eight', reason: 'A slow ratio to carry you toward sleep' };
  if (h < 10) return { hello: 'Good morning', suggestionId: 'coherent', reason: 'Set a steady rhythm for the day ahead' };
  if (h < 14) return { hello: 'Good day', suggestionId: 'box', reason: 'Four even sides to steady a busy midday' };
  if (h < 18) return { hello: 'Good afternoon', suggestionId: 'mindful', reason: 'A short return to the present moment' };
  if (h < 22) return { hello: 'Good evening', suggestionId: 'soft-landing', reason: 'Long exhales to let the day fall away' };
  return { hello: 'Time to unwind', suggestionId: 'deep-rest', reason: 'A guided descent toward genuine rest' };
}

function FeaturedCard({ suggestionId, reason }: { suggestionId: string; reason: string }) {
  const method = methodById(suggestionId) ?? methods[0];
  const preview = usePreviewBreath();

  return (
    <PressableScale
      onPress={() => router.push({ pathname: '/method/[id]', params: { id: method.id } })}
      style={[styles.featured, softShadow]}
      accessibilityLabel={`Suggested practice: ${method.name}`}
    >
      <LinearGradient
        colors={method.palette.gradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.featuredGradient}
      >
        <View style={styles.featuredBody}>
          <View style={styles.featuredLabelRow}>
            <Icon name="sparkle" size={13} color={method.palette.accent} />
            <Text style={[styles.featuredLabel, { color: method.palette.accent }]}>FOR THIS MOMENT</Text>
          </View>
          <Text style={[styles.featuredName, { color: method.palette.deep }]}>{method.name}</Text>
          <Text style={[styles.featuredReason, { color: method.palette.deep }]}>{reason}</Text>
          <View style={[styles.featuredCta, { backgroundColor: 'rgba(255,255,255,0.65)' }]}>
            <Icon name="play" size={13} color={method.palette.accent} />
            <Text style={[styles.featuredCtaText, { color: method.palette.deep }]}>Begin</Text>
          </View>
        </View>
        <View style={styles.featuredVisual}>
          <BreathVisual
            kind={method.visual}
            progress={preview.progress}
            phaseKind="inhale"
            isLive={preview.isLive}
            size={118}
            palette={method.palette}
          />
        </View>
      </LinearGradient>
    </PressableScale>
  );
}

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const [filter, setFilter] = useState<Filter>('all');
  const { favorites, toggle, isFavorite } = useFavorites();
  const { sessions, minutes } = usePracticeStats();
  const { hello, suggestionId, reason } = useMemo(() => greeting(), []);

  const favoriteMethods = favorites.map(methodById).filter((m) => m != null);
  const visible = filter === 'all' ? methods : methods.filter((m) => m.category === filter);
  const grouped =
    filter === 'all'
      ? (['foundations', 'balance', 'advanced', 'sessions'] as Category[]).map((c) => ({
          category: c,
          items: methods.filter((m) => m.category === c),
        }))
      : [{ category: filter as Category, items: visible }];

  return (
    <View style={styles.screen}>
      <LinearGradient
        colors={['#EFE7F7', canvas.base]}
        style={[styles.headerWash, { height: 260 + insets.top }]}
      />
      <ScrollView
        contentContainerStyle={[styles.content, { paddingTop: insets.top + space.lg, paddingBottom: insets.bottom + space.xxl }]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.brandRow}>
          <Text style={styles.brand}>stillwave</Text>
          {sessions > 0 ? (
            <View style={styles.statsPill}>
              <Icon name="sparkle" size={12} color={ink.soft} />
              <Text style={styles.statsText}>
                {sessions} {sessions === 1 ? 'session' : 'sessions'} · {minutes} min
              </Text>
            </View>
          ) : null}
        </View>

        <Text style={styles.hello}>{hello}.</Text>
        <Text style={styles.sub}>What does your breath need right now?</Text>

        <FeaturedCard suggestionId={suggestionId} reason={reason} />

        {favoriteMethods.length > 0 ? (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Your rituals</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.ritualRow}>
              {favoriteMethods.map((m) => (
                <PressableScale
                  key={m.id}
                  onPress={() => router.push({ pathname: '/method/[id]', params: { id: m.id } })}
                  style={styles.ritualCard}
                  accessibilityLabel={`Open ${m.name}`}
                >
                  <LinearGradient
                    colors={m.palette.gradient}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={styles.ritualGradient}
                  >
                    <MethodGlyph kind={m.visual} color={m.palette.accent} size={26} />
                    <Text style={[styles.ritualName, { color: m.palette.deep }]} numberOfLines={2}>
                      {m.name}
                    </Text>
                  </LinearGradient>
                </PressableScale>
              ))}
            </ScrollView>
          </View>
        ) : null}

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterRow}
          style={styles.filterScroll}
        >
          {FILTERS.map((f) => {
            const active = filter === f.key;
            return (
              <PressableScale key={f.key} onPress={() => setFilter(f.key)} accessibilityLabel={`Filter: ${f.label}`}>
                <View style={[styles.filterChip, active && styles.filterChipActive]}>
                  <Text style={[styles.filterText, active && styles.filterTextActive]}>{f.label}</Text>
                </View>
              </PressableScale>
            );
          })}
        </ScrollView>

        {grouped.map(({ category, items }) =>
          items.length === 0 ? null : (
            <View key={category} style={styles.section}>
              <Text style={styles.sectionTitle}>{categoryMeta[category].label}</Text>
              <Text style={styles.sectionBlurb}>{categoryMeta[category].blurb}</Text>
              <View style={styles.cardStack}>
                {items.map((m) => (
                  <MethodCard
                    key={m.id}
                    method={m}
                    onPress={() => router.push({ pathname: '/method/[id]', params: { id: m.id } })}
                    isFavorite={isFavorite(m.id)}
                    onToggleFavorite={() => toggle(m.id)}
                  />
                ))}
              </View>
            </View>
          )
        )}

        <Text style={styles.footer}>
          Breathing practice supports wellbeing — it isn’t medical care.{'\n'}Be gentle with yourself.
        </Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: canvas.base },
  headerWash: { position: 'absolute', top: 0, left: 0, right: 0, pointerEvents: 'none' },
  content: { paddingHorizontal: space.lg, maxWidth: 560, width: '100%', alignSelf: 'center' },
  brandRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  brand: { fontFamily: fonts.display, fontSize: 16, color: ink.soft, letterSpacing: 2.5 },
  statsPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(255,255,255,0.75)',
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: radius.pill,
  },
  statsText: { fontFamily: fonts.bodySemi, fontSize: 11.5, color: ink.soft },
  hello: { fontFamily: fonts.display, fontSize: 34, color: ink.strong, marginTop: space.lg },
  sub: { fontFamily: fonts.body, fontSize: 15, color: ink.soft, marginTop: 6, marginBottom: space.lg },
  featured: { borderRadius: radius.xl },
  featuredGradient: {
    borderRadius: radius.xl,
    padding: space.lg,
    flexDirection: 'row',
    alignItems: 'center',
    overflow: 'hidden',
  },
  featuredBody: { flex: 1, gap: 6 },
  featuredLabelRow: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  featuredLabel: { fontFamily: fonts.bodyBold, fontSize: 10.5, letterSpacing: 1.4 },
  featuredName: { fontFamily: fonts.display, fontSize: 24 },
  featuredReason: { fontFamily: fonts.body, fontSize: 13, opacity: 0.75, lineHeight: 18 },
  featuredCta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: radius.pill,
    marginTop: 6,
  },
  featuredCtaText: { fontFamily: fonts.bodyBold, fontSize: 13 },
  featuredVisual: { width: 110, height: 124, alignItems: 'center', justifyContent: 'center', marginLeft: 2, pointerEvents: 'none' },
  section: { marginTop: space.xl },
  sectionTitle: { fontFamily: fonts.display, fontSize: 21, color: ink.strong },
  sectionBlurb: { fontFamily: fonts.body, fontSize: 13, color: ink.soft, marginTop: 3, marginBottom: space.md },
  cardStack: { gap: space.md },
  ritualRow: { gap: space.sm, paddingVertical: space.sm },
  ritualCard: { borderRadius: radius.md },
  ritualGradient: {
    width: 108,
    height: 96,
    borderRadius: radius.md,
    padding: space.sm + 2,
    justifyContent: 'space-between',
  },
  ritualName: { fontFamily: fonts.bodySemi, fontSize: 12.5, lineHeight: 16 },
  filterScroll: { marginTop: space.xl, marginHorizontal: -space.lg },
  filterRow: { gap: 8, paddingHorizontal: space.lg },
  filterChip: {
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(255,255,255,0.8)',
  },
  filterChipActive: { backgroundColor: ink.strong },
  filterText: { fontFamily: fonts.bodySemi, fontSize: 13, color: ink.soft },
  filterTextActive: { color: '#FFF' },
  footer: {
    fontFamily: fonts.body,
    fontSize: 12,
    color: ink.faint,
    textAlign: 'center',
    marginTop: space.xxl,
    lineHeight: 18,
  },
});
