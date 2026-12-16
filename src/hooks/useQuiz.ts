import { useCallback, useEffect, useMemo, useState } from "react";
import {
  QUIZ_MODULES,
  countCorrect,
  getQuizModule,
  type QuizModule,
} from "../data/quiz";
import {
  createDefaultStore,
  loadQuizStore,
  saveQuizStore,
  type ModuleProgress,
  type QuizStore,
} from "../storage/quizProgress";

export type QuizView = {
  modules: QuizModule[];
  activeModule: QuizModule;
  progress: ModuleProgress;
  progressByModule: Record<string, ModuleProgress>;
  currentQuestionIndex: number;
  currentAnswer: number | null;
  score: number;
  saveError: boolean;
  hydrated: boolean;
  selectModule: (moduleId: string) => void;
  answer: (optionIndex: number) => void;
  next: () => void;
  restart: () => void;
};

function getModuleProgress(
  store: QuizStore,
  module: QuizModule
): ModuleProgress {
  return (
    store.modules[module.id] ?? {
      answers: Array.from({ length: module.questions.length }, () => null),
      currentIndex: 0,
      completed: false,
      bestScore: 0,
      attempts: 0,
    }
  );
}

export function useQuiz(): QuizView {
  const [store, setStore] = useState<QuizStore>(createDefaultStore);
  const [hydrated, setHydrated] = useState(false);
  const [saveError, setSaveError] = useState(false);

  useEffect(() => {
    let mounted = true;

    loadQuizStore().then((loaded) => {
      if (!mounted) {
        return;
      }
      if (loaded) {
        setStore(loaded);
      }
      setHydrated(true);
    });

    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (!hydrated) {
      return;
    }

    let mounted = true;
    saveQuizStore(store).then((saved) => {
      if (mounted) {
        setSaveError(!saved);
      }
    });

    return () => {
      mounted = false;
    };
  }, [store, hydrated]);

  const activeModule = useMemo(
    () => getQuizModule(store.activeModuleId),
    [store.activeModuleId]
  );

  const progress = useMemo(
    () => getModuleProgress(store, activeModule),
    [store, activeModule]
  );

  const score = useMemo(
    () => countCorrect(activeModule, progress.answers),
    [activeModule, progress.answers]
  );

  const currentQuestionIndex = Math.min(
    progress.currentIndex,
    activeModule.questions.length - 1
  );
  const currentAnswer = progress.answers[currentQuestionIndex] ?? null;

  const updateProgress = useCallback(
    (
      moduleId: string,
      updater: (previous: ModuleProgress, module: QuizModule) => ModuleProgress
    ) => {
      setStore((previousStore) => {
        const module = getQuizModule(moduleId);
        const previousProgress = getModuleProgress(previousStore, module);
        return {
          ...previousStore,
          modules: {
            ...previousStore.modules,
            [moduleId]: updater(previousProgress, module),
          },
        };
      });
    },
    []
  );

  const selectModule = useCallback((moduleId: string) => {
    if (!QUIZ_MODULES.some((module) => module.id === moduleId)) {
      return;
    }
    setStore((previous) => ({ ...previous, activeModuleId: moduleId }));
  }, []);

  const answer = useCallback(
    (optionIndex: number) => {
      updateProgress(activeModule.id, (previous, module) => {
        if (previous.completed) {
          return previous;
        }

        const index = Math.min(
          previous.currentIndex,
          module.questions.length - 1
        );
        const question = module.questions[index];
        if (
          !question ||
          !Number.isInteger(optionIndex) ||
          optionIndex < 0 ||
          optionIndex >= question.options.length
        ) {
          return previous;
        }

        if (previous.answers[index] !== null) {
          return previous;
        }

        const answers = [...previous.answers];
        answers[index] = optionIndex;
        return { ...previous, answers };
      });
    },
    [activeModule.id, updateProgress]
  );

  const next = useCallback(() => {
    updateProgress(activeModule.id, (previous, module) => {
      const index = Math.min(
        previous.currentIndex,
        module.questions.length - 1
      );

      if (previous.answers[index] === null) {
        return previous;
      }

      if (index < module.questions.length - 1) {
        return { ...previous, currentIndex: index + 1 };
      }

      if (previous.completed) {
        return previous;
      }

      const finalScore = countCorrect(module, previous.answers);
      return {
        ...previous,
        completed: true,
        attempts: previous.attempts + 1,
        bestScore: Math.max(previous.bestScore, finalScore),
      };
    });
  }, [activeModule.id, updateProgress]);

  const restart = useCallback(() => {
    updateProgress(activeModule.id, (previous, module) => ({
      ...previous,
      answers: Array.from({ length: module.questions.length }, () => null),
      currentIndex: 0,
      completed: false,
    }));
  }, [activeModule.id, updateProgress]);

  return {
    modules: QUIZ_MODULES,
    activeModule,
    progress,
    progressByModule: store.modules,
    currentQuestionIndex,
    currentAnswer,
    score,
    saveError,
    hydrated,
    selectModule,
    answer,
    next,
    restart,
  };
}
