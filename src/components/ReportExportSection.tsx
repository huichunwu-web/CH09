import { useMemo, useRef, useState } from 'react';
import { FileDown, Printer, UserCheck } from 'lucide-react';
import { StudentProfile } from '../types/study';
import { FLASHCARDS } from '../data/flashcards';
import { MCQ_QUESTIONS } from '../data/mcqQuestions';
import { ESSAY_QUESTIONS } from '../data/essayQuestions';
import { SCENARIO_MODULES } from '../data/scenarios';
import { evaluateEssayRubric } from './EssayExamSection';
import { exportReportNodesToPdf } from '../utils/pdfExport';
import { soundEngine } from '../utils/soundEffects';

interface ReportExportSectionProps {
  student: StudentProfile;
  onOpenProfileModal: () => void;
  masteredCardIds: string[];
  mcqAnswers: Record<number, number>;
  essayAnswers: Record<number, string>;
  essayCheckedIds: number[];
  scenarioAnswers: Record<string, number>;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

export function ReportExportSection({
  student,
  onOpenProfileModal,
  masteredCardIds,
  mcqAnswers,
  essayAnswers,
  essayCheckedIds,
  scenarioAnswers,
}: ReportExportSectionProps) {
  const [mcqFilterMode, setMcqFilterMode] = useState<'wrong_only' | 'all'>('wrong_only');
  const [includeEssays, setIncludeEssays] = useState(true);
  const [isExporting, setIsExporting] = useState(false);
  const [exportMessage, setExportMessage] = useState('');

  const reportContainerRef = useRef<HTMLDivElement>(null);

  const mcqAnsweredCount = useMemo(
    () => MCQ_QUESTIONS.filter((q) => mcqAnswers[q.id] !== undefined).length,
    [mcqAnswers]
  );
  const mcqCorrectCount = useMemo(
    () => MCQ_QUESTIONS.filter((q) => mcqAnswers[q.id] === q.correctIndex).length,
    [mcqAnswers]
  );

  const essayScore = useMemo(
    () =>
      ESSAY_QUESTIONS.reduce((sum, q) => {
        const text = essayAnswers[q.id] || '';
        return sum + evaluateEssayRubric(q, text).earned;
      }, 0),
    [essayAnswers]
  );

  const allScenarioQuestions = useMemo(
    () => SCENARIO_MODULES.flatMap((m) => m.questions),
    []
  );
  const scenarioCorrectCount = allScenarioQuestions.filter(
    (q) => scenarioAnswers[q.id] === q.correctIndex
  ).length;

  const filteredMcqList = useMemo(() => {
    if (mcqFilterMode === 'all') return MCQ_QUESTIONS;
    return MCQ_QUESTIONS.filter(
      (q) => mcqAnswers[q.id] !== undefined && mcqAnswers[q.id] !== q.correctIndex
    );
  }, [mcqFilterMode, mcqAnswers]);

  // Chunk MCQs into pages of 10 rows for clean A4 pagination
  const mcqPages = useMemo(() => {
    const chunks: typeof MCQ_QUESTIONS[] = [];
    for (let i = 0; i < filteredMcqList.length; i += 10) {
      chunks.push(filteredMcqList.slice(i, i + 10));
    }
    return chunks;
  }, [filteredMcqList]);

  // Chunk Essays into pages of 3 questions for clean A4 pagination
  const essayPages = useMemo(() => {
    if (!includeEssays) return [];
    const chunks: typeof ESSAY_QUESTIONS[] = [];
    for (let i = 0; i < ESSAY_QUESTIONS.length; i += 3) {
      chunks.push(ESSAY_QUESTIONS.slice(i, i + 3));
    }
    return chunks;
  }, [includeEssays]);

  const handleDownloadPdf = async () => {
    if (!student.studentId.trim() || !student.studentName.trim()) {
      onOpenProfileModal();
      setExportMessage('請先填寫學生學號與姓名後再進行 PDF 輸出。');
      return;
    }

    if (!reportContainerRef.current) return;
    setIsExporting(true);
    setExportMessage('');
    try {
      const pageEls = Array.from(
        reportContainerRef.current.querySelectorAll<HTMLElement>('[data-pdf-page="true"]')
      );
      const safeId = student.studentId.replace(/[^a-zA-Z0-9_-]/g, '');
      const filename = `CH09_食安研習報告_${safeId}_${student.studentName}.pdf`;
      await exportReportNodesToPdf(pageEls, filename);
      soundEngine.playComplete();
      setExportMessage(`已成功匯出 PDF：${filename}`);
    } catch (err) {
      setExportMessage(
        err instanceof Error ? `匯出失敗：${err.message}` : 'PDF 匯出發生錯誤，請改用列印功能。'
      );
    } finally {
      setIsExporting(false);
    }
  };

  const todayStr = new Date().toLocaleDateString('zh-TW', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });

