import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { Platform } from 'react-native';
import NetInfo from '@react-native-community/netinfo';
import type { Session } from '@supabase/supabase-js';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import {
  AccountRole,
  FamilyTrustedContact,
  LinkedMember,
  SosAlertRecord,
  UserProfile,
  VideoApprovalRecord,
  ensureProfileExists,
  fetchFamilyTrustedContacts,
  fetchLinkedFamily,
  fetchSosAlerts,
  fetchVideoApprovals,
} from '../services/familyService';
import {
  ChatbotConfig,
  DEFAULT_CHATBOT_CONFIG,
  DEFAULT_QUIZ_PROGRESS,
  DEFAULT_TRUSTED_CONTACT,
  QuizProgress,
  TrustedContact,
  loadChatbotConfig,
  loadQuizProgress,
  loadTrustedContact,
  saveChatbotConfig,
  saveQuizProgress,
  saveTrustedContact,
} from '../services/storage';

interface AppStateContextValue {
  draftMessage: string;
  setDraftMessage: (text: string) => void;
  isOnline: boolean;
  chatbotConfig: ChatbotConfig;
  updateChatbotConfig: (config: ChatbotConfig) => Promise<void>;
  trustedContact: TrustedContact;
  updateTrustedContact: (contact: TrustedContact) => Promise<void>;
  quizProgress: QuizProgress;
  recordQuizScore: (score: number) => Promise<void>;
  storageLoaded: boolean;

  // Supabase Family Safety & SOS
  session: Session | null;
  userProfile: UserProfile | null;
  linkedMembers: LinkedMember[];
  familyTrustedContacts: FamilyTrustedContact[];
  sosAlerts: SosAlertRecord[];
  videoApprovals: VideoApprovalRecord[];
  familyLoading: boolean;
  refreshFamilyData: (activeSession?: Session | null) => Promise<void>;
}

const AppStateContext = createContext<AppStateContextValue | null>(null);

