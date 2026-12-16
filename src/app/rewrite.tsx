import React, { useEffect, useState } from 'react';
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
import * as Clipboard from 'expo-clipboard';
import { useRouter } from 'expo-router';
import { useAppState } from '../context/AppStateContext';
import { ApiKeyModal } from '../components/ApiKeyModal';
import { MAX_MESSAGE_LENGTH, analyzeMessage } from '../services/messageAnalyzer';
import { RewriteResult, rewriteMessage } from '../services/messageRewriter';
import { COLORS, RADII } from '../theme/tokens';

const EMPTY_SLOT_HINTS = [
  { id: 'calm', toneLabel: 'Calm & Direct', hint: 'Enter a message above to generate a calm, direct version.' },
  { id: 'empathetic', toneLabel: 'Empathetic & Open', hint: 'An empathetic, constructive version will appear here.' },
  { id: 'boundary', toneLabel: 'Clear Boundary', hint: 'A respectful boundary-setting version will appear here.' },
] as const;

export default function RewriteScreen() {
  const router = useRouter();
  const { draftMessage, setDraftMessage, chatbotConfig, isOnline } = useAppState();
  const [inputText, setInputText] = useState(draftMessage);
  const [result, setResult] = useState<RewriteResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [apiKeyOpen, setApiKeyOpen] = useState(false);

  const hasApiKey =
    chatbotConfig.provider !== 'offline' && chatbotConfig.apiKey.trim().length > 0;

  // Sync incoming message from Check tab and generate rewrites automatically
  useEffect(() => {
    setInputText(draftMessage);
    if (draftMessage.trim()) {
      let active = true;
      setLoading(true);
      setError(null);
      rewriteMessage(draftMessage, chatbotConfig, isOnline)
        .then((res) => {
          if (active) setResult(res);
        })
        .finally(() => {
          if (active) setLoading(false);
        });
      return () => {
        active = false;
      };
    } else {
      setResult(null);
    }
  }, [draftMessage, chatbotConfig, isOnline]);

  const handleGenerate = async () => {
    const trimmed = inputText.trim();
    if (!trimmed) {
      setResult(null);
      setError('Please enter a message to rewrite.');
      return;
    }
    if (trimmed.length > MAX_MESSAGE_LENGTH) {
      setError(`Message is too long (max ${MAX_MESSAGE_LENGTH} characters).`);
      return;
    }
    setError(null);
    setLoading(true);
    setDraftMessage(trimmed);
    try {
      const res = await rewriteMessage(trimmed, chatbotConfig, isOnline);
      setResult(res);
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async (id: string, text: string) => {
    await Clipboard.setStringAsync(text);
    setCopiedId(id);
    setTimeout(() => {
      setCopiedId((curr) => (curr === id ? null : curr));
    }, 1800);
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
        {!draftMessage.trim() ? (
          <View style={styles.tealContainer}>
            <Text style={styles.sectionHeader}>No Message Selected Yet</Text>
            <Text style={styles.summaryText}>
              Enter or check a message in the Check tab first to see calm rewrite options here.
            </Text>
            <Pressable
              onPress={() => router.navigate('/')}
              accessibilityRole="button"
              style={styles.rewriteBtn}
            >
              <Text style={styles.rewriteBtnText}>Go to Check Tab →</Text>
            </Pressable>
          </View>
        ) : (
        /* Main container matching Figma Rewrite screen */
        <View style={styles.tealContainer}>
          {/* Top section (replaces top [text]) */}
          <View style={styles.topSection}>
            <View style={styles.topHeaderRow}>
              <Text style={styles.sectionHeader}>Message to Rewrite</Text>
              <View style={styles.headerBadges}>
                {result && (
                  <View style={styles.modeTag}>
                    <Text style={styles.modeTagText}>
                      {result.mode === 'ai' ? 'AI Enhanced' : 'Offline Rewrite'}
                    </Text>
                  </View>
                )}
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
              </View>
            </View>

            <View style={styles.inputRow}>
              <TextInput
                value={inputText}
                onChangeText={(t) => {
                  setInputText(t);
                  if (error && t.trim()) setError(null);
                }}
                placeholder="Type or edit a message to rewrite calmly..."
                placeholderTextColor="#3B5B60"
                multiline
                maxLength={MAX_MESSAGE_LENGTH + 50}
                style={styles.compactInput}
                accessibilityLabel="Message to rewrite"
              />
              <Pressable
                onPress={handleGenerate}
                disabled={loading}
                accessibilityRole="button"
                accessibilityLabel="Rewrite message"
                style={({ pressed }) => [
                  styles.rewriteBtn,
                  pressed && styles.rewriteBtnPressed,
                ]}
              >
                {loading ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <Text style={styles.rewriteBtnText}>Rewrite</Text>
                )}
              </Pressable>
            </View>

            {error && (
              <Text style={styles.errorText} accessibilityRole="alert">
                {error}
              </Text>
            )}
          </View>

          {/* Three mint-green rewrite cards matching Figma */}
          <View style={styles.cardsStack}>
            {result
              ? result.options.map((opt) => {
                  const isCopied = copiedId === opt.id;
                  const optScore = analyzeMessage(opt.text);
                  return (
                    <View key={opt.id} style={styles.mintCard}>
                      <View style={styles.mintCardHeader}>
                        <View style={styles.toneRow}>
                          <Text style={styles.toneLabel}>{opt.toneLabel}</Text>
                          <View style={styles.safeBadge}>
                            <Text style={styles.safeBadgeText}>
                              {optScore.level} • {optScore.score}%
                            </Text>
                          </View>
                        </View>
                        <Pressable
                          onPress={() => handleCopy(opt.id, opt.text)}
                          accessibilityRole="button"
                          accessibilityLabel={`Copy ${opt.toneLabel} rewrite`}
                          style={[styles.copyBtn, isCopied && styles.copyBtnDone]}
                        >
                          <Text style={[styles.copyBtnText, isCopied && styles.copyBtnTextDone]}>
                            {isCopied ? 'Copied!' : 'Copy'}
                          </Text>
                        </Pressable>
                      </View>
                      <Text style={styles.rewrittenText} selectable>
                        {opt.text}
                      </Text>
                    </View>
                  );
                })
              : EMPTY_SLOT_HINTS.map((slot) => (
                  <View key={slot.id} style={styles.mintCard}>
                    <Text style={styles.toneLabel}>{slot.toneLabel}</Text>
                    <Text style={styles.emptySlotHint}>{slot.hint}</Text>
                  </View>
                ))}
          </View>

          {/* Bottom summary section (replaces bottom [text]) */}
          <View style={styles.bottomSummary}>
            <Text style={styles.summaryTitle}>
              {result ? 'What changed' : 'Preserves your meaning'}
            </Text>
            <Text style={styles.summaryText}>
              {result
                ? result.changesSummary
                : 'NEXUS removes harsh wording, shouting caps, and pressure while keeping your real point intact.'}
            </Text>
            {result?.fallbackNote && (
              <Text style={styles.fallbackNote}>{result.fallbackNote}</Text>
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
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 16,
  },
  tealContainer: {
    backgroundColor: COLORS.rewriteContainer,
    borderRadius: RADII.cardLarge,
    padding: 16,
    gap: 12,
  },
  topSection: {
    gap: 8,
  },
  topHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  headerBadges: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  keyChip: {
    backgroundColor: '#E0ECFA',
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 999,
  },
  keyChipText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: COLORS.headerTitle,
  },
  sectionHeader: {
    fontSize: 15,
    fontWeight: '800',
    color: '#0D2F36',
  },
  modeTag: {
    backgroundColor: 'rgba(255,255,255,0.65)',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 999,
  },
  modeTagText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#124650',
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 8,
    backgroundColor: 'rgba(255,255,255,0.72)',
    borderRadius: 16,
    padding: 8,
  },
  compactInput: {
    flex: 1,
    fontSize: 14,
    lineHeight: 19,
    color: COLORS.textPrimary,
    minHeight: 44,
    maxHeight: 96,
    paddingHorizontal: 6,
    paddingVertical: 4,
  },
  rewriteBtn: {
    backgroundColor: '#FACC15',
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 10,
    minWidth: 78,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rewriteBtnPressed: {
    backgroundColor: '#EAB308',
  },
  rewriteBtnText: {
    color: '#1A0A0A',
    fontSize: 13,
    fontWeight: '800',
  },
  errorText: {
    color: COLORS.errorText,
    fontSize: 12.5,
    fontWeight: '700',
  },
  cardsStack: {
    gap: 12,
  },
  mintCard: {
    backgroundColor: COLORS.rewriteCard,
    borderRadius: 18,
    padding: 14,
    gap: 6,
  },
  mintCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  toneLabel: {
    fontSize: 12.5,
    fontWeight: '800',
    color: '#FACC15',
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  toneRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  safeBadge: {
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
  },
  safeBadgeText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#15803D',
  },
  copyBtn: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 999,
  },
  copyBtnDone: {
    backgroundColor: COLORS.primaryTealButton,
  },
  copyBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.primaryTealButton,
  },
  copyBtnTextDone: {
    color: '#FFFFFF',
  },
  rewrittenText: {
    fontSize: 14.5,
    lineHeight: 20,
    color: '#FFFFFF',
    fontWeight: '500',
  },
  emptySlotHint: {
    fontSize: 13.5,
    lineHeight: 19,
    color: '#FDE68A',
  },
  bottomSummary: {
    paddingTop: 2,
    gap: 2,
  },
  summaryTitle: {
    fontSize: 13.5,
    fontWeight: '800',
    color: '#FACC15',
  },
  summaryText: {
    fontSize: 13,
    lineHeight: 18,
    color: '#FFFFFF',
    fontWeight: '500',
  },
  fallbackNote: {
    fontSize: 12,
    color: '#7C2D12',
    fontWeight: '600',
    marginTop: 2,
  },
});
