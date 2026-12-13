import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { COLORS, RADII } from '../theme/tokens';

interface BreathingModalProps {
  visible: boolean;
  onClose: () => void;
}

type PatternKey = 'calm446' | 'box4444';

interface Phase {
  label: string;
  instruction: string;
  seconds: number;
  targetScale: number;
}

const PATTERNS: Record<PatternKey, { title: string; phases: Phase[] }> = {
  calm446: {
    title: '4-4-6 Calming Breath',
    phases: [
      { label: 'Inhale', instruction: 'Breathe in slowly through your nose', seconds: 4, targetScale: 1.35 },
      { label: 'Hold', instruction: 'Hold gently without straining', seconds: 4, targetScale: 1.35 },
      { label: 'Exhale', instruction: 'Breathe out slowly through your mouth', seconds: 6, targetScale: 0.85 },
    ],
  },
  box4444: {
    title: '4-4-4-4 Box Breathing',
    phases: [
      { label: 'Inhale', instruction: 'Breathe in steadily', seconds: 4, targetScale: 1.35 },
      { label: 'Hold', instruction: 'Pause gently', seconds: 4, targetScale: 1.35 },
      { label: 'Exhale', instruction: 'Release your breath smoothly', seconds: 4, targetScale: 0.85 },
      { label: 'Hold', instruction: 'Rest empty before the next breath', seconds: 4, targetScale: 0.85 },
    ],
  },
};

export function BreathingModal({ visible, onClose }: BreathingModalProps) {
  const [pattern, setPattern] = useState<PatternKey>('calm446');
  const [running, setRunning] = useState(false);
  const [phaseIdx, setPhaseIdx] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(PATTERNS.calm446.phases[0].seconds);
  const [cycles, setCycles] = useState(0);

  const scaleAnim = useRef(new Animated.Value(0.85)).current;
  const phases = PATTERNS[pattern].phases;
  const currentPhase = phases[phaseIdx % phases.length];

  const resetExercise = (nextPattern = pattern) => {
    setRunning(false);
    setPhaseIdx(0);
    setCycles(0);
    setSecondsLeft(PATTERNS[nextPattern].phases[0].seconds);
    scaleAnim.stopAnimation();
    scaleAnim.setValue(0.85);
  };

  useEffect(() => {
    if (!visible) {
      resetExercise();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible]);

  useEffect(() => {
    if (!running || !visible) return;

    Animated.timing(scaleAnim, {
      toValue: currentPhase.targetScale,
      duration: currentPhase.seconds * 1000,
      useNativeDriver: true,
    }).start();
  }, [running, visible, phaseIdx, pattern, currentPhase, scaleAnim]);

  useEffect(() => {
    if (!running || !visible) return;

    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev > 1) return prev - 1;

        setPhaseIdx((currIdx) => {
          const nextIdx = (currIdx + 1) % phases.length;
          if (nextIdx === 0) {
            setCycles((c) => c + 1);
          }
          setSecondsLeft(phases[nextIdx].seconds);
          return nextIdx;
        });
        return prev;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [running, visible, phases]);

  const switchPattern = (next: PatternKey) => {
    setPattern(next);
    resetExercise(next);
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={styles.card}>
          <View style={styles.headerRow}>
            <Text style={styles.title}>Guided Breathing</Text>
            <Pressable
              onPress={onClose}
              accessibilityRole="button"
              accessibilityLabel="Close breathing exercise"
              style={styles.closeBtn}
            >
              <Text style={styles.closeBtnText}>Close</Text>
            </Pressable>
          </View>

          <View style={styles.patternSwitch}>
            {(['calm446', 'box4444'] as PatternKey[]).map((key) => {
              const active = pattern === key;
              return (
                <Pressable
                  key={key}
                  onPress={() => switchPattern(key)}
                  style={[styles.patternBtn, active && styles.patternBtnActive]}
                >
                  <Text style={[styles.patternText, active && styles.patternTextActive]}>
                    {PATTERNS[key].title}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <View style={styles.circleStage}>
            <Animated.View
              style={[
                styles.breathCircle,
                { transform: [{ scale: scaleAnim }] },
              ]}
            >
              <Text style={styles.phaseLabel}>
                {running ? currentPhase.label : 'Ready'}
              </Text>
              <Text style={styles.secondsText}>{secondsLeft}s</Text>
            </Animated.View>
          </View>

          <Text style={styles.instruction}>
            {running
              ? currentPhase.instruction
              : 'Press Start to follow the expanding circle at your own pace.'}
          </Text>

          <Text style={styles.cycleCount}>Completed cycles: {cycles}</Text>

          <View style={styles.controlsRow}>
            <Pressable
              onPress={() => setRunning((r) => !r)}
              style={styles.primaryControl}
              accessibilityRole="button"
            >
              <Text style={styles.primaryControlText}>
                {running ? 'Pause' : cycles > 0 ? 'Resume' : 'Start'}
              </Text>
            </Pressable>
            <Pressable
              onPress={() => resetExercise()}
              style={styles.secondaryControl}
              accessibilityRole="button"
            >
              <Text style={styles.secondaryControlText}>Reset</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 18,
  },
  card: {
    width: '100%',
    maxWidth: 400,
    backgroundColor: '#FFFFFF',
    borderRadius: RADII.cardLarge,
    padding: 20,
    gap: 14,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    fontSize: 19,
    fontWeight: '800',
    color: COLORS.headerTitle,
  },
  closeBtn: {
    backgroundColor: '#EEF2F6',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
  },
  closeBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
  patternSwitch: {
    flexDirection: 'row',
    gap: 8,
  },
  patternBtn: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 12,
    backgroundColor: '#EEF5F8',
    alignItems: 'center',
  },
  patternBtnActive: {
    backgroundColor: COLORS.breathingPill,
  },
  patternText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textMuted,
    textAlign: 'center',
  },
  patternTextActive: {
    color: '#0D2F36',
    fontWeight: '800',
  },
  circleStage: {
    height: 180,
    alignItems: 'center',
    justifyContent: 'center',
  },
  breathCircle: {
    width: 118,
    height: 118,
    borderRadius: 999,
    backgroundColor: COLORS.breathingPill,
    borderWidth: 3,
    borderColor: COLORS.primaryTealButton,
    alignItems: 'center',
    justifyContent: 'center',
  },
  phaseLabel: {
    fontSize: 17,
    fontWeight: '800',
    color: '#0D2F36',
  },
  secondsText: {
    fontSize: 22,
    fontWeight: '800',
    color: COLORS.primaryTealButton,
  },
  instruction: {
    fontSize: 14,
    lineHeight: 20,
    color: COLORS.textPrimary,
    textAlign: 'center',
    fontWeight: '500',
  },
  cycleCount: {
    fontSize: 13,
    color: COLORS.textMuted,
    textAlign: 'center',
    fontWeight: '600',
  },
  controlsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  primaryControl: {
    flex: 1,
    backgroundColor: COLORS.primaryTealButton,
    borderRadius: 999,
    paddingVertical: 12,
    alignItems: 'center',
  },
  primaryControlText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  secondaryControl: {
    backgroundColor: '#EEF2F6',
    borderRadius: 999,
    paddingHorizontal: 20,
    paddingVertical: 12,
    alignItems: 'center',
  },
  secondaryControlText: {
    color: COLORS.textPrimary,
    fontSize: 15,
    fontWeight: '700',
  },
});
