import React, { useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { COLORS, RADII } from '../theme/tokens';

interface GroundingModalProps {
  visible: boolean;
  onClose: () => void;
}

const STEPS = [
  { count: '5', sense: 'See', prompt: 'Name 5 things you can see around you right now.' },
  { count: '4', sense: 'Feel', prompt: 'Notice 4 things you can physically touch (chair, floor, fabric).' },
  { count: '3', sense: 'Hear', prompt: 'Listen for 3 distinct sounds near or far.' },
  { count: '2', sense: 'Smell', prompt: 'Notice 2 scents in the air, or take 2 slow breaths.' },
  { count: '1', sense: 'Taste', prompt: 'Notice 1 taste, or take a sip of water and relax your shoulders.' },
];

export function GroundingModal({ visible, onClose }: GroundingModalProps) {
  const [stepIdx, setStepIdx] = useState(0);
  const current = STEPS[stepIdx];
  const isLast = stepIdx === STEPS.length - 1;

  const handleClose = () => {
    setStepIdx(0);
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={handleClose}>
      <View style={styles.backdrop}>
        <View style={styles.card}>
          <View style={styles.headerRow}>
            <Text style={styles.title}>5-4-3-2-1 Grounding</Text>
            <Pressable onPress={handleClose} accessibilityRole="button" style={styles.closeBtn}>
              <Text style={styles.closeBtnText}>Close</Text>
            </Pressable>
          </View>

          <View style={styles.stepBadge}>
            <Text style={styles.stepCount}>{current.count}</Text>
            <Text style={styles.stepSense}>Things You {current.sense}</Text>
          </View>

          <Text style={styles.prompt}>{current.prompt}</Text>
          <Text style={styles.progress}>
            Step {stepIdx + 1} of {STEPS.length}
          </Text>

          <View style={styles.controls}>
            {stepIdx > 0 && (
              <Pressable
                onPress={() => setStepIdx((i) => i - 1)}
                style={styles.secondaryBtn}
                accessibilityRole="button"
              >
                <Text style={styles.secondaryText}>Back</Text>
              </Pressable>
            )}
            <Pressable
              onPress={() => (isLast ? handleClose() : setStepIdx((i) => i + 1))}
              style={styles.primaryBtn}
              accessibilityRole="button"
            >
              <Text style={styles.primaryText}>{isLast ? 'Finish' : 'Next Step →'}</Text>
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
    backgroundColor: '#5C1C1C',
    borderWidth: 1.5,
    borderColor: '#7D2929',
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
    fontSize: 18,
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
    fontSize: 12.5,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
  stepBadge: {
    backgroundColor: COLORS.supportYellowCard,
    borderRadius: 20,
    padding: 18,
    alignItems: 'center',
    gap: 4,
  },
  stepCount: {
    fontSize: 38,
    fontWeight: '800',
    color: COLORS.headerTitle,
  },
  stepSense: {
    fontSize: 16,
    fontWeight: '800',
    color: '#3F3412',
  },
  prompt: {
    fontSize: 15,
    lineHeight: 22,
    color: COLORS.textPrimary,
    textAlign: 'center',
    fontWeight: '500',
  },
  progress: {
    fontSize: 12.5,
    color: COLORS.textMuted,
    textAlign: 'center',
    fontWeight: '600',
  },
  controls: {
    flexDirection: 'row',
    gap: 10,
  },
  secondaryBtn: {
    backgroundColor: '#EEF2F6',
    borderRadius: 999,
    paddingHorizontal: 18,
    paddingVertical: 12,
    alignItems: 'center',
  },
  secondaryText: {
    color: COLORS.textPrimary,
    fontSize: 14,
    fontWeight: '700',
  },
  primaryBtn: {
    flex: 1,
    backgroundColor: COLORS.primaryTealButton,
    borderRadius: 999,
    paddingVertical: 12,
    alignItems: 'center',
  },
  primaryText: {
    color: '#FFFFFF',
    fontSize: 14.5,
    fontWeight: '700',
  },
});
