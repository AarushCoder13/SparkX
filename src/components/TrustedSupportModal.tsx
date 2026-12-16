import React, { useEffect, useState } from 'react';
import {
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
import { COLORS, RADII } from '../theme/tokens';

interface TrustedSupportModalProps {
  visible: boolean;
  onClose: () => void;
}

const OUTREACH_TEMPLATES = [
  "Hey, I'm having a rough moment and could use someone I trust to talk with. Are you free for a quick call or text?",
  "Hi, I received a stressful message and want a calm second opinion before I reply. Do you have a few minutes?",
];

export function TrustedSupportModal({ visible, onClose }: TrustedSupportModalProps) {
  const {
    trustedContact,
    updateTrustedContact,
    userProfile,
    familyTrustedContacts,
  } = useAppState();
  const isChildAccount = userProfile?.role === 'child';
  const [name, setName] = useState(trustedContact.name);
  const [phone, setPhone] = useState(trustedContact.phone);
  const [email, setEmail] = useState(trustedContact.email);
  const [outreachText, setOutreachText] = useState(OUTREACH_TEMPLATES[0]);
  const [statusNote, setStatusNote] = useState<string | null>(null);

  useEffect(() => {
    if (visible) {
      setName(trustedContact.name);
      setPhone(trustedContact.phone);
      setEmail(trustedContact.email);
      setStatusNote(null);
    }
  }, [visible, trustedContact]);

  const handleSaveContact = async () => {
    await updateTrustedContact({
      name: name.trim(),
      phone: phone.trim(),
      email: email.trim(),
    });
    setStatusNote('Trusted contact saved locally on this device.');
  };

  const openExternal = async (url: string, fallbackMessage: string) => {
    try {
      const supported = await Linking.canOpenURL(url);
      if (!supported) {
        setStatusNote(fallbackMessage);
        return;
      }
      await Linking.openURL(url);
      setStatusNote('Opened your device app — NEXUS never sends messages automatically.');
    } catch {
      setStatusNote(fallbackMessage);
    }
  };

  const handleCall = () => {
    const cleanPhone = phone.replace(/[^\d+]/g, '');
    if (!cleanPhone) {
      setStatusNote('Enter a phone number first to open your phone dialer.');
      return;
    }
    openExternal(
      `tel:${cleanPhone}`,
      'Phone dialing is not available on this device/browser. Copy the number or message instead.'
    );
  };

  const handleSms = () => {
    const cleanPhone = phone.replace(/[^\d+]/g, '');
    if (!cleanPhone) {
      setStatusNote('Enter a phone number first to open your messaging app.');
      return;
    }
    const separator = Platform.OS === 'ios' ? '&' : '?';
    openExternal(
      `sms:${cleanPhone}${separator}body=${encodeURIComponent(outreachText)}`,
      'SMS app is unavailable here. Use "Copy Message" to paste it into your preferred chat app.'
    );
  };

  const handleEmail = () => {
    const cleanEmail = email.trim();
    if (!cleanEmail) {
      setStatusNote('Enter an email address first to open your email app.');
      return;
    }
    openExternal(
      `mailto:${encodeURIComponent(cleanEmail)}?subject=${encodeURIComponent(
        'Checking in — could we talk?'
      )}&body=${encodeURIComponent(outreachText)}`,
      'Email app is unavailable here. Use "Copy Message" instead.'
    );
  };

  const handleCopyMessage = async () => {
    await Clipboard.setStringAsync(outreachText);
    setStatusNote('Outreach message copied to clipboard.');
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={styles.card}>
          <View style={styles.headerRow}>
            <Text style={styles.title}>Talk To Someone I Trust</Text>
            <Pressable
              onPress={onClose}
              accessibilityRole="button"
              accessibilityLabel="Close trusted support"
              style={styles.closeBtn}
            >
              <Text style={styles.closeBtnText}>Close</Text>
            </Pressable>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollBody}>
            {familyTrustedContacts.length > 0 && (
              <View style={styles.familyBox}>
                <Text style={styles.sectionLabel}>
                  {isChildAccount
                    ? 'Parent-Approved Trusted Numbers (Safe Mode)'
                    : 'Your Family Trusted Numbers'}
                </Text>
                {familyTrustedContacts.map((fc) => {
                  const cleanPhone = fc.phone.replace(/[^\d+]/g, '');
                  const sep = Platform.OS === 'ios' ? '&' : '?';
                  return (
                    <View key={fc.id} style={styles.familyRow}>
                      <View style={styles.familyMeta}>
                        <Text style={styles.familyName}>{fc.name}</Text>
                        <Text style={styles.familySub}>
                          {fc.phone} • {fc.relationship}
                        </Text>
                      </View>
                      {cleanPhone ? (
                        <View style={styles.familyBtns}>
                          <Pressable
                            onPress={() =>
                              openExternal(
                                `tel:${cleanPhone}`,
                                'Phone dialing is not available on this device/browser.'
                              )
                            }
                            style={styles.miniActionBtn}
                          >
                            <Text style={styles.miniActionText}>Call</Text>
                          </Pressable>
                          <Pressable
                            onPress={() =>
                              openExternal(
                                `sms:${cleanPhone}${sep}body=${encodeURIComponent(outreachText)}`,
                                'SMS app is unavailable here. Use "Copy Message" below.'
                              )
                            }
                            style={styles.miniActionBtn}
                          >
                            <Text style={styles.miniActionText}>Text</Text>
                          </Pressable>
                        </View>
                      ) : null}
                    </View>
                  );
                })}
              </View>
            )}

            {isChildAccount ? (
              <View style={styles.childNoticeBox}>
                <Text style={styles.childNoticeTitle}>Child Protected Contacts</Text>
                <Text style={styles.childNoticeBody}>
                  {familyTrustedContacts.length > 0
                    ? 'In Child mode, you can only call or text the parent-approved numbers listed above.'
                    : 'No parent-approved trusted numbers are linked yet. Ask your parent to link accounts using your Unique Pairing ID and add trusted numbers.'}
                </Text>
              </View>
            ) : (
              <>
                <Text style={styles.sectionLabel}>Your Trusted Person (stored locally only)</Text>

                <TextInput
                  value={name}
                  onChangeText={setName}
                  placeholder="Name (e.g., Alex, Mom, Counselor)"
                  placeholderTextColor="#64748B"
                  style={styles.input}
                />
                <TextInput
                  value={phone}
                  onChangeText={setPhone}
                  placeholder="Phone number (optional)"
                  placeholderTextColor="#64748B"
                  keyboardType="phone-pad"
                  style={styles.input}
                />
                <TextInput
                  value={email}
                  onChangeText={setEmail}
                  placeholder="Email address (optional)"
                  placeholderTextColor="#64748B"
                  keyboardType="email-address"
                  autoCapitalize="none"
                  style={styles.input}
                />

                <Pressable onPress={handleSaveContact} style={styles.saveBtn}>
                  <Text style={styles.saveBtnText}>Save Trusted Contact</Text>
                </Pressable>
              </>
            )}

            <Text style={styles.sectionLabel}>Prepare Your Message</Text>
            <View style={styles.templateRow}>
              {OUTREACH_TEMPLATES.map((tpl, idx) => (
                <Pressable
                  key={idx}
                  onPress={() => setOutreachText(tpl)}
                  style={styles.templateChip}
                >
                  <Text style={styles.templateChipText}>Template {idx + 1}</Text>
                </Pressable>
              ))}
            </View>

            <TextInput
              value={outreachText}
              onChangeText={setOutreachText}
              multiline
              style={[styles.input, styles.textArea]}
              accessibilityLabel="Outreach message draft"
            />

            <View style={styles.actionGrid}>
              {!isChildAccount && (
                <>
                  <Pressable onPress={handleCall} style={styles.actionBtn}>
                    <Text style={styles.actionBtnText}>Open Dialer</Text>
                  </Pressable>
                  <Pressable onPress={handleSms} style={styles.actionBtn}>
                    <Text style={styles.actionBtnText}>Open SMS</Text>
                  </Pressable>
                  <Pressable onPress={handleEmail} style={styles.actionBtn}>
                    <Text style={styles.actionBtnText}>Open Email</Text>
                  </Pressable>
                </>
              )}
              <Pressable onPress={handleCopyMessage} style={styles.copyActionBtn}>
                <Text style={styles.copyActionText}>Copy Message</Text>
              </Pressable>
            </View>

            {statusNote && (
              <View style={styles.statusBox}>
                <Text style={styles.statusText}>{statusNote}</Text>
              </View>
            )}

            <View style={styles.helplineBox}>
              <Text style={styles.helplineTitle}>Free Support Resources</Text>
              <Text style={styles.helplineText}>
                • India Childline: Call <Text style={styles.bold}>1098</Text> (24/7 child support)
              </Text>
              <Text style={styles.helplineText}>
                • India Cybercrime: Call <Text style={styles.bold}>1930</Text>
              </Text>
              <Text style={styles.helplineText}>
                • India Tele-MANAS (Mental Health): Call <Text style={styles.bold}>14416</Text>
              </Text>
              <Text style={styles.helplineText}>
                • US & Canada: Call or text <Text style={styles.bold}>988</Text> • Crisis Text Line: Text <Text style={styles.bold}>HOME</Text> to <Text style={styles.bold}>741741</Text>
              </Text>
              <Text style={styles.honestyNote}>
                Note: NEXUS never contacts anyone automatically — tapping an action opens your own device app so you stay in control.
              </Text>
            </View>
          </ScrollView>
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
    padding: 16,
  },
  card: {
    width: '100%',
    maxWidth: 420,
    maxHeight: '88%',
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
    marginBottom: 10,
  },
  title: {
    fontSize: 18,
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
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
  scrollBody: {
    gap: 10,
    paddingBottom: 6,
  },
  sectionLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textSecondary,
    marginTop: 4,
  },
  familyBox: {
    gap: 8,
  },
  familyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F0F9FF',
    borderRadius: 12,
    padding: 10,
    borderWidth: 1,
    borderColor: '#BAE6FD',
    gap: 8,
  },
  familyMeta: {
    flex: 1,
  },
  familyName: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  familySub: {
    fontSize: 12,
    color: COLORS.textMuted,
  },
  familyBtns: {
    flexDirection: 'row',
    gap: 6,
  },
  miniActionBtn: {
    backgroundColor: COLORS.primaryTealButton,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
  },
  miniActionText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  childNoticeBox: {
    backgroundColor: '#ECFDF5',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#A7F3D0',
    gap: 4,
  },
  childNoticeTitle: {
    fontSize: 13.5,
    fontWeight: '800',
    color: '#065F46',
  },
  childNoticeBody: {
    fontSize: 12.5,
    lineHeight: 17,
    color: '#064E3B',
  },
  input: {
    borderWidth: 1,
    borderColor: '#7D2929',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontSize: 14,
    color: '#FFFFFF',
    backgroundColor: '#421010',
  },
  textArea: {
    minHeight: 74,
    textAlignVertical: 'top',
  },
  saveBtn: {
    backgroundColor: '#FACC15',
    borderRadius: 999,
    paddingVertical: 10,
    alignItems: 'center',
  },
  saveBtnText: {
    color: '#1A0A0A',
    fontSize: 13.5,
    fontWeight: '800',
  },
  templateRow: {
    flexDirection: 'row',
    gap: 8,
  },
  templateChip: {
    backgroundColor: '#421010',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  templateChipText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FACC15',
  },
  actionGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  actionBtn: {
    backgroundColor: '#421010',
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 999,
  },
  actionBtnText: {
    color: '#FACC15',
    fontSize: 13,
    fontWeight: '700',
  },
  copyActionBtn: {
    backgroundColor: '#421010',
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 999,
  },
  copyActionText: {
    color: '#FACC15',
    fontSize: 13,
    fontWeight: '700',
  },
  statusBox: {
    backgroundColor: '#E0F2FE',
    borderRadius: 12,
    padding: 10,
  },
  statusText: {
    color: '#0C4A6E',
    fontSize: 13,
    fontWeight: '600',
  },
  helplineBox: {
    backgroundColor: '#FEF9C3',
    borderRadius: 14,
    padding: 12,
    gap: 5,
    marginTop: 4,
  },
  helplineTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#713F12',
  },
  helplineText: {
    fontSize: 12.5,
    lineHeight: 18,
    color: '#422006',
  },
  bold: {
    fontWeight: '800',
  },
  honestyNote: {
    fontSize: 11.5,
    lineHeight: 16,
    color: '#713F12',
    marginTop: 2,
    fontStyle: 'italic',
  },
});