export function AppStateProvider({ children }: { children: React.ReactNode }) {
  // Intentionally kept strictly in memory — never written to storage ("Your Messages Are Never Saved")
  const [draftMessage, setDraftMessage] = useState('');
  const [isOnline, setIsOnline] = useState(true);
  const [chatbotConfig, setChatbotConfig] = useState<ChatbotConfig>(DEFAULT_CHATBOT_CONFIG);
  const [trustedContact, setTrustedContact] = useState<TrustedContact>(DEFAULT_TRUSTED_CONTACT);
  const [quizProgress, setQuizProgress] = useState<QuizProgress>(DEFAULT_QUIZ_PROGRESS);
  const [storageLoaded, setStorageLoaded] = useState(false);

  const [session, setSession] = useState<Session | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [linkedMembers, setLinkedMembers] = useState<LinkedMember[]>([]);
  const [familyTrustedContacts, setFamilyTrustedContacts] = useState<FamilyTrustedContact[]>([]);
  const [sosAlerts, setSosAlerts] = useState<SosAlertRecord[]>([]);
  const [videoApprovals, setVideoApprovals] = useState<VideoApprovalRecord[]>([]);
  const [familyLoading, setFamilyLoading] = useState(false);

  useEffect(() => {
    let active = true;
    Promise.all([loadChatbotConfig(), loadTrustedContact(), loadQuizProgress()])
      .then(([cfg, contact, progress]) => {
        if (!active) return;
        setChatbotConfig(cfg);
        setTrustedContact(contact);
        setQuizProgress(progress);
        setStorageLoaded(true);
      })
      .catch(() => {
        if (active) setStorageLoaded(true);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (Platform.OS === 'web' && typeof window !== 'undefined') {
      setIsOnline(typeof navigator !== 'undefined' ? navigator.onLine : true);
      const handleOnline = () => setIsOnline(true);
      const handleOffline = () => setIsOnline(false);
      window.addEventListener('online', handleOnline);
      window.addEventListener('offline', handleOffline);
      return () => {
        window.removeEventListener('online', handleOnline);
        window.removeEventListener('offline', handleOffline);
      };
    }

    const unsubscribe = NetInfo.addEventListener((state) => {
      const connected = state.isConnected !== false && state.isInternetReachable !== false;
      setIsOnline(connected);
    });

    return () => {
      unsubscribe();
    };
  }, []);

  const refreshFamilyData = useCallback(
    async (overrideSession?: Session | null) => {
      const activeSession = overrideSession !== undefined ? overrideSession : session;
      if (!isSupabaseConfigured || !activeSession?.user) {
        setUserProfile(null);
        setLinkedMembers([]);
        setFamilyTrustedContacts([]);
        setSosAlerts([]);
        setVideoApprovals([]);
        return;
      }

      setFamilyLoading(true);
      try {
        const meta = (activeSession.user.user_metadata ?? {}) as Record<string, unknown>;
        const fallbackRole: AccountRole = meta.role === 'child' ? 'child' : 'adult';
        const fallbackName =
          typeof meta.display_name === 'string' && meta.display_name.trim()
            ? meta.display_name.trim()
            : activeSession.user.email?.split('@')[0] || 'NEXUS User';

        const profile = await ensureProfileExists(
          activeSession.user.id,
          fallbackRole,
          fallbackName
        );
        setUserProfile(profile);

        const [links, contacts, alerts, approvals] = await Promise.all([
          fetchLinkedFamily(profile.id, profile.role),
          fetchFamilyTrustedContacts(),
          fetchSosAlerts(),
          fetchVideoApprovals(),
        ]);

        setLinkedMembers(links);
        setFamilyTrustedContacts(contacts);
        setSosAlerts(alerts);
        setVideoApprovals(approvals);
      } catch {
        // Keep UI usable offline or during transient network failures
      } finally {
        setFamilyLoading(false);
      }
    },
    [session]
  );

  useEffect(() => {
    if (!isSupabaseConfigured || typeof window === 'undefined') return;

    let mounted = true;
    supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return;
      setSession(data.session ?? null);
      if (data.session) {
        refreshFamilyData(data.session);
      }
    });

    const { data: subscription } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (!mounted) return;
      setSession(nextSession ?? null);
      if (nextSession) {
        refreshFamilyData(nextSession);
      } else {
        setUserProfile(null);
        setLinkedMembers([]);
        setFamilyTrustedContacts([]);
        setSosAlerts([]);
      }
    });

    return () => {
      mounted = false;
      subscription.subscription.unsubscribe();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const updateChatbotConfig = async (config: ChatbotConfig) => {
    setChatbotConfig(config);
    await saveChatbotConfig(config);
  };

  const updateTrustedContact = async (contact: TrustedContact) => {
    setTrustedContact(contact);
    await saveTrustedContact(contact);
  };

  const recordQuizScore = async (score: number) => {
    const next: QuizProgress = {
      bestScore: Math.max(quizProgress.bestScore, score),
      totalQuizzesCompleted: quizProgress.totalQuizzesCompleted + 1,
      lastScore: score,
    };
    setQuizProgress(next);
    await saveQuizProgress(next);
  };

  return (
    <AppStateContext.Provider
      value={{
        draftMessage,
        setDraftMessage,
        isOnline,
        chatbotConfig,
        updateChatbotConfig,
        trustedContact,
        updateTrustedContact,
        quizProgress,
        recordQuizScore,
        storageLoaded,
        session,
        userProfile,
        linkedMembers,
        familyTrustedContacts,
        sosAlerts,
        videoApprovals,
        familyLoading,
        refreshFamilyData,
      }}
    >
      {children}
    </AppStateContext.Provider>
  );
}

export function useAppState(): AppStateContextValue {
  const ctx = useContext(AppStateContext);
  if (!ctx) {
    throw new Error('useAppState must be used inside AppStateProvider');
  }
  return ctx;
}