  return (
    <section className="mx-auto max-w-[1200px] px-4 py-8 sm:px-6">
      {/* Control Toolbar */}
      <div className="no-print flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-white p-6 md:flex-row md:items-center">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">
            學習成績總結與 PDF 報告輸出
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            預覽 A4 成績單與作答明細，支援一鍵匯出為實體 PDF 檔案或瀏覽器直接列印。
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onOpenProfileModal}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <UserCheck className="h-4 w-4 text-emerald-700" />
            <span>編輯學號姓名</span>
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <Printer className="h-4 w-4" />
            <span>列印預覽</span>
          </button>

          <button
            type="button"
            disabled={isExporting}
            onClick={handleDownloadPdf}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-emerald-700 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-emerald-800 disabled:cursor-wait disabled:opacity-60"
          >
            <FileDown className="h-4 w-4" />
            <span>{isExporting ? '正在產生 PDF...' : '下載 A4 PDF 報告'}</span>
          </button>
        </div>
      </div>

      {/* Export Filter Options */}
      <div className="no-print mt-4 flex flex-wrap items-center gap-4 rounded-xl border border-slate-200 bg-white px-5 py-3.5 text-xs">
        <span className="font-semibold text-slate-700">選擇題明細輸出範圍：</span>
        <label className="flex cursor-pointer items-center gap-1.5 text-slate-700">
          <input
            type="radio"
            name="mcq-export-mode"
            checked={mcqFilterMode === 'wrong_only'}
            onChange={() => setMcqFilterMode('wrong_only')}
            className="accent-emerald-700"
          />
          <span>僅列出選擇題錯題解析（節省頁數）</span>
        </label>
        <label className="flex cursor-pointer items-center gap-1.5 text-slate-700">
          <input
            type="radio"
            name="mcq-export-mode"
            checked={mcqFilterMode === 'all'}
            onChange={() => setMcqFilterMode('all')}
            className="accent-emerald-700"
          />
          <span>列出全部 {MCQ_QUESTIONS.length} 題作答紀錄</span>
        </label>

        <label className="flex cursor-pointer items-center gap-1.5 border-l border-slate-200 pl-4 text-slate-700">
          <input
            type="checkbox"
            checked={includeEssays}
            onChange={(e) => setIncludeEssays(e.target.checked)}
            className="accent-emerald-700"
          />
          <span>包含 10 題問答題作答與參考答案</span>
        </label>
      </div>

      {exportMessage && (
        <div className="no-print mt-3 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-900">
          {exportMessage}
        </div>
      )}

      {/* Printable / Exportable A4 Pages */}
      <div ref={reportContainerRef} className="mt-6 space-y-6">
        {/* PAGE 1: Summary & Scenario Analysis */}
        <div
          data-pdf-page="true"
          className="mx-auto w-full max-w-[794px] rounded-xl border border-slate-200 bg-white p-8 shadow-xs print:border-none print:shadow-none"
        >
          <div className="flex items-start justify-between border-b-2 border-slate-900 pb-4">
            <div>
              <p className="text-xs font-medium text-slate-500">
                第九章：餐廳開門七件事（柴、米、油、鹽、醬、醋、茶）之安全
              </p>
              <h3 className="mt-1 text-xl font-bold text-slate-900">
                學習歷程與模擬測驗成績報告單
              </h3>
            </div>
            <div className="text-right font-mono text-xs text-slate-600 tabular-nums">
              <p>匯出日期：{todayStr}</p>
              <p className="mt-0.5">評量版本：CH09 完整版</p>
            </div>
          </div>

          {/* Student Info Grid */}
          <div className="mt-5 grid grid-cols-3 gap-4 rounded-lg border border-slate-200 bg-[#F8FAFC] p-4 text-sm">
            <div>
              <p className="text-xs text-slate-500">學生學號</p>
              <p className="mt-0.5 font-mono font-semibold text-slate-900">
                {student.studentId || '尚未登錄'}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500">學生姓名</p>
              <p className="mt-0.5 font-semibold text-slate-900">
                {student.studentName || '尚未登錄'}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500">班級／系所</p>
              <p className="mt-0.5 font-medium text-slate-900">
                {student.className || '未填寫'}
              </p>
            </div>
          </div>

