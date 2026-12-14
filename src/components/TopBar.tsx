import { AppSection, StudentProfile } from '../types/study';

interface TopBarProps {
  activeSection: AppSection;
  onSelectSection: (section: AppSection) => void;
  student: StudentProfile;
  onOpenProfileModal: () => void;
}

const NAV_ITEMS: { id: AppSection; label: string }[] = [
  { id: 'flashcards', label: '學習字卡' },
  { id: 'mcq', label: '選擇題庫' },
  { id: 'essay', label: '問答測驗' },
  { id: 'scenarios', label: '情境分析' },
  { id: 'report', label: '成績與匯出' },
];

export function TopBar({
  activeSection,
  onSelectSection,
  student,
  onOpenProfileModal,
}: TopBarProps) {
  const hasStudent = Boolean(student.studentId.trim() && student.studentName.trim());

  return (
    <header className="no-print sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-8 px-4 py-3.5 sm:px-6">
        {/* Zone 1: Single-line wordmark */}
        <button
          type="button"
          onClick={() => onSelectSection('flashcards')}
          className="cursor-pointer whitespace-nowrap shrink-0 text-left text-base font-bold tracking-tight text-slate-900 sm:text-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-700"
        >
          開門七件事食安研習
        </button>

        {/* Zone 2: 5 concise single-line nav links */}
        <nav
          aria-label="主導覽選單"
          className="hidden items-center gap-6 md:flex"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectSection(item.id)}
                className={`cursor-pointer whitespace-nowrap shrink-0 border-b-2 py-1 text-sm font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-700 ${
                  isActive
                    ? 'border-emerald-700 text-emerald-800 font-semibold'
                    : 'border-transparent text-slate-600 hover:border-slate-300 hover:text-slate-900'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="shrink-0">
          <button
            type="button"
            onClick={onOpenProfileModal}
            className="cursor-pointer whitespace-nowrap shrink-0 rounded-lg bg-emerald-700 px-4 py-2 text-xs font-semibold text-white transition-colors duration-150 hover:bg-emerald-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 sm:text-sm"
          >
            {hasStudent ? `${student.studentId} ${student.studentName}` : '登錄學號姓名'}
          </button>
        </div>
      </div>

      {/* Mobile navigation strip */}
      <nav
        aria-label="行動版導覽"
        className="flex items-center gap-4 overflow-x-auto border-t border-slate-100 px-4 py-2 md:hidden"
      >
        {NAV_ITEMS.map((item) => {
          const isActive = activeSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectSection(item.id)}
              className={`cursor-pointer whitespace-nowrap shrink-0 border-b-2 py-1 text-xs font-medium transition-colors ${
                isActive
                  ? 'border-emerald-700 text-emerald-800 font-semibold'
                  : 'border-transparent text-slate-600'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>
    </header>
  );
}
