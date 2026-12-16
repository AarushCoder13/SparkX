import React, { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { QUIZ_QUESTIONS } from '../data/quizData';
import { useAppState } from '../context/AppStateContext';
import { COLORS, RADII } from '../theme/tokens';

const LETTERS: Array<'A' | 'B' | 'C'> = ['A', 'B', 'C'];

export default function LearnScreen() {
  const { quizProgress, recordQuizScore } = useAppState();
  const [questionIndex, setQuestionIndex] = useState(0);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  const total = QUIZ_QUESTIONS.length;
  const current = QUIZ_QUESTIONS[questionIndex];
  const hasAnswered = selectedIndex !== null;

  const handleSelectOption = (optIdx: number) => {
    if (hasAnswered) return;
    setSelectedIndex(optIdx);
    if (optIdx === current.correctIndex) {
      setScore((s) => s + 1);
    }
  };

  const handleNext = async () => {
    if (questionIndex + 1 < total) {
      setQuestionIndex((i) => i + 1);
      setSelectedIndex(null);
    } else {
      setFinished(true);
      await recordQuizScore(score);
    }
  };

  const handleRestart = () => {
    setQuestionIndex(0);
    setSelectedIndex(null);
    setScore(0);
    setFinished(false);
  };

  if (finished) {
    const percent = Math.round((score / total) * 100);
    return (
      <ScrollView
        style={styles.flex}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.questionOuterLayer}>
          <View style={styles.questionInnerCard}>
            <Text style={styles.topicBadge}>Quiz Complete</Text>
            <Text style={styles.finishScore}>
              {score} / {total} ({percent}%)
            </Text>
            <Text style={styles.questionText}>
              {percent >= 75
                ? 'Great instincts! You spotted manipulation, phishing cues, and healthy boundary responses.'
                : 'Nice effort! Reviewing the explanations helps sharpen your eye for digital safety and calm communication.'}
            </Text>
          </View>
        </View>

        <View style={styles.statsCard}>
          <Text style={styles.statLine}>
            Best Score: <Text style={styles.statStrong}>{Math.max(quizProgress.bestScore, score)} / {total}</Text>
          </Text>
          <Text style={styles.statLine}>
            Quizzes Completed: <Text style={styles.statStrong}>{quizProgress.totalQuizzesCompleted}</Text>
          </Text>
          <Text style={styles.statLine}>
            • Pause 60s before replying to angry messages
          </Text>
          <Text style={styles.statLine}>
            • Never share OTPs, PINs, or your location with strangers
          </Text>
        </View>

        <Pressable
          onPress={handleRestart}
          accessibilityRole="button"
          accessibilityLabel="Restart quiz"
          style={styles.nextBtn}
        >
          <Text style={styles.nextBtnText}>Play Again</Text>
        </Pressable>
      </ScrollView>
    );
  }

  return (
    <ScrollView
      style={styles.flex}
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
    >
      {/* Top status bar */}
      <View style={styles.progressRow}>
        <Text style={styles.progressText}>
          Question {questionIndex + 1} of {total}
        </Text>
        <Text style={styles.scoreText}>
          Score: {score} {quizProgress.bestScore > 0 ? `• Best: ${quizProgress.bestScore}` : ''}
        </Text>
      </View>

      {/* Layered Question Card matching Figma Learn screen */}
      <View style={styles.questionOuterLayer}>
        <View style={styles.questionInnerCard}>
          <Text style={styles.topicBadge}>{current.topic}</Text>
          <Text style={styles.questionText}>{current.question}</Text>
        </View>
      </View>

      {/* Three Layered Option Pills (A, B, C) matching Figma */}
      <View style={styles.optionsList}>
        {current.options.map((optionText, idx) => {
          const isSelected = selectedIndex === idx;
          const isCorrect = idx === current.correctIndex;
          const showCorrect = hasAnswered && isCorrect;
          const showWrong = hasAnswered && isSelected && !isCorrect;

          return (
            <Pressable
              key={LETTERS[idx]}
              onPress={() => handleSelectOption(idx)}
              disabled={hasAnswered}
              accessibilityRole="button"
              accessibilityLabel={`Option ${LETTERS[idx]}: ${optionText}`}
              style={({ pressed }) => [
                styles.optionOuterPill,
                showCorrect && styles.optionOuterCorrect,
                showWrong && styles.optionOuterWrong,
                pressed && !hasAnswered && styles.optionPressed,
              ]}
            >
              <View
                style={[
                  styles.optionInnerPill,
                  showCorrect && styles.optionInnerCorrect,
                  showWrong && styles.optionInnerWrong,
                ]}
              >
                <View
                  style={[
                    styles.letterCircle,
                    showCorrect && styles.letterCircleCorrect,
                    showWrong && styles.letterCircleWrong,
                  ]}
                >
                  <Text style={styles.letterText}>{LETTERS[idx]}</Text>
                </View>
                <Text style={styles.optionText}>{optionText}</Text>
              </View>
            </Pressable>
          );
        })}
      </View>

      {/* Feedback & Explanation after selection */}
      {hasAnswered && (
        <View
          style={[
            styles.feedbackCard,
            selectedIndex === current.correctIndex
              ? styles.feedbackCorrect
              : styles.feedbackWrong,
          ]}
        >
          <Text style={styles.feedbackTitle}>
            {selectedIndex === current.correctIndex
              ? 'Correct!'
              : `Not quite — Option ${LETTERS[current.correctIndex]} is safest`}
          </Text>
          <Text style={styles.feedbackBody}>{current.explanation}</Text>

          <Pressable
            onPress={handleNext}
            accessibilityRole="button"
            style={styles.nextBtn}
          >
            <Text style={styles.nextBtnText}>
              {questionIndex + 1 < total ? 'Next Question →' : 'See Final Score'}
            </Text>
          </Pressable>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 18,
    paddingTop: 10,
    paddingBottom: 18,
    gap: 14,
  },
  progressRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 4,
  },
  progressText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
  scoreText: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.headerTitle,
  },
  questionOuterLayer: {
    backgroundColor: COLORS.learnOuterCard,
    borderRadius: 24,
    paddingRight: 12,
    paddingBottom: 12,
  },
  questionInnerCard: {
    backgroundColor: COLORS.learnInnerCard,
    borderRadius: 22,
    padding: 18,
    gap: 8,
  },
  topicBadge: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255,255,255,0.28)',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 999,
    fontSize: 11.5,
    fontWeight: '800',
    color: '#FFFFFF',
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  questionText: {
    fontSize: 15.5,
    lineHeight: 22,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  finishScore: {
    fontSize: 28,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  optionsList: {
    gap: 12,
  },
  optionOuterPill: {
    backgroundColor: COLORS.learnOptionOuter,
    borderRadius: 999,
    paddingRight: 18,
    paddingBottom: 4,
  },
  optionOuterCorrect: {
    backgroundColor: COLORS.learnCorrect,
  },
  optionOuterWrong: {
    backgroundColor: COLORS.learnWrong,
  },
  optionPressed: {
    opacity: 0.88,
  },
  optionInnerPill: {
    backgroundColor: COLORS.learnOptionInner,
    borderRadius: 999,
    paddingVertical: 9,
    paddingLeft: 10,
    paddingRight: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  optionInnerCorrect: {
    backgroundColor: COLORS.learnCorrectBg,
  },
  optionInnerWrong: {
    backgroundColor: COLORS.learnWrongBg,
  },
  letterCircle: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: COLORS.learnOptionOuter,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  letterCircleCorrect: {
    backgroundColor: COLORS.learnCorrect,
  },
  letterCircleWrong: {
    backgroundColor: COLORS.learnWrong,
  },
  letterText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
  },
  optionText: {
    flex: 1,
    fontSize: 13.5,
    lineHeight: 18,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  feedbackCard: {
    borderRadius: RADII.cardMedium,
    padding: 15,
    gap: 8,
  },
  feedbackCorrect: {
    backgroundColor: COLORS.learnCorrectBg,
  },
  feedbackWrong: {
    backgroundColor: '#FEF2F2',
  },
  feedbackTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  feedbackBody: {
    fontSize: 13.5,
    lineHeight: 19,
    color: COLORS.textPrimary,
  },
  statsCard: {
    backgroundColor: '#5C1C1C',
    borderRadius: RADII.cardMedium,
    padding: 16,
    gap: 6,
  },
  statLine: {
    fontSize: 14,
    color: '#FFFFFF',
  },
  statStrong: {
    fontWeight: '800',
    color: '#FACC15',
  },
  nextBtn: {
    backgroundColor: '#FACC15',
    borderRadius: RADII.buttonPill,
    paddingVertical: 12,
    alignItems: 'center',
    marginTop: 4,
  },
  nextBtnText: {
    color: '#1A0A0A',
    fontSize: 14.5,
    fontWeight: '800',
  },
});
