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
import { useAppState } from '../context/AppStateContext';
import { RiskMeter } from '../components/RiskMeter';
import { ApiKeyModal } from '../components/ApiKeyModal';
import {
  MAX_MESSAGE_LENGTH,
  MessageAnalysisResult,
  analyzeMessageWithAI,
} from '../services/messageAnalyzer';
import { COLORS, RADII } from '../theme/tokens';

export default function CheckScreen() {
  const router = useRouter();
  const { draftMessage, setDraftMessage, chatbotConfig, isOnline } = useAppState();
  const [input, setInput] = useState(draftMessage);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<MessageAnalysisResult | null>(null);
  const [apiKeyOpen, setApiKeyOpen] = useState(false);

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

  const handleGoRewrite = () => {
    setDraftMessage(input.trim());
    router.navigate('/rewrite');
  };

  const handleGoSupport = () => {
    router.navigate('/support');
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
            placeholderTextColor="#6B7280"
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
    backgroundColor: '#E0ECFA',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  keyChipText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: COLORS.headerTitle,
  },
  clearBtn: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: '#F1F5F9',
  },
  clearBtnText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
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
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  resultCard: {
    backgroundColor: '#F4F9FB',
    borderRadius: RADII.cardMedium,
    padding: 16,
    borderWidth: 1,
    borderColor: '#D2E5EC',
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
    backgroundColor: '#E0ECFA',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 999,
  },
  modeTagText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: COLORS.headerTitle,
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
});
