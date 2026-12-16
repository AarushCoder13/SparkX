import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { RiskLevel } from '../services/messageAnalyzer';

interface RiskMeterProps {
  score: number | null;
  level: RiskLevel | null;
}

const SEGMENTS = [
  { num: 0, color: '#EC4899', height: 24 },
  { num: 1, color: '#F43F5E', height: 26 },
  { num: 2, color: '#F97316', height: 28 },
  { num: 3, color: '#FACC15', height: 26 },
  { num: 4, color: '#A3E635', height: 24 },
  { num: 5, color: '#4ADE80', height: 22 },
  { num: 6, color: '#22C55E', height: 22 },
  { num: 7, color: '#10B981', height: 23 },
  { num: 8, color: '#14B8A6', height: 25 },
  { num: 9, color: '#06B6D4', height: 27 },
  { num: 10, color: '#0EA5E9', height: 29 },
  { num: 11, color: '#3B82F6', height: 30 },
  { num: 12, color: '#2563EB', height: 29 },
  { num: 13, color: '#6366F1', height: 27 },
  { num: 14, color: '#9333EA', height: 25 },
];

export default function RiskMeter({ score, level }: RiskMeterProps) {
  const activeIndex =
    score === null ? 3 : Math.max(0, Math.min(14, Math.round((score / 100) * 14)));
  const badgeLabel =
    score === null || level === null ? 'Ready to check' : `${level} • ${score}%`;

  return (
    <View
      style={styles.container}
      accessibilityRole="adjustable"
      accessibilityLabel={`Risk meter: ${badgeLabel}`}
    >
      <View style={styles.barsRow}>
        {SEGMENTS.map((seg) => {
          const isActive = seg.num === activeIndex;
          return (
            <View key={seg.num} style={styles.barCol}>
              <View style={styles.arrowSlot}>
                {isActive && (
                  <Svg width={18} height={22} viewBox="0 0 18 22">
                    <Path
                      d="M9 2 V17 M3 11 L9 18 L15 11"
                      stroke="#FACC15"
                      strokeWidth="3.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      fill="none"
                    />
                  </Svg>
                )}
              </View>
              <View
                style={[
                  styles.segmentBar,
                  {
                    backgroundColor: seg.color,
                    height: seg.height,
                    opacity: score === null || isActive ? 1 : 0.82,
                    borderWidth: isActive ? 1.5 : 0,
                    borderColor: '#FFFFFF',
                  },
                ]}
              >
                <Text style={styles.segNum}>{seg.num}</Text>
              </View>
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    marginTop: 4,
    paddingHorizontal: 2,
  },
  barsRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: 2,
  },
  barCol: {
    flex: 1,
    alignItems: 'center',
  },
  arrowSlot: {
    height: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  segmentBar: {
    width: '100%',
    borderRadius: 4,
    justifyContent: 'flex-end',
    alignItems: 'center',
    paddingBottom: 2,
  },
  segNum: {
    fontSize: 9,
    fontWeight: '800',
    color: '#FFFFFF',
  },
});
