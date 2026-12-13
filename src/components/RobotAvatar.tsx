import React from 'react';
import Svg, { Rect, Circle, Line, Path } from 'react-native-svg';
import { COLORS } from '../theme/tokens';

export function RobotAvatar({ size = 54 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 64 64" accessibilityLabel="Support Robot">
      {/* Antenna */}
      <Line
        x1="32"
        y1="10"
        x2="32"
        y2="18"
        stroke={COLORS.robotBlue}
        strokeWidth="3.5"
        strokeLinecap="round"
      />
      <Circle cx="32" cy="8" r="4" fill={COLORS.robotBlue} />

      {/* Ears */}
      <Rect x="5" y="27" width="6" height="14" rx="3" fill={COLORS.robotBlue} />
      <Rect x="53" y="27" width="6" height="14" rx="3" fill={COLORS.robotBlue} />

      {/* Head */}
      <Rect
        x="11"
        y="18"
        width="42"
        height="32"
        rx="12"
        fill="#FFFFFF"
        stroke={COLORS.robotBlue}
        strokeWidth="3.5"
      />

      {/* Visor */}
      <Rect x="17" y="24" width="30" height="14" rx="6" fill={COLORS.robotBlue} />

      {/* Eyes */}
      <Rect x="22" y="28" width="5" height="6" rx="2.5" fill="#FFFFFF" />
      <Rect x="37" y="28" width="5" height="6" rx="2.5" fill="#FFFFFF" />

      {/* Friendly smile */}
      <Path
        d="M25 43 Q32 47 39 43"
        fill="none"
        stroke={COLORS.robotBlue}
        strokeWidth="2.8"
        strokeLinecap="round"
      />
    </Svg>
  );
}
