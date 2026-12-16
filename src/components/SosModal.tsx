import React, { useState } from 'react';
import {
  ActivityIndicator,
  Linking,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { useAppState } from '../context/AppStateContext';
import { LocationSnapshot, triggerEmergencySos } from '../services/familyService';
import { COLORS, RADII } from '../theme/tokens';

interface SosModalProps {
  visible: boolean;
  onClose: () => void;
  onOpenAccount: () => void;
}

export function SosModal({ visible, onClose, onOpenAccount }: SosModalProps) {
  const {
    userProfile,
    familyTrustedContacts,
    trustedContact,
    isOnline,
    refreshFamilyData,
  } = useAppState();

  const [note, setNote] = useState('Emergency SOS — Please check on me immediately.');
  const [sending, setSending] = useState(false);
  const [locationResult, setLocationResult] = useState<LocationSnapshot | null>(null);
  const [savedToSupabase, setSavedToSupabase] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const isChildAccount = userProfile?.role === 'child';

  // Trusted contact list: Child sees ONLY parent-approved contacts from Supabase
  const contactOptions = [
    ...familyTrustedContacts.map((c) => ({
      id: c.id,
      name: c.name,
      phone: c.phone,
    })),
    ...(!isChildAccount && trustedContact.phone.trim()
      ? [
          {
            id: 'local-trusted',
            name: trustedContact.name.trim() || 'Local Trusted Contact',
            phone: trustedContact.phone.trim(),
          },
        ]
      : []),
  ];

  const buildSosShareText = () => {
    const base = note.trim() || 'Emergency SOS — Please check on me immediately.';
    if (locationResult?.status === 'captured' && locationResult.mapsUrl) {
      return `${base}\nMy current location: ${locationResult.mapsUrl}`;
    }
    return base;
  };

  const handleSendSos = async () => {
    setSending(true);
    setStatusMessage(null);
    setSavedToSupabase(false);
    try {
      const res = await triggerEmergencySos({
        senderId: userProfile?.id ?? null,
        senderName: userProfile?.displayName,
        message: note,
        isOnline,
      });
      setLocationResult(res.location);
      setSavedToSupabase(res.savedToSupabase);
      if (res.savedToSupabase) {
        setStatusMessage(
          'SOS alert and GPS location saved to Supabase for your linked parent.'
        );
        await refreshFamilyData();
      } else if (res.errorNote) {
        setStatusMessage(res.errorNote);
      }
    } finally {
      setSending(false);
    }
  };

  const handleOpenSms = async (phone: string) => {
    const cleanPhone = phone.replace(/[^\d+]/g, '');
    if (!cleanPhone) return;
    const sep = Platform.OS === 'ios' ? '&' : '?';
    const url = `sms:${cleanPhone}${sep}body=${encodeURIComponent(buildSosShareText())}`;
    try {
      const ok = await Linking.canOpenURL(url);
      if (!ok) {
        setStatusMessage('SMS app is not available on this device/browser. Copy the SOS text instead.');
        return;
      }
      await Linking.openURL(url);
    } catch {
      setStatusMessage('Could not open SMS app. Copy the SOS text instead.');
    }
  };

  const handleCall = async (phone: string) => {
    const cleanPhone = phone.replace(/[^\d+]/g, '');
    if (!cleanPhone) return;
    const url = `tel:${cleanPhone}`;
    try {
      const ok = await Linking.canOpenURL(url);
      if (!ok) {
        setStatusMessage('Phone dialer is not available on this device/browser.');
        return;
      }
      await Linking.openURL(url);
    } catch {
      setStatusMessage('Could not open phone dialer.');
    }
  };

  const handleCopySos = async () => {
    await Clipboard.setStringAsync(buildSosShareText());
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={styles.card}>
          <View style={styles.headerRow}>
            <Text style={styles.title}>Emergency SOS</Text>
            <Pressable
              onPress={onClose}
              accessibilityRole="button"
              accessibilityLabel="Close SOS modal"
              style={styles.closeBtn}
            >
              <Text style={styles.closeBtnText}>Close</Text>
            </Pressable>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollBody}>
            <Text style={styles.subtitle}>
              Captures your real GPS location and sends an alert to your linked parent in Supabase, plus lets you text or call your trusted numbers.
            </Text>

            {!userProfile && (
              <Pressable
                onPress={() => {
                  onClose();
                  onOpenAccount();
                }}
                style={styles.accountPrompt}
              >
                <Text style={styles.accountPromptText}>
                  Not signed in — Tap to sign in or link a Parent/Child account →
                </Text>
              </Pressable>
            )}

            <Text style={styles.label}>SOS Message</Text>
            <TextInput
              value={note}
              onChangeText={setNote}
              multiline
              style={styles.input}
              accessibilityLabel="SOS alert message"
            />

            <Pressable
              onPress={handleSendSos}
              disabled={sending}
              accessibilityRole="button"
              accessibilityLabel="Send Emergency SOS"
              style={({ pressed }) => [
                styles.sosButton,
                pressed && styles.sosButtonPressed,
              ]}
            >
              {sending ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <Text style={styles.sosButtonText}>SEND EMERGENCY SOS</Text>
              )}
            </Pressable>

            {locationResult && (
              <View style={styles.resultBox}>
                <Text style={styles.resultHeading}>
                  {savedToSupabase ? 'SOS Logged to Family Feed ✓' : 'GPS Location Check'}
                </Text>
                {locationResult.status === 'captured' && locationResult.mapsUrl ? (
                  <>
                    <Text style={styles.coordText}>
                      Coordinates: {locationResult.latitude?.toFixed(5)},{' '}
                      {locationResult.longitude?.toFixed(5)}
                    </Text>
                    <Pressable
                      onPress={() => Linking.openURL(locationResult.mapsUrl!)}
                      style={styles.mapLinkBtn}
                    >
                      <Text style={styles.mapLinkText}>Open Google Maps Pin</Text>
                    </Pressable>
                  </>
                ) : (
                  <Text style={styles.warnText}>
                    Location unavailable: {locationResult.reason || 'Permission not granted'}
                  </Text>
                )}
              </View>
            )}

            {statusMessage && (
              <View style={styles.statusBanner}>
                <Text style={styles.statusText}>{statusMessage}</Text>
              </View>
            )}

            <View style={styles.trustedSection}>
              <Text style={styles.label}>Notify Trusted Contacts Directly</Text>
              {contactOptions.length > 0 ? (
                contactOptions.map((c) => (
                  <View key={c.id} style={styles.contactRow}>
                    <View style={styles.flex1}>
                      <Text style={styles.contactName}>{c.name}</Text>
                      <Text style={styles.contactPhone}>{c.phone}</Text>
                    </View>
                    <Pressable
                      onPress={() => handleOpenSms(c.phone)}
                      style={styles.smsBtn}
                    >
                      <Text style={styles.smsBtnText}>Text SOS</Text>
                    </Pressable>
                    <Pressable
                      onPress={() => handleCall(c.phone)}
                      style={styles.callBtn}
                    >
                      <Text style={styles.callBtnText}>Call</Text>
                    </Pressable>
                  </View>
                ))
              ) : (
                <Text style={styles.mutedText}>
                  No trusted numbers found yet. Add trusted numbers inside your Family Account or Support settings.
                </Text>
              )}

              <Pressable onPress={handleCopySos} style={styles.copyBtn}>
                <Text style={styles.copyBtnText}>
                  {copied ? 'Copied SOS + Location!' : 'Copy SOS Message & Location'}
                </Text>
              </Pressable>
            </View>

            <Text style={styles.honestyNote}>
              If you are in immediate physical danger, call your local emergency services (e.g., 911 / 112) directly. NEXUS does not automatically dial emergency services.
            </Text>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.58)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  card: {
    width: '100%',
    maxWidth: 420,
    maxHeight: '90%',
    backgroundColor: '#5C1C1C',
    borderWidth: 1.5,
    borderColor: '#7D2929',
    borderRadius: RADII.cardLarge,
    padding: 18,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  title: {
    fontSize: 19,
    fontWeight: '800',
    color: '#B91C1C',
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
  scrollBody: {
    gap: 10,
    paddingBottom: 6,
  },
  subtitle: {
    fontSize: 13,
    lineHeight: 18,
    color: COLORS.textMuted,
  },
  accountPrompt: {
    backgroundColor: '#E0ECFA',
    borderRadius: 12,
    padding: 10,
  },
  accountPromptText: {
    color: COLORS.headerTitle,
    fontSize: 12.5,
    fontWeight: '700',
  },
  label: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.textSecondary,
  },
  input: {
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 12,
    padding: 10,
    fontSize: 14,
    color: COLORS.textPrimary,
    minHeight: 62,
    textAlignVertical: 'top',
  },
  sosButton: {
    backgroundColor: '#DC2626',
    borderRadius: 999,
    paddingVertical: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sosButtonPressed: {
    backgroundColor: '#B91C1C',
  },
  sosButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  resultBox: {
    backgroundColor: '#FEF2F2',
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: '#FECACA',
    gap: 6,
  },
  resultHeading: {
    fontSize: 14,
    fontWeight: '800',
    color: '#991B1B',
  },
  coordText: {
    fontSize: 13,
    color: COLORS.textPrimary,
    fontWeight: '600',
  },
  mapLinkBtn: {
    alignSelf: 'flex-start',
    backgroundColor: COLORS.primaryTealButton,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
  },
  mapLinkText: {
    color: '#FFFFFF',
    fontSize: 12.5,
    fontWeight: '700',
  },
  warnText: {
    fontSize: 12.5,
    color: '#92400E',
    fontWeight: '600',
  },
  statusBanner: {
    backgroundColor: '#E0F2FE',
    borderRadius: 12,
    padding: 10,
  },
  statusText: {
    fontSize: 12.5,
    color: '#0C4A6E',
    fontWeight: '600',
  },
  trustedSection: {
    gap: 8,
    marginTop: 4,
  },
  contactRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    padding: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  flex1: {
    flex: 1,
  },
  contactName: {
    fontSize: 13.5,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  contactPhone: {
    fontSize: 12,
    color: COLORS.textMuted,
  },
  smsBtn: {
    backgroundColor: '#DC2626',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
  },
  smsBtnText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  callBtn: {
    backgroundColor: COLORS.primaryTealButton,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
  },
  callBtnText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  mutedText: {
    fontSize: 12.5,
    color: COLORS.textMuted,
  },
  copyBtn: {
    backgroundColor: '#E2E8F0',
    borderRadius: 999,
    paddingVertical: 10,
    alignItems: 'center',
  },
  copyBtnText: {
    color: COLORS.textPrimary,
    fontSize: 13,
    fontWeight: '700',
  },
  honestyNote: {
    fontSize: 11.5,
    lineHeight: 16,
    color: COLORS.textMuted,
    fontStyle: 'italic',
  },
});
