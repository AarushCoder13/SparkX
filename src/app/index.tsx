import React, { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import * as Clipboard from 'expo-clipboard';
import { useAppState } from '../context/AppStateContext';
import RiskMeter from '../components/RiskMeter';
import { ApiKeyModal } from '../components/ApiKeyModal';
import { requestVideoApproval, triggerEmergencySos } from '../services/familyService';
import {
  MAX_MESSAGE_LENGTH,
  MessageAnalysisResult,
  analyzeMessageWithAI,
} from '../services/messageAnalyzer';
import { COLORS, RADII } from '../theme/tokens';

const SAMPLE_MESSAGES = [
  {
    label: 'Scam / OTP',
    text: 'URGENT: Your bank account will be locked in 1 hour! Reply with your 6-digit OTP code now.',
  },
  {
    label: 'Harassment',
    text: 'YOU ARE SO STUPID!! SHUT UP AND NOBODY WANTS YOU HERE!!',
  },
  {
    label: 'Calm Reply',
    text: 'Hey, I felt a bit overwhelmed earlier. Could we talk about this calmly tomorrow? Thanks.',
  },
];

export default function CheckScreen() {
  const router = useRouter();
  const { draftMessage, setDraftMessage, chatbotConfig, isOnline, userProfile, refreshFamilyData } =
    useAppState();
  const [input, setInput] = useState(draftMessage);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<MessageAnalysisResult | null>(null);
  const [apiKeyOpen, setApiKeyOpen] = useState(false);
  const [parentNotified, setParentNotified] = useState(false);
  const [videoAsked, setVideoAsked] = useState(false);

  const hasApiKey =
    chatbotConfig.provider !== 'offline' && chatbotConfig.apiKey.trim().length > 0;

  const handleChangeText = (text: string) => {
    setInput(text);
    setDraftMessage(text);
    if (error && text.trim().length > 0) {
      setError(null);
    }
  };

  const handleCheck = async () => {
    const trimmed = input.trim();
    if (!trimmed) {
      setResult(null);
      setError('Please enter or paste a message before checking.');
      return;
    }
    if (trimmed.length > MAX_MESSAGE_LENGTH) {
      setError(`Message is too long (max ${MAX_MESSAGE_LENGTH} characters).`);
      return;
    }
    setError(null);
    setParentNotified(false);
    setVideoAsked(false);
    setLoading(true);
    try {
      const analysis = await analyzeMessageWithAI(trimmed, chatbotConfig, isOnline);
      setResult(analysis);
    } finally {
      setLoading(false);
    }
  };

  const handleClear = () => {
    setInput('');
    setDraftMessage('');
    setResult(null);
    setError(null);
  };

  const handlePaste = async () => {
    const pasted = await Clipboard.getStringAsync();
    if (pasted && pasted.trim()) {
      handleChangeText(pasted);
    }
  };

  const handleGoRewrite = () => {
    setDraftMessage(input.trim());
    router.navigate('/rewrite');
  };

  const handleGoSupport = () => {
    router.navigate('/support');
  };

  const handleNotifyParent = async () => {
    if (!userProfile || !result) return;
    await triggerEmergencySos({
      senderId: userProfile.id,
      senderName: userProfile.displayName,
      message: `Safety Alert: ${result.level} (${result.score}/100) detected during message check.`,
      isOnline,
    });
    setParentNotified(true);
    await refreshFamilyData();
  };

  const handleAskParentVideo = async () => {
    if (!userProfile || !result) return;
    await requestVideoApproval({
      childId: userProfile.id,
      childName: userProfile.displayName,
      videoTitle: input.trim().slice(0, 60) || 'Flagged Video',
      videoSummary: result.summary,
      riskReason: `${result.level} (${result.score}/100)`,
    });
    setVideoAsked(true);
    await refreshFamilyData();
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        style={styles.flex}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Main rounded input box matching Figma Check design */}
        <View style={styles.inputBox}>
          <TextInput
            value={input}
            onChangeText={handleChangeText}
            placeholder="Paste or type a message you received or plan to send..."
            placeholderTextColor="#FCA5A5"
            multiline
            maxLength={MAX_MESSAGE_LENGTH + 50}
            textAlignVertical="top"
            style={styles.textInput}
            accessibilityLabel="Message to check"
          />
          <View style={styles.inputFooterRow}>
            <Text style={styles.charCount}>
              {input.length}/{MAX_MESSAGE_LENGTH}
            </Text>
            <View style={styles.footerActions}>
              <Pressable
                onPress={handlePaste}
                accessibilityRole="button"
                accessibilityLabel="Paste message from clipboard"
                style={styles.clearBtn}
              >
                <Text style={styles.clearBtnText}>Paste</Text>
              </Pressable>
              <Pressable
                onPress={() => setApiKeyOpen(true)}
                accessibilityRole="button"
                accessibilityLabel="Configure AI API key"
                style={styles.keyChip}
              >
                <Text style={styles.keyChipText}>
                  {hasApiKey ? 'AI Key ✓' : 'Add API Key'}
                </Text>
              </Pressable>
              {input.length > 0 && (
                <Pressable
                  onPress={handleClear}
                  accessibilityRole="button"
                  accessibilityLabel="Clear message"
                  style={styles.clearBtn}
                >
                  <Text style={styles.clearBtnText}>Clear</Text>
                </Pressable>
              )}
            </View>
          </View>
        </View>

        {error && (
          <View style={styles.errorBanner} accessibilityRole="alert">
            <Text style={styles.errorText}>{error}</Text>
          </View>
        )}

        {/* Quick sample chips */}
        <View style={styles.samplesRow}>
          <Text style={styles.samplesLabel}>Try:</Text>
          {SAMPLE_MESSAGES.map((sample) => (
            <Pressable
              key={sample.label}
              onPress={() => handleChangeText(sample.text)}
              style={styles.sampleChip}
              accessibilityRole="button"
            >
              <Text style={styles.sampleChipText}>{sample.label}</Text>
            </Pressable>
          ))}
        </View>

        {/* Primary dark teal Check message pill button */}
        <Pressable
          onPress={handleCheck}
          disabled={loading}
          accessibilityRole="button"
          accessibilityLabel="Check message"
          style={({ pressed }) => [
            styles.checkButton,
            pressed && styles.checkButtonPressed,
          ]}
        >
          {loading ? (
            <ActivityIndicator size="small" color="#FFFFFF" />
          ) : (
            <Text style={styles.checkButtonText}>Check message</Text>
          )}
        </Pressable>

        {/* Visual Risk Meter matching Figma gradient bar + peach callout + arrow */}
        <RiskMeter
          score={result ? result.score : null}
          level={result ? result.level : null}
        />

        {/* Genuine analysis breakdown & next actions */}
        {result && (
          <View style={styles.resultCard}>
            <View style={styles.resultHeaderRow}>
              <Text style={styles.resultTitle}>
                {result.level} ({result.score}/100)
              </Text>
              <View style={styles.modeTag}>
                <Text style={styles.modeTagText}>
                  {result.mode === 'ai' ? 'AI Check' : 'Offline Check'}
                </Text>
              </View>
            </View>
            <Text style={styles.resultSummary}>{result.summary}</Text>
            <Text style={styles.resultGuidance}>{result.guidance}</Text>
            {result.fallbackNote && (
              <Text style={styles.fallbackNote}>{result.fallbackNote}</Text>
            )}

            {result.signals.length > 0 && (
              <View style={styles.signalsList}>
                <Text style={styles.signalsHeading}>Detected Signals</Text>
                {result.signals.map((sig, idx) => (
                  <View key={`${sig.category}-${idx}`} style={styles.signalItem}>
                    <View
                      style={[
                        styles.signalDot,
                        sig.weight < 0
                          ? styles.dotPositive
                          : sig.weight >= 30
                            ? styles.dotHigh
                            : styles.dotCaution,
                      ]}
                    />
                    <View style={styles.signalTextWrap}>
                      <Text style={styles.signalLabel}>{sig.label}</Text>
                      <Text style={styles.signalDetail}>{sig.detail}</Text>
                    </View>
                  </View>
                ))}
              </View>
            )}

            <View style={styles.actionRow}>
              <Pressable
                onPress={handleGoRewrite}
                accessibilityRole="button"
                accessibilityLabel="Rewrite this message"
                style={styles.secondaryActionBtn}
              >
                <Text style={styles.secondaryActionText}>
                  {result.shouldSuggestRewrite
                    ? 'Rewrite into calmer tone →'
                    : 'Explore rewrites →'}
                </Text>
              </Pressable>

              {result.distressDetected && (
                <Pressable
                  onPress={handleGoSupport}
                  accessibilityRole="button"
                  accessibilityLabel="Open support tools"
                  style={styles.supportActionBtn}
                >
                  <Text style={styles.supportActionText}>Open Support Tools</Text>
                </Pressable>
              )}

              {userProfile?.role === 'child' && (result.score >= 70 || result.distressDetected) && (
                <>
                  <Pressable
                    onPress={handleNotifyParent}
                    disabled={parentNotified}
                    accessibilityRole="button"
                    style={styles.parentAlertBtn}
                  >
                    <Text style={styles.parentAlertText}>
                      {parentNotified ? 'Parent Notified ✓' : 'Notify Linked Parent'}
                    </Text>
                  </Pressable>
                  <Pressable
                    onPress={handleAskParentVideo}
                    disabled={videoAsked}
                    accessibilityRole="button"
                    style={styles.supportActionBtn}
                  >
                    <Text style={styles.supportActionText}>
                      {videoAsked ? 'Approval Sent ✓' : 'Ask Parent (Video)'}
                    </Text>
                  </Pressable>
                </>
              )}
            </View>
          </View>
        )}
      </ScrollView>
      <ApiKeyModal visible={apiKeyOpen} onClose={() => setApiKeyOpen(false)} />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 18,
    paddingTop: 14,
    paddingBottom: 18,
    gap: 14,
  },
  inputBox: {
    backgroundColor: COLORS.surface,
    borderWidth: 1.5,
    borderColor: COLORS.inputBorder,
    borderRadius: RADII.cardLarge,
    minHeight: 195,
    paddingHorizontal: 18,
    paddingTop: 16,
    paddingBottom: 10,
    justifyContent: 'space-between',
  },
  textInput: {
    fontSize: 16,
    lineHeight: 22,
    color: COLORS.textPrimary,
    minHeight: 145,
  },
  inputFooterRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 6,
  },
  charCount: {
    fontSize: 12,
    color: COLORS.textMuted,
  },
  footerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  keyChip: {
    backgroundColor: '#421010',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  keyChipText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#FACC15',
  },
  clearBtn: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: '#421010',
  },
  clearBtnText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#FACC15',
  },
  errorBanner: {
    backgroundColor: COLORS.errorBg,
    borderRadius: RADII.cardSmall,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  errorText: {
    color: COLORS.errorText,
    fontSize: 13.5,
    fontWeight: '600',
  },
  checkButton: {
    backgroundColor: COLORS.primaryTealButton,
    borderRadius: RADII.buttonPill,
    height: 50,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkButtonPressed: {
    backgroundColor: COLORS.primaryTealButtonPressed,
  },
  checkButtonText: {
    color: '#FACC15',
    fontSize: 16,
    fontWeight: '700',
  },
  resultCard: {
    backgroundColor: '#5C1C1C',
    borderRadius: RADII.cardMedium,
    padding: 16,
    borderWidth: 1,
    borderColor: '#7D2929',
    gap: 8,
  },
  resultHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  resultTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.headerTitle,
  },
  modeTag: {
    backgroundColor: '#421010',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 999,
  },
  modeTagText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#FACC15',
  },
  resultSummary: {
    fontSize: 14.5,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  resultGuidance: {
    fontSize: 13.5,
    lineHeight: 19,
    color: COLORS.textMuted,
  },
  fallbackNote: {
    fontSize: 12,
    color: '#7C2D12',
    fontWeight: '600',
  },
  signalsList: {
    marginTop: 6,
    gap: 8,
  },
  signalsHeading: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  signalItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  signalDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginTop: 6,
  },
  dotPositive: {
    backgroundColor: COLORS.safeGreen,
  },
  dotCaution: {
    backgroundColor: COLORS.cautionAmber,
  },
  dotHigh: {
    backgroundColor: COLORS.highRiskRed,
  },
  signalTextWrap: {
    flex: 1,
  },
  signalLabel: {
    fontSize: 13.5,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  signalDetail: {
    fontSize: 12.5,
    color: COLORS.textMuted,
    lineHeight: 17,
  },
  actionRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 6,
  },
  secondaryActionBtn: {
    backgroundColor: COLORS.primaryTealButton,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 999,
  },
  secondaryActionText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  supportActionBtn: {
    backgroundColor: COLORS.trustedPill,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 999,
  },
  supportActionText: {
    color: '#0F2D3A',
    fontSize: 13,
    fontWeight: '700',
  },
  samplesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 6,
  },
  samplesLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textMuted,
  },
  sampleChip: {
    backgroundColor: '#421010',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  sampleChipText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FACC15',
  },
  parentAlertBtn: {
    backgroundColor: '#DC2626',
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 999,
  },
  parentAlertText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
});
