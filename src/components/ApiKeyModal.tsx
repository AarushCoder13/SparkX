import React, { useEffect, useState } from 'react';
import {
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useAppState } from '../context/AppStateContext';
import { ChatbotProvider } from '../services/storage';
import { COLORS, RADII } from '../theme/tokens';

interface ApiKeyModalProps {
  visible: boolean;
  onClose: () => void;
}

const PROVIDERS: Array<{ id: ChatbotProvider; label: string; hint: string }> = [
  { id: 'offline', label: 'Offline (Default)', hint: 'Works 100% locally with no API key or internet.' },
  { id: 'gemini', label: 'Google Gemini', hint: 'Uses Gemini 2.5 Flash via generativelanguage.googleapis.com.' },
  { id: 'openai', label: 'OpenAI', hint: 'Uses gpt-4o-mini via api.openai.com.' },
];

export function ApiKeyModal({ visible, onClose }: ApiKeyModalProps) {
  const { chatbotConfig, updateChatbotConfig } = useAppState();
  const [provider, setProvider] = useState<ChatbotProvider>(chatbotConfig.provider);
  const [apiKey, setApiKey] = useState(chatbotConfig.apiKey);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (visible) {
      setProvider(chatbotConfig.provider);
      setApiKey(chatbotConfig.apiKey);
      setError(null);
    }
  }, [visible, chatbotConfig]);

  const handleSave = async () => {
    if (provider !== 'offline' && !apiKey.trim()) {
      setError('Enter an API key or switch back to Offline (Default).');
      return;
    }
    await updateChatbotConfig({
      provider,
      apiKey: provider === 'offline' ? '' : apiKey.trim(),
      openaiModel: 'gpt-4o-mini',
    });
    onClose();
  };

  const activeHint = PROVIDERS.find((p) => p.id === provider)?.hint ?? '';

  return (
    <Modal visible={visible} animationType="fade" transparent onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={styles.card}>
          <View style={styles.headerRow}>
            <Text style={styles.title}>AI & API Key Settings</Text>
            <Pressable
              onPress={onClose}
              accessibilityRole="button"
              accessibilityLabel="Close API key settings"
              style={styles.closeBtn}
            >
              <Text style={styles.closeBtnText}>Close</Text>
            </Pressable>
          </View>

          <Text style={styles.subtitle}>
            NEXUS works offline out of the box. Optionally add your own API key to power AI responses in Support, Check, and Rewrite when online.
          </Text>

          <View style={styles.providerRow}>
            {PROVIDERS.map((p) => {
              const active = provider === p.id;
              return (
                <Pressable
                  key={p.id}
                  onPress={() => {
                    setProvider(p.id);
                    setError(null);
                  }}
                  style={[styles.providerChip, active && styles.providerChipActive]}
                >
                  <Text style={[styles.providerText, active && styles.providerTextActive]}>
                    {p.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <Text style={styles.hintText}>{activeHint}</Text>

          {provider !== 'offline' && (
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>
                {provider === 'gemini' ? 'Gemini API Key' : 'OpenAI API Key'}
              </Text>
              <TextInput
                value={apiKey}
                onChangeText={(t) => {
                  setApiKey(t);
                  if (error) setError(null);
                }}
                placeholder={provider === 'gemini' ? 'AIza...' : 'sk-...'}
                placeholderTextColor="#94A3B8"
                autoCapitalize="none"
                autoCorrect={false}
                secureTextEntry
                style={styles.input}
              />
            </View>
          )}

          {error && <Text style={styles.errorText}>{error}</Text>}

          <View style={styles.footerRow}>
            {apiKey.trim().length > 0 && (
              <Pressable
                onPress={async () => {
                  setProvider('offline');
                  setApiKey('');
                  await updateChatbotConfig({ provider: 'offline', apiKey: '' });
                  onClose();
                }}
                style={styles.clearBtn}
              >
                <Text style={styles.clearBtnText}>Remove Key</Text>
              </Pressable>
            )}
            <Pressable onPress={handleSave} style={styles.saveBtn}>
              <Text style={styles.saveBtnText}>Save Mode</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 18,
  },
  card: {
    width: '100%',
    maxWidth: 400,
    backgroundColor: '#5C1C1C',
    borderWidth: 1.5,
    borderColor: '#7D2929',
    borderRadius: RADII.cardLarge,
    padding: 18,
    gap: 12,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    fontSize: 17,
    fontWeight: '800',
    color: COLORS.headerTitle,
  },
  closeBtn: {
    backgroundColor: '#421010',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
  },
  closeBtnText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
  subtitle: {
    fontSize: 13,
    lineHeight: 18,
    color: COLORS.textMuted,
  },
  providerRow: {
    flexDirection: 'row',
    gap: 6,
  },
  providerChip: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 6,
    borderRadius: 12,
    backgroundColor: '#421010',
    alignItems: 'center',
  },
  providerChipActive: {
    backgroundColor: '#FACC15',
  },
  providerText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#FFFFFF',
    textAlign: 'center',
  },
  providerTextActive: {
    color: '#1A0A0A',
  },
  hintText: {
    fontSize: 12.5,
    color: '#FDE68A',
    backgroundColor: '#421010',
    padding: 10,
    borderRadius: 10,
  },
  inputGroup: {
    gap: 4,
  },
  inputLabel: {
    fontSize: 12.5,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  input: {
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontSize: 14,
    color: COLORS.textPrimary,
  },
  errorText: {
    fontSize: 12.5,
    color: COLORS.errorText,
    fontWeight: '700',
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 8,
    marginTop: 4,
  },
  clearBtn: {
    backgroundColor: '#FEE2E2',
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  clearBtnText: {
    color: COLORS.errorText,
    fontSize: 13,
    fontWeight: '700',
  },
  saveBtn: {
    backgroundColor: COLORS.primaryTealButton,
    borderRadius: 999,
    paddingHorizontal: 18,
    paddingVertical: 10,
  },
  saveBtnText: {
    color: '#FFFFFF',
    fontSize: 13.5,
    fontWeight: '700',
  },
});
