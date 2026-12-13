import React, { useEffect, useRef, useState } from 'react';
import { Animated, LayoutChangeEvent, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Path } from 'react-native-svg';
import { COLORS } from '../theme/tokens';
import { RiskLevel } from '../services/messageAnalyzer';

interface RiskMeterProps {
  score: number | null;
  level: RiskLevel | null;
}

export function RiskMeter({ score, level }: RiskMeterProps) {
  const [barWidth, setBarWidth] = useState(280);
  const [badgeWidth, setBadgeWidth] = useState(110);
  const animProgress = useRef(new Animated.Value(0.1)).current;

  const normalizedScore = score === null ? 8 : Math.max(0, Math.min(100, score));

  useEffect(() => {
    Animated.spring(animProgress, {
      toValue: normalizedScore / 100,
      useNativeDriver: false,
      bounciness: 6,
      speed: 10,
    }).start();
  }, [normalizedScore, animProgress]);

  const handleBarLayout = (e: LayoutChangeEvent) => {
    const w = e.nativeEvent.layout.width;
    if (w > 0) setBarWidth(w);
  };

  const handleBadgeLayout = (e: LayoutChangeEvent) => {
    const w = e.nativeEvent.layout.width;
    if (w > 0) setBadgeWidth(w);
  };

  const arrowWidth = 46;
  const maxArrowLeft = Math.max(4, barWidth - arrowWidth - 6);
  const arrowLeft = animProgress.interpolate({
    inputRange: [0, 1],
    outputRange: [6, maxArrowLeft],
  });

  const maxBadgeLeft = Math.max(0, barWidth - badgeWidth);
  const badgeLeft = animProgress.interpolate({
    inputRange: [0, 1],
    outputRange: [0, maxBadgeLeft],
  });

  const badgeLabel =
    score === null || level === null ? 'Ready to check' : `${level} • ${score}%`;

  return (
    <View
      style={styles.container}
      accessibilityRole="adjustable"
      accessibilityLabel={`Risk meter: ${badgeLabel}`}
    >
      {/* Floating peach callout pill */}
      <View style={styles.badgeRow}>
        <Animated.View
          onLayout={handleBadgeLayout}
          style={[styles.badgeWrapper, { left: badgeLeft }]}
        >
          <View style={styles.badgePill}>
            <Text style={styles.badgeText}>{badgeLabel}</Text>
          </View>
          <View style={styles.pointerTriangle} />
        </Animated.View>
      </View>

      {/* Gradient bar with dark arrow indicator */}
      <View style={styles.barWrapper} onLayout={handleBarLayout}>
        <LinearGradient
          colors={[...COLORS.meterStops]}
          start={{ x: 0, y: 0.5 }}
          end={{ x: 1, y: 0.5 }}
          style={styles.gradientBar}
        />
        <Animated.View style={[styles.arrowOverlay, { left: arrowLeft }]} pointerEvents="none">
          <Svg width={44} height={24} viewBox="0 0 44 24">
            <Path
              d="M4 12 H36 M27 4 L37 12 L27 20"
              stroke={COLORS.meterArrow}
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
          </Svg>
        </Animated.View>
      </View>

      <View style={styles.scaleLabels}>
        <Text style={styles.scaleText}>Safe</Text>
        <Text style={styles.scaleText}>Caution</Text>
        <Text style={styles.scaleText}>High Risk</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    marginTop: 6,
  },
  badgeRow: {
    height: 44,
    position: 'relative',
    marginBottom: 2,
  },
  badgeWrapper: {
    position: 'absolute',
    bottom: 0,
    alignItems: 'center',
  },
  badgePill: {
    backgroundColor: COLORS.tooltipPeach,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 14,
    minWidth: 96,
    alignItems: 'center',
  },
  badgeText: {
    color: '#111111',
    fontWeight: '700',
    fontSize: 13,
  },
  pointerTriangle: {
    width: 0,
    height: 0,
    borderLeftWidth: 7,
    borderRightWidth: 7,
    borderTopWidth: 7,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderTopColor: COLORS.tooltipPeach,
  },
  barWrapper: {
    width: '100%',
    height: 26,
    justifyContent: 'center',
    position: 'relative',
  },
  gradientBar: {
    width: '100%',
    height: 26,
    borderRadius: 999,
  },
  arrowOverlay: {
    position: 'absolute',
    top: 1,
    height: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scaleLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 4,
    paddingHorizontal: 6,
  },
  scaleText: {
    fontSize: 11,
    color: COLORS.textMuted,
    fontWeight: '600',
  },
});
