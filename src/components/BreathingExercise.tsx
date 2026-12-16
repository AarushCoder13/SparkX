import React, { useEffect, useRef, useState } from "react";
import {
  Animated,
  Platform,
  StyleSheet,
  Text,
  View,
} from "react-native";
import PrimaryButton from "./PrimaryButton";
import { COLORS } from "../theme";

type Phase = {
  key: string;
  label: string;
  instruction: string;
  seconds: number;
  scale: number;
};

const PHASES: Phase[] = [
  {
    key: "inhale",
    label: "Breathe in",
    instruction: "Slowly through your nose",
    seconds: 4,
    scale: 1.18,
  },
  {
    key: "hold",
    label: "Hold",
    instruction: "Gently, without straining",
    seconds: 2,
    scale: 1.18,
  },
  {
    key: "exhale",
    label: "Breathe out",
    instruction: "Slowly through your mouth",
    seconds: 6,
    scale: 0.82,
  },
  {
    key: "rest",
    label: "Pause",
    instruction: "Notice how you feel",
    seconds: 2,
    scale: 0.82,
  },
];

const TOTAL_ROUNDS = 5;

export default function BreathingExercise() {
  const scale = useRef(new Animated.Value(0.82)).current;
  const [running, setRunning] = useState(false);
  const [phaseIndex, setPhaseIndex] = useState(0);
  const [round, setRound] = useState(1);
  const [secondsLeft, setSecondsLeft] = useState(PHASES[0].seconds);
  const [done, setDone] = useState(false);

  const useNativeDriver = Platform.OS !== "web";

  useEffect(() => {
    if (!running) {
      return;
    }

    const phase = PHASES[phaseIndex];
    const duration = phase.seconds * 1000;
    setSecondsLeft(phase.seconds);

    const animation = Animated.timing(scale, {
      toValue: phase.scale,
      duration,
      useNativeDriver,
    });
    animation.start();

    const startedAt = Date.now();
    const tick = setInterval(() => {
      const remaining = Math.max(0, duration - (Date.now() - startedAt));
      setSecondsLeft(Math.ceil(remaining / 1000));
    }, 200);

    const timer = setTimeout(() => {
      clearInterval(tick);

      if (phaseIndex < PHASES.length - 1) {
        setPhaseIndex(phaseIndex + 1);
        return;
      }

      if (round < TOTAL_ROUNDS) {
        setRound(round + 1);
        setPhaseIndex(0);
        return;
      }

      setRunning(false);
      setDone(true);
      setPhaseIndex(0);
      setSecondsLeft(0);
      Animated.timing(scale, {
        toValue: 0.9,
        duration: 450,
        useNativeDriver,
      }).start();
    }, duration);

    return () => {
      clearInterval(tick);
      clearTimeout(timer);
      animation.stop();
    };
  }, [running, phaseIndex, round, scale, useNativeDriver]);

  function reset() {
    setRunning(false);
    setDone(false);
    setPhaseIndex(0);
    setRound(1);
    setSecondsLeft(PHASES[0].seconds);
    scale.stopAnimation();
    scale.setValue(0.82);
  }

  function handlePrimary() {
    if (done) {
      reset();
      setRunning(true);
      return;
    }
    setRunning((previous) => !previous);
  }

  const phase = PHASES[phaseIndex];
  const isPausedMidway =
    !running && !done && (phaseIndex !== 0 || round !== 1);

  return (
    <View style={styles.container}>
      <Text style={styles.intro}>
        A short guided breathing break. Follow the circle if it feels
        comfortable. You can stop at any time.
      </Text>

      <View
        style={styles.circleStage}
        accessibilityRole="image"
        accessibilityLabel={
          done
            ? "Breathing exercise complete"
            : running
              ? `${phase.label}. ${phase.instruction}.`
              : "Breathing exercise paused"
        }
      >
        <Animated.View
          style={[
            styles.breathingCircle,
            { transform: [{ scale }] },
            running && styles.activeCircle,
          ]}
        >
          <Text style={styles.circleText}>
            {done ? "Well done" : running ? phase.label : "Ready"}
          </Text>
          {running && !done ? (
            <Text style={styles.circleSeconds}>{secondsLeft}s</Text>
          ) : null}
        </Animated.View>
      </View>

      <Text style={styles.instruction} accessibilityLiveRegion="polite">
        {done
          ? "That is five rounds. Notice how you feel, and carry on only when you are ready."
          : running
            ? phase.instruction
            : isPausedMidway
              ? "Paused. Continuing will restart this phase."
              : "Sit comfortably, relax your shoulders, and begin when you are ready."}
      </Text>

      <Text style={styles.roundText}>
        {done ? "Exercise complete" : `Round ${round} of ${TOTAL_ROUNDS}`}
      </Text>

      <View style={styles.controls}>
        <PrimaryButton
          label={
            done
              ? "Breathe again"
              : running
                ? "Pause"
                : isPausedMidway
                  ? "Continue"
                  : "Begin"
          }
          onPress={handlePrimary}
          style={styles.controlButton}
        />
        <PrimaryButton
          label="Reset"
          variant="outline"
          onPress={reset}
          style={styles.controlButton}
        />
      </View>

      <Text style={styles.note}>
        Pausing stops the timer. Continuing starts the current phase again.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    gap: 14,
    paddingBottom: 8,
  },
  intro: {
    fontSize: 14,
    lineHeight: 21,
    color: COLORS.black,
    textAlign: "center",
  },
  circleStage: {
    width: 240,
    height: 240,
    alignItems: "center",
    justifyContent: "center",
  },
  breathingCircle: {
    width: 170,
    height: 170,
    borderRadius: 85,
    backgroundColor: COLORS.lightBlue,
    borderWidth: 2,
    borderColor: COLORS.darkBlue,
    alignItems: "center",
    justifyContent: "center",
    padding: 18,
  },
  activeCircle: {
    backgroundColor: COLORS.paleGreen,
  },
  circleText: {
    fontSize: 21,
    fontWeight: "800",
    color: COLORS.darkBlue,
    textAlign: "center",
  },
  circleSeconds: {
    fontSize: 15,
    fontWeight: "700",
    color: COLORS.feedback,
    marginTop: 4,
  },
  instruction: {
    minHeight: 42,
    fontSize: 15,
    lineHeight: 21,
    color: COLORS.black,
    textAlign: "center",
    fontWeight: "600",
  },
  roundText: {
    fontSize: 13,
    fontWeight: "700",
    color: COLORS.feedback,
    textAlign: "center",
  },
  controls: {
    flexDirection: "row",
    gap: 10,
    width: "100%",
  },
  controlButton: {
    flex: 1,
    minHeight: 48,
  },
  note: {
    fontSize: 11,
    lineHeight: 17,
    color: COLORS.feedback,
    textAlign: "center",
  },
});
