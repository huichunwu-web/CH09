import { useState } from 'react';
import { CheckCircle2, Eye, EyeOff, Sparkles } from 'lucide-react';
import { CATEGORIES, EssayQuestion } from '../types/study';
import { ESSAY_QUESTIONS } from '../data/essayQuestions';
import { soundEngine } from '../utils/soundEffects';

interface EssayExamSectionProps {
  essayAnswers: Record<number, string>;
  onChangeAnswer: (questionId: number, text: string) => void;
  checkedIds: number[];
  onMarkChecked: (questionId: number) => void;
}

export function evaluateEssayRubric(question: EssayQuestion, answerText: string) {
  const normalized = answerText.trim().toLowerCase();
  let earned = 0;
  const details = question.rubric.map((criterion) => {
    const matched =
      normalized.length > 0 &&
      criterion.keywords.some((kw) => normalized.includes(kw.toLowerCase()));
    if (matched) earned += criterion.points;
    return {
      ...criterion,
      matched,
    };
  });
  return {
    earned,
    max: question.maxPoints,
    details,
  };
}

export function EssayExamSection({
  essayAnswers,
  onChangeAnswer,
  checkedIds,
  onMarkChecked,
}: EssayExamSectionProps) {
  const [revealedSamples, setRevealedSamples] = useState<Record<number, boolean>>({});

  const toggleSample = (id: number) => {
    soundEngine.playFlip();
    setRevealedSamples((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleCheck = (q: EssayQuestion) => {
    const text = essayAnswers[q.id] || '';
    const result = evaluateEssayRubric(q, text);
    if (result.earned >= Math.ceil(q.maxPoints * 0.6)) {
      soundEngine.playCorrect();
    } else {
      soundEngine.playWrong();
    }
    onMarkChecked(q.id);
    setRevealedSamples((prev) => ({ ...prev, [q.id]: true }));
  };

  const totalScore = ESSAY_QUESTIONS.reduce((sum, q) => {
    if (!checkedIds.includes(q.id)) return sum;
    return sum + evaluateEssayRubric(q, essayAnswers[q.id] || '').earned;
  }, 0);

  return (
    <section className="mx-auto max-w-[1200px] px-4 py-8 sm:px-6">
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-5 sm:flex-row sm:items-end">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">
            模擬測驗：問答申論題（共 10 題）
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            針對核心法規、數據標準與鑑定原理作答。作答後點擊「進行關鍵字評分檢核」，系統將依評分標準核對重點並顯示標準參考解答。
          </p>
        </div>

        <div className="shrink-0 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-right">
          <p className="text-xs text-slate-500">問答題累積檢核得分</p>
          <p className="font-mono text-xl font-bold text-emerald-800 tabular-nums">
            {totalScore} / 100 分
          </p>
        </div>
      </div>

      <div className="mt-6 space-y-6">
        {ESSAY_QUESTIONS.map((q) => {
          const text = essayAnswers[q.id] || '';
          const isChecked = checkedIds.includes(q.id);
          const evalResult = evaluateEssayRubric(q, text);
          const showSample = Boolean(revealedSamples[q.id]);
          const catMeta = CATEGORIES.find((c) => c.id === q.category);

          return (
            <article
              key={q.id}
              className="rounded-xl border border-slate-200 bg-white p-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                <span>
                  問答第 <strong className="font-mono text-slate-900 tabular-nums">{String(q.id).padStart(2, '0')}</strong> 題 ·{' '}
                  {catMeta?.label}
                </span>
                <span className="font-mono tabular-nums">配分 {q.maxPoints} 分</span>
              </div>

              <h3 className="mt-2.5 text-base font-semibold leading-relaxed text-slate-900 sm:text-lg">
                {q.question}
              </h3>

              <div className="mt-4">
                <label
                  htmlFor={`essay-input-${q.id}`}
                  className="sr-only"
                >
                  第 {q.id} 題作答區
                </label>
                <textarea
                  id={`essay-input-${q.id}`}
                  rows={4}
                  value={text}
                  onChange={(e) => onChangeAnswer(q.id, e.target.value)}
                  placeholder="請輸入您的完整作答內容（可條列關鍵數值、原理與法規規定）..."
                  className="w-full rounded-lg border border-slate-300 bg-[#F8FAFC] p-3.5 text-sm leading-relaxed text-slate-900 focus:border-emerald-700 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-700/20"
                />
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleCheck(q)}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-emerald-700 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-emerald-800"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>進行關鍵字評分檢核</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => toggleSample(q.id)}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50"
                  >
                    {showSample ? (
                      <>
                        <EyeOff className="h-3.5 w-3.5" />
                        <span>隱藏標準解答</span>
                      </>
                    ) : (
                      <>
                        <Eye className="h-3.5 w-3.5" />
                        <span>檢視標準參考解答</span>
                      </>
                    )}
                  </button>
                </div>

                {isChecked && (
                  <span className="font-mono text-sm font-semibold text-emerald-800 tabular-nums">
                    檢核得分：{evalResult.earned} / {evalResult.max} 分
                  </span>
                )}
              </div>

              {/* Rubric breakdown */}
              {isChecked && (
                <div className="mt-4 rounded-lg border border-slate-200 bg-[#F8FAFC] p-4">
                  <p className="text-xs font-semibold text-slate-700">
                    評分向度檢核明細：
                  </p>
                  <ul className="mt-2 space-y-1.5 text-xs">
                    {evalResult.details.map((item, idx) => (
                      <li
                        key={idx}
                        className="flex items-start justify-between gap-3"
                      >
                        <span
                          className={`flex items-start gap-1.5 ${
                            item.matched ? 'text-emerald-800 font-medium' : 'text-slate-500'
                          }`}
                        >
                          <CheckCircle2
                            className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${
                              item.matched ? 'text-emerald-700' : 'text-slate-300'
                            }`}
                          />
                          <span>{item.label}</span>
                        </span>
                        <span className="shrink-0 font-mono tabular-nums text-slate-600">
                          {item.matched ? `+${item.points}` : '0'} / {item.points} 分
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Sample Answer */}
              {showSample && (
                <div className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50/50 p-4">
                  <p className="text-xs font-semibold text-emerald-900">
                    教材標準參考解答：
                  </p>
                  <p className="mt-1.5 whitespace-pre-line text-sm leading-relaxed text-slate-800">
                    {q.sampleAnswer}
                  </p>
                </div>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}
