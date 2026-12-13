import AsyncStorage from '@react-native-async-storage/async-storage';

export interface TrustedContact {
  name: string;
  phone: string;
  email: string;
}

export interface QuizProgress {
  bestScore: number;
  totalQuizzesCompleted: number;
  lastScore: number | null;
}

export type ChatbotProvider = 'offline' | 'gemini' | 'openai';

export interface ChatbotConfig {
  provider: ChatbotProvider;
  apiKey: string;
  openaiModel?: string;
}

const KEYS = {
  TRUSTED_CONTACT: '@sparkx_trusted_contact_v1',
  QUIZ_PROGRESS: '@sparkx_quiz_progress_v1',
  CHATBOT_CONFIG: '@sparkx_chatbot_config_v1',
} as const;

export const DEFAULT_TRUSTED_CONTACT: TrustedContact = {
  name: '',
  phone: '',
  email: '',
};

export const DEFAULT_QUIZ_PROGRESS: QuizProgress = {
  bestScore: 0,
  totalQuizzesCompleted: 0,
  lastScore: null,
};

const ENV_GEMINI_KEY = (process.env.EXPO_PUBLIC_GEMINI_API_KEY ?? '').trim();
const ENV_OPENAI_KEY = (process.env.EXPO_PUBLIC_OPENAI_API_KEY ?? '').trim();

export const DEFAULT_CHATBOT_CONFIG: ChatbotConfig = {
  provider: ENV_GEMINI_KEY ? 'gemini' : ENV_OPENAI_KEY ? 'openai' : 'offline',
  apiKey: ENV_GEMINI_KEY || ENV_OPENAI_KEY || '',
  openaiModel: 'gpt-4o-mini',
};

export async function loadTrustedContact(): Promise<TrustedContact> {
  try {
    const raw = await AsyncStorage.getItem(KEYS.TRUSTED_CONTACT);
    if (!raw) return DEFAULT_TRUSTED_CONTACT;
    return { ...DEFAULT_TRUSTED_CONTACT, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_TRUSTED_CONTACT;
  }
}

export async function saveTrustedContact(contact: TrustedContact): Promise<void> {
  await AsyncStorage.setItem(KEYS.TRUSTED_CONTACT, JSON.stringify(contact));
}

export async function loadQuizProgress(): Promise<QuizProgress> {
  try {
    const raw = await AsyncStorage.getItem(KEYS.QUIZ_PROGRESS);
    if (!raw) return DEFAULT_QUIZ_PROGRESS;
    return { ...DEFAULT_QUIZ_PROGRESS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_QUIZ_PROGRESS;
  }
}

export async function saveQuizProgress(progress: QuizProgress): Promise<void> {
  await AsyncStorage.setItem(KEYS.QUIZ_PROGRESS, JSON.stringify(progress));
}

export async function loadChatbotConfig(): Promise<ChatbotConfig> {
  try {
    const raw = await AsyncStorage.getItem(KEYS.CHATBOT_CONFIG);
    if (!raw) {
      if (DEFAULT_CHATBOT_CONFIG.apiKey) {
        return { ...DEFAULT_CHATBOT_CONFIG, provider: 'gemini' };
      }
      return DEFAULT_CHATBOT_CONFIG;
    }
    return { ...DEFAULT_CHATBOT_CONFIG, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_CHATBOT_CONFIG;
  }
}

export async function saveChatbotConfig(config: ChatbotConfig): Promise<void> {
  await AsyncStorage.setItem(KEYS.CHATBOT_CONFIG, JSON.stringify(config));
}
