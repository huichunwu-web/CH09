import { useMemo, useState } from 'react';
import { CheckCircle2, XCircle, RotateCcw, Award } from 'lucide-react';
import { CATEGORIES, TopicCategory } from '../types/study';
import { MCQ_QUESTIONS } from '../data/mcqQuestions';
import { soundEngine } from '../utils/soundEffects';

interface McqExamSectionProps {
  answers: Record<number, number>;
  onSelectAnswer: (questionId: number, optionIndex: number) => void;
  onResetAnswers: () => void;
  examSubmitted: boolean;
  onSubmitExam: (submitted: boolean) => void;
}

const OPTION_LABELS = ['A', 'B', 'C', 'D'] as const;

export function McqExamSection({
  answers,
  onSelectAnswer,
  onResetAnswers,
  examSubmitted,
  onSubmitExam,
}: McqExamSectionProps) {
  const [mode, setMode] = useState<'practice' | 'exam'>('practice');
  const [categoryFilter, setCategoryFilter] = useState<'all' | TopicCategory>('all');
  const [currentIdx, setCurrentIdx] = useState(0);

  const visibleQuestions = useMemo(() => {
    if (categoryFilter === 'all') return MCQ_QUESTIONS;
    return MCQ_QUESTIONS.filter((q) => q.category === categoryFilter);
  }, [categoryFilter]);

  const safeIdx = visibleQuestions.length > 0 ? Math.min(currentIdx, visibleQuestions.length - 1) : 0;
  const currentQ = visibleQuestions[safeIdx];

  const totalAnswered = useMemo(
    () => MCQ_QUESTIONS.filter((q) => answers[q.id] !== undefined).length,
    [answers]
  );
  const totalCorrect = useMemo(
    () =>
      MCQ_QUESTIONS.filter((q) => answers[q.id] === q.correctIndex).length,
    [answers]
  );

  const handleChooseOption = (questionId: number, optIdx: number, correctIdx: number) => {
    if (mode === 'exam' && examSubmitted) return;
    onSelectAnswer(questionId, optIdx);

    if (mode === 'practice') {
      if (optIdx === correctIdx) {
        soundEngine.playCorrect();
      } else {
        soundEngine.playWrong();
      }
    } else {
      soundEngine.playClick();
    }
  };

  const handleSubmitFullExam = () => {
    onSubmitExam(true);
    soundEngine.playComplete();
  };

  const handleReset = () => {
    soundEngine.playClick();
    onResetAnswers();
    onSubmitExam(false);
    setCurrentIdx(0);
  };

  const showFeedbackForCurrent =
    currentQ &&
    answers[currentQ.id] !== undefined &&
    (mode === 'practice' || examSubmitted);

  const currentCatMeta = currentQ
    ? CATEGORIES.find((c) => c.id === currentQ.category)
    : undefined;

  return (
    <section className="mx-auto max-w-[1200px] px-4 py-8 sm:px-6">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">
            模擬測驗：選擇題庫（共 {MCQ_QUESTIONS.length} 題）
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            支援「即時練習模式（作答立即批改與播放音效）」與「正式模擬考模式（全部交卷後統一計分）」。
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 rounded-lg border border-slate-200 bg-white p-1">
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setMode('practice');
              }}
              className={`cursor-pointer whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                mode === 'practice'
                  ? 'bg-emerald-700 text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              即時練習模式
            </button>
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setMode('exam');
              }}
              className={`cursor-pointer whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                mode === 'exam'
                  ? 'bg-emerald-700 text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              模擬考交卷模式
            </button>
          </div>

          <button
            type="button"
            onClick={handleReset}
            className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>重置全部作答</span>
          </button>
        </div>
      </div>

      {/* Category Filter */}
      <div className="mt-5 flex flex-wrap items-center gap-1.5 rounded-xl border border-slate-200 bg-white p-1.5">
        <button
          type="button"
          onClick={() => {
            setCategoryFilter('all');
            setCurrentIdx(0);
          }}
          className={`cursor-pointer whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
            categoryFilter === 'all'
              ? 'bg-slate-900 text-white'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          全部 {MCQ_QUESTIONS.length} 題
        </button>
        {CATEGORIES.map((cat) => {
          const count = MCQ_QUESTIONS.filter((q) => q.category === cat.id).length;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => {
                setCategoryFilter(cat.id);
                setCurrentIdx(0);
              }}
              className={`cursor-pointer whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                categoryFilter === cat.id
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {cat.shortLabel} ({count})
            </button>
          );
        })}
      </div>

      {/* Exam Mode Banner */}
      {mode === 'exam' && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white px-5 py-3.5">
          <div className="text-sm text-slate-700">
            {examSubmitted ? (
              <span className="font-semibold text-emerald-800">
                模擬考已交卷！總計答對 {totalCorrect} / {MCQ_QUESTIONS.length} 題（換算分數：{Math.round((totalCorrect / MCQ_QUESTIONS.length) * 100)} 分）
              </span>
            ) : (
              <span>
                模擬考作答中：已填答 <strong className="font-mono tabular-nums">{totalAnswered}</strong> / {MCQ_QUESTIONS.length} 題，完成後請點擊交卷。
              </span>
            )}
          </div>
          {!examSubmitted && (
            <button
              type="button"
              onClick={handleSubmitFullExam}
              className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg bg-emerald-700 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-emerald-800"
            >
              <Award className="h-4 w-4" />
              <span>立即交卷計分</span>
            </button>
          )}
        </div>
      )}

      {/* Two-zone Exam Stage + Navigator */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Question Card */}
        <div className="lg:col-span-8">
          {currentQ && (
            <div className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4 text-xs text-slate-500">
                <span>
                  第 <strong className="font-mono text-slate-900 tabular-nums">{String(currentQ.id).padStart(2, '0')}</strong> 題 ·{' '}
                  {currentCatMeta?.label}
                </span>
                <span className="font-mono tabular-nums">
                  題序 {safeIdx + 1} / {visibleQuestions.length}
                </span>
              </div>

              <h3 className="mt-5 text-lg font-semibold leading-relaxed text-slate-900">
                {currentQ.question}
              </h3>

              <div className="mt-5 space-y-2.5">
                {currentQ.options.map((optText, optIdx) => {
                  const selected = answers[currentQ.id] === optIdx;
                  const isCorrectOpt = currentQ.correctIndex === optIdx;

                  let btnClass =
                    'border-slate-200 bg-white text-slate-800 hover:border-slate-400 hover:bg-slate-50';
                  if (showFeedbackForCurrent) {
                    if (isCorrectOpt) {
                      btnClass = 'border-emerald-600 bg-emerald-50 text-emerald-950 font-medium';
                    } else if (selected && !isCorrectOpt) {
                      btnClass = 'border-red-500 bg-red-50 text-red-950';
                    } else {
                      btnClass = 'border-slate-200 bg-white text-slate-500';
                    }
                  } else if (selected) {
                    btnClass = 'border-emerald-700 bg-emerald-50 text-emerald-950 font-medium';
                  }

                  return (
                    <button
                      key={optIdx}
                      type="button"
                      onClick={() =>
                        handleChooseOption(currentQ.id, optIdx, currentQ.correctIndex)
                      }
                      className={`flex w-full cursor-pointer items-start gap-3 rounded-lg border px-4 py-3 text-left text-sm transition-colors duration-150 ${btnClass}`}
                    >
                      <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-current/25 font-mono text-xs font-semibold">
                        {OPTION_LABELS[optIdx]}
                      </span>
                      <span className="flex-1 leading-relaxed">{optText}</span>
                      {showFeedbackForCurrent && isCorrectOpt && (
                        <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" />
                      )}
                      {showFeedbackForCurrent && selected && !isCorrectOpt && (
                        <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Instant or Post-Submit Explanation */}
              {showFeedbackForCurrent && (
                <div
                  className={`mt-5 rounded-lg border p-4 text-sm ${
                    answers[currentQ.id] === currentQ.correctIndex
                      ? 'border-emerald-200 bg-emerald-50/70 text-emerald-950'
                      : 'border-amber-200 bg-amber-50/70 text-slate-900'
                  }`}
                >
                  <p className="font-semibold">
                    {answers[currentQ.id] === currentQ.correctIndex
                      ? '答對了！'
                      : `答錯了，正確答案為 (${OPTION_LABELS[currentQ.correctIndex]})`}
                  </p>
                  <p className="mt-1 leading-relaxed text-slate-700">
                    解析：{currentQ.explanation}
                  </p>
                </div>
              )}

              {/* Next / Prev buttons */}
              <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4">
                <button
                  type="button"
                  disabled={safeIdx === 0}
                  onClick={() => {
                    soundEngine.playClick();
                    setCurrentIdx((p) => Math.max(0, p - 1));
                  }}
                  className="cursor-pointer rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  上一題
                </button>

                <button
                  type="button"
                  disabled={safeIdx >= visibleQuestions.length - 1}
                  onClick={() => {
                    soundEngine.playClick();
                    setCurrentIdx((p) =>
                      Math.min(visibleQuestions.length - 1, p + 1)
                    );
                  }}
                  className="cursor-pointer rounded-lg bg-emerald-700 px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  下一題
                </button>
              </div>
            </div>
          )}
        </div>

        {/* 1-50 Question Grid Navigator */}
        <div className="lg:col-span-4">
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-sm font-semibold text-slate-900">
                作答題號卡 (1–{MCQ_QUESTIONS.length})
              </h3>
              <span className="font-mono text-xs text-slate-600 tabular-nums">
                {totalAnswered} / {MCQ_QUESTIONS.length} 已答
              </span>
            </div>

            <div className="mt-4 grid grid-cols-5 gap-2 sm:grid-cols-10 lg:grid-cols-5">
              {visibleQuestions.map((q, idx) => {
                const ans = answers[q.id];
                const isActive = idx === safeIdx;
                const revealResult = ans !== undefined && (mode === 'practice' || examSubmitted);
                const isRight = revealResult && ans === q.correctIndex;
                const isWrong = revealResult && ans !== q.correctIndex;

                let cellStyle = 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50';
                if (isRight) {
                  cellStyle = 'border-emerald-300 bg-emerald-100 text-emerald-900 font-semibold';
                } else if (isWrong) {
                  cellStyle = 'border-red-300 bg-red-100 text-red-900 font-semibold';
                } else if (ans !== undefined) {
                  cellStyle = 'border-slate-400 bg-slate-800 text-white font-semibold';
                }

                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setCurrentIdx(idx);
                    }}
                    className={`cursor-pointer rounded-md border py-2 font-mono text-xs tabular-nums transition-transform ${cellStyle} ${
                      isActive ? 'ring-2 ring-emerald-700 ring-offset-1' : ''
                    }`}
                  >
                    {String(q.id).padStart(2, '0')}
                  </button>
                );
              })}
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-slate-100 pt-3 text-xs text-slate-500">
              <span>白底：未作答</span>
              <span className="text-emerald-700">綠底：答對</span>
              <span className="text-red-700">紅底：答錯</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
