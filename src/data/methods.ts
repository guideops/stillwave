import type { MethodPalette } from '@/constants/theme';

export type PhaseKind = 'inhale' | 'hold' | 'exhale' | 'holdOut';

export interface Phase {
  kind: PhaseKind;
  seconds: number;
  /** Cue shown large during the phase. Defaults per kind if omitted. */
  cue?: string;
  /** For alternate-nostril work: which side carries the breath. */
  side?: 'left' | 'right';
}

export interface Segment {
  id: string;
  /** Small title above the cue, e.g. "Round 2 · Power breaths". */
  title?: string;
  /** One line of guidance shown under the timer. */
  guidance?: string;
  loop: Phase[];
  /** Run the loop a fixed number of times… */
  cycles?: number;
  /** …or until this many seconds have passed. */
  durationSeconds?: number;
  /** Retention: count up and wait for a tap to continue. */
  untilTap?: boolean;
  /** Visual energy of this segment. */
  mood?: 'active' | 'still';
}

export type Category = 'foundations' | 'balance' | 'advanced' | 'sessions';

export type VisualKind =
  | 'bloom'
  | 'box'
  | 'feather'
  | 'moon'
  | 'wave'
  | 'lotus'
  | 'ocean'
  | 'ember'
  | 'aurora';

export interface DurationOption {
  label: string;
  /** Minutes for looping methods; rounds for staged protocols. */
  value: number;
}

export interface Method {
  id: string;
  name: string;
  tagline: string;
  category: Category;
  patternLabel: string;
  durationOptions: DurationOption[];
  defaultDuration: number;
  /** Simple looping pattern. Compiled to a single segment. */
  pattern?: Phase[];
  /** Staged protocols build their own segment list from the chosen duration value. */
  buildSegments?: (value: number) => Segment[];
  /** Rough minutes for a given duration value (for staged protocols). */
  estimateMinutes?: (value: number) => number;
  visual: VisualKind;
  palette: MethodPalette;
  blurb: string;
  origin: string;
  steps: string[];
  benefits: string[];
  safety?: string;
  /** Intense practices show a safety acknowledgement before starting. */
  intense?: boolean;
}

export const defaultCue: Record<PhaseKind, string> = {
  inhale: 'Breathe in',
  hold: 'Hold',
  exhale: 'Breathe out',
  holdOut: 'Rest empty',
};

export const categoryMeta: Record<Category, { label: string; blurb: string }> = {
  foundations: { label: 'Foundations', blurb: 'Gentle rhythms to begin with' },
  balance: { label: 'Balance', blurb: 'Steady the nervous system' },
  advanced: { label: 'Advanced', blurb: 'Strong practices, practised with care' },
  sessions: { label: 'Journeys', blurb: 'Longer guided descents' },
};

/* ------------------------------------------------------------------ */
/* Methods                                                             */
/* ------------------------------------------------------------------ */

