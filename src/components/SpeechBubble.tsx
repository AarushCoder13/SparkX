import React from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { COLORS } from '../theme/tokens';

interface SpeechBubbleProps {
  children: React.ReactNode;
}

export function SpeechBubble({ children }: SpeechBubbleProps) {
  return (
    <View style={styles.wrapper}>
      {/* Offset subtle comic shadow card */}
      <View style={styles.shadowLayer} pointerEvents="none" />
      <View style={styles.bubble}>
        {children}
        {/* Comic speech tail pointing bottom-left toward robot */}
        <View style={styles.tailContainer} pointerEvents="none">
          <Svg width={28} height={22} viewBox="0 0 28 22">
            <Path
              d="M24 0 C18 9, 10 16, 2 20 C10 13, 12 7, 13 0 Z"
              fill="#FFFFFF"
              stroke={COLORS.speechBorder}
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
            <Path d="M12.5 0 L24.5 0" stroke="#FFFFFF" strokeWidth="3" />
          </Svg>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
    position: 'relative',
    paddingBottom: 16,
  },
  shadowLayer: {
    position: 'absolute',
    top: 5,
    left: 6,
    right: -4,
    bottom: 11,
    borderRadius: 16,
    backgroundColor: COLORS.speechShadow,
    opacity: 0.45,
  },
  bubble: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: COLORS.speechBorder,
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 14,
    minHeight: 116,
    justifyContent: 'center',
    position: 'relative',
  },
  tailContainer: {
    position: 'absolute',
    bottom: -20,
    left: 16,
  },
});
