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
import { RobotAvatar } from '../components/RobotAvatar';
import { SpeechBubble } from '../components/SpeechBubble';
import { BreathingModal } from '../components/BreathingModal';
import { GroundingModal } from '../components/GroundingModal';
import { TrustedSupportModal } from '../components/TrustedSupportModal';
import { ApiKeyModal } from '../components/ApiKeyModal';
import {
  ChatTurn,
  SupportActionHint,
  getSupportBotReply,
} from '../services/supportChatbot';
import { COLORS, RADII } from '../theme/tokens';

const QUICK_PROMPTS = ['Feeling anxious', 'Got a harsh text', 'Need grounding'];
const MOOD_OPTIONS = [
  { label: 'Calm', prompt: 'I am feeling calm right now and just checking in.' },
  { label: 'Stressed', prompt: 'I feel stressed and could use a quick grounding tip.' },
  { label: 'Overwhelmed', prompt: 'I feel overwhelmed and anxious right now.' },
  { label: 'Unsafe', prompt: 'I feel unsafe and need help contacting someone I trust.' },
];

export default function SupportScreen() {
  const router = useRouter();
  const { chatbotConfig, isOnline } = useAppState();

  const [chatInput, setChatInput] = useState('');
  const [history, setHistory] = useState<ChatTurn[]>([]);
  const [botText, setBotText] = useState(
    "Hi, I'm NEXUS. You're safe to pause here — tell me what's on your mind, or try a calming breathing exercise below."
  );
  const [botMode, setBotMode] = useState<'offline' | 'ai'>('offline');
  const [suggestedAction, setSuggestedAction] = useState<SupportActionHint>(null);
  const [statusNote, setStatusNote] = useState<string | null>(null);
  const [sending, setSending] = useState(false);

  const [breathingOpen, setBreathingOpen] = useState(false);
  const [groundingOpen, setGroundingOpen] = useState(false);
  const [trustedOpen, setTrustedOpen] = useState(false);
  const [apiKeyOpen, setApiKeyOpen] = useState(false);

  const sendMessage = async (overrideText?: string) => {
    const message = (overrideText ?? chatInput).trim();
    if (!message) {
      setStatusNote('Type a short note or tap one of the quick prompts below.');
      return;
    }

    setStatusNote(null);
    setSending(true);
    if (!overrideText) setChatInput('');

    const nextHistory: ChatTurn[] = [...history, { role: 'user', text: message }];
    try {
      const reply = await getSupportBotReply(message, history, chatbotConfig, isOnline);
      setBotText(reply.text);
      setBotMode(reply.mode);
      setSuggestedAction(reply.suggestedAction);
      setStatusNote(reply.errorNote ?? null);
      setHistory([...nextHistory, { role: 'assistant', text: reply.text }]);
    } finally {
      setSending(false);
    }
  };

  const handleSuggestedAction = () => {
    if (suggestedAction === 'breathing') setBreathingOpen(true);
    else if (suggestedAction === 'trusted') setTrustedOpen(true);
    else if (suggestedAction === 'check') router.navigate('/');
  };

  const hasApiKey =
    chatbotConfig.provider !== 'offline' && chatbotConfig.apiKey.trim().length > 0;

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
        {/* Robot + Comic Speech Bubble matching Figma Support layout */}
        <View style={styles.botRow}>
          <View style={styles.robotWrap}>
            <RobotAvatar size={54} />
          </View>
          <SpeechBubble>
            <View style={styles.bubbleMetaRow}>
              <Text style={styles.modeLabel}>
                {botMode === 'ai' && hasApiKey ? 'AI Companion' : 'Offline Companion'}
              </Text>
              <Pressable
                onPress={() => setApiKeyOpen(true)}
                accessibilityRole="button"
                accessibilityLabel="Configure chatbot API key"
                style={styles.keyChip}
              >
                <Text style={styles.keyChipText}>
                  {hasApiKey ? 'API Key ✓' : 'Add API Key'}
                </Text>
              </Pressable>
            </View>

            {sending ? (
              <View style={styles.loadingRow}>
                <ActivityIndicator size="small" color={COLORS.robotBlue} />
                <Text style={styles.loadingText}>Thinking...</Text>
              </View>
            ) : (
              <Text style={styles.botMessage}>{botText}</Text>
            )}

            {suggestedAction && !sending && (
              <Pressable onPress={handleSuggestedAction} style={styles.suggestionBtn}>
                <Text style={styles.suggestionBtnText}>
                  {suggestedAction === 'breathing'
                    ? 'Start Breathing Exercise →'
                    : suggestedAction === 'trusted'
                      ? 'Open Trusted Support →'
                      : 'Go to Message Check →'}
                </Text>
              </Pressable>
            )}
          </SpeechBubble>
        </View>

        {/* Teal Pill: Breathing Exercise */}
        <Pressable
          onPress={() => setBreathingOpen(true)}
          accessibilityRole="button"
          accessibilityLabel="Breathing Exercise"
          style={({ pressed }) => [
            styles.breathingPill,
            pressed && styles.pillPressed,
          ]}
        >
          <Text style={styles.pillTitle}>Breathing Exercise</Text>
        </Pressable>

        {/* Grounding 5-4-3-2-1 Pill */}
        <Pressable
          onPress={() => setGroundingOpen(true)}
          accessibilityRole="button"
          accessibilityLabel="5-4-3-2-1 Grounding"
          style={({ pressed }) => [
            styles.groundingPill,
            pressed && styles.pillPressed,
          ]}
        >
          <Text style={styles.pillTitle}>5-4-3-2-1 Grounding</Text>
        </Pressable>

        {/* Mint Pill: Talk To Someone I Trust */}
        <Pressable
          onPress={() => setTrustedOpen(true)}
          accessibilityRole="button"
          accessibilityLabel="Talk To Someone I Trust"
          style={({ pressed }) => [
            styles.trustedPill,
            pressed && styles.pillPressed,
          ]}
        >
          <Text style={styles.pillTitle}>Talk To Someone I Trust</Text>
        </Pressable>

        {/* Bottom Warm Yellow Card (replaces [Text]) — interactive chatbot input & grounding */}
        <View style={styles.yellowCard}>
          <Text style={styles.yellowHeading}>How are you feeling?</Text>
          <View style={styles.quickPromptsRow}>
            {MOOD_OPTIONS.map((mood) => (
              <Pressable
                key={mood.label}
                onPress={() => sendMessage(mood.prompt)}
                style={styles.moodChip}
              >
                <Text style={styles.quickChipText}>{mood.label}</Text>
              </Pressable>
            ))}
          </View>

          <Text style={styles.yellowHeading}>Chat with NEXUS Support</Text>
          <View style={styles.quickPromptsRow}>
            {QUICK_PROMPTS.map((prompt) => (
              <Pressable
                key={prompt}
                onPress={() => sendMessage(prompt)}
                style={styles.quickChip}
              >
                <Text style={styles.quickChipText}>{prompt}</Text>
              </Pressable>
            ))}
          </View>

          <View style={styles.chatInputRow}>
            <TextInput
              value={chatInput}
              onChangeText={(t) => {
                setChatInput(t);
                if (statusNote) setStatusNote(null);
              }}
              placeholder="Share what's happening..."
              placeholderTextColor="#FCA5A5"
              style={styles.chatInput}
              onSubmitEditing={() => sendMessage()}
              returnKeyType="send"
              accessibilityLabel="Message support chatbot"
            />
            <Pressable
              onPress={() => sendMessage()}
              disabled={sending}
              style={styles.sendBtn}
              accessibilityRole="button"
              accessibilityLabel="Send message to support chatbot"
            >
              <Text style={styles.sendBtnText}>Send</Text>
            </Pressable>
          </View>

          {statusNote && <Text style={styles.statusNote}>{statusNote}</Text>}
        </View>
      </ScrollView>

      <BreathingModal visible={breathingOpen} onClose={() => setBreathingOpen(false)} />
      <GroundingModal visible={groundingOpen} onClose={() => setGroundingOpen(false)} />
      <TrustedSupportModal visible={trustedOpen} onClose={() => setTrustedOpen(false)} />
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
    paddingTop: 8,
    paddingBottom: 16,
    gap: 14,
  },
  botRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 8,
  },
  robotWrap: {
    paddingBottom: 6,
  },
  bubbleMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  modeLabel: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.robotBlue,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  keyChip: {
    backgroundColor: '#421010',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
  },
  keyChipText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#FACC15',
  },
  loadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 8,
  },
  loadingText: {
    fontSize: 13.5,
    color: COLORS.textMuted,
  },
  botMessage: {
    fontSize: 14,
    lineHeight: 20,
    color: COLORS.textPrimary,
    fontWeight: '500',
  },
  suggestionBtn: {
    alignSelf: 'flex-start',
    marginTop: 8,
    backgroundColor: '#421010',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  suggestionBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FACC15',
  },
  breathingPill: {
    backgroundColor: COLORS.breathingPill,
    borderRadius: RADII.buttonPill,
    paddingVertical: 15,
    paddingHorizontal: 20,
    alignItems: 'center',
  },
  groundingPill: {
    backgroundColor: '#C2DCFE',
    borderRadius: RADII.buttonPill,
    paddingVertical: 14,
    paddingHorizontal: 20,
    alignItems: 'center',
  },
  trustedPill: {
    backgroundColor: COLORS.trustedPill,
    borderRadius: RADII.buttonPill,
    paddingVertical: 15,
    paddingHorizontal: 20,
    alignItems: 'center',
  },
  pillPressed: {
    opacity: 0.85,
  },
  pillTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#FACC15',
    letterSpacing: 0.2,
  },
  yellowCard: {
    backgroundColor: COLORS.supportYellowCard,
    borderRadius: RADII.cardLarge,
    padding: 16,
    gap: 10,
    marginHorizontal: 6,
  },
  yellowHeading: {
    fontSize: 14,
    fontWeight: '800',
    color: '#FACC15',
  },
  quickPromptsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  quickChip: {
    backgroundColor: '#421010',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  moodChip: {
    backgroundColor: '#421010',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#FACC15',
  },
  quickChipText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FACC15',
  },
  chatInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  chatInput: {
    flex: 1,
    backgroundColor: '#421010',
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 9,
    fontSize: 14,
    color: '#FFFFFF',
  },
  sendBtn: {
    backgroundColor: '#FACC15',
    borderRadius: 999,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  sendBtnText: {
    color: '#1A0A0A',
    fontSize: 13.5,
    fontWeight: '800',
  },
  statusNote: {
    fontSize: 12,
    color: '#FDE68A',
    fontWeight: '600',
  },
});
