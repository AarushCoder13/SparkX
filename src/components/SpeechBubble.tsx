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
    backgroundColor: '#5C1C1C',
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
