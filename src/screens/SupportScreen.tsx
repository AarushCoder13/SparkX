import React, { useState } from "react";
import {
  Linking,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import * as Clipboard from "expo-clipboard";
import BreathingExercise from "../components/BreathingExercise";
import InfoCard from "../components/InfoCard";
import ModalSheet from "../components/ModalSheet";
import PrimaryButton from "../components/PrimaryButton";
import {
  GROUNDING_STEPS,
  HELPLINES,
  HELPLINE_NOTE,
  NEXT_STEPS,
  SUPPORT_MESSAGES,
  TRUSTED_ADULT_SCRIPT,
  TRUSTED_ADULT_STEPS,
} from "../data/support";
import { COLORS } from "../theme";

export default function SupportScreen() {
  const [messageIndex, setMessageIndex] = useState(0);
  const [feedback, setFeedback] = useState("");
  const [breathingOpen, setBreathingOpen] = useState(false);
  const [trustedOpen, setTrustedOpen] = useState(false);
  const [scriptCopied, setScriptCopied] = useState(false);

  function cycleReminder() {
    setMessageIndex((previous) => (previous + 1) % SUPPORT_MESSAGES.length);
    setFeedback("Take the reminder that helps most, and leave the rest.");
  }

  async function copyScript() {
    try {
      await Clipboard.setStringAsync(TRUSTED_ADULT_SCRIPT);
      setScriptCopied(true);
      setFeedback("Starting line copied. You can change it to sound like you.");
    } catch {
      setScriptCopied(false);
      setFeedback(
        "Could not copy automatically. Press and hold the starting line to copy it."
      );
    }
  }

  function closeTrusted() {
    setTrustedOpen(false);
    setScriptCopied(false);
  }

  async function callNumber(dial: string) {
    try {
      await Linking.openURL(`tel:${dial}`);
      setFeedback("Opening your phone app. If nothing happens, use the number shown here.");
    } catch {
      setFeedback(`Could not open the phone app. The number is ${dial}.`);
    }
  }

  return (
    <View style={styles.container}>
      <View style={styles.speechBubble}>
        <Text style={styles.speechText} accessibilityLiveRegion="polite">
          {SUPPORT_MESSAGES[messageIndex]}
        </Text>
      </View>

      <Pressable
        style={({ pressed }) => [
          styles.supportButton,
          styles.breathingButton,
          pressed && styles.pressed,
        ]}
        onPress={() => {
          setBreathingOpen(true);
          setFeedback("A short breathing pause. You can stop at any time.");
        }}
        accessibilityRole="button"
        accessibilityLabel="Open the guided breathing exercise"
      >
        <Text style={styles.supportButtonText}>Breathing Exercise</Text>
      </Pressable>

      <Pressable
        style={({ pressed }) => [
          styles.supportButton,
          styles.trustedButton,
          pressed && styles.pressed,
        ]}
        onPress={() => setTrustedOpen(true)}
        accessibilityRole="button"
        accessibilityLabel="Open guidance on talking to someone you trust"
      >
        <Text style={styles.supportButtonText}>Talk To Someone I Trust</Text>
      </Pressable>

      <Pressable
        style={({ pressed }) => [
          styles.reminderButton,
          pressed && styles.pressed,
        ]}
        onPress={cycleReminder}
        accessibilityRole="button"
        accessibilityLabel="Show another supportive reminder"
      >
        <Text style={styles.reminderText}>A little reminder</Text>
      </Pressable>

      {feedback ? (
        <Text style={styles.feedback} accessibilityLiveRegion="polite">
          {feedback}
        </Text>
      ) : null}

      <View style={styles.section}>
        <Text style={styles.sectionHeading}>If you are not sure what to do</Text>
        <Text style={styles.sectionIntro}>
          These are practical, offline steps. Use the ones that feel safe and
          possible for you.
        </Text>
        {NEXT_STEPS.map((step, index) => (
          <InfoCard key={step.title} title={`${index + 1}. ${step.title}`}>
            <Text style={styles.cardBody}>{step.body}</Text>
          </InfoCard>
        ))}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionHeading}>A grounding pause</Text>
        <InfoCard tone="green">
          <Text style={styles.cardBody}>
            If your thoughts are racing, try this slowly. You do not have to do
            it perfectly.
          </Text>
          {GROUNDING_STEPS.map((step) => (
            <Text key={step} style={styles.groundingLine}>
              • {step}
            </Text>
          ))}
        </InfoCard>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionHeading}>People who can help</Text>
        <Text style={styles.sectionIntro}>
          A trusted adult is someone who listens and acts in your interest.
          Helplines are for extra support. NEXUS is not an emergency service.
        </Text>
        {HELPLINES.map((helpline) => (
          <View key={`${helpline.region}-${helpline.name}`} style={styles.helpline}>
            <View style={styles.helplineText}>
              <Text style={styles.helplineRegion}>{helpline.region}</Text>
              <Text style={styles.helplineName}>{helpline.name}</Text>
              <Text style={styles.helplineDetail}>{helpline.detail}</Text>
              <Text style={styles.helplineContact} selectable>
                {helpline.contact}
              </Text>
            </View>
            {helpline.dial ? (
              <Pressable
                onPress={() => callNumber(helpline.dial as string)}
                accessibilityRole="link"
                accessibilityLabel={`Call ${helpline.name} on ${helpline.contact}`}
                style={({ pressed }) => [
                  styles.callButton,
                  pressed && styles.pressed,
                ]}
              >
                <Text style={styles.callText}>Call</Text>
              </Pressable>
            ) : null}
          </View>
        ))}
        <Text style={styles.helplineNote}>{HELPLINE_NOTE}</Text>
      </View>

      {breathingOpen ? (
        <ModalSheet
          visible
          title="Breathing exercise"
          onClose={() => setBreathingOpen(false)}
        >
          <BreathingExercise />
        </ModalSheet>
      ) : null}

      {trustedOpen ? (
        <ModalSheet
          visible
          title="Talking to someone you trust"
          onClose={closeTrusted}
        >
          <Text style={styles.modalIntro}>
            You do not have to explain everything perfectly. The goal is to let
            someone else help you carry this.
          </Text>
          {TRUSTED_ADULT_STEPS.map((step, index) => (
            <View key={step} style={styles.stepRow}>
              <View style={styles.stepNumber}>
                <Text style={styles.stepNumberText}>{index + 1}</Text>
              </View>
              <Text style={styles.stepText}>{step}</Text>
            </View>
          ))}
          <InfoCard tone="green" title="A starting line">
            <Text style={styles.scriptText} selectable>
              “{TRUSTED_ADULT_SCRIPT}”
            </Text>
            <PrimaryButton
              label={scriptCopied ? "Copied" : "Copy starting line"}
              variant={scriptCopied ? "green" : "action"}
              onPress={copyScript}
            />
          </InfoCard>
          <Text style={styles.modalNote}>
            If the first adult does not listen, try another. Keep going until
            someone takes you seriously. You deserve support.
          </Text>
          <PrimaryButton
            label="Close"
            variant="outline"
            onPress={closeTrusted}
          />
        </ModalSheet>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 16,
  },
  speechBubble: {
    minHeight: 150,
    borderWidth: 1.5,
    borderColor: COLORS.black,
    borderRadius: 18,
    marginHorizontal: 48,
    padding: 20,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: COLORS.white,
  },
  speechText: {
    fontSize: 19,
    fontWeight: "700",
    color: COLORS.black,
    textAlign: "center",
  },
  supportButton: {
    minHeight: 55,
    borderRadius: 35,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 8,
    cursor: "pointer",
  },
  breathingButton: {
    backgroundColor: COLORS.teal,
  },
  trustedButton: {
    backgroundColor: COLORS.green,
  },
  supportButtonText: {
    fontSize: 18,
    fontWeight: "700",
    color: COLORS.black,
    textAlign: "center",
    fontVariant: ["small-caps"],
  },
  reminderButton: {
    alignSelf: "center",
    width: 150,
    height: 105,
    borderRadius: 38,
    backgroundColor: COLORS.yellow,
    justifyContent: "center",
    alignItems: "center",
    cursor: "pointer",
  },
  reminderText: {
    fontSize: 17,
    fontWeight: "800",
    color: COLORS.black,
    textAlign: "center",
  },
  feedback: {
    fontSize: 13,
    fontWeight: "600",
    color: COLORS.feedback,
    textAlign: "center",
  },
  section: {
    gap: 10,
    marginTop: 4,
  },
  sectionHeading: {
    fontSize: 18,
    fontWeight: "800",
    color: COLORS.darkBlue,
  },
  sectionIntro: {
    fontSize: 13,
    lineHeight: 19,
    color: COLORS.black,
  },
  cardBody: {
    fontSize: 13,
    lineHeight: 19,
    color: COLORS.black,
  },
  groundingLine: {
    fontSize: 13,
    lineHeight: 20,
    fontWeight: "600",
    color: COLORS.black,
  },
  helpline: {
    backgroundColor: COLORS.lightBlue,
    borderRadius: 16,
    padding: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  helplineText: {
    flex: 1,
    gap: 2,
  },
  helplineRegion: {
    fontSize: 10,
    fontWeight: "800",
    color: COLORS.feedback,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  helplineName: {
    fontSize: 14,
    fontWeight: "800",
    color: COLORS.darkBlue,
  },
  helplineDetail: {
    fontSize: 12,
    lineHeight: 17,
    color: COLORS.black,
  },
  helplineContact: {
    fontSize: 13,
    fontWeight: "700",
    color: COLORS.black,
    marginTop: 2,
  },
  callButton: {
    backgroundColor: COLORS.green,
    borderRadius: 18,
    paddingVertical: 8,
    paddingHorizontal: 14,
  },
  callText: {
    fontSize: 12,
    fontWeight: "800",
    color: COLORS.black,
  },
  helplineNote: {
    fontSize: 11,
    lineHeight: 16,
    color: COLORS.feedback,
  },
  modalIntro: {
    fontSize: 14,
    lineHeight: 20,
    color: COLORS.black,
  },
  stepRow: {
    flexDirection: "row",
    gap: 10,
    alignItems: "flex-start",
  },
  stepNumber: {
    width: 25,
    height: 25,
    borderRadius: 14,
    backgroundColor: COLORS.darkTeal,
    alignItems: "center",
    justifyContent: "center",
  },
  stepNumberText: {
    fontSize: 12,
    fontWeight: "800",
    color: COLORS.white,
  },
  stepText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 19,
    color: COLORS.black,
  },
  scriptText: {
    fontSize: 15,
    lineHeight: 22,
    fontWeight: "700",
    color: COLORS.black,
    fontStyle: "italic",
  },
  modalNote: {
    fontSize: 12,
    lineHeight: 18,
    color: COLORS.feedback,
  },
  pressed: {
    opacity: 0.78,
  },
});
