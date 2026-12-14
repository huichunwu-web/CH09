import { Volume2, VolumeX, UserCheck, FileDown } from 'lucide-react';
import { AppSection, StudentProfile } from '../types/study';

interface OverviewHeroProps {
  student: StudentProfile;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onOpenProfileModal: () => void;
  onSelectSection: (section: AppSection) => void;
  masteredCardsCount: number;
  totalCardsCount: number;
  mcqAnsweredCount: number;
  mcqCorrectCount: number;
  mcqTotalCount: number;
  essayCompletedCount: number;
  essayTotalCount: number;
  scenarioCorrectCount: number;
  scenarioTotalCount: number;
}

export function OverviewHero({
  student,
  soundEnabled,
  onToggleSound,
  onOpenProfileModal,
  onSelectSection,
  masteredCardsCount,
  totalCardsCount,
  mcqAnsweredCount,
  mcqCorrectCount,
  mcqTotalCount,
  essayCompletedCount,
  essayTotalCount,
  scenarioCorrectCount,
  scenarioTotalCount,
}: OverviewHeroProps) {
  const hasProfile = Boolean(student.studentId.trim() && student.studentName.trim());

  return (
    <section className="no-print border-b border-slate-200 bg-white">
      <div className="mx-auto max-w-[1200px] px-4 py-8 sm:px-6">
        <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
          {/* Left editorial intro */}
          <div className="flex flex-col justify-between lg:col-span-7">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500">
                <span>第九章教材專題</span>
                <span aria-hidden="true">·</span>
                <span>柴、米、油、鹽、醬、醋、茶之安全</span>
                <span aria-hidden="true">·</span>
                <span>含學習字卡與 {mcqTotalCount + essayTotalCount} 題模擬測驗</span>
              </div>

              <h1 className="mt-3 max-w-2xl text-2xl font-bold tracking-tight text-slate-900 sm:text-4xl [text-wrap:balance]">
                餐廳開門七件事之安全與實務研習平台
              </h1>

              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
                完整涵蓋瓦斯與酒精膏、白米紫糯米與麵粉蛋白、油脂酸價與極性化合物稽查、工業副生鹽、釀造與化學醬油檢驗、食醋釀造及茶葉溯源防範。
              </p>
            </div>

            {/* Student info & audio toolbar */}
            <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-slate-100 pt-5">
              <button
                type="button"
                onClick={onOpenProfileModal}
                className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-300 bg-slate-50 px-4 py-2 text-sm font-medium text-slate-800 transition-colors hover:bg-slate-100"
              >
                <UserCheck className="h-4 w-4 text-emerald-700" />
                <span>
                  {hasProfile
                    ? `學號：${student.studentId} ｜ 姓名：${student.studentName}${student.className ? `（${student.className}）` : ''}`
                    : '尚未登錄學號與姓名（點擊設定）'}
                </span>
              </button>

              <button
                type="button"
                onClick={onToggleSound}
                className={`inline-flex cursor-pointer items-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium transition-colors ${
                  soundEnabled
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                    : 'border-slate-300 bg-white text-slate-600 hover:bg-slate-50'
                }`}
              >
                {soundEnabled ? (
                  <Volume2 className="h-4 w-4 text-emerald-700" />
                ) : (
                  <VolumeX className="h-4 w-4 text-slate-500" />
                )}
                <span>答題音效：{soundEnabled ? '開啟' : '靜音'}</span>
              </button>

              <button
                type="button"
                onClick={() => onSelectSection('report')}
                className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
              >
                <FileDown className="h-4 w-4 text-slate-700" />
                <span>PDF 報告輸出</span>
              </button>
            </div>
          </div>

          {/* Right visual card */}
          <div className="lg:col-span-5">
            <div className="relative h-56 w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-100 lg:h-full">
              <img
                src="/src/assets/images/culinary_safety_hero_1797251456239.jpg"
                alt="餐廳開門七件事：冷壓橄欖油、精鹽、傳統釀造醬油、白米與茶葉"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                }}
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-900/20 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-4 text-white">
                <p className="text-xs font-medium text-slate-200">
                  Chapter 09 · Culinary Safety Essentials
                </p>
                <p className="mt-0.5 text-sm font-semibold">
                  柴・米・油・鹽・醬・醋・茶 食安檢驗與法規實務
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* 4-column progress strip below hero split */}
        <div className="mt-8 grid grid-cols-2 gap-4 border-t border-slate-200 pt-6 lg:grid-cols-4">
          <button
            type="button"
            onClick={() => onSelectSection('flashcards')}
            className="cursor-pointer rounded-xl border border-slate-200 bg-[#F8FAFC] p-4 text-left transition-colors hover:border-emerald-700/40 hover:bg-white"
          >
            <p className="text-xs font-medium text-slate-500">01 · 學習字卡</p>
            <p className="mt-1.5 font-mono text-2xl font-semibold text-slate-900 tabular-nums">
              {masteredCardsCount} / {totalCardsCount}
            </p>
            <p className="mt-1 text-xs text-slate-600">已熟記重點概念卡片</p>
          </button>

          <button
            type="button"
            onClick={() => onSelectSection('mcq')}
            className="cursor-pointer rounded-xl border border-slate-200 bg-[#F8FAFC] p-4 text-left transition-colors hover:border-emerald-700/40 hover:bg-white"
          >
            <p className="text-xs font-medium text-slate-500">02 · 選擇題庫</p>
            <p className="mt-1.5 font-mono text-2xl font-semibold text-slate-900 tabular-nums">
              {mcqAnsweredCount} / {mcqTotalCount}
            </p>
            <p className="mt-1 text-xs text-slate-600">
              答對 {mcqCorrectCount} 題（正確率{' '}
              {mcqAnsweredCount > 0
                ? Math.round((mcqCorrectCount / mcqAnsweredCount) * 100)
                : 0}
              %）
            </p>
          </button>

          <button
            type="button"
            onClick={() => onSelectSection('essay')}
            className="cursor-pointer rounded-xl border border-slate-200 bg-[#F8FAFC] p-4 text-left transition-colors hover:border-emerald-700/40 hover:bg-white"
          >
            <p className="text-xs font-medium text-slate-500">03 · 問答測驗</p>
            <p className="mt-1.5 font-mono text-2xl font-semibold text-slate-900 tabular-nums">
              {essayCompletedCount} / {essayTotalCount}
            </p>
            <p className="mt-1 text-xs text-slate-600">已完成作答與關鍵字檢核</p>
          </button>

          <button
            type="button"
            onClick={() => onSelectSection('scenarios')}
            className="cursor-pointer rounded-xl border border-slate-200 bg-[#F8FAFC] p-4 text-left transition-colors hover:border-emerald-700/40 hover:bg-white"
          >
            <p className="text-xs font-medium text-slate-500">04 · 情境分析</p>
            <p className="mt-1.5 font-mono text-2xl font-semibold text-slate-900 tabular-nums">
              {scenarioCorrectCount} / {scenarioTotalCount}
            </p>
            <p className="mt-1 text-xs text-slate-600">四大實驗室案例診斷通過</p>
          </button>
        </div>
      </div>
    </section>
  );
}
