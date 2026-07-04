import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import Animated, { FadeIn, FadeInDown, FadeOut } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/Icon';
import { PressableScale } from '@/components/PressableScale';
import { BreathVisual } from '@/components/visuals';
import { canvas, fonts, radius, space } from '@/constants/theme';
import { compileSegments, estimateMinutes, methodById } from '@/data/methods';
import { useBreathSession } from '@/engine/useBreathSession';
import { usePracticeStats } from '@/hooks/useStorage';

function fmt(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

/** Keep the screen on during practice; the browser WakeLock API races on
 *  unmount, so web quietly opts out. */
function useKeepAwakeSafe() {
  useEffect(() => {
    if (Platform.OS === 'web') return;
    const tag = 'stillwave-practice';
    activateKeepAwakeAsync(tag).catch(() => {});
    return () => {
      deactivateKeepAwake(tag).catch(() => {});
    };
  }, []);
}

const CLOSERS: Record<string, string> = {
  foundations: 'A few quiet breaths change the shape of an hour.',
  balance: 'Steadiness isn’t found — it’s practised. You just did.',
  advanced: 'Strong practice, gentle landing. Notice how still you are.',
  sessions: 'You gave yourself real rest. Carry it lightly.',
};

export default function PracticeScreen() {
  useKeepAwakeSafe();
  const insets = useSafeAreaInsets();
  const { id, d } = useLocalSearchParams<{ id: string; d?: string }>();
  const method = methodById(id ?? '');
  const durationValue = Number(d) || method?.defaultDuration || 5;
  const { recordSession } = usePracticeStats();

  const segments = useMemo(
    () => (method ? compileSegments(method, durationValue) : []),
    [method, durationValue]
  );

  const session = useBreathSession(segments, ({ seconds }) => {
    if (method) recordSession(method.id, seconds);
  });

  useEffect(() => {
    if (!method) router.back();
  }, [method]);

  if (!method) return null;

  const { palette } = method;
  const dark = palette.darkBackdrop === true;
  const onBg = palette.onBackdrop;
  const onBgSoft = palette.onBackdropSoft;
  const estTotal = estimateMinutes(method, durationValue) * 60;
  const visualSize = 300;

  const end = () => {
    session.reset();
    router.back();
  };

  const body = () => {
    switch (session.status) {
      case 'ready':
        return (
          <Animated.View key="ready" entering={FadeIn.duration(400)} exiting={FadeOut.duration(250)} style={styles.centerFill}>
            <View style={styles.noTouch}>
              <BreathVisual
                kind={method.visual}
                progress={session.progress}
                phaseKind="inhale"
                isLive={session.isLive}
                size={visualSize}
                palette={palette}
              />
            </View>
            <Text style={[styles.readyTitle, { color: onBg }]}>Find a comfortable seat</Text>
            <Text style={[styles.readySub, { color: onBgSoft }]}>
              Soften your shoulders. Unclench your jaw.{'\n'}The practice lasts about{' '}
              {estimateMinutes(method, durationValue) === 1 ? 'a minute' : `${estimateMinutes(method, durationValue)} minutes`}.
            </Text>
            <PressableScale onPress={session.start} style={[styles.primaryBtn, { backgroundColor: dark ? palette.glow : palette.accent }]} accessibilityLabel="Begin">
              <Icon name="play" size={16} color={dark ? palette.backdrop[0] : '#FFF'} />
              <Text style={[styles.primaryBtnText, { color: dark ? palette.backdrop[0] : '#FFF' }]}>Begin</Text>
            </PressableScale>
          </Animated.View>
        );

      case 'countdown':
        return (
          <View key="countdown" style={styles.centerFill}>
            <Animated.Text
              key={session.countdownValue}
              entering={FadeInDown.duration(350)}
              style={[styles.countdown, { color: onBg }]}
            >
              {session.countdownValue}
            </Animated.Text>
            <Text style={[styles.readySub, { color: onBgSoft }]}>Settling in…</Text>
          </View>
        );

      case 'complete':
        return (
          <Animated.View key="complete" entering={FadeIn.duration(600)} style={styles.centerFill}>
            <View style={[styles.noTouch, { transform: [{ scale: 0.72 }], marginBottom: -space.lg }]}>
              <BreathVisual
                kind={method.visual}
                progress={session.progress}
                phaseKind="exhale"
                isLive={session.isLive}
                size={visualSize}
                palette={palette}
              />
            </View>
            <Text style={[styles.completeTitle, { color: onBg }]}>Well breathed.</Text>
            <Text style={[styles.readySub, { color: onBgSoft }]}>{CLOSERS[method.category]}</Text>
            <View style={styles.statRow}>
              <View style={[styles.statCard, { backgroundColor: dark ? 'rgba(255,255,255,0.1)' : 'rgba(255,255,255,0.65)' }]}>
                <Text style={[styles.statValue, { color: onBg }]}>{fmt(session.elapsedSeconds)}</Text>
                <Text style={[styles.statLabel, { color: onBgSoft }]}>practised</Text>
              </View>
              <View style={[styles.statCard, { backgroundColor: dark ? 'rgba(255,255,255,0.1)' : 'rgba(255,255,255,0.65)' }]}>
                <Text style={[styles.statValue, { color: onBg }]}>{session.breaths}</Text>
                <Text style={[styles.statLabel, { color: onBgSoft }]}>breaths</Text>
              </View>
            </View>
            <PressableScale onPress={() => router.back()} style={[styles.primaryBtn, { backgroundColor: dark ? palette.glow : palette.accent }]} accessibilityLabel="Done">
              <Text style={[styles.primaryBtnText, { color: dark ? palette.backdrop[0] : '#FFF' }]}>Done</Text>
            </PressableScale>
          </Animated.View>
        );

      default: {
        // running / paused
        const retention = session.awaitingTap;
        return (
          <View key="running" style={styles.centerFill}>
            {session.segment?.title ? (
              <Animated.Text
                key={session.segment.title}
                entering={FadeIn.duration(500)}
                style={[styles.segmentTitle, { color: onBgSoft }]}
              >
                {session.segment.title}
              </Animated.Text>
            ) : (
              <View style={styles.segmentSpacer} />
            )}

            <View style={styles.noTouch}>
              <BreathVisual
                kind={method.visual}
                progress={session.progress}
                phaseKind={session.phase?.kind ?? 'inhale'}
                isLive={session.isLive}
                size={visualSize}
                palette={palette}
                side={session.phase?.side}
                mood={session.segment?.mood}
              />
            </View>

            {retention ? (
              <View style={styles.cueBlock}>
                <Text style={[styles.retentionClock, { color: onBg }]}>{fmt(session.segmentSeconds)}</Text>
                <Text style={[styles.cue, { color: onBg, fontSize: 22 }]}>{session.cue}</Text>
                <Text style={[styles.guidance, { color: onBgSoft }]}>Tap anywhere when you need air</Text>
              </View>
            ) : (
              <View style={styles.cueBlock}>
                <Animated.Text key={session.cue} entering={FadeInDown.duration(400)} style={[styles.cue, { color: onBg }]}>
                  {session.cue}
                </Animated.Text>
                <Text style={[styles.phaseCount, { color: onBgSoft }]}>
                  {session.phaseSecondsLeft > 0 ? session.phaseSecondsLeft : ''}
                </Text>
                {session.segment?.guidance ? (
                  <Text style={[styles.guidance, { color: onBgSoft }]} numberOfLines={2}>
                    {session.segment.guidance}
                  </Text>
                ) : null}
              </View>
            )}
          </View>
        );
      }
    }
  };

  const running = session.status === 'running' || session.status === 'paused';

  return (
    <View style={styles.screen}>
      <StatusBar style={dark ? 'light' : 'dark'} />
      <LinearGradient colors={palette.backdrop} style={StyleSheet.absoluteFill} />

      <View style={[styles.topBar, { paddingTop: insets.top + space.sm }]}>
        <PressableScale onPress={end} style={[styles.roundBtn, { backgroundColor: dark ? 'rgba(255,255,255,0.14)' : 'rgba(255,255,255,0.6)' }]} accessibilityLabel="End session">
          <Icon name="close" size={18} color={onBg} />
        </PressableScale>
        <Text style={[styles.methodName, { color: onBgSoft }]}>{method.name}</Text>
        <View style={styles.roundBtnGhost} />
      </View>

      {body()}

      <View style={[styles.bottom, { paddingBottom: insets.bottom + space.lg }]}>
        {running ? (
          <>
            <View style={styles.timeRow}>
              <Text style={[styles.timeText, { color: onBgSoft }]}>{fmt(session.elapsedSeconds)}</Text>
              <Text style={[styles.timeText, { color: onBgSoft }]}>~{fmt(estTotal)}</Text>
            </View>
            <View style={[styles.track, { backgroundColor: dark ? 'rgba(255,255,255,0.16)' : 'rgba(255,255,255,0.55)' }]}>
              <View
                style={[
                  styles.fill,
                  { backgroundColor: dark ? palette.glow : palette.accent, width: `${Math.round(session.overallProgress * 100)}%` },
                ]}
              />
            </View>
            <View style={styles.controls}>
              {session.status === 'paused' ? (
                <>
                  <PressableScale onPress={end} style={[styles.secondaryBtn, { borderColor: dark ? 'rgba(255,255,255,0.3)' : 'rgba(0,0,0,0.14)' }]} accessibilityLabel="End session">
                    <Text style={[styles.secondaryBtnText, { color: onBg }]}>End</Text>
                  </PressableScale>
                  <PressableScale onPress={session.resume} style={[styles.pauseBtn, { backgroundColor: dark ? palette.glow : palette.accent }]} accessibilityLabel="Resume">
                    <Icon name="play" size={22} color={dark ? palette.backdrop[0] : '#FFF'} />
                  </PressableScale>
                </>
              ) : session.awaitingTap ? (
                <View style={styles.pauseBtn} />
              ) : (
                <PressableScale
                  onPress={session.pause}
                  style={[styles.pauseBtn, { backgroundColor: dark ? 'rgba(255,255,255,0.16)' : 'rgba(255,255,255,0.7)' }]}
                  accessibilityLabel="Pause"
                >
                  <Icon name="pause" size={20} color={onBg} strokeWidth={2} />
                </PressableScale>
              )}
            </View>
          </>
        ) : null}
      </View>

      {/* Retention: a near-full-screen tap target layered on top of the body;
          it starts below the top bar so the close button stays reachable. */}
      {session.awaitingTap ? (
        <Pressable
          style={[styles.tapCatcher, { top: insets.top + 64 }]}
          onPress={session.continueFromHold}
          accessibilityLabel="I need air — continue"
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: canvas.night },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: space.md,
  },
  roundBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  roundBtnGhost: { width: 40, height: 40 },
  methodName: { fontFamily: fonts.bodySemi, fontSize: 13.5, letterSpacing: 0.6 },
  centerFill: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: space.xl },
  readyTitle: { fontFamily: fonts.display, fontSize: 25, marginTop: space.xl, textAlign: 'center' },
  readySub: {
    fontFamily: fonts.body,
    fontSize: 14,
    lineHeight: 21,
    textAlign: 'center',
    marginTop: space.sm,
  },
  primaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    paddingHorizontal: 38,
    paddingVertical: 16,
    borderRadius: radius.pill,
    marginTop: space.xl,
  },
  primaryBtnText: { fontFamily: fonts.bodyBold, fontSize: 16 },
  countdown: { fontFamily: fonts.display, fontSize: 96 },
  segmentTitle: { fontFamily: fonts.bodySemi, fontSize: 13, letterSpacing: 0.8, marginBottom: space.md, textAlign: 'center' },
  segmentSpacer: { height: 13 + space.md },
  cueBlock: { alignItems: 'center', marginTop: space.lg, minHeight: 110 },
  cue: { fontFamily: fonts.display, fontSize: 30, textAlign: 'center' },
  phaseCount: { fontFamily: fonts.body, fontSize: 19, marginTop: 6, minHeight: 26 },
  guidance: { fontFamily: fonts.body, fontSize: 13.5, textAlign: 'center', marginTop: 8, lineHeight: 19, maxWidth: 300 },
  retentionClock: { fontFamily: fonts.display, fontSize: 58, marginBottom: 4 },
  completeTitle: { fontFamily: fonts.display, fontSize: 32, marginTop: space.lg, textAlign: 'center' },
  statRow: { flexDirection: 'row', gap: space.md, marginTop: space.xl },
  statCard: {
    borderRadius: radius.lg,
    paddingHorizontal: space.xl,
    paddingVertical: space.md,
    alignItems: 'center',
    minWidth: 120,
  },
  statValue: { fontFamily: fonts.display, fontSize: 26 },
  statLabel: { fontFamily: fonts.body, fontSize: 12, marginTop: 2 },
  bottom: { paddingHorizontal: space.xl, maxWidth: 560, width: '100%', alignSelf: 'center' },
  timeRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 7 },
  timeText: { fontFamily: fonts.bodySemi, fontSize: 12 },
  track: { height: 5, borderRadius: 3, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: 3 },
  controls: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: space.md, marginTop: space.lg },
  pauseBtn: { width: 62, height: 62, borderRadius: 31, alignItems: 'center', justifyContent: 'center' },
  secondaryBtn: {
    paddingHorizontal: 26,
    paddingVertical: 14,
    borderRadius: radius.pill,
    borderWidth: 1.5,
  },
  secondaryBtnText: { fontFamily: fonts.bodySemi, fontSize: 14.5 },
  tapCatcher: { position: 'absolute', left: 0, right: 0, bottom: 0 },
  noTouch: { pointerEvents: 'none' },
});