export const methods: Method[] = [
  {
    id: 'mindful',
    name: 'Mindful Breath',
    tagline: 'Arrive in this moment',
    category: 'foundations',
    patternLabel: '4 in · 6 out',
    durationOptions: [
      { label: '3 min', value: 3 },
      { label: '5 min', value: 5 },
      { label: '10 min', value: 10 },
    ],
    defaultDuration: 5,
    pattern: [
      { kind: 'inhale', seconds: 4 },
      { kind: 'exhale', seconds: 6 },
    ],
    visual: 'bloom',
    palette: {
      gradient: ['#EFE7FB', '#DCCBF2'],
      backdrop: ['#F3EDFC', '#E1D2F5'],
      accent: '#8A6FBF',
      deep: '#4E3D73',
      glow: '#B99CE8',
      glowSoft: '#D7C4F4',
      onBackdrop: '#4E3D73',
      onBackdropSoft: 'rgba(78,61,115,0.62)',
    },
    blurb:
      'The simplest practice there is: resting attention on the breath as it blooms and settles, one cycle at a time.',
    origin:
      'Inspired by anapanasati — “mindfulness of breathing” — a foundation practice of the Buddhist tradition for over two and a half thousand years.',
    steps: [
      'Sit comfortably and let your shoulders soften.',
      'Breathe in gently through the nose for about four counts.',
      'Let the exhale be a little longer, around six counts.',
      'When the mind wanders, kindly return to the feeling of breath.',
    ],
    benefits: ['Settles a busy mind', 'Trains gentle attention', 'A kind first practice'],
  },

  {
    id: 'box',
    name: 'Box Breathing',
    tagline: 'Four even sides. One steady mind.',
    category: 'foundations',
    patternLabel: '4 · 4 · 4 · 4',
    durationOptions: [
      { label: '2 min', value: 2 },
      { label: '4 min', value: 4 },
      { label: '8 min', value: 8 },
    ],
    defaultDuration: 4,
    pattern: [
      { kind: 'inhale', seconds: 4 },
      { kind: 'hold', seconds: 4 },
      { kind: 'exhale', seconds: 4 },
      { kind: 'holdOut', seconds: 4, cue: 'Hold' },
    ],
    visual: 'box',
    palette: {
      gradient: ['#E4ECFB', '#CBD9F4'],
      backdrop: ['#E9EFFB', '#D0DDF5'],
      accent: '#5C77B8',
      deep: '#37477A',
      glow: '#93ABE0',
      glowSoft: '#C0D0F0',
      onBackdrop: '#37477A',
      onBackdropSoft: 'rgba(55,71,122,0.6)',
    },
    blurb:
      'Equal parts in, hold, out, hold — a square of breath used by yogis as sama vritti and by tactical teams to stay clear under pressure.',
    origin:
      'Known in yoga as sama vritti (“equal fluctuation”), and popularised by military and performance psychology as box breathing.',
    steps: [
      'Inhale through the nose for four counts.',
      'Hold the breath gently for four — no straining.',
      'Exhale slowly for four counts.',
      'Rest empty for four, then begin again.',
    ],
    benefits: ['Composure under pressure', 'Even, predictable rhythm', 'Easy to practise anywhere'],
  },

  {
    id: 'soft-landing',
    name: 'Soft Landing',
    tagline: 'Let the day fall away',
    category: 'foundations',
    patternLabel: '4 in · 8 out',
    durationOptions: [
      { label: '3 min', value: 3 },
      { label: '5 min', value: 5 },
      { label: '10 min', value: 10 },
    ],
    defaultDuration: 5,
    pattern: [
      { kind: 'inhale', seconds: 4 },
      { kind: 'exhale', seconds: 8, cue: 'Long, slow out' },
    ],
    visual: 'feather',
    palette: {
      gradient: ['#FBF1DE', '#F3DFB9'],
      backdrop: ['#FBF3E3', '#F2E1BF'],
      accent: '#B08948',
      deep: '#6E5426',
      glow: '#E4C280',
      glowSoft: '#F2DFAE',
      onBackdrop: '#6E5426',
      onBackdropSoft: 'rgba(110,84,38,0.6)',
    },
    blurb:
      'An exhale twice as long as the inhale — the breath equivalent of a feather drifting to the floor. Lovely before sleep.',
    origin:
      'Extended-exhale breathing draws on pranayama and modern nervous-system science: long, slow exhales invite the body’s rest-and-digest response.',
    steps: [
      'Breathe in low into the belly for four counts.',
      'Sigh the breath out slowly for eight — soft jaw, soft eyes.',
      'Let each exhale land a little softer than the last.',
    ],
    benefits: ['Winds down the evening', 'Softens tension quickly', 'Pairs well with lying down'],
  },

  {
    id: 'four-seven-eight',
    name: '4·7·8 Breath',
    tagline: 'A lullaby for the nervous system',
    category: 'balance',
    patternLabel: '4 · 7 · 8',
    durationOptions: [
      { label: '4 cycles', value: 1 },
      { label: '8 cycles', value: 2 },
      { label: '12 cycles', value: 3 },
    ],
    defaultDuration: 1,
    buildSegments: (value: number) => [
      {
        id: 'cycles',
        guidance: 'Exhale through softly pursed lips, like fogging a mirror.',
        loop: [
          { kind: 'inhale', seconds: 4 },
          { kind: 'hold', seconds: 7 },
          { kind: 'exhale', seconds: 8, cue: 'Slow release' },
        ],
        cycles: value * 4,
      },
    ],
    estimateMinutes: (value: number) => Math.round((value * 4 * 19) / 60) || 1,
    visual: 'moon',
    palette: {
      gradient: ['#E7E4F8', '#CFCAEE'],
      backdrop: ['#2B2850', '#443F7C'],
      accent: '#6F68B8',
      deep: '#403C78',
      glow: '#A79FE8',
      glowSoft: '#7A72C9',
      onBackdrop: '#F1EFFC',
      onBackdropSoft: 'rgba(241,239,252,0.68)',
      darkBackdrop: true,
    },
    blurb:
      'Four counts in, seven held, eight slowly out. A moonlit ratio many people reach for when sleep feels far away.',
    origin:
      'Rooted in pranayama breath ratios and popularised by integrative medicine as “the relaxing breath”.',
    steps: [
      'Rest the tip of the tongue behind your upper front teeth.',
      'Inhale quietly through the nose for four counts.',
      'Hold for seven counts, staying soft.',
      'Exhale audibly through the mouth for eight.',
    ],
    benefits: ['Eases toward sleep', 'Interrupts spiralling thoughts', 'Strong calm from few cycles'],
    safety:
      'Long holds can feel light-headed at first. Start with four cycles, and simply breathe normally if you feel dizzy.',
  },

  {
    id: 'coherent',
    name: 'Coherent Breathing',
    tagline: 'Find your resonant rhythm',
    category: 'balance',
    patternLabel: '5.5 in · 5.5 out',
    durationOptions: [
      { label: '5 min', value: 5 },
      { label: '10 min', value: 10 },
      { label: '20 min', value: 20 },
    ],
    defaultDuration: 10,
    pattern: [
      { kind: 'inhale', seconds: 5.5 },
      { kind: 'exhale', seconds: 5.5 },
    ],
    visual: 'wave',
    palette: {
      gradient: ['#E1F3EC', '#C2E5D4'],
      backdrop: ['#E7F5EF', '#C8E7D7'],
      accent: '#4E8F71',
      deep: '#2F5C47',
      glow: '#8FCDAF',
      glowSoft: '#C0E6D2',
      onBackdrop: '#2F5C47',
      onBackdropSoft: 'rgba(47,92,71,0.6)',
    },
    blurb:
      'Around five and a half breaths a minute — the pace where heart rhythm and breath begin to move as one slow wave.',
    origin:
      'Studied in heart-rate-variability research as resonance breathing; the same slow cadence appears in chant, prayer and meditation across traditions.',
    steps: [
      'Breathe in smoothly for five to six counts.',
      'Breathe out just as smoothly, no pause between.',
      'Imagine the breath as one continuous wave, rising and falling.',
    ],
    benefits: ['Balances heart rhythm', 'Sustainable for long sits', 'A steady daily anchor'],
  },

  {
    id: 'nadi-shodhana',
    name: 'Alternate Nostril',
    tagline: 'Balance left and right',
    category: 'balance',
    patternLabel: '4 · 4 · 6 each side',
    durationOptions: [
      { label: '4 min', value: 4 },
      { label: '7 min', value: 7 },
      { label: '12 min', value: 12 },
    ],
    defaultDuration: 7,
    pattern: [
      { kind: 'inhale', seconds: 4, cue: 'Inhale left', side: 'left' },
      { kind: 'hold', seconds: 4 },
      { kind: 'exhale', seconds: 6, cue: 'Exhale right', side: 'right' },
      { kind: 'inhale', seconds: 4, cue: 'Inhale right', side: 'right' },
      { kind: 'hold', seconds: 4 },
      { kind: 'exhale', seconds: 6, cue: 'Exhale left', side: 'left' },
    ],
    visual: 'lotus',
    palette: {
      gradient: ['#ECF2E0', '#D8E6C4'],
      backdrop: ['#F0F5E6', '#DAE7C7'],
      accent: '#7A9051',
      deep: '#4C5C2F',
      glow: '#B4CC8B',
      glowSoft: '#D6E5B9',
      onBackdrop: '#4C5C2F',
      onBackdropSoft: 'rgba(76,92,47,0.6)',
    },
    blurb:
      'Nadi shodhana — breathing through one nostril at a time, weaving left and right into a single, balanced stream.',
    origin:
      'A classical hatha yoga pranayama, traditionally practised to clear and balance the body’s subtle channels before meditation.',
    steps: [
      'Rest your right thumb by your right nostril, ring finger by the left.',
      'Close the right side; inhale left for four counts.',
      'Close both and hold for four.',
      'Open the right side; exhale for six. Then mirror.',
    ],
    benefits: ['Even-handed calm focus', 'Beautiful pre-meditation ritual', 'Deepens breath awareness'],
    safety: 'Keep the touch featherlight and skip holds if pregnant or congested — flow between sides instead.',
  },

  {
    id: 'ujjayi',
    name: 'Ocean Breath',
    tagline: 'The sound of the tide, inside',
    category: 'balance',
    patternLabel: '5 in · 5 out',
    durationOptions: [
      { label: '3 min', value: 3 },
      { label: '6 min', value: 6 },
      { label: '12 min', value: 12 },
    ],
    defaultDuration: 6,
    pattern: [
      { kind: 'inhale', seconds: 5, cue: 'Ocean in' },
      { kind: 'exhale', seconds: 5, cue: 'Ocean out' },
    ],
    visual: 'ocean',
    palette: {
      gradient: ['#E0F1F6', '#C2E0EA'],
      backdrop: ['#E5F3F7', '#C8E2EC'],
      accent: '#4B87A0',
      deep: '#2E5568',
      glow: '#8EC4D8',
      glowSoft: '#BFDFE9',
      onBackdrop: '#2E5568',
      onBackdropSoft: 'rgba(46,85,104,0.6)',
    },
    blurb:
      'Ujjayi — a gentle narrowing at the back of the throat turns each breath into a soft ocean sound you can anchor to.',
    origin:
      'Ujjayi (“victorious breath”) is a cornerstone of vinyasa and ashtanga yoga, used to pace movement and steady attention.',
    steps: [
      'Exhale as if fogging a mirror — feel the throat soften and narrow.',
      'Keep that same whisper as you breathe through the nose.',
      'Let the sound stay smooth and quiet, like surf from a distance.',
    ],
    benefits: ['Audible anchor for focus', 'Warms and slows the breath', 'Companion for yoga practice'],
  },

  {
    id: 'power-breath',
    name: 'Power Breath',
    tagline: 'Charge, hold, release',
    category: 'advanced',
    patternLabel: '30 breaths + retention',
    durationOptions: [
      { label: '1 round', value: 1 },
      { label: '2 rounds', value: 2 },
      { label: '3 rounds', value: 3 },
    ],
    defaultDuration: 3,
    buildSegments: (rounds: number) => {
      const segments: Segment[] = [];
      for (let r = 1; r <= rounds; r += 1) {
        segments.push({
          id: `power-${r}`,
          title: `Round ${r} of ${rounds} · Power breaths`,
          guidance: 'Fully in through nose or mouth — let go, don’t force the exhale.',
          loop: [
            { kind: 'inhale', seconds: 1.7, cue: 'Fully in' },
            { kind: 'exhale', seconds: 1.4, cue: 'Let go' },
          ],
          cycles: 30,
          mood: 'active',
        });
        segments.push({
          id: `retention-${r}`,
          title: `Round ${r} of ${rounds} · Retention`,
          guidance: 'Lungs empty. Rest in the stillness — tap anywhere when you need air.',
          loop: [{ kind: 'holdOut', seconds: 90, cue: 'Hold — lungs empty' }],
          untilTap: true,
          mood: 'still',
        });
        segments.push({
          id: `recovery-${r}`,
          title: `Round ${r} of ${rounds} · Recovery`,
          guidance: 'One deep breath in — hold it gently, then let it all go.',
          loop: [
            { kind: 'inhale', seconds: 3, cue: 'Deep breath in' },
            { kind: 'hold', seconds: 15, cue: 'Hold gently' },
            { kind: 'exhale', seconds: 4, cue: 'Release' },
          ],
          cycles: 1,
          mood: 'still',
        });
      }
      return segments;
    },
    estimateMinutes: (rounds: number) => Math.round(rounds * 3),
    visual: 'ember',
    palette: {
      gradient: ['#FDEADF', '#F8D2BC'],
      backdrop: ['#FDEEE4', '#F7D5C0'],
      accent: '#C26A45',
      deep: '#7C3F26',
      glow: '#F2A97F',
      glowSoft: '#F8CDB2',
      onBackdrop: '#7C3F26',
      onBackdropSoft: 'rgba(124,63,38,0.6)',
    },
    blurb:
      'Rounds of thirty full, wave-like breaths followed by a long exhale-hold — an energising practice in the style of Wim Hof and older Tibetan breathwork.',
    origin:
      'Inspired by Wim Hof–style breathing and its older cousin, Tibetan tummo. Practised seated or lying down, never casually.',
    steps: [
      'Sit or lie somewhere completely safe and soft.',
      'Take thirty deep, rhythmic breaths — full in, relaxed out.',
      'After the last exhale, hold with empty lungs as long as comfortable.',
      'Recover: one deep inhale, hold fifteen seconds, release. Repeat the round.',
    ],
    benefits: ['Wakes up body and mind', 'Builds a friendly relationship with intensity', 'Often followed by deep calm'],
    safety:
      'This is a strong practice, and the light-headedness it causes is real: never practise in or near water, while driving, standing, or if pregnant. If you live with a heart condition, epilepsy, or high blood pressure, talk to your clinician first. Tingling and lightness are common — fainting is possible if you push. Stay seated or lying down, and never force the hold.',
    intense: true,
  },

  {
    id: 'deep-rest',
    name: 'Deep Rest Journey',
    tagline: 'A guided descent into calm',
    category: 'sessions',
    patternLabel: '4 gentle chapters',
    durationOptions: [
      { label: '6 min', value: 6 },
      { label: '11 min', value: 11 },
      { label: '16 min', value: 16 },
    ],
    defaultDuration: 11,
    buildSegments: (minutes: number) => {
      const total = minutes * 60;
      return [
        {
          id: 'settle',
          title: 'Chapter 1 · Settle',
          guidance: 'Nothing to change yet. Just watch the breath arrive and leave.',
          loop: [
            { kind: 'inhale', seconds: 4, cue: 'Notice the in-breath' },
            { kind: 'exhale', seconds: 5, cue: 'Notice the out-breath' },
          ],
          durationSeconds: Math.round(total * 0.15),
        },
        {
          id: 'downshift',
          title: 'Chapter 2 · Downshift',
          guidance: 'Now lengthen the exhale, like easing off a pedal.',
          loop: [
            { kind: 'inhale', seconds: 4 },
            { kind: 'exhale', seconds: 6, cue: 'Longer out' },
          ],
          durationSeconds: Math.round(total * 0.3),
        },
        {
          id: 'resonance',
          title: 'Chapter 3 · Resonance',
          guidance: 'Even and unhurried — one continuous wave of breath.',
          loop: [
            { kind: 'inhale', seconds: 5.5 },
            { kind: 'exhale', seconds: 5.5 },
          ],
          durationSeconds: Math.round(total * 0.35),
        },
        {
          id: 'stillness',
          title: 'Chapter 4 · Stillness',
          guidance: 'Let the counting fade. Rest attention on the whole body breathing.',
          loop: [
            { kind: 'inhale', seconds: 4, cue: 'Soft in' },
            { kind: 'exhale', seconds: 7, cue: 'Soft out' },
          ],
          durationSeconds: Math.round(total * 0.2),
          mood: 'still',
        },
      ];
    },
    estimateMinutes: (minutes: number) => minutes,
    visual: 'aurora',
    palette: {
      gradient: ['#F0E6F0', '#DEC9DF'],
      backdrop: ['#322843', '#4E3D63'],
      accent: '#96628F',
      deep: '#5D3A57',
      glow: '#C79BC2',
      glowSoft: '#9C7FC9',
      onBackdrop: '#F7F0F7',
      onBackdropSoft: 'rgba(247,240,247,0.66)',
      darkBackdrop: true,
    },
    blurb:
      'Four gentle chapters — settle, downshift, resonance, stillness — that walk you from a busy day down to genuine quiet.',
    origin:
      'A guided sequence in the spirit of yoga nidra wind-downs and modern breath coaching: simple shapes, unhurried transitions.',
    steps: [
      'Set yourself up to be undisturbed — seated or lying down.',
      'Follow the changing rhythm; each chapter slows a little more.',
      'If you drift or doze near the end, that is the practice working.',
    ],
    benefits: ['A complete wind-down ritual', 'From busy to quiet in one sitting', 'Lovely at the end of the day'],
  },
];

export const methodById = (id: string): Method | undefined => methods.find((m) => m.id === id);

/** Compile any method + chosen duration into the segment list the engine runs. */
export function compileSegments(method: Method, durationValue: number): Segment[] {
  if (method.buildSegments) return method.buildSegments(durationValue);
  const pattern = method.pattern ?? [];
  return [
    {
      id: 'main',
      loop: pattern,
      durationSeconds: durationValue * 60,
    },
  ];
}

/** Human estimate of session length in minutes. */
export function estimateMinutes(method: Method, durationValue: number): number {
  if (method.estimateMinutes) return method.estimateMinutes(durationValue);
  return durationValue;
}
