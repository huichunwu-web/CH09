import { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, RotateCw, Shuffle, CheckCircle2, Circle } from 'lucide-react';
import { CATEGORIES, Flashcard, TopicCategory } from '../types/study';
import { FLASHCARDS } from '../data/flashcards';
import { soundEngine } from '../utils/soundEffects';

interface FlashcardsSectionProps {
  masteredIds: string[];
  onToggleMastered: (id: string) => void;
}

export function FlashcardsSection({
  masteredIds,
  onToggleMastered,
}: FlashcardsSectionProps) {
  const [selectedCategory, setSelectedCategory] = useState<'all' | TopicCategory>('all');
  const [onlyReview, setOnlyReview] = useState(false);
  const [shuffledOrder, setShuffledOrder] = useState<string[] | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  const filteredCards = useMemo<Flashcard[]>(() => {
    let list = FLASHCARDS.filter((card) =>
      selectedCategory === 'all' ? true : card.category === selectedCategory
    );
    if (onlyReview) {
      list = list.filter((card) => !masteredIds.includes(card.id));
    }
    if (shuffledOrder) {
      const orderMap = new Map(shuffledOrder.map((id, idx) => [id, idx]));
      list = [...list].sort(
        (a, b) => (orderMap.get(a.id) ?? 999) - (orderMap.get(b.id) ?? 999)
      );
    }
    return list;
  }, [selectedCategory, onlyReview, masteredIds, shuffledOrder]);

  useEffect(() => {
    setCurrentIndex(0);
    setIsFlipped(false);
  }, [selectedCategory, onlyReview]);

  const safeIndex = filteredCards.length > 0 ? Math.min(currentIndex, filteredCards.length - 1) : 0;
  const currentCard = filteredCards[safeIndex];
  const isMastered = currentCard ? masteredIds.includes(currentCard.id) : false;

  const handleFlip = () => {
    if (!currentCard) return;
    soundEngine.playFlip();
    setIsFlipped((prev) => !prev);
  };

  const handlePrev = () => {
    if (filteredCards.length === 0) return;
    soundEngine.playClick();
    setIsFlipped(false);
    setCurrentIndex((prev) => (prev - 1 + filteredCards.length) % filteredCards.length);
  };

  const handleNext = () => {
    if (filteredCards.length === 0) return;
    soundEngine.playClick();
    setIsFlipped(false);
    setCurrentIndex((prev) => (prev + 1) % filteredCards.length);
  };

  const handleShuffle = () => {
    soundEngine.playClick();
    const ids = [...FLASHCARDS.map((c) => c.id)];
    for (let i = ids.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [ids[i], ids[j]] = [ids[j], ids[i]];
    }
    setShuffledOrder(ids);
    setCurrentIndex(0);
    setIsFlipped(false);
  };

  const handleToggleMaster = () => {
    if (!currentCard) return;
    const willBeMastered = !masteredIds.includes(currentCard.id);
    if (willBeMastered) {
      soundEngine.playMastered();
    } else {
      soundEngine.playClick();
    }
    onToggleMastered(currentCard.id);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (e.code === 'Space') {
        e.preventDefault();
        handleFlip();
      } else if (e.code === 'ArrowRight') {
        handleNext();
      } else if (e.code === 'ArrowLeft') {
        handlePrev();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const categoryMeta = currentCard
    ? CATEGORIES.find((c) => c.id === currentCard.category)
    : undefined;

  return (
    <section className="mx-auto max-w-[1200px] px-4 py-8 sm:px-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">
            學習字卡研習
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            點擊卡片或按空白鍵翻面檢視法規標準與核心比較，使用左右鍵切換張數。
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setOnlyReview((prev) => !prev)}
            className={`cursor-pointer whitespace-nowrap rounded-lg border px-3.5 py-2 text-xs font-medium transition-colors ${
              onlyReview
                ? 'border-amber-300 bg-amber-50 text-amber-900'
                : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            {onlyReview ? '目前顯示：待複習字卡' : '篩選：僅看未熟記'}
          </button>

          <button
            type="button"
            onClick={handleShuffle}
            className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50"
          >
            <Shuffle className="h-3.5 w-3.5" />
            <span>隨機洗牌</span>
          </button>
        </div>
      </div>

      {/* Category Filter Bar */}
      <div className="mt-5 flex flex-wrap items-center gap-1.5 rounded-xl border border-slate-200 bg-white p-1.5">
        <button
          type="button"
          onClick={() => setSelectedCategory('all')}
          className={`cursor-pointer whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
            selectedCategory === 'all'
              ? 'bg-emerald-700 text-white'
              : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
          }`}
        >
          全部主題 ({FLASHCARDS.length})
        </button>
        {CATEGORIES.map((cat) => {
          const count = FLASHCARDS.filter((c) => c.category === cat.id).length;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.id)}
              className={`cursor-pointer whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                selectedCategory === cat.id
                  ? 'bg-emerald-700 text-white'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              {cat.shortLabel} ({count})
            </button>
          );
        })}
      </div>

      {/* Main Flashcard Stage */}
      {filteredCards.length === 0 ? (
        <div className="mt-8 rounded-xl border border-slate-200 bg-white p-10 text-center">
          <p className="text-base font-semibold text-slate-900">
            此分類下的字卡已全數標記為熟記
          </p>
          <p className="mt-1 text-sm text-slate-600">
            您可以關閉「僅看未熟記」篩選，重新複習所有字卡。
          </p>
          <button
            type="button"
            onClick={() => setOnlyReview(false)}
            className="mt-4 cursor-pointer rounded-lg bg-emerald-700 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-800"
          >
            顯示全部字卡
          </button>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Card viewport */}
          <div className="lg:col-span-8">
            <div className="perspective-1200">
              <div
                role="button"
                tabIndex={0}
                onClick={handleFlip}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleFlip();
                }}
                aria-label="點擊翻轉字卡"
                className={`transform-style-3d relative min-h-[340px] w-full cursor-pointer transition-transform duration-300 ease-out sm:min-h-[360px] ${
                  isFlipped ? 'rotate-y-180' : ''
                }`}
              >
                {/* Front Face */}
                <div className="backface-hidden absolute inset-0 flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 sm:p-8">
                  <div className="flex items-center justify-between gap-4 text-xs text-slate-500">
                    <span>
                      {categoryMeta?.label} · {currentCard.sourceRef}
                    </span>
                    <span className="font-mono tabular-nums">
                      第 {String(safeIndex + 1).padStart(2, '0')} /{' '}
                      {String(filteredCards.length).padStart(2, '0')} 張
                    </span>
                  </div>

                  <div className="my-auto py-4">
                    <p className="text-xs font-medium text-emerald-700">
                      正面提問 · 點擊翻看解答
                    </p>
                    <h3 className="mt-2 text-xl font-bold text-slate-900 sm:text-2xl [text-wrap:balance]">
                      {currentCard.frontTitle}
                    </h3>
                    <p className="mt-3 text-base leading-relaxed text-slate-700">
                      {currentCard.frontPrompt}
                    </p>
                  </div>

                  <div className="flex items-center justify-between border-t border-slate-100 pt-4 text-xs text-slate-500">
                    <span>狀態：{isMastered ? '已熟記' : '研習中'}</span>
                    <span className="inline-flex items-center gap-1 font-medium text-emerald-700">
                      <RotateCw className="h-3.5 w-3.5" />
                      翻轉檢視重點解析
                    </span>
                  </div>
                </div>

                {/* Back Face */}
                <div className="backface-hidden rotate-y-180 absolute inset-0 flex flex-col justify-between rounded-xl border border-emerald-200 bg-[#F8FAFC] p-6 sm:p-8">
                  <div className="flex items-center justify-between gap-4 text-xs text-slate-500">
                    <span>重點解答 · {categoryMeta?.shortLabel}</span>
                    <span className="font-mono tabular-nums">
                      {currentCard.sourceRef}
                    </span>
                  </div>

                  <div className="my-auto py-3">
                    <p className="whitespace-pre-line text-sm leading-relaxed text-slate-800 sm:text-base">
                      {currentCard.backAnswer}
                    </p>

                    <div className="mt-4 border-t border-slate-200 pt-3">
                      <p className="text-xs font-semibold text-slate-700">
                        必考數據與關鍵字：
                      </p>
                      <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium text-emerald-800">
                        {currentCard.keyDataPoints.map((pt, i) => (
                          <span key={pt}>
                            {i > 0 && (
                              <span className="mr-3 text-slate-300" aria-hidden="true">
                                |
                              </span>
                            )}
                            {pt}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between border-t border-slate-200 pt-4 text-xs text-slate-500">
                    <span>點擊卡片可翻回題目面</span>
                    <span className="inline-flex items-center gap-1 font-medium text-slate-700">
                      <RotateCw className="h-3.5 w-3.5" />
                      返回正面
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Card Controls */}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handlePrev}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
                >
                  <ChevronLeft className="h-4 w-4" />
                  <span>上一張</span>
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
                >
                  <span>下一張</span>
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>

              <button
                type="button"
                onClick={handleToggleMaster}
                className={`inline-flex cursor-pointer items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${
                  isMastered
                    ? 'border border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                    : 'bg-emerald-700 text-white hover:bg-emerald-800'
                }`}
              >
                {isMastered ? (
                  <>
                    <CheckCircle2 className="h-4 w-4" />
                    <span>已標記熟記（點擊取消）</span>
                  </>
                ) : (
                  <>
                    <Circle className="h-4 w-4" />
                    <span>標記為已熟記</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Right Deck List */}
          <div className="lg:col-span-4">
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h3 className="text-sm font-semibold text-slate-900">
                  字卡目錄清單
                </h3>
                <span className="font-mono text-xs text-slate-500 tabular-nums">
                  已熟記 {masteredIds.length}/{FLASHCARDS.length}
                </span>
              </div>
              <div className="mt-3 max-h-[340px] space-y-1.5 overflow-y-auto pr-1">
                {filteredCards.map((card, idx) => {
                  const active = idx === safeIndex;
                  const done = masteredIds.includes(card.id);
                  return (
                    <button
                      key={card.id}
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        setCurrentIndex(idx);
                        setIsFlipped(false);
                      }}
                      className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-xs transition-colors ${
                        active
                          ? 'bg-emerald-50 font-semibold text-emerald-900'
                          : 'text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <span className="truncate">
                        {String(idx + 1).padStart(2, '0')}. {card.frontTitle}
                      </span>
                      <span
                        className={`shrink-0 font-mono text-[11px] ${
                          done ? 'text-emerald-700' : 'text-slate-400'
                        }`}
                      >
                        {done ? '已熟記' : '待複習'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
