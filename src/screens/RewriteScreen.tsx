import React, { useState } from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import * as Clipboard from "expo-clipboard";
import { rewriteMessage, type RewriteResult } from "../engine/rewrite";
import { COLORS } from "../theme";
import PrimaryButton from "../components/PrimaryButton";

type Props = {
  message: string;
  onChangeMessage: (value: string) => void;
  onOpenSupport: () => void;
  onOpenCheck: () => void;
};

export default function RewriteScreen({
  message,
  onChangeMessage,
  onOpenSupport,
  onOpenCheck,
}: Props) {
  const [result, setResult] = useState<RewriteResult | null>(null);
  const [feedback, setFeedback] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  function updateMessage(value: string) {
    onChangeMessage(value);
    setResult(null);
    setFeedback("");
    setCopiedId(null);
  }

  function runRewrite() {
    if (!message.trim()) {
      setResult(null);
      setFeedback("Please write a message first so we have something to work with.");
      return;
    }

    const next = rewriteMessage(message);
    setResult(next);
    setFeedback(
      next
        ? "Three offline drafts are ready. Edit any of them so they sound like you."
        : "Please write a message first."
    );
    setCopiedId(null);
  }

  async function copySuggestion(id: string, text: string) {
    try {
      await Clipboard.setStringAsync(text);
      setCopiedId(id);
      setFeedback("Copied to the clipboard. Nothing was uploaded.");
    } catch {
      setCopiedId(null);
      setFeedback(
        "Could not copy automatically. Press and hold the draft to copy it."
      );
    }
  }

  const riskLabel = result
    ? result.originalRisk === "LOW"
      ? "No known warning patterns in the original"
      : `${result.originalRisk} concern in the original`
    : null;

  return (
    <View style={styles.container}>
      <View style={styles.rewritePanel}>
        <View style={styles.panelHeadingRow}>
          <Text style={styles.panelHeading}>Your message</Text>
          {riskLabel ? (
            <View
              style={[
                styles.riskBadge,
                result?.originalRisk === "LOW" && styles.riskBadgeLow,
                result?.originalRisk === "CAUTION" && styles.riskBadgeCaution,
                result?.originalRisk === "HIGH" && styles.riskBadgeHigh,
              ]}
            >
              <Text
                style={[
                  styles.riskBadgeText,
                  result?.originalRisk === "HIGH" && styles.riskBadgeHighText,
                ]}
              >
                {riskLabel}
              </Text>
            </View>
          ) : null}
        </View>

        {result ? (
          <View style={styles.suggestionList}>
            {result.suggestions.map((suggestion) => (
              <View key={suggestion.id} style={styles.rewriteCard}>
                <View style={styles.cardHeader}>
                  <Text style={styles.cardLabel}>{suggestion.label}</Text>
                  <Pressable
                    onPress={() =>
                      copySuggestion(suggestion.id, suggestion.text)
                    }
                    accessibilityRole="button"
                    accessibilityLabel={`Copy ${suggestion.label} suggestion`}
                    style={({ pressed }) => [
                      styles.copyButton,
                      pressed && styles.pressed,
                    ]}
                  >
                    <Text style={styles.copyText}>
                      {copiedId === suggestion.id ? "Copied" : "Copy"}
                    </Text>
                  </Pressable>
                </View>
                <Text style={styles.cardText} selectable>
                  {suggestion.text}
                </Text>
                <Text style={styles.cardNote}>{suggestion.note}</Text>
              </View>
            ))}
          </View>
        ) : (
          <View style={styles.emptyCards}>
            <View style={styles.rewriteCard}>
              <Text style={styles.cardLabel}>Calm & clear</Text>
              <Text style={styles.cardNote}>
                Replaces harmful wording with a direct statement of what you
                need.
              </Text>
            </View>
            <View style={styles.rewriteCard}>
              <Text style={styles.cardLabel}>Honest & kind</Text>
              <Text style={styles.cardNote}>
                Keeps your feeling while leaving room for the other person to
                respond.
              </Text>
            </View>
            <View style={styles.rewriteCard}>
              <Text style={styles.cardLabel}>Set a boundary</Text>
              <Text style={styles.cardNote}>
                States a clear limit without threats, guilt, or pressure.
              </Text>
            </View>
          </View>
        )}

        {result ? (
          <View style={styles.resultMeta}>
            <Text style={styles.disclaimer}>{result.disclaimer}</Text>
            {result.originalRisk === "HIGH" ? (
              <PrimaryButton
                label="This feels unsafe — get support"
                variant="yellow"
                onPress={onOpenSupport}
                style={styles.supportButton}
              />
            ) : null}
          </View>
        ) : null}
      </View>

      <TextInput
        style={styles.rewriteInput}
        multiline
        textAlignVertical="top"
        value={message}
        onChangeText={updateMessage}
        placeholder="Write your message here..."
        placeholderTextColor={COLORS.muted}
        accessibilityLabel="Message to rewrite"
        maxLength={4000}
      />

      <PrimaryButton
        label="Rewrite message"
        onPress={runRewrite}
        accessibilityHint="Creates three safer alternatives on this device"
      />

      {feedback ? (
        <Text style={styles.feedback} accessibilityLiveRegion="polite">
          {feedback}
        </Text>
      ) : null}

      {result ? (
        <Pressable
          onPress={onOpenCheck}
          accessibilityRole="button"
          accessibilityLabel="Check the rewritten message"
          style={({ pressed }) => [styles.linkButton, pressed && styles.pressed]}
        >
          <Text style={styles.linkText}>
            Want to check a draft before sending? Open Check.
          </Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 16,
  },
  rewritePanel: {
    backgroundColor: COLORS.teal,
    borderRadius: 24,
    padding: 18,
    gap: 12,
  },
  panelHeadingRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: 8,
  },
  panelHeading: {
    fontSize: 14,
    fontWeight: "800",
    color: COLORS.black,
  },
  riskBadge: {
    borderRadius: 12,
    paddingVertical: 3,
    paddingHorizontal: 8,
    backgroundColor: COLORS.paleGreen,
  },
  riskBadgeLow: {
    backgroundColor: COLORS.green,
  },
  riskBadgeCaution: {
    backgroundColor: COLORS.yellow,
  },
  riskBadgeHigh: {
    backgroundColor: COLORS.riskRed,
  },
  riskBadgeText: {
    fontSize: 10,
    fontWeight: "800",
    color: COLORS.black,
  },
  riskBadgeHighText: {
    color: COLORS.white,
  },
  suggestionList: {
    gap: 12,
  },
  emptyCards: {
    gap: 12,
  },
  rewriteCard: {
    minHeight: 57,
    backgroundColor: COLORS.green,
    borderRadius: 12,
    padding: 13,
    justifyContent: "center",
    gap: 5,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  cardLabel: {
    flexShrink: 1,
    fontSize: 12,
    fontWeight: "800",
    color: COLORS.darkBlue,
    textTransform: "uppercase",
    letterSpacing: 0.4,
  },
  cardText: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: "700",
    color: COLORS.black,
  },
  cardNote: {
    fontSize: 11,
    lineHeight: 16,
    color: COLORS.feedback,
  },
  copyButton: {
    backgroundColor: COLORS.lightBlue,
    borderRadius: 14,
    paddingVertical: 4,
    paddingHorizontal: 10,
  },
  copyText: {
    fontSize: 11,
    fontWeight: "800",
    color: COLORS.darkBlue,
  },
  resultMeta: {
    gap: 9,
  },
  disclaimer: {
    fontSize: 11,
    lineHeight: 16,
    color: COLORS.black,
  },
  supportButton: {
    minHeight: 43,
  },
  rewriteInput: {
    height: 90,
    borderWidth: 1,
    borderColor: "#333333",
    borderRadius: 18,
    padding: 12,
    fontSize: 14,
    color: COLORS.darkBlue,
    backgroundColor: COLORS.white,
  },
  feedback: {
    fontSize: 13,
    fontWeight: "600",
    color: COLORS.feedback,
    textAlign: "center",
  },
  linkButton: {
    alignSelf: "center",
    paddingVertical: 4,
  },
  linkText: {
    fontSize: 12,
    fontWeight: "700",
    color: COLORS.darkBlue,
    textAlign: "center",
    textDecorationLine: "underline",
  },
  pressed: {
    opacity: 0.75,
  },
});
