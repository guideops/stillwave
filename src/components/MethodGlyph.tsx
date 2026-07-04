import Svg, { Circle, Ellipse, Path, Rect } from 'react-native-svg';

import type { VisualKind } from '@/data/methods';

/** Tiny signature mark for each method — one glyph, one idea. */
export function MethodGlyph({ kind, size = 30, color }: { kind: VisualKind; size?: number; color: string }) {
  switch (kind) {
    case 'bloom':
      return (
        <Svg width={size} height={size} viewBox="0 0 30 30">
          <Circle cx="15" cy="15" r="4.5" fill={color} />
          {[0, 60, 120, 180, 240, 300].map((a) => (
            <Circle
              key={a}
              cx={15 + 8.5 * Math.cos((a * Math.PI) / 180)}
              cy={15 + 8.5 * Math.sin((a * Math.PI) / 180)}
              r="3"
              fill={color}
              opacity={0.45}
            />
          ))}
        </Svg>
      );
    case 'box':
      return (
        <Svg width={size} height={size} viewBox="0 0 30 30">
          <Rect x="5" y="5" width="20" height="20" rx="6" stroke={color} strokeWidth="2.4" fill="none" />
          <Circle cx="5.5" cy="15" r="3" fill={color} />
        </Svg>
      );
    case 'feather':
      return (
        <Svg width={size} height={size} viewBox="0 0 30 30">
          <Path d="M22 5C13 7 8.5 13 7 24" stroke={color} strokeWidth="2.4" strokeLinecap="round" fill="none" />
          <Path d="M22 5c-1 6-4 10-9 12" stroke={color} strokeWidth="2.4" strokeLinecap="round" fill="none" opacity={0.55} />
        </Svg>
      );
    case 'moon':
      return (
        <Svg width={size} height={size} viewBox="0 0 30 30">
          <Path d="M15 3.5A11.5 11.5 0 1 0 26.5 15 9 9 0 0 1 15 3.5Z" fill={color} />
        </Svg>
      );
    case 'wave':
      return (
        <Svg width={size} height={size} viewBox="0 0 30 30">
          <Path d="M3 12c3-5 6-5 9 0s6 5 9 0" stroke={color} strokeWidth="2.4" strokeLinecap="round" fill="none" />
          <Path d="M3 20c3-5 6-5 9 0s6 5 9 0" stroke={color} strokeWidth="2.4" strokeLinecap="round" fill="none" opacity={0.5} />
        </Svg>
      );
    case 'lotus':
      return (
        <Svg width={size} height={size} viewBox="0 0 30 30">
          <Path d="M15 4c3.5 4.5 3.5 9.5 0 14-3.5-4.5-3.5-9.5 0-14Z" fill={color} opacity={0.5} />
          <Path d="M6 10c5 1.5 8 5 9 10-5-.5-8.5-4-9-10Z" fill={color} />
          <Path d="M24 10c-5 1.5-8 5-9 10 5-.5 8.5-4 9-10Z" fill={color} />
        </Svg>
      );
    case 'ocean':
      return (
        <Svg width={size} height={size} viewBox="0 0 30 30">
          <Circle cx="15" cy="15" r="11" stroke={color} strokeWidth="2.2" fill="none" />
          <Path d="M6 16c2.5-3 5-3 7.5 0s5 3 7.5 0" stroke={color} strokeWidth="2.2" strokeLinecap="round" fill="none" />
        </Svg>
      );
    case 'ember':
      return (
        <Svg width={size} height={size} viewBox="0 0 30 30">
          <Circle cx="15" cy="15" r="5" fill={color} />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
            <Rect
              key={a}
              x="14"
              y="2.5"
              width="2"
              height="5"
              rx="1"
              fill={color}
              opacity={0.6}
              transform={`rotate(${a} 15 15)`}
            />
          ))}
        </Svg>
      );
    case 'aurora':
      return (
        <Svg width={size} height={size} viewBox="0 0 30 30">
          <Ellipse cx="13" cy="11" rx="10" ry="4.5" fill={color} opacity={0.4} transform="rotate(-12 13 11)" />
          <Ellipse cx="17" cy="17" rx="10" ry="4.5" fill={color} opacity={0.7} transform="rotate(-12 17 17)" />
          <Circle cx="24" cy="7" r="1.5" fill={color} />
        </Svg>
      );
    default:
      return null;
  }
}
