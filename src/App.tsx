import { useEffect, useMemo, useState } from 'react';
import { AppSection, StudentProfile } from './types/study';
import { FLASHCARDS } from './data/flashcards';
import { MCQ_QUESTIONS } from './data/mcqQuestions';
import { ESSAY_QUESTIONS } from './data/essayQuestions';
import { SCENARIO_MODULES } from './data/scenarios';
import { soundEngine } from './utils/soundEffects';
import { TopBar } from './components/TopBar';
import { OverviewHero } from './components/OverviewHero';
import { FlashcardsSection } from './components/FlashcardsSection';
import { McqExamSection } from './components/McqExamSection';
import { EssayExamSection } from './components/EssayExamSection';
import { ScenarioAnalysisSection } from './components/ScenarioAnalysisSection';
import { ReportExportSection } from './components/ReportExportSection';
import { StudentProfileModal } from './components/StudentProfileModal';

const STORAGE_KEY = 'ch09_food_safety_study_v1';

interface PersistedState {
  student: StudentProfile;
  soundEnabled: boolean;
  masteredCardIds: string[];
  mcqAnswers: Record<number, number>;
  mcqSubmitted: boolean;
  essayAnswers: Record<number, string>;
  essayCheckedIds: number[];
  scenarioAnswers: Record<string, number>;
}

const DEFAULT_STATE: PersistedState = {
  student: {
    studentId: '',
    studentName: '',
    className: '',
  },
  soundEnabled: true,
  masteredCardIds: [],
  mcqAnswers: {},
  mcqSubmitted: false,
  essayAnswers: {},
  essayCheckedIds: [],
  scenarioAnswers: {},
};

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    return {
      ...DEFAULT_STATE,
      ...parsed,
      student: {
        ...DEFAULT_STATE.student,
        ...(parsed.student ?? {}),
      },
    };
  } catch {
    return DEFAULT_STATE;
  }
}

