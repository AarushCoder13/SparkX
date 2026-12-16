import React, { useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type DimensionValue,
} from "react-native";
import InfoCard from "../components/InfoCard";
import PrimaryButton from "../components/PrimaryButton";
import { countCorrect } from "../data/quiz";
import { useQuiz } from "../hooks/useQuiz";
import { COLORS } from "../theme";

export default function LearnScreen() {
  const quiz = useQuiz();
  const [reviewOpen, setReviewOpen] = useState(false);

  const module = quiz.activeModule;
  const progress = quiz.progress;
  const total = module.questions.length;
  const question = module.questions[quiz.currentQuestionIndex];
  const answeredCount = progress.answers.filter(
    (answer) => answer !== null
  ).length;
  const progressRatio = progress.completed
    ? 1
    : Math.min(1, answeredCount / total);
  const progressWidth = `${Math.round(progressRatio * 100)}%` as DimensionValue;
  const answered = quiz.currentAnswer !== null;
  const isCorrect = quiz.currentAnswer === question.correctIndex;
  const isLastQuestion = quiz.currentQuestionIndex === total - 1;

  const scoreMessage = (() => {
    if (quiz.score === total) {
      return "Full marks. You spotted every pressure point in this module.";
    }
    if (quiz.score >= Math.ceil(total * 0.6)) {
      return "Good work. Review the explanations to make the ideas stick.";
    }
    return "This is a learning space, not a test of who you are. Read the explanations and try again when you are ready.";
  })();

  return (
    <View style={styles.container}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.moduleRow}
        accessibilityLabel="Learning modules"
      >
        {quiz.modules.map((item) => {
          const itemProgress = quiz.progressByModule[item.id];
          const itemDone = itemProgress?.completed === true;
          const active = item.id === module.id;

          return (
            <Pressable
              key={item.id}
              onPress={() => {
                quiz.selectModule(item.id);
                setReviewOpen(false);
              }}
              accessibilityRole="tab"
              accessibilityState={{ selected: active }}
              accessibilityLabel={`${item.title}${
                itemDone ? ", completed" : ""
              }`}
              style={({ pressed }) => [
                styles.moduleChip,
                active && styles.moduleChipActive,
                pressed && styles.pressed,
              ]}
            >
              <Text
                style={[
                  styles.moduleChipText,
                  active && styles.moduleChipTextActive,
                ]}
              >
                {itemDone ? "Done · " : ""}
                {item.title}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      <View style={styles.progressHeader}>
        <Text style={styles.moduleTitle}>{module.title}</Text>
        <Text style={styles.moduleSubtitle}>{module.subtitle}</Text>
        <View style={styles.progressRow}>
          <Text style={styles.progressText}>
            {progress.completed
              ? "Module complete"
              : `Question ${quiz.currentQuestionIndex + 1} of ${total}`}
          </Text>
          <Text style={styles.progressText}>
            Score {quiz.score}/{total}
          </Text>
        </View>
        <View
          style={styles.progressTrack}
          accessibilityRole="progressbar"
          accessibilityLabel="Quiz progress"
          accessibilityValue={{
            min: 0,
            max: total,
            now: progress.completed ? total : answeredCount,
          }}
        >
          <View style={[styles.progressFill, { width: progressWidth }]} />
        </View>
      </View>

      {progress.completed ? (
        <View style={styles.completedWrap}>
          <View style={styles.quizQuestion}>
            <Text style={styles.completionEyebrow}>Module complete</Text>
            <Text style={styles.completionScore}>
              {quiz.score} / {total}
            </Text>
            <Text style={styles.quizQuestionText}>{scoreMessage}</Text>
          </View>

          <InfoCard tone="light" title="Saved on this device">
            <Text style={styles.cardBody}>
              Best score: {Math.max(progress.bestScore, quiz.score)}/{total}
              {"  ·  "}
              {progress.attempts}{" "}
              {progress.attempts === 1 ? "attempt" : "attempts"}
            </Text>
            <Text style={styles.smallNote}>
              Quiz progress and scores are stored locally. Message text is never
              included.
            </Text>
          </InfoCard>

          <PrimaryButton
            label="Practise this module again"
            onPress={() => {
              quiz.restart();
              setReviewOpen(false);
            }}
          />

          <Pressable
            onPress={() => setReviewOpen((previous) => !previous)}
            accessibilityRole="button"
            accessibilityState={{ expanded: reviewOpen }}
            style={({ pressed }) => [
              styles.reviewToggle,
              pressed && styles.pressed,
            ]}
          >
            <Text style={styles.reviewToggleText}>
              {reviewOpen ? "Hide explanations" : "Review the explanations"}
            </Text>
          </Pressable>

          {reviewOpen ? (
            <View style={styles.reviewList}>
              {module.questions.map((reviewQuestion, index) => {
                const chosen = progress.answers[index];
                const correct = chosen === reviewQuestion.correctIndex;
                return (
                  <InfoCard key={reviewQuestion.id} tone="white">
                    <Text style={styles.reviewQuestion}>
                      {index + 1}. {reviewQuestion.prompt}
                    </Text>
                    <Text
                      style={[
                        styles.reviewVerdict,
                        correct ? styles.reviewCorrect : styles.reviewWrong,
                      ]}
                    >
                      {chosen === null
                        ? "Not answered"
                        : correct
                          ? "You chose the best answer"
                          : "A better answer was available"}
                    </Text>
                    <Text style={styles.reviewAnswer}>
                      Best answer:{" "}
                      {String.fromCharCode(65 + reviewQuestion.correctIndex)}.{" "}
                      {reviewQuestion.options[reviewQuestion.correctIndex]}
                    </Text>
                    <Text style={styles.cardBody}>
                      {reviewQuestion.explanation}
                    </Text>
                  </InfoCard>
                );
              })}
            </View>
          ) : null}
        </View>
      ) : (
        <>
          <View style={styles.quizQuestion}>
            <Text style={styles.questionNumber}>
              {String.fromCharCode(65 + quiz.currentQuestionIndex)}
            </Text>
            <Text style={styles.quizQuestionText}>{question.prompt}</Text>
          </View>

          <View style={styles.answers}>
            {question.options.map((option, index) => {
              const chosen = quiz.currentAnswer === index;
              const correctOption = index === question.correctIndex;
              const showCorrect = answered && correctOption;
              const showWrong = answered && chosen && !correctOption;

              return (
                <Pressable
                  key={`${question.id}-${index}`}
                  onPress={() => quiz.answer(index)}
                  disabled={answered}
                  accessibilityRole="button"
                  accessibilityLabel={`${String.fromCharCode(
                    65 + index
                  )}. ${option}`}
                  accessibilityState={{
                    selected: chosen,
                    disabled: answered,
                  }}
                  style={({ pressed }) => [
                    styles.answerButton,
                    showCorrect && styles.answerCorrect,
                    showWrong && styles.answerWrong,
                    answered && !showCorrect && !showWrong && styles.answerFaded,
                    pressed && !answered && styles.pressed,
                  ]}
                >
                  <Text
                    style={[
                      styles.answerLetter,
                      showCorrect && styles.letterCorrect,
                      showWrong && styles.letterWrong,
                    ]}
                  >
                    {String.fromCharCode(65 + index)}
                  </Text>
                  <Text style={styles.answerText}>{option}</Text>
                </Pressable>
              );
            })}
          </View>

          {answered ? (
            <InfoCard
              tone={isCorrect ? "green" : "yellow"}
              title={isCorrect ? "Correct" : "Not quite"}
            >
              {!isCorrect ? (
                <Text style={styles.correctAnswerLine}>
                  The best answer is{" "}
                  {String.fromCharCode(65 + question.correctIndex)}:{" "}
                  {question.options[question.correctIndex]}
                </Text>
              ) : null}
              <Text style={styles.cardBody}>{question.explanation}</Text>
              <Text style={styles.takeaway}>{question.takeaway}</Text>
            </InfoCard>
          ) : (
            <Text style={styles.helperText}>
              Choose one answer. The explanation appears straight after.
            </Text>
          )}

          {answered ? (
            <PrimaryButton
              label={isLastQuestion ? "See results" : "Next question"}
              onPress={quiz.next}
            />
          ) : null}
        </>
      )}

      {quiz.saveError ? (
        <Text style={styles.saveError} accessibilityLiveRegion="polite">
          Progress could not be saved on this device. You can still use the
          quiz.
        </Text>
      ) : null}

      <Text style={styles.privacyNote}>
        Progress is stored locally on this device. Nexus does not collect quiz
        answers or message text.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 16,
  },
  moduleRow: {
    gap: 8,
    paddingHorizontal: 1,
  },
  moduleChip: {
    minHeight: 36,
    borderRadius: 18,
    backgroundColor: COLORS.lightBlue,
    paddingVertical: 8,
    paddingHorizontal: 13,
    justifyContent: "center",
  },
  moduleChipActive: {
    backgroundColor: COLORS.selectedBlue,
  },
  moduleChipText: {
    fontSize: 12,
    fontWeight: "700",
    color: COLORS.black,
  },
  moduleChipTextActive: {
    color: COLORS.darkBlue,
    fontWeight: "800",
  },
  progressHeader: {
    gap: 5,
  },
  moduleTitle: {
    fontSize: 20,
    fontWeight: "800",
    color: COLORS.darkBlue,
  },
  moduleSubtitle: {
    fontSize: 13,
    color: COLORS.black,
  },
  progressRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 8,
    marginTop: 2,
  },
  progressText: {
    fontSize: 12,
    fontWeight: "700",
    color: COLORS.feedback,
  },
  progressTrack: {
    height: 8,
    borderRadius: 6,
    backgroundColor: COLORS.lightBlue,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: 6,
    backgroundColor: COLORS.green,
  },
  quizQuestion: {
    width: "64%",
    minHeight: 120,
    alignSelf: "center",
    backgroundColor: COLORS.darkTeal,
    borderRadius: 23,
    justifyContent: "center",
    alignItems: "center",
    padding: 15,
    gap: 6,
  },
  questionNumber: {
    fontSize: 12,
    fontWeight: "800",
    color: COLORS.feedback,
    backgroundColor: COLORS.paleGreen,
    width: 24,
    height: 24,
    borderRadius: 12,
    textAlign: "center",
    lineHeight: 24,
    overflow: "hidden",
  },
  quizQuestionText: {
    color: COLORS.black,
    fontSize: 19,
    fontWeight: "800",
    textAlign: "center",
  },
  answers: {
    gap: 10,
  },
  answerButton: {
    width: "80%",
    minHeight: 52,
    alignSelf: "center",
    backgroundColor: COLORS.darkTeal,
    borderRadius: 35,
    padding: 6,
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    cursor: "pointer",
  },
  answerCorrect: {
    backgroundColor: COLORS.green,
  },
  answerWrong: {
    backgroundColor: COLORS.yellow,
  },
  answerFaded: {
    opacity: 0.58,
  },
  answerLetter: {
    width: 37,
    height: 37,
    borderRadius: 25,
    overflow: "hidden",
    backgroundColor: COLORS.letterBubble,
    color: COLORS.white,
    textAlign: "center",
    textAlignVertical: "center",
    lineHeight: 37,
    fontSize: 17,
    fontWeight: "800",
  },
  letterCorrect: {
    backgroundColor: COLORS.green,
    color: COLORS.darkBlue,
  },
  letterWrong: {
    backgroundColor: COLORS.yellow,
    color: COLORS.black,
  },
  answerText: {
    flex: 1,
    backgroundColor: COLORS.paleGreen,
    color: COLORS.answerText,
    borderRadius: 25,
    paddingVertical: 9,
    paddingHorizontal: 5,
    fontSize: 15,
    fontWeight: "700",
    textAlign: "center",
  },
  helperText: {
    fontSize: 13,
    fontWeight: "600",
    color: COLORS.feedback,
    textAlign: "center",
  },
  cardBody: {
    fontSize: 13,
    lineHeight: 19,
    color: COLORS.black,
  },
  correctAnswerLine: {
    fontSize: 13,
    lineHeight: 19,
    fontWeight: "800",
    color: COLORS.darkBlue,
  },
  takeaway: {
    fontSize: 13,
    lineHeight: 19,
    fontWeight: "700",
    color: COLORS.darkBlue,
    fontStyle: "italic",
  },
  completedWrap: {
    gap: 12,
  },
  completionEyebrow: {
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 0.8,
    color: COLORS.feedback,
    textTransform: "uppercase",
  },
  completionScore: {
    fontSize: 34,
    fontWeight: "800",
    color: COLORS.darkBlue,
  },
  smallNote: {
    fontSize: 11,
    lineHeight: 16,
    color: COLORS.feedback,
  },
  reviewToggle: {
    alignSelf: "center",
    paddingVertical: 4,
  },
  reviewToggleText: {
    fontSize: 12,
    fontWeight: "700",
    color: COLORS.darkBlue,
    textDecorationLine: "underline",
    textAlign: "center",
  },
  reviewList: {
    gap: 10,
  },
  reviewQuestion: {
    fontSize: 13,
    lineHeight: 19,
    fontWeight: "800",
    color: COLORS.darkBlue,
  },
  reviewVerdict: {
    fontSize: 11,
    fontWeight: "800",
    textTransform: "uppercase",
    letterSpacing: 0.4,
  },
  reviewCorrect: {
    color: COLORS.feedback,
  },
  reviewWrong: {
    color: COLORS.error,
  },
  reviewAnswer: {
    fontSize: 12,
    lineHeight: 18,
    fontWeight: "700",
    color: COLORS.answerText,
  },
  saveError: {
    fontSize: 12,
    lineHeight: 18,
    color: COLORS.error,
    textAlign: "center",
    fontWeight: "600",
  },
  privacyNote: {
    fontSize: 11,
    lineHeight: 16,
    color: COLORS.feedback,
    textAlign: "center",
  },
  pressed: {
    opacity: 0.78,
  },
});
