import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { FadeInDown, FadeIn } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/Icon';
import { PatternBar } from '@/components/PatternBar';
import { PressableScale } from '@/components/PressableScale';
import { BreathVisual, usePreviewBreath } from '@/components/visuals';
import { canvas, fonts, gentleShadow, ink, radius, softShadow, space } from '@/constants/theme';
import { categoryMeta, compileSegments, estimateMinutes, methodById } from '@/data/methods';
import { useFavorites } from '@/hooks/useStorage';

export default function MethodScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const method = methodById(id ?? '');
  const { isFavorite, toggle } = useFavorites();
  const preview = usePreviewBreath();
  const [duration, setDuration] = useState(method?.defaultDuration ?? 5);
  const [gateOpen, setGateOpen] = useState(false);

  const flow = useMemo(() => {
    if (!method?.buildSegments) return null;
    const segs = compileSegments(method, method.defaultDuration);
    const labels = segs.map((s) => s.title?.split('·').pop()?.trim() ?? '').filter(Boolean);
    // Staged protocols repeat rounds — show each distinct step once, in order.
    const unique = labels.filter((l, i) => labels.indexOf(l) === i);
    return unique.length > 0 ? unique : null;
  }, [method]);

  // Staged methods without chapter titles (e.g. 4·7·8) still have one looping
  // shape worth drawing.
  const displayPattern = useMemo(() => {
    if (!method) return null;
    if (method.pattern) return method.pattern;
    const segs = compileSegments(method, method.defaultDuration);
    return segs.length === 1 ? segs[0].loop : null;
  }, [method]);

  if (!method) {
    return (
      <View style={[styles.screen, styles.missing]}>
        <Text style={styles.missingText}>This practice drifted away.</Text>
        <PressableScale onPress={() => router.back()} style={styles.missingBtn}>
          <Text style={styles.missingBtnText}>Go back</Text>
        </PressableScale>
      </View>
    );
  }

  const { palette } = method;
  const favorite = isFavorite(method.id);

  const begin = () => {
    router.push({ pathname: '/practice/[id]', params: { id: method.id, d: String(duration) } });
  };

  return (
    <View style={styles.screen}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 150 + insets.bottom }}>
        <LinearGradient colors={palette.gradient} start={{ x: 0, y: 0 }} end={{ x: 0.8, y: 1 }} style={[styles.hero, { paddingTop: insets.top + space.sm }]}>
          <View style={styles.heroBar}>
            <PressableScale onPress={() => router.back()} style={styles.heroBtn} accessibilityLabel="Back">
              <Icon name="back" size={20} color={palette.deep} />
            </PressableScale>
            <PressableScale
              onPress={() => toggle(method.id)}
              style={styles.heroBtn}
              accessibilityLabel={favorite ? 'Remove from rituals' : 'Add to rituals'}
            >
              <Icon name={favorite ? 'heart-filled' : 'heart'} size={20} color={palette.accent} />
            </PressableScale>
          </View>
          <View style={styles.heroVisual}>
            <BreathVisual
              kind={method.visual}
              progress={preview.progress}
              phaseKind="inhale"
              isLive={preview.isLive}
              size={230}
              palette={palette}
            />
          </View>
        </LinearGradient>

        <Animated.View entering={FadeInDown.duration(500).springify().damping(18)} style={styles.sheet}>
          <Text style={[styles.kicker, { color: palette.accent }]}>
            {categoryMeta[method.category].label.toUpperCase()}
          </Text>
          <Text style={styles.name}>{method.name}</Text>
          <Text style={styles.tagline}>{method.tagline}</Text>

          <View style={styles.chipRow}>
            <View style={[styles.chip, { backgroundColor: palette.gradient[0] }]}>
              <Text style={[styles.chipText, { color: palette.deep }]}>{method.patternLabel}</Text>
            </View>
            <View style={[styles.chip, { backgroundColor: palette.gradient[0] }]}>
              <Icon name="clock" size={13} color={palette.deep} strokeWidth={2.2} />
              <Text style={[styles.chipText, { color: palette.deep }]}>~{estimateMinutes(method, duration)} min</Text>
            </View>
            {method.intense ? (
              <View style={[styles.chip, { backgroundColor: '#FBE9DC' }]}>
                <Icon name="flame" size={13} color="#C26A45" strokeWidth={2.2} />
                <Text style={[styles.chipText, { color: '#C26A45' }]}>strong practice</Text>
              </View>
            ) : null}
          </View>

          <Text style={styles.blurb}>{method.blurb}</Text>

          {displayPattern ? (
            <View style={[styles.card, gentleShadow]}>
              <Text style={styles.cardTitle}>The shape of one breath</Text>
              <PatternBar pattern={displayPattern} palette={palette} />
            </View>
          ) : null}

          {flow ? (
            <View style={[styles.card, gentleShadow]}>
              <Text style={styles.cardTitle}>How the session flows</Text>
              <View style={styles.flowCol}>
                {flow.map((step, i) => (
                  <View key={step} style={styles.flowRow}>
                    <View style={[styles.flowDot, { backgroundColor: palette.glow }]}>
                      <Text style={[styles.flowDotText, { color: palette.deep }]}>{i + 1}</Text>
                    </View>
                    <Text style={styles.flowText}>{step}</Text>
                  </View>
                ))}
              </View>
            </View>
          ) : null}

          <View style={styles.durationBlock}>
            <Text style={styles.cardTitle}>Length</Text>
            <View style={styles.durationRow}>
              {method.durationOptions.map((opt) => {
                const active = duration === opt.value;
                return (
                  <PressableScale key={opt.value} onPress={() => setDuration(opt.value)} accessibilityLabel={`Length ${opt.label}`}>
                    <View
                      style={[
                        styles.durationChip,
                        active
                          ? { backgroundColor: palette.accent }
                          : { backgroundColor: canvas.raised, borderWidth: 1.5, borderColor: palette.glowSoft },
                      ]}
                    >
                      <Text style={[styles.durationText, { color: active ? '#FFF' : ink.base }]}>{opt.label}</Text>
                    </View>
                  </PressableScale>
                );
              })}
            </View>
          </View>

          <View style={[styles.card, gentleShadow]}>
            <Text style={styles.cardTitle}>How to practice</Text>
            {method.steps.map((step, i) => (
              <View key={i} style={styles.stepRow}>
                <Text style={[styles.stepNum, { color: palette.accent }]}>{i + 1}</Text>
                <Text style={styles.stepText}>{step}</Text>
              </View>
            ))}
          </View>

          <View style={styles.benefitWrap}>
            {method.benefits.map((b) => (
              <View key={b} style={[styles.benefit, { backgroundColor: palette.gradient[0] }]}>
                <Text style={[styles.benefitText, { color: palette.deep }]}>{b}</Text>
              </View>
            ))}
          </View>

          <View style={[styles.origin, { borderLeftColor: palette.glow }]}>
            <Text style={styles.originText}>{method.origin}</Text>
          </View>

          {method.safety ? (
            <View style={styles.safety}>
              <View style={styles.safetyHead}>
                <Icon name="shield" size={17} color="#8A6132" strokeWidth={2} />
                <Text style={styles.safetyTitle}>Take care</Text>
              </View>
              <Text style={styles.safetyText}>{method.safety}</Text>
            </View>
          ) : null}

          <Text style={styles.disclaimer}>
            Breathing practice supports wellbeing — it isn’t medical care. If you’re pregnant or live with a heart,
            lung or neurological condition, check with your clinician before intense breathwork.
          </Text>
        </Animated.View>
      </ScrollView>

      <LinearGradient
        colors={['rgba(248,245,240,0)', canvas.base, canvas.base]}
        style={[styles.footerBar, { paddingBottom: insets.bottom + space.md }]}
      >
        <PressableScale
          onPress={() => (method.intense ? setGateOpen(true) : begin())}
          style={[styles.startBtn, { backgroundColor: palette.accent }, softShadow]}
          accessibilityLabel={`Start ${method.name}`}
        >
          <Icon name="play" size={16} color="#FFF" />
          <Text style={styles.startText}>Begin practice</Text>
        </PressableScale>
      </LinearGradient>

      {gateOpen ? (
        <Animated.View entering={FadeIn.duration(220)} style={styles.gateScrim}>
          <Pressable style={StyleSheet.absoluteFill} onPress={() => setGateOpen(false)} accessibilityLabel="Dismiss" />
          <Animated.View entering={FadeInDown.duration(320).springify().damping(19)} style={[styles.gateCard, { paddingBottom: insets.bottom + space.lg }]}>
            <View style={styles.gateHandle} />
            <View style={styles.safetyHead}>
              <Icon name="shield" size={20} color="#8A6132" strokeWidth={2} />
              <Text style={styles.gateTitle}>Before you begin</Text>
            </View>
            <Text style={styles.gateText}>
              Power breathing changes the chemistry of your blood for a few minutes. That’s the point — and why it
              asks for respect.
            </Text>
            {[
              'Practise seated or lying down — never in water, while driving, or standing.',
              'Light-headedness and tingling are common. Fainting is possible if you push. Don’t push.',
              'Skip this practice if pregnant, or if you live with heart, blood-pressure or seizure conditions.',
            ].map((line) => (
              <View key={line} style={styles.gateRow}>
                <View style={styles.gateBullet} />
                <Text style={styles.gateRowText}>{line}</Text>
              </View>
            ))}
            <PressableScale
              onPress={() => {
                setGateOpen(false);
                begin();
              }}
              style={[styles.startBtn, { backgroundColor: palette.accent, marginTop: space.lg }]}
              accessibilityLabel="I understand, begin"
            >
              <Text style={styles.startText}>I’m seated and ready</Text>
            </PressableScale>
            <PressableScale onPress={() => setGateOpen(false)} style={styles.gateCancel} accessibilityLabel="Not now">
              <Text style={styles.gateCancelText}>Not now</Text>
            </PressableScale>
          </Animated.View>
        </Animated.View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: canvas.base },
  missing: { alignItems: 'center', justifyContent: 'center', gap: space.md },
  missingText: { fontFamily: fonts.display, fontSize: 20, color: ink.base },
  missingBtn: { backgroundColor: ink.strong, paddingHorizontal: 22, paddingVertical: 12, borderRadius: radius.pill },
  missingBtnText: { color: '#FFF', fontFamily: fonts.bodySemi, fontSize: 14 },
  hero: { alignItems: 'center', paddingBottom: space.xl },
  heroBar: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: space.md,
  },
  heroBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: 'rgba(255,255,255,0.6)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroVisual: { marginTop: space.xs, pointerEvents: 'none' },
  sheet: {
    marginTop: -radius.xl,
    backgroundColor: canvas.base,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    paddingHorizontal: space.lg,
    paddingTop: space.xl,
    maxWidth: 620,
    width: '100%',
    alignSelf: 'center',
  },
  kicker: { fontFamily: fonts.bodyBold, fontSize: 11, letterSpacing: 1.6 },
  name: { fontFamily: fonts.display, fontSize: 30, color: ink.strong, marginTop: 6 },
  tagline: { fontFamily: fonts.body, fontSize: 15, color: ink.soft, marginTop: 4 },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: space.md },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: radius.pill,
  },
  chipText: { fontFamily: fonts.bodySemi, fontSize: 12.5 },
  blurb: { fontFamily: fonts.body, fontSize: 14.5, color: ink.base, lineHeight: 22, marginTop: space.lg },
  card: {
    backgroundColor: canvas.raised,
    borderRadius: radius.lg,
    padding: space.lg,
    marginTop: space.lg,
  },
  cardTitle: { fontFamily: fonts.display, fontSize: 17, color: ink.strong, marginBottom: space.md },
  flowCol: { gap: 12 },
  flowRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  flowDot: { width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  flowDotText: { fontFamily: fonts.bodyBold, fontSize: 13 },
  flowText: { fontFamily: fonts.bodySemi, fontSize: 14, color: ink.base, flex: 1 },
  durationBlock: { marginTop: space.lg },
  durationRow: { flexDirection: 'row', gap: 10, flexWrap: 'wrap' },
  durationChip: { paddingHorizontal: 18, paddingVertical: 11, borderRadius: radius.pill },
  durationText: { fontFamily: fonts.bodySemi, fontSize: 13.5 },
  stepRow: { flexDirection: 'row', gap: 12, marginBottom: 12 },
  stepNum: { fontFamily: fonts.display, fontSize: 16, width: 18, textAlign: 'center' },
  stepText: { fontFamily: fonts.body, fontSize: 14, color: ink.base, lineHeight: 21, flex: 1 },
  benefitWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: space.lg },
  benefit: { paddingHorizontal: 13, paddingVertical: 8, borderRadius: radius.pill },
  benefitText: { fontFamily: fonts.bodySemi, fontSize: 12.5 },
  origin: {
    borderLeftWidth: 3,
    paddingLeft: space.md,
    marginTop: space.xl,
  },
  originText: { fontFamily: fonts.displayLight, fontSize: 14, color: ink.soft, lineHeight: 22, fontStyle: 'italic' },
  safety: {
    backgroundColor: '#FBF0DE',
    borderRadius: radius.lg,
    padding: space.lg,
    marginTop: space.lg,
  },
  safetyHead: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 },
  safetyTitle: { fontFamily: fonts.bodyBold, fontSize: 14, color: '#8A6132' },
  safetyText: { fontFamily: fonts.body, fontSize: 13.5, color: '#7A5A32', lineHeight: 20 },
  disclaimer: {
    fontFamily: fonts.body,
    fontSize: 11.5,
    color: ink.faint,
    lineHeight: 17,
    marginTop: space.xl,
    textAlign: 'center',
  },
  footerBar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: space.lg,
    paddingTop: space.xl,
    pointerEvents: 'box-none',
  },
  startBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 9,
    paddingVertical: 17,
    borderRadius: radius.pill,
    maxWidth: 560,
    width: '100%',
    alignSelf: 'center',
  },
  startText: { fontFamily: fonts.bodyBold, fontSize: 16, color: '#FFF' },
  gateScrim: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(40,33,58,0.45)',
    justifyContent: 'flex-end',
  },
  gateCard: {
    backgroundColor: canvas.raised,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    padding: space.lg,
  },
  gateHandle: {
    alignSelf: 'center',
    width: 40,
    height: 4.5,
    borderRadius: 3,
    backgroundColor: '#E4DEEC',
    marginBottom: space.md,
  },
  gateTitle: { fontFamily: fonts.display, fontSize: 21, color: ink.strong },
  gateText: { fontFamily: fonts.body, fontSize: 14, color: ink.base, lineHeight: 21, marginTop: 4, marginBottom: space.md },
  gateRow: { flexDirection: 'row', gap: 10, marginTop: 10, alignItems: 'flex-start' },
  gateBullet: { width: 7, height: 7, borderRadius: 4, backgroundColor: '#D9A05B', marginTop: 6 },
  gateRowText: { fontFamily: fonts.body, fontSize: 13.5, color: ink.base, lineHeight: 20, flex: 1 },
  gateCancel: { alignItems: 'center', paddingVertical: 14, marginTop: 4 },
  gateCancelText: { fontFamily: fonts.bodySemi, fontSize: 14, color: ink.soft },
});
