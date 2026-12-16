import React, { useEffect, useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { Tabs, TabList, TabSlot, TabTrigger, TabTriggerSlotProps } from 'expo-router/ui';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import Svg, { Path, Rect } from 'react-native-svg';
import { AppStateProvider, useAppState } from '../context/AppStateContext';
import { NexusLogo } from '../components/NexusLogo';
import { FamilyAccountModal } from '../components/FamilyAccountModal';
import { SosModal } from '../components/SosModal';
import { COLORS, RADII } from '../theme/tokens';

const NavTabButton = React.forwardRef<
  React.ComponentRef<typeof Pressable>,
  TabTriggerSlotProps & { label: string }
>(function NavTabButton({ isFocused, label, style, ...props }, ref) {
  return (
    <Pressable
      ref={ref}
      {...props}
      accessibilityRole="tab"
      accessibilityState={{ selected: Boolean(isFocused) }}
      accessibilityLabel={`${label} tab`}
      style={[
        styles.tabButton,
        isFocused && styles.tabButtonActive,
        style as object,
      ]}
    >
      <Text style={[styles.tabText, isFocused && styles.tabTextActive]}>
        {label}
      </Text>
    </Pressable>
  );
});

function PadlockIcon() {
  return (
    <Svg width={16} height={16} viewBox="0 0 24 24" accessibilityLabel="Privacy lock">
      <Path
        d="M7 11V7a5 5 0 0 1 10 0v4"
        fill="none"
        stroke="#0F3558"
        strokeWidth="2.3"
        strokeLinecap="round"
      />
      <Rect x="4" y="11" width="16" height="11" rx="3" fill="#0EA5E9" stroke="#0F3558" strokeWidth="1.6" />
      <Path d="M12 15v3" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
    </Svg>
  );
}

function NexusShell() {
  const insets = useSafeAreaInsets();
  const { isOnline, userProfile, sosAlerts } = useAppState();
  const [accountOpen, setAccountOpen] = useState(false);
  const [sosOpen, setSosOpen] = useState(false);

  useEffect(() => {
    if (Platform.OS !== 'web' || typeof window === 'undefined') return;
    if (!document.querySelector('link[rel="manifest"]')) {
      const link = document.createElement('link');
      link.rel = 'manifest';
      link.href = '/manifest.json';
      document.head.appendChild(link);
    }
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(() => {});
    }
  }, []);

  const unacknowledgedCount =
    userProfile?.role === 'adult'
      ? sosAlerts.filter((a) => !a.acknowledged && a.senderId !== userProfile.id).length
      : 0;

  return (
    <View style={styles.pageBg}>
      <View
        style={[
          styles.phoneFrame,
          Platform.OS === 'web' && styles.webFrame,
        ]}
      >
        <StatusBar style="dark" />

        {/* Persistent NEXUS Header */}
        <View
          style={[
            styles.header,
            { paddingTop: Math.max(insets.top, 12) + 4 },
          ]}
        >
          <NexusLogo size={42} />
          <Text style={styles.headerTitle}>NEXUS</Text>
          <View style={styles.headerActions}>
            {!isOnline && (
              <View style={styles.offlineBadge} accessibilityLabel="Offline mode active">
                <Text style={styles.offlineBadgeText}>Offline</Text>
              </View>
            )}
            <Pressable
              onPress={() => setAccountOpen(true)}
              accessibilityRole="button"
              accessibilityLabel="Family account and pairing"
              style={styles.accountBadge}
            >
              <Text style={styles.accountBadgeText}>
                {userProfile
                  ? `${userProfile.role === 'adult' ? 'Parent' : 'Child'}${
                      unacknowledgedCount > 0 ? ` (${unacknowledgedCount})` : ''
                    }`
                  : 'Sign In'}
              </Text>
            </Pressable>
            <Pressable
              onPress={() => setSosOpen(true)}
              accessibilityRole="button"
              accessibilityLabel="Emergency SOS"
              style={styles.sosBadge}
            >
              <Text style={styles.sosBadgeText}>SOS</Text>
            </Pressable>
          </View>
        </View>

        {/* Persistent Top Segmented Pill Navigation + Screen Slot */}
        <Tabs style={styles.tabsRoot}>
          <TabList style={styles.navBar}>
            <TabTrigger name="index" href="/" asChild>
              <NavTabButton label="Check" />
            </TabTrigger>
            <TabTrigger name="rewrite" href="/rewrite" asChild>
              <NavTabButton label="Rewrite" />
            </TabTrigger>
            <TabTrigger name="support" href="/support" asChild>
              <NavTabButton label="Support" />
            </TabTrigger>
            <TabTrigger name="learn" href="/learn" asChild>
              <NavTabButton label="Learn" />
            </TabTrigger>
          </TabList>

          <View style={styles.slotWrapper}>
            <TabSlot style={styles.tabSlot} />
          </View>
        </Tabs>

        {/* Persistent Privacy Footer */}
        <View
          style={[
            styles.footerWrapper,
            { paddingBottom: Math.max(insets.bottom, 10) },
          ]}
        >
          <View style={styles.footerPill}>
            <PadlockIcon />
            <Text style={styles.footerText}>Your Messages Are Never Saved</Text>
          </View>
        </View>

        <FamilyAccountModal
          visible={accountOpen}
          onClose={() => setAccountOpen(false)}
        />
        <SosModal
          visible={sosOpen}
          onClose={() => setSosOpen(false)}
          onOpenAccount={() => setAccountOpen(true)}
        />
      </View>
    </View>
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <AppStateProvider>
        <NexusShell />
      </AppStateProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  pageBg: {
    flex: 1,
    width: '100%',
    height: '100%',
    backgroundColor: Platform.OS === 'web' ? '#2A0B0B' : COLORS.background,
    alignItems: 'center',
  },
  phoneFrame: {
    flex: 1,
    width: '100%',
    minHeight: 0,
    backgroundColor: COLORS.background,
  },
  webFrame: {
    maxWidth: 440,
    height: '100%',
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 20,
  },
  header: {
    backgroundColor: COLORS.headerBlue,
    borderBottomLeftRadius: RADII.headerBottom,
    borderBottomRightRadius: RADII.headerBottom,
    paddingHorizontal: 18,
    paddingBottom: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  headerTitle: {
    fontSize: 25,
    fontWeight: '800',
    color: COLORS.headerTitle,
    letterSpacing: 0.5,
    flex: 1,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  accountBadge: {
    backgroundColor: '#421010',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#FACC15',
  },
  accountBadgeText: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '800',
    color: '#FACC15',
  },
  sosBadge: {
    backgroundColor: '#DC2626',
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#FFFFFF',
  },
  sosBadgeText: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.4,
  },
  offlineBadge: {
    backgroundColor: COLORS.offlineBg,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  offlineBadgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.offlineText,
  },
  tabsRoot: {
    flex: 1,
    minHeight: 0,
    flexDirection: 'column',
  },
  navBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.navTrack,
    borderRadius: RADII.navPill,
    marginHorizontal: 10,
    marginTop: 12,
    marginBottom: 8,
    padding: 4,
  },
  tabButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 7,
    paddingHorizontal: 8,
    borderRadius: RADII.navPill,
  },
  tabButtonActive: {
    backgroundColor: COLORS.navActivePill,
  },
  tabText: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.navText,
  },
  tabTextActive: {
    fontWeight: '700',
    color: COLORS.navActiveText,
  },
  slotWrapper: {
    flex: 1,
    minHeight: 0,
  },
  tabSlot: {
    flex: 1,
    minHeight: 0,
  },
  footerWrapper: {
    paddingHorizontal: 16,
    paddingTop: 6,
    backgroundColor: COLORS.background,
  },
  footerPill: {
    backgroundColor: COLORS.footerBlue,
    borderRadius: RADII.buttonPill,
    paddingVertical: 8,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  footerText: {
    color: COLORS.footerText,
    fontSize: 13.5,
    fontWeight: '700',
  },
});
