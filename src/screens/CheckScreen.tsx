import React, { useState } from "react";
import { StyleSheet, Text, TextInput, View } from "react-native";
import type { SafetyResult } from "../types";
import { checkSafety } from "../engine/safety";
import { COLORS } from "../theme";
import PrimaryButton from "../components/PrimaryButton";
import RiskMeter from "../components/RiskMeter";

type Props = {
  message: string;
  onChangeMessage: (value: string) => void;
  result: SafetyResult | null;
  onResult: (result: SafetyResult | null) => void;
  onOpenRewrite: () => void;
  onOpenSupport: () => void;
};

export default function CheckScreen({
  message,
  onChangeMessage,
  result,
  onResult,
  onOpenRewrite,
  onOpenSupport,
}: Props) {
  const [feedback, setFeedback] = useState("");

  function runCheck() {
    if (!message.trim()) {
      setFeedback("Please write or paste a message first.");
      onResult(null);
      return;
    }

    onResult(checkSafety(message));
    setFeedback("");
  }

  function updateMessage(value: string) {
    onChangeMessage(value);
    onResult(null);
    setFeedback("");
  }

  return (
    <View style={styles.container}>
      <TextInput
        style={styles.messageInput}
        multiline
        textAlignVertical="top"
        value={message}
        onChangeText={updateMessage}
        placeholder="Write or paste your message here..."
        placeholderTextColor={COLORS.muted}
        accessibilityLabel="Message to check"
        maxLength={4000}
      />

      <PrimaryButton
        label="Check message"
        onPress={runCheck}
        accessibilityHint="Checks the message locally against offline safety rules"
      />

      <Text style={styles.messageTag}>Your message</Text>

      <RiskMeter level={result?.level ?? null} />

      {feedback ? (
        <Text style={styles.feedback} accessibilityLiveRegion="polite">
          {feedback}
        </Text>
      ) : null}

      {result ? (
        <View
          style={styles.resultPanel}
          accessibilityLiveRegion="polite"
          accessibilityLabel={`Safety result: ${result.level} concern`}
        >
          <View style={styles.resultHeader}>
            <Text style={styles.resultTitle}>{result.title}</Text>
            <View
              style={[
                styles.levelBadge,
                result.level === "LOW" && styles.levelLow,
                result.level === "CAUTION" && styles.levelCaution,
                result.level === "HIGH" && styles.levelHigh,
              ]}
            >
              <Text
                style={[
                  styles.levelBadgeText,
                  result.level === "HIGH" && styles.levelHighText,
                ]}
              >
                {result.level}
              </Text>
            </View>
          </View>

          <Text style={styles.resultSummary}>{result.summary}</Text>

          {result.findings.map((finding) => (
            <View key={finding.id} style={styles.finding}>
              <Text style={styles.findingCategory}>{finding.category}</Text>
              <Text style={styles.findingTitle}>{finding.title}</Text>
              <Text style={styles.resultDetail}>{finding.explanation}</Text>
              {finding.evidence.length > 0 ? (
                <Text style={styles.evidence}>
                  Detected: “{finding.evidence.join("” / “")}”
                </Text>
              ) : null}
              <Text style={styles.findingAdvice}>
                What can help: {finding.advice}
              </Text>
            </View>
          ))}

          {result.isSelfHarmRisk ? (
            <View style={styles.urgentCard}>
              <Text style={styles.urgentTitle}>
                If there is immediate danger
              </Text>
              <Text style={styles.urgentText}>
                Contact your local emergency services now and stay with
                someone you trust. NEXUS cannot contact anyone for you.
              </Text>
            </View>
          ) : null}

          <Text style={styles.resultSubhead}>
            {result.findings.length > 0
              ? "Suggested next steps"
              : "What this result means"}
          </Text>
          {result.suggestions.map((suggestion, index) => (
            <Text key={`${index}-${suggestion}`} style={styles.resultDetail}>
              • {suggestion}
            </Text>
          ))}

          <Text style={styles.resultDisclaimer}>{result.disclaimer}</Text>

          <View style={styles.actionRow}>
            {result.level !== "LOW" ? (
              <PrimaryButton
                label="Get support"
                variant="teal"
                onPress={onOpenSupport}
                style={styles.actionButton}
              />
            ) : null}
            <PrimaryButton
              label={
                result.level === "LOW" ? "Try a rewrite" : "Rewrite safely"
              }
              variant={result.level === "LOW" ? "action" : "outline"}
              onPress={onOpenRewrite}
              style={styles.actionButton}
            />
          </View>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 16,
  },
  messageInput: {
    height: 155,
    borderWidth: 1.5,
    borderColor: COLORS.black,
    borderRadius: 21,
    padding: 14,
    fontSize: 15,
    color: COLORS.darkBlue,
    backgroundColor: COLORS.white,
  },
  messageTag: {
    alignSelf: "flex-end",
    backgroundColor: COLORS.orange,
    borderRadius: 20,
    paddingVertical: 5,
    paddingHorizontal: 14,
    marginRight: 45,
    fontSize: 13,
    fontWeight: "700",
    color: COLORS.black,
  },
  feedback: {
    fontSize: 13,
    fontWeight: "600",
    color: COLORS.feedback,
    textAlign: "center",
  },
  resultPanel: {
    backgroundColor: COLORS.lightBlue,
    borderRadius: 18,
    padding: 15,
    gap: 9,
  },
  resultHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 8,
  },
  resultTitle: {
    flex: 1,
    fontSize: 16,
    fontWeight: "800",
    color: COLORS.darkBlue,
  },
  levelBadge: {
    borderRadius: 14,
    paddingVertical: 4,
    paddingHorizontal: 10,
  },
  levelLow: {
    backgroundColor: COLORS.green,
  },
  levelCaution: {
    backgroundColor: COLORS.yellow,
  },
  levelHigh: {
    backgroundColor: COLORS.riskRed,
  },
  levelBadgeText: {
    fontSize: 11,
    fontWeight: "800",
    color: COLORS.black,
  },
  levelHighText: {
    color: COLORS.white,
  },
  resultSummary: {
    fontSize: 14,
    lineHeight: 20,
    color: COLORS.black,
  },
  finding: {
    borderTopWidth: 1,
    borderTopColor: COLORS.white,
    paddingTop: 9,
    gap: 4,
  },
  findingCategory: {
    alignSelf: "flex-start",
    backgroundColor: COLORS.white,
    borderRadius: 10,
    paddingVertical: 2,
    paddingHorizontal: 8,
    fontSize: 10,
    fontWeight: "800",
    color: COLORS.darkBlue,
    overflow: "hidden",
  },
  findingTitle: {
    fontSize: 14,
    fontWeight: "800",
    color: COLORS.darkBlue,
  },
  resultDetail: {
    fontSize: 14,
    lineHeight: 20,
    color: COLORS.black,
  },
  evidence: {
    fontSize: 12,
    lineHeight: 18,
    fontStyle: "italic",
    color: COLORS.feedback,
  },
  findingAdvice: {
    fontSize: 13,
    lineHeight: 19,
    fontWeight: "600",
    color: COLORS.darkBlue,
  },
  urgentCard: {
    backgroundColor: COLORS.yellow,
    borderRadius: 14,
    padding: 12,
    gap: 4,
  },
  urgentTitle: {
    fontSize: 14,
    fontWeight: "800",
    color: COLORS.black,
  },
  urgentText: {
    fontSize: 13,
    lineHeight: 19,
    color: COLORS.black,
  },
  resultSubhead: {
    fontSize: 14,
    fontWeight: "800",
    color: COLORS.darkBlue,
    marginTop: 4,
  },
  resultDisclaimer: {
    fontSize: 12,
    lineHeight: 18,
    color: COLORS.darkBlue,
    marginTop: 4,
  },
  actionRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 4,
  },
  actionButton: {
    flexGrow: 1,
    minWidth: 140,
  },
});
