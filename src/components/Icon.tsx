import Svg, { Circle, Path } from 'react-native-svg';

export type IconName =
  | 'back'
  | 'close'
  | 'heart'
  | 'heart-filled'
  | 'play'
  | 'pause'
  | 'sparkle'
  | 'info'
  | 'shield'
  | 'clock'
  | 'flame';

interface IconProps {
  name: IconName;
  size?: number;
  color?: string;
  strokeWidth?: number;
}

/** Hand-drawn rounded icon set — keeps the whole app on one soft visual voice. */
export function Icon({ name, size = 24, color = '#4A4458', strokeWidth = 2 }: IconProps) {
  const common = {
    stroke: color,
    strokeWidth,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    fill: 'none' as const,
  };

  switch (name) {
    case 'back':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Path d="M14.5 5.5 8 12l6.5 6.5" {...common} />
        </Svg>
      );
    case 'close':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Path d="M6.5 6.5 17.5 17.5 M17.5 6.5 6.5 17.5" {...common} />
        </Svg>
      );
    case 'heart':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Path
            d="M12 20s-7-4.6-8.6-9C2.3 7.8 4.2 4.9 7.3 4.9c2 0 3.6 1.1 4.7 2.8 1.1-1.7 2.7-2.8 4.7-2.8 3.1 0 5 2.9 3.9 6.1C19 15.4 12 20 12 20Z"
            {...common}
          />
        </Svg>
      );
    case 'heart-filled':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Path
            d="M12 20s-7-4.6-8.6-9C2.3 7.8 4.2 4.9 7.3 4.9c2 0 3.6 1.1 4.7 2.8 1.1-1.7 2.7-2.8 4.7-2.8 3.1 0 5 2.9 3.9 6.1C19 15.4 12 20 12 20Z"
            fill={color}
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinejoin="round"
          />
        </Svg>
      );
    case 'play':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Path d="M8.5 5.8v12.4c0 .8.9 1.3 1.6.9l9.4-6.2c.6-.4.6-1.4 0-1.8L10.1 4.9c-.7-.4-1.6.1-1.6.9Z" fill={color} stroke={color} strokeWidth={1.4} strokeLinejoin="round" />
        </Svg>
      );
    case 'pause':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Path d="M8 6v12 M16 6v12" {...common} strokeWidth={strokeWidth + 1} />
        </Svg>
      );
    case 'sparkle':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Path d="M12 4c.6 3.8 2.2 5.4 6 6-3.8.6-5.4 2.2-6 6-.6-3.8-2.2-5.4-6-6 3.8-.6 5.4-2.2 6-6Z" fill={color} stroke={color} strokeWidth={1.2} strokeLinejoin="round" />
          <Circle cx="18.5" cy="17.5" r="1.6" fill={color} />
        </Svg>
      );
    case 'info':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Circle cx="12" cy="12" r="8.5" {...common} />
          <Path d="M12 11v5" {...common} />
          <Circle cx="12" cy="8" r="1.2" fill={color} />
        </Svg>
      );
    case 'shield':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Path d="M12 3.5c2.6 1.4 4.9 2 7 2.1 0 6.4-2.2 11-7 14.9-4.8-3.9-7-8.5-7-14.9 2.1-.1 4.4-.7 7-2.1Z" {...common} />
          <Path d="M9.2 12l2 2 3.6-4" {...common} />
        </Svg>
      );
    case 'clock':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Circle cx="12" cy="12" r="8.5" {...common} />
          <Path d="M12 7.5V12l3 2" {...common} />
        </Svg>
      );
    case 'flame':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Path
            d="M12 3.5c.6 3.1 2.3 4.5 4.1 6.4 1.7 1.8 2.2 4.6.9 6.9A6.6 6.6 0 0 1 12 20.5a6.6 6.6 0 0 1-5-3.7c-1.3-2.3-.8-5.1.9-6.9C9.7 8 11.4 6.6 12 3.5Z"
            {...common}
          />
          <Path d="M12 20.5c-2-1.6-2.4-3.6-1-5.7.5-.8.8-1.4 1-2.3.2.9.5 1.5 1 2.3 1.4 2.1 1 4.1-1 5.7Z" fill={color} stroke="none" />
        </Svg>
      );
    default:
      return null;
  }
}
