import React, { useState } from 'react';
import {
  ActivityIndicator,
  Linking,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { useAppState } from '../context/AppStateContext';
import {
  AccountRole,
  acknowledgeSosAlert,
  addFamilyTrustedContact,
  buildGoogleMapsUrl,
  deleteFamilyTrustedContact,
  linkFamilyByCode,
  resolveVideoApproval,
  signInFamilyAccount,
  signOutFamilyAccount,
  signUpFamilyAccount,
  unlinkFamily,
} from '../services/familyService';
import { COLORS, RADII } from '../theme/tokens';

interface FamilyAccountModalProps {
  visible: boolean;
  onClose: () => void;
}

export function FamilyAccountModal({ visible, onClose }: FamilyAccountModalProps) {
  const {
    session,
    userProfile,
    linkedMembers,
    familyTrustedContacts,
    sosAlerts,
    videoApprovals,
    familyLoading,
    refreshFamilyData,
    isOnline,
  } = useAppState();

  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signin');
  const [role, setRole] = useState<AccountRole>('adult');
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const [pairCodeInput, setPairCodeInput] = useState('');
  const [contactName, setContactName] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [contactRelation, setContactRelation] = useState('');

  const [busy, setBusy] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);

  const resetMessages = () => {
    setStatusMsg(null);
    setErrorMsg(null);
  };

  const handleAuthSubmit = async () => {
    resetMessages();
    if (!isOnline) {
      setErrorMsg('You are currently offline. Connect to sign in or register.');
      return;
    }
    if (!email.trim() || !password) {
      setErrorMsg('Please enter both email and password.');
      return;
    }
    if (authMode === 'signup') {
      if (!displayName.trim()) {
        setErrorMsg('Please enter your name.');
        return;
      }
      if (password.length < 6) {
        setErrorMsg('Password must be at least 6 characters.');
        return;
      }
    }

    setBusy(true);
    try {
      if (authMode === 'signup') {
        const res = await signUpFamilyAccount({
          email,
          password,
          displayName,
          role,
        });
        if (res.needsEmailVerification) {
          setStatusMsg(
            'Account created! Check your email to verify your address, then sign in.'
          );
          setAuthMode('signin');
        } else {
          setStatusMsg('Account created and signed in!');
          await refreshFamilyData();
        }
      } else {
        await signInFamilyAccount(email, password);
        setStatusMsg('Signed in successfully.');
        await refreshFamilyData();
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setBusy(false);
    }
  };

  const handleSignOut = async () => {
    resetMessages();
    setBusy(true);
    try {
      await signOutFamilyAccount();
      setStatusMsg('Signed out.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Sign out failed.');
    } finally {
      setBusy(false);
    }
  };

  const handleCopyCode = async () => {
    if (!userProfile?.pairingCode) return;
    await Clipboard.setStringAsync(userProfile.pairingCode);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 1800);
  };

  const handleLinkByCode = async () => {
    resetMessages();
    if (!pairCodeInput.trim()) {
      setErrorMsg('Enter the unique pairing ID from the other account.');
      return;
    }
    setBusy(true);
    try {
      const linked = await linkFamilyByCode(pairCodeInput);
      setPairCodeInput('');
      setStatusMsg(
        `Connected with ${linked.linkedName} (${linked.linkedRole === 'adult' ? 'Adult' : 'Child'})!`
      );
      await refreshFamilyData();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not link account.');
    } finally {
      setBusy(false);
    }
  };

  const handleUnlink = async (linkId: string) => {
    resetMessages();
    setBusy(true);
    try {
      await unlinkFamily(linkId);
      setStatusMsg('Family link removed.');
      await refreshFamilyData();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not remove link.');
    } finally {
      setBusy(false);
    }
  };

  const handleAddTrusted = async () => {
    resetMessages();
    if (!userProfile || userProfile.role !== 'adult') return;
    if (!contactName.trim() || !contactPhone.trim()) {
      setErrorMsg('Enter both a name and phone number.');
      return;
    }
    setBusy(true);
    try {
      await addFamilyTrustedContact({
        parentId: userProfile.id,
        name: contactName,
        phone: contactPhone,
        relationship: contactRelation || 'Trusted Adult',
      });
      setContactName('');
      setContactPhone('');
      setContactRelation('');
      setStatusMsg('Trusted number added for your family.');
      await refreshFamilyData();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not add contact.');
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteTrusted = async (contactId: string) => {
    resetMessages();
    setBusy(true);
    try {
      await deleteFamilyTrustedContact(contactId);
      await refreshFamilyData();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not delete contact.');
    } finally {
      setBusy(false);
    }
  };

  const handleCallOrText = async (url: string, fallback: string) => {
    resetMessages();
    try {
      const ok = await Linking.canOpenURL(url);
      if (!ok) {
        setErrorMsg(fallback);
        return;
      }
      await Linking.openURL(url);
    } catch {
      setErrorMsg(fallback);
    }
  };

  const handleAcknowledge = async (alertId: string) => {
    resetMessages();
    setBusy(true);
    try {
      await acknowledgeSosAlert(alertId);
      await refreshFamilyData();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not acknowledge alert.');
    } finally {
      setBusy(false);
    }
  };

  const handleResolveVideo = async (
    approvalId: string,
    status: 'approved' | 'denied'
  ) => {
    resetMessages();
    setBusy(true);
    try {
      await resolveVideoApproval(approvalId, status);
      await refreshFamilyData();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not update approval.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={styles.card}>
          <View style={styles.headerRow}>
            <Text style={styles.title}>
              {session ? 'Family Safety Account' : 'Parent & Child Login'}
            </Text>
            <Pressable
              onPress={onClose}
              accessibilityRole="button"
              accessibilityLabel="Close account modal"
              style={styles.closeBtn}
            >
              <Text style={styles.closeBtnText}>Close</Text>
            </Pressable>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollBody}>
            {!session || !userProfile ? (
              <View style={styles.authSection}>
                <View style={styles.modeSwitch}>
                  <Pressable
                    onPress={() => {
                      setAuthMode('signin');
                      resetMessages();
                    }}
                    style={[styles.modeBtn, authMode === 'signin' && styles.modeBtnActive]}
                  >
                    <Text style={[styles.modeText, authMode === 'signin' && styles.modeTextActive]}>
                      Sign In
                    </Text>
                  </Pressable>
                  <Pressable
                    onPress={() => {
                      setAuthMode('signup');
                      resetMessages();
                    }}
                    style={[styles.modeBtn, authMode === 'signup' && styles.modeBtnActive]}
                  >
                    <Text style={[styles.modeText, authMode === 'signup' && styles.modeTextActive]}>
                      Create Account
                    </Text>
                  </Pressable>
                </View>

                {authMode === 'signup' && (
                  <>
                    <Text style={styles.label}>Account Type</Text>
                    <View style={styles.roleRow}>
                      <Pressable
                        onPress={() => setRole('adult')}
                        style={[styles.roleChip, role === 'adult' && styles.roleChipActive]}
                      >
                        <Text
                          style={[styles.roleText, role === 'adult' && styles.roleTextActive]}
                        >
                          Adult / Parent
                        </Text>
                      </Pressable>
                      <Pressable
                        onPress={() => setRole('child')}
                        style={[styles.roleChip, role === 'child' && styles.roleChipActive]}
                      >
                        <Text
                          style={[styles.roleText, role === 'child' && styles.roleTextActive]}
                        >
                          Child
                        </Text>
                      </Pressable>
                    </View>

                    <TextInput
                      value={displayName}
                      onChangeText={setDisplayName}
                      placeholder="Your Name"
                      placeholderTextColor="#64748B"
                      style={styles.input}
                    />
                  </>
                )}

                <TextInput
                  value={email}
                  onChangeText={setEmail}
                  placeholder="Email address"
                  placeholderTextColor="#64748B"
                  keyboardType="email-address"
                  autoCapitalize="none"
                  style={styles.input}
                />
                <TextInput
                  value={password}
                  onChangeText={setPassword}
                  placeholder="Password (min 6 characters)"
                  placeholderTextColor="#64748B"
                  secureTextEntry
                  autoCapitalize="none"
                  style={styles.input}
                />

                <Pressable
                  onPress={handleAuthSubmit}
                  disabled={busy}
                  style={styles.primaryBtn}
                  accessibilityRole="button"
                >
                  {busy ? (
                    <ActivityIndicator size="small" color="#FFFFFF" />
                  ) : (
                    <Text style={styles.primaryBtnText}>
                      {authMode === 'signin' ? 'Sign In' : 'Create Account'}
                    </Text>
                  )}
                </Pressable>
              </View>
            ) : (
              <View style={styles.dashboard}>
                {/* Profile & Unique Pairing ID */}
                <View style={styles.profileBox}>
                  <View style={styles.profileTop}>
                    <View>
                      <Text style={styles.profileName}>{userProfile.displayName}</Text>
                      <Text style={styles.profileRole}>
                        {userProfile.role === 'adult'
                          ? 'Adult / Parent Account'
                          : 'Child Protected Account'}
                      </Text>
                    </View>
                    <Pressable onPress={handleSignOut} style={styles.signOutBtn}>
                      <Text style={styles.signOutText}>Sign Out</Text>
                    </Pressable>
                  </View>

                  <View style={styles.codeBox}>
                    <View>
                      <Text style={styles.codeLabel}>Your Unique Pairing ID</Text>
                      <Text style={styles.codeValue}>{userProfile.pairingCode}</Text>
                    </View>
                    <Pressable onPress={handleCopyCode} style={styles.copyChip}>
                      <Text style={styles.copyChipText}>
                        {copiedCode ? 'Copied!' : 'Copy ID'}
                      </Text>
                    </Pressable>
                  </View>
                </View>

                {/* Connect by Unique ID */}
                <View style={styles.sectionCard}>
                  <Text style={styles.sectionTitle}>
                    Connect {userProfile.role === 'adult' ? 'Child' : 'Parent'} by Unique ID
                  </Text>
                  <View style={styles.inlineRow}>
                    <TextInput
                      value={pairCodeInput}
                      onChangeText={setPairCodeInput}
                      placeholder="e.g., NX-A1B2C3"
                      placeholderTextColor="#64748B"
                      autoCapitalize="characters"
                      style={[styles.input, styles.flex1]}
                    />
                    <Pressable
                      onPress={handleLinkByCode}
                      disabled={busy}
                      style={styles.smallPrimaryBtn}
                    >
                      <Text style={styles.smallPrimaryText}>Link</Text>
                    </Pressable>
                  </View>

                  {linkedMembers.length > 0 ? (
                    <View style={styles.listStack}>
                      {linkedMembers.map((m) => (
                        <View key={m.linkId} style={styles.memberRow}>
                          <View style={styles.flex1}>
                            <Text style={styles.memberName}>{m.displayName}</Text>
                            <Text style={styles.memberMeta}>
                              {m.role === 'adult' ? 'Parent/Adult' : 'Child'} • {m.pairingCode}
                            </Text>
                          </View>
                          <Pressable
                            onPress={() => handleUnlink(m.linkId)}
                            style={styles.deleteChip}
                          >
                            <Text style={styles.deleteChipText}>Unlink</Text>
                          </Pressable>
                        </View>
                      ))}
                    </View>
                  ) : (
                    <Text style={styles.mutedHint}>
                      No linked accounts yet. Share your Unique Pairing ID or enter theirs above.
                    </Text>
                  )}
                </View>

                {/* Trusted Numbers Section */}
                <View style={styles.sectionCard}>
                  <Text style={styles.sectionTitle}>
                    {userProfile.role === 'adult'
                      ? 'Trusted Numbers (Child Safe Contacts)'
                      : 'Approved Trusted Numbers Only'}
                  </Text>

                  {userProfile.role === 'child' && (
                    <Text style={styles.mutedHint}>
                      In Child mode, you can only contact numbers added by your linked parent.
                    </Text>
                  )}

                  {userProfile.role === 'adult' && (
                    <View style={styles.addContactBox}>
                      <TextInput
                        value={contactName}
                        onChangeText={setContactName}
                        placeholder="Contact Name (e.g., Mom, Dad)"
                        placeholderTextColor="#64748B"
                        style={styles.input}
                      />
                      <TextInput
                        value={contactPhone}
                        onChangeText={setContactPhone}
                        placeholder="Phone number"
                        placeholderTextColor="#64748B"
                        keyboardType="phone-pad"
                        style={styles.input}
                      />
                      <TextInput
                        value={contactRelation}
                        onChangeText={setContactRelation}
                        placeholder="Relationship (optional, e.g., Parent)"
                        placeholderTextColor="#64748B"
                        style={styles.input}
                      />
                      <Pressable onPress={handleAddTrusted} style={styles.mintBtn}>
                        <Text style={styles.mintBtnText}>Add Trusted Number</Text>
                      </Pressable>
                    </View>
                  )}

                  {familyTrustedContacts.length > 0 ? (
                    <View style={styles.listStack}>
                      {familyTrustedContacts.map((c) => {
                        const cleanPhone = c.phone.replace(/[^\d+]/g, '');
                        return (
                          <View key={c.id} style={styles.contactRow}>
                            <View style={styles.flex1}>
                              <Text style={styles.memberName}>{c.name}</Text>
                              <Text style={styles.memberMeta}>
                                {c.phone} • {c.relationship}
                              </Text>
                            </View>
                            <View style={styles.contactActions}>
                              {cleanPhone ? (
                                <>
                                  <Pressable
                                    onPress={() =>
                                      handleCallOrText(
                                        `tel:${cleanPhone}`,
                                        'Dialer is not available on this device/browser.'
                                      )
                                    }
                                    style={styles.callChip}
                                  >
                                    <Text style={styles.callChipText}>Call</Text>
                                  </Pressable>
                                  <Pressable
                                    onPress={() =>
                                      handleCallOrText(
                                        `sms:${cleanPhone}`,
                                        'SMS app is not available on this device/browser.'
                                      )
                                    }
                                    style={styles.callChip}
                                  >
                                    <Text style={styles.callChipText}>Text</Text>
                                  </Pressable>
                                </>
                              ) : null}
                              {userProfile.role === 'adult' && (
                                <Pressable
                                  onPress={() => handleDeleteTrusted(c.id)}
                                  style={styles.deleteChip}
                                >
                                  <Text style={styles.deleteChipText}>Remove</Text>
                                </Pressable>
                              )}
                            </View>
                          </View>
                        );
                      })}
                    </View>
                  ) : (
                    <Text style={styles.mutedHint}>
                      {userProfile.role === 'adult'
                        ? 'No trusted numbers added yet.'
                        : 'Your linked parent has not added trusted numbers yet.'}
                    </Text>
                  )}
                </View>

                {/* SOS Alerts Feed */}
                <View style={styles.sectionCard}>
                  <View style={styles.inlineHeader}>
                    <Text style={styles.sectionTitle}>SOS Location Alerts</Text>
                    <Pressable
                      onPress={() => refreshFamilyData()}
                      disabled={familyLoading}
                      style={styles.copyChip}
                    >
                      <Text style={styles.copyChipText}>
                        {familyLoading ? 'Syncing...' : 'Refresh'}
                      </Text>
                    </Pressable>
                  </View>

                  {sosAlerts.length > 0 ? (
                    <View style={styles.listStack}>
                      {sosAlerts.map((alert) => {
                        const mapsUrl = buildGoogleMapsUrl(
                          alert.latitude,
                          alert.longitude
                        );
                        return (
                          <View
                            key={alert.id}
                            style={[
                              styles.alertCard,
                              alert.acknowledged && styles.alertCardAck,
                            ]}
                          >
                            <View style={styles.inlineHeader}>
                              <Text style={styles.alertSender}>{alert.senderName}</Text>
                              <Text style={styles.alertTime}>
                                {new Date(alert.createdAt).toLocaleString()}
                              </Text>
                            </View>
                            <Text style={styles.alertMessage}>{alert.message}</Text>
                            <Text style={styles.alertLoc}>
                              {mapsUrl
                                ? `Location: ${alert.latitude?.toFixed(5)}, ${alert.longitude?.toFixed(5)}`
                                : 'Location: Unavailable on device'}
                            </Text>
                            <View style={styles.contactActions}>
                              {mapsUrl && (
                                <Pressable
                                  onPress={() =>
                                    handleCallOrText(
                                      mapsUrl,
                                      'Could not open map link on this device.'
                                    )
                                  }
                                  style={styles.callChip}
                                >
                                  <Text style={styles.callChipText}>Open Map</Text>
                                </Pressable>
                              )}
                              {userProfile.role === 'adult' &&
                                alert.senderId !== userProfile.id &&
                                !alert.acknowledged && (
                                  <Pressable
                                    onPress={() => handleAcknowledge(alert.id)}
                                    style={styles.mintChip}
                                  >
                                    <Text style={styles.mintChipText}>Acknowledge</Text>
                                  </Pressable>
                                )}
                              {alert.acknowledged && (
                                <Text style={styles.ackLabel}>Acknowledged ✓</Text>
                              )}
                            </View>
                          </View>
                        );
                      })}
                    </View>
                  ) : (
                    <Text style={styles.mutedHint}>No SOS alerts recorded.</Text>
                  )}
                </View>

                {/* Video Approval Requests */}
                <View style={styles.sectionCard}>
                  <Text style={styles.sectionTitle}>Video Approval Requests</Text>
                  {videoApprovals.length > 0 ? (
                    <View style={styles.listStack}>
                      {videoApprovals.map((v) => (
                        <View key={v.id} style={styles.contactRow}>
                          <Text style={styles.alertSender}>
                            {v.childName}: {v.videoTitle}
                          </Text>
                          <Text style={styles.alertMessage}>
                            About: {v.videoSummary}
                          </Text>
                          <Text style={styles.memberMeta}>
                            Reason: {v.riskReason} • Status: {v.status.toUpperCase()}
                          </Text>
                          {userProfile.role === 'adult' && v.status === 'pending' && (
                            <View style={styles.contactActions}>
                              <Pressable
                                onPress={() => handleResolveVideo(v.id, 'approved')}
                                style={styles.mintChip}
                              >
                                <Text style={styles.mintChipText}>Approve</Text>
                              </Pressable>
                              <Pressable
                                onPress={() => handleResolveVideo(v.id, 'denied')}
                                style={styles.deleteChip}
                              >
                                <Text style={styles.deleteChipText}>Deny</Text>
                              </Pressable>
                            </View>
                          )}
                        </View>
                      ))}
                    </View>
                  ) : (
                    <Text style={styles.mutedHint}>No video approval requests.</Text>
                  )}
                </View>
              </View>
            )}

            {errorMsg && (
              <View style={styles.errorBanner}>
                <Text style={styles.errorText}>{errorMsg}</Text>
              </View>
            )}
            {statusMsg && (
              <View style={styles.statusBanner}>
                <Text style={styles.statusText}>{statusMsg}</Text>
              </View>
            )}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.52)',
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
    fontSize: 12.5,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
  scrollBody: {
    gap: 12,
    paddingBottom: 8,
  },
  authSection: {
    gap: 10,
  },
  modeSwitch: {
    flexDirection: 'row',
    backgroundColor: '#EEF5F8',
    borderRadius: 999,
    padding: 4,
    gap: 4,
  },
  modeBtn: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 999,
    alignItems: 'center',
  },
  modeBtnActive: {
    backgroundColor: COLORS.navActivePill,
  },
  modeText: {
    fontSize: 13.5,
    fontWeight: '600',
    color: COLORS.textMuted,
  },
  modeTextActive: {
    color: COLORS.headerTitle,
    fontWeight: '800',
  },
  label: {
    fontSize: 12.5,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
  roleRow: {
    flexDirection: 'row',
    gap: 8,
  },
  roleChip: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: 'transparent',
  },
  roleChipActive: {
    backgroundColor: '#E0ECFA',
    borderColor: COLORS.headerBlue,
  },
  roleText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textMuted,
  },
  roleTextActive: {
    color: COLORS.headerTitle,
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
  primaryBtn: {
    backgroundColor: COLORS.primaryTealButton,
    borderRadius: 999,
    paddingVertical: 12,
    alignItems: 'center',
  },
  primaryBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  dashboard: {
    gap: 12,
  },
  profileBox: {
    backgroundColor: '#EEF5FA',
    borderRadius: 16,
    padding: 12,
    gap: 10,
  },
  profileTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  profileName: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.headerTitle,
  },
  profileRole: {
    fontSize: 12.5,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
  signOutBtn: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
  },
  signOutText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.highRiskRed,
  },
  codeBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  codeLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.textMuted,
    textTransform: 'uppercase',
  },
  codeValue: {
    fontSize: 17,
    fontWeight: '800',
    color: COLORS.headerTitle,
    letterSpacing: 1,
  },
  copyChip: {
    backgroundColor: '#E0ECFA',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
  },
  copyChipText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.headerTitle,
  },
  sectionCard: {
    backgroundColor: '#F8FAFC',
    borderRadius: 16,
    padding: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 8,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.headerTitle,
  },
  inlineRow: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
  },
  inlineHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  flex1: {
    flex: 1,
  },
  smallPrimaryBtn: {
    backgroundColor: COLORS.primaryTealButton,
    borderRadius: 999,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  smallPrimaryText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  listStack: {
    gap: 8,
    marginTop: 4,
  },
  memberRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 10,
    gap: 8,
  },
  contactRow: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 10,
    gap: 6,
  },
  memberName: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  memberMeta: {
    fontSize: 12,
    color: COLORS.textMuted,
  },
  contactActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    alignItems: 'center',
  },
  callChip: {
    backgroundColor: COLORS.primaryTealButton,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  callChipText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  mintChip: {
    backgroundColor: COLORS.trustedPill,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  mintChipText: {
    color: '#0D2F36',
    fontSize: 12,
    fontWeight: '800',
  },
  deleteChip: {
    backgroundColor: '#FEE2E2',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  deleteChipText: {
    color: COLORS.errorText,
    fontSize: 12,
    fontWeight: '700',
  },
  addContactBox: {
    gap: 8,
  },
  mintBtn: {
    backgroundColor: COLORS.trustedPill,
    borderRadius: 999,
    paddingVertical: 10,
    alignItems: 'center',
  },
  mintBtnText: {
    color: '#0D2F36',
    fontSize: 13.5,
    fontWeight: '800',
  },
  mutedHint: {
    fontSize: 12.5,
    lineHeight: 17,
    color: COLORS.textMuted,
  },
  alertCard: {
    backgroundColor: '#FEF2F2',
    borderRadius: 12,
    padding: 10,
    borderWidth: 1,
    borderColor: '#FECACA',
    gap: 4,
  },
  alertCardAck: {
    backgroundColor: '#F1F5F9',
    borderColor: '#CBD5E1',
  },
  alertSender: {
    fontSize: 13.5,
    fontWeight: '800',
    color: '#991B1B',
  },
  alertTime: {
    fontSize: 11,
    color: COLORS.textMuted,
  },
  alertMessage: {
    fontSize: 13,
    color: COLORS.textPrimary,
    fontWeight: '600',
  },
  alertLoc: {
    fontSize: 12,
    color: COLORS.textSecondary,
    fontWeight: '600',
  },
  ackLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.safeGreen,
  },
  errorBanner: {
    backgroundColor: COLORS.errorBg,
    borderRadius: 12,
    padding: 10,
  },
  errorText: {
    color: COLORS.errorText,
    fontSize: 12.5,
    fontWeight: '700',
  },
  statusBanner: {
    backgroundColor: '#E0F2FE',
    borderRadius: 12,
    padding: 10,
  },
  statusText: {
    color: '#0C4A6E',
    fontSize: 12.5,
    fontWeight: '700',
  },
});
