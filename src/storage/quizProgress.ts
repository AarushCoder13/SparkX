import AsyncStorage from "@react-native-async-storage/async-storage";
import { QUIZ_MODULES } from "../data/quiz";

export type ModuleProgress = {
  answers: (number | null)[];
  currentIndex: number;
  completed: boolean;
  bestScore: number;
  attempts: number;
};

export type QuizStore = {
  version: 1;
  activeModuleId: string;
  modules: Record<string, ModuleProgress>;
};

export const QUIZ_STORAGE_KEY = "nexus.quiz.progress.v1";

function emptyModuleProgress(questionCount: number): ModuleProgress {
  return {
    answers: Array.from({ length: questionCount }, () => null),
    currentIndex: 0,
    completed: false,
    bestScore: 0,
    attempts: 0,
  };
}

export function createDefaultStore(): QuizStore {
  const modules: Record<string, ModuleProgress> = {};
  for (const module of QUIZ_MODULES) {
    modules[module.id] = emptyModuleProgress(module.questions.length);
  }

  return {
    version: 1,
    activeModuleId: QUIZ_MODULES[0].id,
    modules,
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function sanitizeModuleProgress(
  value: unknown,
  questionCount: number
): ModuleProgress {
  const fallback = emptyModuleProgress(questionCount);

  if (!isRecord(value)) {
    return fallback;
  }

  const rawAnswers = Array.isArray(value.answers) ? value.answers : [];
  const answers = Array.from({ length: questionCount }, (_, index) => {
    const candidate = rawAnswers[index];
    if (
      typeof candidate === "number" &&
      Number.isInteger(candidate) &&
      candidate >= 0 &&
      candidate < 4
    ) {
      return candidate;
    }
    return null;
  });

  const rawIndex =
    typeof value.currentIndex === "number" &&
    Number.isInteger(value.currentIndex)
      ? value.currentIndex
      : 0;
  const currentIndex = Math.min(Math.max(rawIndex, 0), questionCount - 1);
  const bestScore =
    typeof value.bestScore === "number" && Number.isFinite(value.bestScore)
      ? Math.min(Math.max(Math.round(value.bestScore), 0), questionCount)
      : 0;
  const attempts =
    typeof value.attempts === "number" && Number.isFinite(value.attempts)
      ? Math.max(Math.round(value.attempts), 0)
      : 0;

  return {
    answers,
    currentIndex,
    completed: value.completed === true,
    bestScore,
    attempts,
  };
}

export function sanitizeStore(value: unknown): QuizStore {
  const fallback = createDefaultStore();

  if (!isRecord(value) || !isRecord(value.modules)) {
    return fallback;
  }

  const activeModuleId =
    typeof value.activeModuleId === "string" &&
    QUIZ_MODULES.some((module) => module.id === value.activeModuleId)
      ? value.activeModuleId
      : fallback.activeModuleId;

  const modules: Record<string, ModuleProgress> = {};
  for (const module of QUIZ_MODULES) {
    modules[module.id] = sanitizeModuleProgress(
      value.modules[module.id],
      module.questions.length
    );
  }

  return {
    version: 1,
    activeModuleId,
    modules,
  };
}

export async function loadQuizStore(): Promise<QuizStore | null> {
  try {
    const raw = await AsyncStorage.getItem(QUIZ_STORAGE_KEY);
    if (!raw) {
      return null;
    }

    return sanitizeStore(JSON.parse(raw) as unknown);
  } catch {
    return null;
  }
}

export async function saveQuizStore(store: QuizStore): Promise<boolean> {
  try {
    await AsyncStorage.setItem(QUIZ_STORAGE_KEY, JSON.stringify(store));
    return true;
  } catch {
    return false;
  }
}