export default function App() {
  const [state, setState] = useState<PersistedState>(loadInitialState);
  const [activeSection, setActiveSection] = useState<AppSection>('flashcards');
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);

  useEffect(() => {
    soundEngine.setEnabled(state.soundEnabled);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  const mcqCorrectCount = useMemo(
    () =>
      MCQ_QUESTIONS.filter((q) => state.mcqAnswers[q.id] === q.correctIndex).length,
    [state.mcqAnswers]
  );

  const allScenarioQuestions = useMemo(
    () => SCENARIO_MODULES.flatMap((m) => m.questions),
    []
  );
  const scenarioCorrectCount = useMemo(
    () =>
      allScenarioQuestions.filter(
        (q) => state.scenarioAnswers[q.id] === q.correctIndex
      ).length,
    [allScenarioQuestions, state.scenarioAnswers]
  );

  const handleToggleSound = () => {
    setState((prev) => {
      const next = !prev.soundEnabled;
      soundEngine.setEnabled(next);
      if (next) soundEngine.playClick();
      return { ...prev, soundEnabled: next };
    });
  };

  const handleSaveProfile = (student: StudentProfile) => {
    soundEngine.playMastered();
    setState((prev) => ({ ...prev, student }));
  };

  const handleToggleMastered = (cardId: string) => {
    setState((prev) => {
      const exists = prev.masteredCardIds.includes(cardId);
      const nextIds = exists
        ? prev.masteredCardIds.filter((id) => id !== cardId)
        : [...prev.masteredCardIds, cardId];
      return { ...prev, masteredCardIds: nextIds };
    });
  };

  const handleSelectMcq = (questionId: number, optionIndex: number) => {
    setState((prev) => ({
      ...prev,
      mcqAnswers: { ...prev.mcqAnswers, [questionId]: optionIndex },
    }));
  };

  const handleResetMcq = () => {
    setState((prev) => ({
      ...prev,
      mcqAnswers: {},
      mcqSubmitted: false,
    }));
  };

  const handleChangeEssay = (questionId: number, text: string) => {
    setState((prev) => ({
      ...prev,
      essayAnswers: { ...prev.essayAnswers, [questionId]: text },
    }));
  };

  const handleMarkEssayChecked = (questionId: number) => {
    setState((prev) => ({
      ...prev,
      essayCheckedIds: prev.essayCheckedIds.includes(questionId)
        ? prev.essayCheckedIds
        : [...prev.essayCheckedIds, questionId],
    }));
  };

  const handleSelectScenario = (questionId: string, optionIndex: number) => {
    setState((prev) => ({
      ...prev,
      scenarioAnswers: { ...prev.scenarioAnswers, [questionId]: optionIndex },
    }));
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900">
      <TopBar
        activeSection={activeSection}
        onSelectSection={(sec) => {
          soundEngine.playClick();
          setActiveSection(sec);
        }}
        student={state.student}
        onOpenProfileModal={() => setIsProfileModalOpen(true)}
      />

      <main>
        <OverviewHero
          student={state.student}
          soundEnabled={state.soundEnabled}
          onToggleSound={handleToggleSound}
          onOpenProfileModal={() => setIsProfileModalOpen(true)}
          onSelectSection={(sec) => {
            soundEngine.playClick();
            setActiveSection(sec);
          }}
          masteredCardsCount={state.masteredCardIds.length}
          totalCardsCount={FLASHCARDS.length}
          mcqAnsweredCount={
            MCQ_QUESTIONS.filter((q) => state.mcqAnswers[q.id] !== undefined).length
          }
          mcqCorrectCount={mcqCorrectCount}
          mcqTotalCount={MCQ_QUESTIONS.length}
          essayCompletedCount={state.essayCheckedIds.length}
          essayTotalCount={ESSAY_QUESTIONS.length}
          scenarioCorrectCount={scenarioCorrectCount}
          scenarioTotalCount={allScenarioQuestions.length}
        />

        {activeSection === 'flashcards' && (
          <FlashcardsSection
            masteredIds={state.masteredCardIds}
            onToggleMastered={handleToggleMastered}
          />
        )}

        {activeSection === 'mcq' && (
          <McqExamSection
            answers={state.mcqAnswers}
            onSelectAnswer={handleSelectMcq}
            onResetAnswers={handleResetMcq}
            examSubmitted={state.mcqSubmitted}
            onSubmitExam={(submitted) =>
              setState((prev) => ({ ...prev, mcqSubmitted: submitted }))
            }
          />
        )}

        {activeSection === 'essay' && (
          <EssayExamSection
            essayAnswers={state.essayAnswers}
            onChangeAnswer={handleChangeEssay}
            checkedIds={state.essayCheckedIds}
            onMarkChecked={handleMarkEssayChecked}
          />
        )}

        {activeSection === 'scenarios' && (
          <ScenarioAnalysisSection
            scenarioAnswers={state.scenarioAnswers}
            onSelectScenarioAnswer={handleSelectScenario}
          />
        )}

        {activeSection === 'report' && (
          <ReportExportSection
            student={state.student}
            onOpenProfileModal={() => setIsProfileModalOpen(true)}
            masteredCardIds={state.masteredCardIds}
            mcqAnswers={state.mcqAnswers}
            essayAnswers={state.essayAnswers}
            essayCheckedIds={state.essayCheckedIds}
            scenarioAnswers={state.scenarioAnswers}
          />
        )}
      </main>

      <footer className="no-print mt-12 border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-[1200px] flex-col items-center justify-between gap-2 px-4 py-6 text-xs text-slate-500 sm:flex-row sm:px-6">
          <span>第九章 餐廳開門七件事【柴、米、油、鹽、醬、醋、茶】之安全</span>
          <span>作答紀錄自動儲存於本機瀏覽器</span>
        </div>
      </footer>

      <StudentProfileModal
        isOpen={isProfileModalOpen}
        initialProfile={state.student}
        onSave={handleSaveProfile}
        onClose={() => setIsProfileModalOpen(false)}
      />
    </div>
  );
}