          {/* 4-Metric Result Table */}
          <div className="mt-6">
            <h4 className="text-sm font-bold text-slate-900">一、各單元評量成績總覽</h4>
            <table className="mt-2.5 w-full border-collapse border border-slate-200 text-xs">
              <thead>
                <tr className="bg-slate-100 text-left text-slate-700">
                  <th className="border border-slate-200 px-3 py-2">學習項目</th>
                  <th className="border border-slate-200 px-3 py-2">完成進度</th>
                  <th className="border border-slate-200 px-3 py-2">得分／達成率</th>
                  <th className="border border-slate-200 px-3 py-2">備註說明</th>
                </tr>
              </thead>
              <tbody className="text-slate-800">
                <tr>
                  <td className="border border-slate-200 px-3 py-2.5 font-medium">學習字卡研習</td>
                  <td className="border border-slate-200 px-3 py-2.5 font-mono tabular-nums">
                    {masteredCardIds.length} / {FLASHCARDS.length} 張熟記
                  </td>
                  <td className="border border-slate-200 px-3 py-2.5 font-mono tabular-nums">
                    {Math.round((masteredCardIds.length / FLASHCARDS.length) * 100)}%
                  </td>
                  <td className="border border-slate-200 px-3 py-2.5">涵蓋七大食安核心重點</td>
                </tr>
                <tr>
                  <td className="border border-slate-200 px-3 py-2.5 font-medium">模擬測驗：選擇題（{MCQ_QUESTIONS.length}題）</td>
                  <td className="border border-slate-200 px-3 py-2.5 font-mono tabular-nums">
                    已答 {mcqAnsweredCount} / {MCQ_QUESTIONS.length} 題
                  </td>
                  <td className="border border-slate-200 px-3 py-2.5 font-mono font-bold text-emerald-800 tabular-nums">
                    {Math.round((mcqCorrectCount / MCQ_QUESTIONS.length) * 100)} 分（答對 {mcqCorrectCount} 題）
                  </td>
                  <td className="border border-slate-200 px-3 py-2.5">滿分 100 分（依答對比例換算）</td>
                </tr>
                <tr>
                  <td className="border border-slate-200 px-3 py-2.5 font-medium">模擬測驗：問答題（10題）</td>
                  <td className="border border-slate-200 px-3 py-2.5 font-mono tabular-nums">
                    已檢核 {essayCheckedIds.length} / 10 題
                  </td>
                  <td className="border border-slate-200 px-3 py-2.5 font-mono font-bold text-emerald-800 tabular-nums">
                    {essayScore} / 100 分
                  </td>
                  <td className="border border-slate-200 px-3 py-2.5">依關鍵字評分標準核計</td>
                </tr>
                <tr>
                  <td className="border border-slate-200 px-3 py-2.5 font-medium">實務情境分析（4大實驗室）</td>
                  <td className="border border-slate-200 px-3 py-2.5 font-mono tabular-nums">
                    答對 {scenarioCorrectCount} / {allScenarioQuestions.length} 題
                  </td>
                  <td className="border border-slate-200 px-3 py-2.5 font-mono tabular-nums">
                    {Math.round((scenarioCorrectCount / allScenarioQuestions.length) * 100)}%
                  </td>
                  <td className="border border-slate-200 px-3 py-2.5">油炸油稽查、火源、醬醋、米鹽茶</td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Scenario Details */}
          <div className="mt-6">
            <h4 className="text-sm font-bold text-slate-900">二、實務情境分析作答紀錄</h4>
            <div className="mt-2.5 space-y-2.5">
              {allScenarioQuestions.map((sq, idx) => {
                const chosen = scenarioAnswers[sq.id];
                const isRight = chosen === sq.correctIndex;
                return (
                  <div
                    key={sq.id}
                    className="rounded-lg border border-slate-200 p-3 text-xs leading-relaxed"
                  >
                    <div className="flex items-center justify-between font-semibold text-slate-900">
                      <span>情境題 {idx + 1}</span>
                      <span
                        className={
                          chosen === undefined
                            ? 'text-slate-400'
                            : isRight
                            ? 'text-emerald-700'
                            : 'text-red-700'
                        }
                      >
                        {chosen === undefined
                          ? '未作答'
                          : isRight
                          ? '判斷正確'
                          : `判斷錯誤（正解：${OPTION_LETTERS[sq.correctIndex]}）`}
                      </span>
                    </div>
                    <p className="mt-1 text-slate-700">{sq.prompt}</p>
                    <p className="mt-1 text-slate-500">解析：{sq.rationale}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* SUBSEQUENT PAGES: MCQ Breakdown */}
        {mcqPages.map((chunk, pageIdx) => (
          <div
            key={`mcq-page-${pageIdx}`}
            data-pdf-page="true"
            className="mx-auto w-full max-w-[794px] rounded-xl border border-slate-200 bg-white p-8 shadow-xs print:break-before-page print:border-none print:shadow-none"
          >
            <div className="flex items-center justify-between border-b border-slate-300 pb-3">
              <h4 className="text-sm font-bold text-slate-900">
                三、選擇題作答明細（
                {mcqFilterMode === 'wrong_only' ? '錯題檢討' : `全 ${MCQ_QUESTIONS.length} 題明細`} · 第{' '}
                {pageIdx + 1} 頁）
              </h4>
              <span className="font-mono text-xs text-slate-500">
                {student.studentId} {student.studentName}
              </span>
            </div>

            <div className="mt-4 space-y-2.5">
              {chunk.map((q) => {
                const chosen = mcqAnswers[q.id];
                const isRight = chosen === q.correctIndex;
                return (
                  <div
                    key={q.id}
                    className="rounded-lg border border-slate-200 p-2.5 text-xs leading-relaxed"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-semibold text-slate-900">
                        {String(q.id).padStart(2, '0')}. {q.question}
                      </p>
                      <span
                        className={`shrink-0 font-mono font-semibold ${
                          chosen === undefined
                            ? 'text-slate-400'
                            : isRight
                            ? 'text-emerald-700'
                            : 'text-red-700'
                        }`}
                      >
                        {chosen === undefined
                          ? '未答'
                          : isRight
                          ? `選 ${OPTION_LETTERS[chosen]} ✓`
                          : `選 ${OPTION_LETTERS[chosen]} ✗（正解 ${OPTION_LETTERS[q.correctIndex]}）`}
                      </span>
                    </div>
                    <p className="mt-1 text-slate-600">
                      正確選項：({OPTION_LETTERS[q.correctIndex]}) {q.options[q.correctIndex]} ｜ 解析：{q.explanation}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        ))}

        {/* SUBSEQUENT PAGES: Essay Breakdown */}
        {essayPages.map((chunk, pageIdx) => (
          <div
            key={`essay-page-${pageIdx}`}
            data-pdf-page="true"
            className="mx-auto w-full max-w-[794px] rounded-xl border border-slate-200 bg-white p-8 shadow-xs print:break-before-page print:border-none print:shadow-none"
          >
            <div className="flex items-center justify-between border-b border-slate-300 pb-3">
              <h4 className="text-sm font-bold text-slate-900">
                四、問答申論題作答與參考解析（第 {pageIdx + 1} 頁）
              </h4>
              <span className="font-mono text-xs text-slate-500">
                {student.studentId} {student.studentName}
              </span>
            </div>

            <div className="mt-4 space-y-4">
              {chunk.map((q) => {
                const text = essayAnswers[q.id] || '';
                const evalRes = evaluateEssayRubric(q, text);
                return (
                  <div
                    key={q.id}
                    className="rounded-lg border border-slate-200 p-3.5 text-xs leading-relaxed"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-bold text-slate-900">
                        問答 {String(q.id).padStart(2, '0')}. {q.question}
                      </p>
                      <span className="shrink-0 font-mono font-bold text-emerald-800">
                        {evalRes.earned} / {evalRes.max} 分
                      </span>
                    </div>
                    <div className="mt-2 rounded bg-slate-50 p-2.5">
                      <p className="font-semibold text-slate-700">學生作答：</p>
                      <p className="mt-0.5 whitespace-pre-line text-slate-800">
                        {text.trim() || '（尚未填寫作答）'}
                      </p>
                    </div>
                    <div className="mt-2 rounded bg-emerald-50/50 p-2.5">
                      <p className="font-semibold text-emerald-900">參考答案：</p>
                      <p className="mt-0.5 whitespace-pre-line text-slate-700">
                        {q.sampleAnswer}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
