import { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  XCircle,
  FlaskConical,
  Flame,
  Droplets,
  PackageCheck,
} from 'lucide-react';
import { SCENARIO_MODULES, ScenarioModuleMeta } from '../data/scenarios';
import { soundEngine } from '../utils/soundEffects';

interface ScenarioAnalysisSectionProps {
  scenarioAnswers: Record<string, number>;
  onSelectScenarioAnswer: (questionId: string, optionIndex: number) => void;
}

export function ScenarioAnalysisSection({
  scenarioAnswers,
  onSelectScenarioAnswer,
}: ScenarioAnalysisSectionProps) {
  const [activeTab, setActiveTab] = useState<ScenarioModuleMeta['id']>('oil_lab');

  // Lab 1: Oil Inspection State
  const [smokePoint, setSmokePoint] = useState(215);
  const [acidValue, setAcidValue] = useState(1.6);
  const [tpcPercent, setTpcPercent] = useState(18);
  const [foamRatio, setFoamRatio] = useState(25);
  const [hasOdor, setHasOdor] = useState(false);

  // Lab 2: Fire & Alcohol State
  const [hoseAged, setHoseAged] = useState(false);
  const [safetyValveInstalled, setSafetyValveInstalled] = useState(true);
  const [alcoholType, setAlcoholType] = useState<'methanol' | 'ethanol'>('methanol');

  // Lab 3: Soy Sauce & Vinegar Forensic State
  const [forensicSample, setForensicSample] = useState<
    'trad_soy' | 'mass_soy' | 'chem_soy' | 'brew_vinegar' | 'chem_vinegar'
  >('trad_soy');

  // Lab 4: Pantry Receiving State
  const [riceTestType, setRiceTestType] = useState<'real' | 'fake'>('real');
  const [saltSample, setSaltSample] = useState<'refined' | 'byproduct'>('refined');
  const [flourWaterKg, setFlourWaterKg] = useState(0.65);
  const [tapCodeInput, setTapCodeInput] = useState('660000111044546');
  const [teaBrewTemp, setTeaBrewTemp] = useState(85);
  const [discardFirstBrew, setDiscardFirstBrew] = useState(true);

  const activeModule =
    SCENARIO_MODULES.find((m) => m.id === activeTab) || SCENARIO_MODULES[0];

  const handleAnswer = (qId: string, optIdx: number, correctIdx: number) => {
    onSelectScenarioAnswer(qId, optIdx);
    if (optIdx === correctIdx) {
      soundEngine.playCorrect();
    } else {
      soundEngine.playWrong();
    }
  };

  // Lab 1 Compliance Evaluation
  const oilViolations: string[] = [];
  if (smokePoint < 170) oilViolations.push('發煙點溫度低於 170°C');
  if (foamRatio > 50 && hasOdor)
    oilViolations.push('色深粘漬具油耗味，且泡沫面積超過油炸鍋 1/2 以上');
  if (acidValue > 2.0) oilViolations.push('酸價超過 2.0 mg KOH/g（試紙變黃）');
  if (tpcPercent >= 25) oilViolations.push('總極性化合物含量達 25% 以上');
  const isOilCompliant = oilViolations.length === 0;

  // Lab 4 TAP check
  const cleanTap = tapCodeInput.trim();
  const isTapValid = /^\d{15}$/.test(cleanTap);

  return (
    <section className="mx-auto max-w-[1200px] px-4 py-8 sm:px-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-slate-900">
          實務情境分析與實驗室模擬
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          操作互動式參數控制面板與檢驗模擬器，即時判讀法規合規狀態，並完成下方實務情境決策題。
        </p>
      </div>

      {/* Scenario Selector Tabs */}
      <div className="mt-5 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { id: 'oil_lab' as const, label: '情境一：油炸油稽查實驗室', icon: Droplets },
          { id: 'fire_lab' as const, label: '情境二：瓦斯管線與酒精膏', icon: Flame },
          { id: 'ferment_lab' as const, label: '情境三：醬油與食醋鑑識', icon: FlaskConical },
          { id: 'pantry_lab' as const, label: '情境四：米麵鹽茶驗收室', icon: PackageCheck },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setActiveTab(tab.id);
              }}
              className={`flex cursor-pointer items-center gap-2.5 rounded-xl border px-4 py-3 text-left text-sm font-medium transition-colors ${
                active
                  ? 'border-emerald-700 bg-emerald-700 text-white'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span className="truncate">{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Interactive Two-Zone Sandbox */}
      <div className="mt-6 rounded-xl border border-slate-200 bg-white p-6">
        <div className="border-b border-slate-100 pb-4">
          <p className="text-xs font-medium text-emerald-700">
            {activeModule.categoryLabel}
          </p>
          <h3 className="mt-1 text-xl font-bold text-slate-900">
            {activeModule.title}
          </h3>
          <p className="mt-1 text-sm text-slate-600">{activeModule.description}</p>
        </div>

        {/* LAB 1: OIL INSPECTION */}
        {activeTab === 'oil_lab' && (
          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-7">
              <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
                <img
                  src="/src/assets/images/oil_testing_lab_1797251455502.jpg"
                  alt="油炸油酸價試紙與溫度計檢測實驗台"
                  referrerPolicy="no-referrer"
                  className="h-48 w-full object-cover"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                  }}
                />
                <div className="p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-slate-900">
                      稽查判定結果：
                    </span>
                    <span
                      className={`inline-flex items-center gap-1.5 font-mono text-sm font-bold ${
                        isOilCompliant ? 'text-emerald-700' : 'text-red-700'
                      }`}
                    >
                      {isOilCompliant ? (
                        <>
                          <CheckCircle2 className="h-4 w-4" />
                          <span>NOMINAL · 符合規範可繼續使用</span>
                        </>
                      ) : (
                        <>
                          <AlertTriangle className="h-4 w-4" />
                          <span>VIOLATION · 違反規範，應立即全部換油</span>
                        </>
                      )}
                    </span>
                  </div>

                  {!isOilCompliant && (
                    <ul className="mt-3 space-y-1 border-t border-slate-200 pt-3 text-xs text-red-800">
                      {oilViolations.map((v) => (
                        <li key={v}>• 違規項目：{v}</li>
                      ))}
                    </ul>
                  )}

                  {/* Simulated acid strip visual */}
                  <div className="mt-4 flex items-center justify-between rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-xs">
                    <span className="font-medium text-slate-700">
                      酸價試紙顯色模擬：
                    </span>
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`h-4 w-14 rounded border border-slate-300 ${
                          acidValue > 2.0 ? 'bg-amber-400' : 'bg-emerald-600'
                        }`}
                      />
                      <span className="font-mono font-medium text-slate-800 tabular-nums">
                        {acidValue > 2.0 ? '試紙變黃（> 2.0 須換油）' : '試紙正常（≤ 2.0）'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-4 rounded-xl border border-slate-200 bg-[#F8FAFC] p-5 lg:col-span-5">
              <h4 className="text-sm font-semibold text-slate-900">
                油鍋檢測參數調整控制台
              </h4>

              <div>
                <div className="flex justify-between text-xs font-medium text-slate-700">
                  <label htmlFor="oil-smoke">發煙點溫度</label>
                  <span className="font-mono tabular-nums">{smokePoint} °C（底線 &lt; 170°C）</span>
                </div>
                <input
                  id="oil-smoke"
                  type="range"
                  min={140}
                  max={250}
                  value={smokePoint}
                  onChange={(e) => setSmokePoint(Number(e.target.value))}
                  className="mt-1.5 w-full accent-emerald-700"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-medium text-slate-700">
                  <label htmlFor="oil-acid">酸價 (AV 值)</label>
                  <span className="font-mono tabular-nums">{acidValue.toFixed(1)} mg KOH/g（上限 2.0）</span>
                </div>
                <input
                  id="oil-acid"
                  type="range"
                  min={0.5}
                  max={3.5}
                  step={0.1}
                  value={acidValue}
                  onChange={(e) => setAcidValue(Number(e.target.value))}
                  className="mt-1.5 w-full accent-emerald-700"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-medium text-slate-700">
                  <label htmlFor="oil-tpc">總極性化合物含量</label>
                  <span className="font-mono tabular-nums">{tpcPercent}%（上限 25%）</span>
                </div>
                <input
                  id="oil-tpc"
                  type="range"
                  min={5}
                  max={40}
                  value={tpcPercent}
                  onChange={(e) => setTpcPercent(Number(e.target.value))}
                  className="mt-1.5 w-full accent-emerald-700"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-medium text-slate-700">
                  <label htmlFor="oil-foam">油炸鍋泡沫覆蓋面積</label>
                  <span className="font-mono tabular-nums">{foamRatio}%（上限 50%）</span>
                </div>
                <input
                  id="oil-foam"
                  type="range"
                  min={0}
                  max={90}
                  value={foamRatio}
                  onChange={(e) => setFoamRatio(Number(e.target.value))}
                  className="mt-1.5 w-full accent-emerald-700"
                />
              </div>

              <label className="flex cursor-pointer items-center gap-2 pt-1 text-xs font-medium text-slate-700">
                <input
                  type="checkbox"
                  checked={hasOdor}
                  onChange={(e) => setHasOdor(e.target.checked)}
                  className="h-4 w-4 rounded accent-emerald-700"
                />
                <span>油色深粘漬並具顯著油耗異味</span>
              </label>
            </div>
          </div>
        )}

        {/* LAB 2: FIRE & ALCOHOL PASTE */}
        {activeTab === 'fire_lab' && (
          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Gas hose & safety valve interactive diagram */}
            <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-5 lg:col-span-6">
              <h4 className="text-sm font-semibold text-slate-900">
                入爐口金屬包覆瓦斯管與安全閥模擬
              </h4>
              <p className="mt-1 text-xs text-slate-600">
                切換管線硬化破裂與安全閥安裝狀態，觀察瓦斯壓力與火災風險變化。
              </p>

              <div className="mt-4 rounded-lg border border-slate-200 bg-white p-4">
                <svg viewBox="0 0 420 150" className="w-full" aria-label="瓦斯管線與安全閥構造圖">
                  {/* Gas source & Valve */}
                  <rect x="16" y="48" width="64" height="54" rx="6" fill="#E2E8F0" stroke="#64748B" />
                  <text x="48" y="79" textAnchor="middle" fontSize="11" fill="#0F172A" fontWeight="600">
                    瓦斯開關
                  </text>

                  {/* Safety Valve */}
                  <rect
                    x="94"
                    y="42"
                    width="74"
                    height="66"
                    rx="8"
                    fill={safetyValveInstalled ? '#ECFDF5' : '#FEF2F2'}
                    stroke={safetyValveInstalled ? '#047857' : '#DC2626'}
                    strokeWidth="2"
                  />
                  <text
                    x="131"
                    y="70"
                    textAnchor="middle"
                    fontSize="11"
                    fontWeight="600"
                    fill={safetyValveInstalled ? '#065F46' : '#991B1B'}
                  >
                    {safetyValveInstalled ? '安全閥啟用' : '未裝安全閥'}
                  </text>
                  <text x="131" y="88" textAnchor="middle" fontSize="10" fill="#475569">
                    {hoseAged && safetyValveInstalled
                      ? '壓降→自動切斷'
                      : safetyValveInstalled
                      ? '壓力正常'
                      : '無自動切斷'}
                  </text>

                  {/* Metal braided outer + PVC inner hose */}
                  <rect x="168" y="61" width="150" height="28" rx="4" fill="#94A3B8" />
                  <rect
                    x="168"
                    y="67"
                    width="150"
                    height="16"
                    fill={hoseAged ? '#FCA5A5' : '#BAE6FD'}
                  />
                  <text x="243" y="79" textAnchor="middle" fontSize="10" fill="#0F172A" fontWeight="600">
                    內層 PVC 塑膠（外包金屬）
                  </text>
                  {hoseAged && (
                    <path d="M240 54 L248 67 L236 83 L247 96" stroke="#DC2626" strokeWidth="2.5" fill="none" />
                  )}

                  {/* Stove burner */}
                  <rect x="318" y="48" width="84" height="54" rx="6" fill="#1E293B" />
                  <text x="360" y="79" textAnchor="middle" fontSize="11" fill="#F8FAFC" fontWeight="600">
                    吧檯炊具爐口
                  </text>
                </svg>

                <div
                  className={`mt-3 rounded-lg border px-3.5 py-2.5 text-xs font-medium ${
                    hoseAged && !safetyValveInstalled
                      ? 'border-red-300 bg-red-50 text-red-900'
                      : hoseAged && safetyValveInstalled
                      ? 'border-amber-300 bg-amber-50 text-amber-900'
                      : 'border-emerald-200 bg-emerald-50 text-emerald-900'
                  }`}
                >
                  {hoseAged && !safetyValveInstalled
                    ? '危險警報：PVC 管高熱老化破裂且無安全閥，外洩瓦斯遇火源將瞬間引燃周圍可燃物！'
                    : hoseAged && safetyValveInstalled
                    ? '安全防護啟動：PVC 管老化破裂導致壓力下降，安全閥感應後已自動關閉瓦斯輸送，請立即更換新管。'
                    : '正常狀態：PVC 內層管路完好無凹痕老化，建議仍須定期巡檢。'}
                </div>
              </div>

              <div className="mt-4 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setHoseAged((p) => !p);
                  }}
                  className={`cursor-pointer rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors ${
                    hoseAged
                      ? 'border-red-300 bg-red-50 text-red-800'
                      : 'border-slate-300 bg-white text-slate-700'
                  }`}
                >
                  {hoseAged ? '模擬狀態：PVC 高熱硬化破裂' : '模擬 PVC 高熱硬化破裂'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setSafetyValveInstalled((p) => !p);
                  }}
                  className={`cursor-pointer rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors ${
                    safetyValveInstalled
                      ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                      : 'border-slate-300 bg-white text-slate-700'
                  }`}
                >
                  {safetyValveInstalled ? '已裝設瓦斯安全閥' : '未裝設瓦斯安全閥'}
                </button>
              </div>
            </div>

            {/* Methanol vs Ethanol Comparison Simulator */}
            <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-5 lg:col-span-6">
              <h4 className="text-sm font-semibold text-slate-900">
                酒精膏成分安全比對（表 9-1）
              </h4>
              <div className="mt-3 flex gap-2">
                <button
                  type="button"
                  onClick={() => setAlcoholType('methanol')}
                  className={`cursor-pointer rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${
                    alcoholType === 'methanol'
                      ? 'bg-red-700 text-white'
                      : 'border border-slate-300 bg-white text-slate-700'
                  }`}
                >
                  甲醇 (CH3OH) 酒精膏
                </button>
                <button
                  type="button"
                  onClick={() => setAlcoholType('ethanol')}
                  className={`cursor-pointer rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${
                    alcoholType === 'ethanol'
                      ? 'bg-emerald-700 text-white'
                      : 'border border-slate-300 bg-white text-slate-700'
                  }`}
                >
                  乙醇 (C2H5OH) 酒精膏
                </button>
              </div>

              <div className="mt-4 overflow-hidden rounded-lg border border-slate-200 bg-white">
                <table className="w-full text-left text-xs">
                  <tbody className="divide-y divide-slate-100">
                    <tr>
                      <th className="bg-slate-50 px-3.5 py-2 font-medium text-slate-600">化學式 / 價格</th>
                      <td className="px-3.5 py-2 font-mono text-slate-900">
                        {alcoholType === 'methanol' ? 'CH3OH ｜ 便宜' : 'C2H5OH ｜ 較貴'}
                      </td>
                    </tr>
                    <tr>
                      <th className="bg-slate-50 px-3.5 py-2 font-medium text-slate-600">燃燒表現</th>
                      <td className="px-3.5 py-2 text-slate-900">
                        {alcoholType === 'methanol' ? '無煙垢、火力好' : '鍋底易黑、火力較差'}
                      </td>
                    </tr>
                    <tr>
                      <th className="bg-slate-50 px-3.5 py-2 font-medium text-slate-600">極性與水和性</th>
                      <td className="px-3.5 py-2 text-slate-900">
                        {alcoholType === 'methanol' ? '大（水和性大）' : '較小'}
                      </td>
                    </tr>
                    <tr>
                      <th className="bg-slate-50 px-3.5 py-2 font-medium text-slate-600">對眼睛傷害 / 毒性</th>
                      <td
                        className={`px-3.5 py-2 font-semibold ${
                          alcoholType === 'methanol' ? 'text-red-700' : 'text-emerald-700'
                        }`}
                      >
                        {alcoholType === 'methanol'
                          ? '對眼睛傷害大 · 毒性大（白色或粉紅色）'
                          : '對眼睛傷害較小 · 毒性較小（無色透明）'}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* LAB 3: SOY SAUCE & VINEGAR FORENSICS */}
        {activeTab === 'ferment_lab' && (
          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
                <img
                  src="/src/assets/images/fermentation_craft_lab_1797251457159.jpg"
                  alt="傳統陶甕釀造醬油與玻璃瓶釀造米醋檢體"
                  referrerPolicy="no-referrer"
                  className="h-48 w-full object-cover"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                  }}
                />
                <div className="p-4">
                  <p className="text-xs font-semibold text-slate-700">
                    選擇待測調味品檢體：
                  </p>
                  <div className="mt-2.5 flex flex-col gap-1.5">
                    {[
                      { id: 'trad_soy' as const, label: '檢體 1：傳統釀造黑豆醬油（固體發酵 4–6 月）' },
                      { id: 'mass_soy' as const, label: '檢體 2：大量液體釀造醬油（脫脂黃豆粉 1–3 月）' },
                      { id: 'chem_soy' as const, label: '檢體 3：化學水解醬油（鹽酸強迫分解 2–7 天）' },
                      { id: 'brew_vinegar' as const, label: '檢體 4：天然釀造醋（糖化→酒精→醋酸三階段）' },
                      { id: 'chem_vinegar' as const, label: '檢體 5：化學合成醋精（冰醋酸稀釋）' },
                    ].map((s) => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => {
                          soundEngine.playClick();
                          setForensicSample(s.id);
                        }}
                        className={`cursor-pointer rounded-lg border px-3 py-2 text-left text-xs font-medium transition-colors ${
                          forensicSample === s.id
                            ? 'border-emerald-700 bg-emerald-50 text-emerald-900 font-semibold'
                            : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        {s.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-5 lg:col-span-7">
              <h4 className="text-sm font-semibold text-slate-900">
                實驗室鑑識反應結果面板
              </h4>

              {forensicSample.endsWith('soy') ? (
                <div className="mt-4 space-y-3">
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div className="rounded-lg border border-slate-200 bg-white p-3.5">
                      <p className="text-xs font-medium text-slate-500">1. 瓶身掛壁情形</p>
                      <p className="mt-1 text-sm font-semibold text-slate-900">
                        {forensicSample === 'trad_soy'
                          ? '掛壁情形最多（含蛋白、蛋白腖＋約20%油脂）'
                          : forensicSample === 'mass_soy'
                          ? '掛壁情形次之（有蛋白腖但脫脂無油脂）'
                          : '無掛壁情形（只有胺基酸且無油脂）'}
                      </p>
                    </div>
                    <div className="rounded-lg border border-slate-200 bg-white p-3.5">
                      <p className="text-xs font-medium text-slate-500">2. 酒精沉澱測試</p>
                      <p className="mt-1 text-sm font-semibold text-slate-900">
                        {forensicSample === 'chem_soy'
                          ? '清澈無沉澱（胺基酸不與酒精沉澱）'
                          : '產生明顯白色沉澱（蛋白胨、蛋白腖遇酒精沉澱）'}
                      </p>
                    </div>
                    <div className="rounded-lg border border-slate-200 bg-white p-3.5">
                      <p className="text-xs font-medium text-slate-500">3. 搖晃發泡與消泡</p>
                      <p className="mt-1 text-sm font-semibold text-slate-900">
                        {forensicSample === 'chem_soy'
                          ? '泡沫很多，但極易被鈉鹽添加物快速消泡'
                          : '泡沫較小且不多，殺菌蛋白老化使泡沫消除很慢'}
                      </p>
                    </div>
                    <div className="rounded-lg border border-slate-200 bg-white p-3.5">
                      <p className="text-xs font-medium text-slate-500">4. 果糖酸與法規標示</p>
                      <p className="mt-1 text-sm font-semibold text-slate-900">
                        {forensicSample === 'chem_soy'
                          ? '果糖酸常 > 0.1% ｜ 標示「水解醬油」'
                          : '果糖酸極低 ｜ 標示「釀造醬油」（玻璃瓶裝）'}
                      </p>
                    </div>
                  </div>
                  <div className="rounded-lg border border-slate-200 bg-white p-3.5 text-xs text-slate-700">
                    <strong>食安提醒：</strong>化學醬油須監測致癌物 3-MCPD（限量 0.3 ppm）及第 3/4 類焦糖色素 4-MEI（200 / 250 mg/kg）；含蔗糖素醬油避免用於燒烤與油炸。
                  </div>
                </div>
              ) : (
                <div className="mt-4 space-y-3">
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div className="rounded-lg border border-slate-200 bg-white p-3.5">
                      <p className="text-xs font-medium text-slate-500">看（外觀色澤）</p>
                      <p className="mt-1 text-sm font-semibold text-slate-900">
                        {forensicSample === 'brew_vinegar'
                          ? '淡黃色或金黃色'
                          : '透明、無明顯顏色（不宜使用）'}
                      </p>
                    </div>
                    <div className="rounded-lg border border-slate-200 bg-white p-3.5">
                      <p className="text-xs font-medium text-slate-500">搖（泡沫表現）</p>
                      <p className="mt-1 text-sm font-semibold text-slate-900">
                        {forensicSample === 'brew_vinegar'
                          ? '泡沫多、久久不散'
                          : '泡沫少、消失很快'}
                      </p>
                    </div>
                    <div className="rounded-lg border border-slate-200 bg-white p-3.5">
                      <p className="text-xs font-medium text-slate-500">聞（氣味特徵）</p>
                      <p className="mt-1 text-sm font-semibold text-slate-900">
                        {forensicSample === 'brew_vinegar'
                          ? '味道香醇不刺鼻'
                          : '強烈刺激、薰眼'}
                      </p>
                    </div>
                    <div className="rounded-lg border border-slate-200 bg-white p-3.5">
                      <p className="text-xs font-medium text-slate-500">喝（口感體驗）</p>
                      <p className="mt-1 text-sm font-semibold text-slate-900">
                        {forensicSample === 'brew_vinegar'
                          ? '口感甘醇（經三階段天然發酵）'
                          : '刺舌、入喉有酸辣刺激嗆感'}
                      </p>
                    </div>
                  </div>
                  <div className="rounded-lg border border-slate-200 bg-white p-3.5 text-xs text-slate-700">
                    <strong>稽查要點：</strong>CAS 釀造食醋不可添加醋酸、冰醋酸或其他酸味劑；冰醋酸稀釋之醋精常見於「薑絲大腸」與「速成泡菜」。
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* LAB 4: PANTRY RECEIVING */}
        {activeTab === 'pantry_lab' && (
          <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
            {/* Purple Rice & Salt */}
            <div className="space-y-4 rounded-xl border border-slate-200 bg-[#F8FAFC] p-5">
              <div>
                <h4 className="text-sm font-semibold text-slate-900">
                  1. 紫糯米加醋試驗與 A4 白紙驗鹽
                </h4>
                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setRiceTestType('real')}
                    className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-medium ${
                      riceTestType === 'real'
                        ? 'bg-emerald-700 text-white'
                        : 'border border-slate-300 bg-white text-slate-700'
                    }`}
                  >
                    真紫糯米（花青素）
                  </button>
                  <button
                    type="button"
                    onClick={() => setRiceTestType('fake')}
                    className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-medium ${
                      riceTestType === 'fake'
                        ? 'bg-red-700 text-white'
                        : 'border border-slate-300 bg-white text-slate-700'
                    }`}
                  >
                    假紫糯米（色素染色）
                  </button>
                </div>
                <p className="mt-2 rounded-lg border border-slate-200 bg-white p-3 text-xs text-slate-800">
                  {riceTestType === 'real'
                    ? '醋試驗結果：呈紅色反應！水溶性佳，確認為天然花青素。'
                    : '醋試驗結果：顏色不變！為人工色素染色之假紫糯米，應予退貨。'}
                </p>
              </div>

              <div className="border-t border-slate-200 pt-4">
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setSaltSample('refined')}
                    className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-medium ${
                      saltSample === 'refined'
                        ? 'bg-emerald-700 text-white'
                        : 'border border-slate-300 bg-white text-slate-700'
                    }`}
                  >
                    高級精鹽（團膳專用）
                  </button>
                  <button
                    type="button"
                    onClick={() => setSaltSample('byproduct')}
                    className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-medium ${
                      saltSample === 'byproduct'
                        ? 'bg-red-700 text-white'
                        : 'border border-slate-300 bg-white text-slate-700'
                    }`}
                  >
                    疑似工業副生鹽
                  </button>
                </div>
                <div className="mt-2 rounded-lg border border-slate-200 bg-white p-3 text-xs text-slate-800">
                  <div className="mb-1.5 flex h-8 items-center justify-around rounded border border-dashed border-slate-300 bg-white">
                    {saltSample === 'byproduct' ? (
                      <>
                        <span className="h-1.5 w-1.5 rounded-full bg-slate-900" />
                        <span className="h-1 w-1 rounded-full bg-slate-900" />
                        <span className="h-1.5 w-1.5 rounded-full bg-slate-900" />
                        <span className="text-[11px] font-semibold text-red-700">
                          A4 白紙上發現黑色點！
                        </span>
                      </>
                    ) : (
                      <span className="text-[11px] font-medium text-emerald-700">
                        A4 白紙潔白無黑色點
                      </span>
                    )}
                  </div>
                  {saltSample === 'byproduct'
                    ? '警告：Epoxy 回收鹽可能含高量丙二酚及四溴丙二酚，嚴禁食品與醃製使用！'
                    : '合格：團膳業僅可使用高級精鹽；結石及代謝障礙者應減用複方鹽。'}
                </div>
              </div>
            </div>

            {/* Flour hydration + Tea TAP 15 digit & 80C brew */}
            <div className="space-y-4 rounded-xl border border-slate-200 bg-[#F8FAFC] p-5">
              <div>
                <div className="flex justify-between text-xs font-semibold text-slate-800">
                  <label htmlFor="flour-water">2. 1 公斤麵粉吸水量測試</label>
                  <span className="font-mono tabular-nums">{flourWaterKg.toFixed(2)} kg</span>
                </div>
                <input
                  id="flour-water"
                  type="range"
                  min={0.4}
                  max={1.5}
                  step={0.05}
                  value={flourWaterKg}
                  onChange={(e) => setFlourWaterKg(Number(e.target.value))}
                  className="mt-1.5 w-full accent-emerald-700"
                />
                <p
                  className={`mt-1.5 text-xs font-medium ${
                    flourWaterKg > 0.85 ? 'text-red-700' : 'text-emerald-800'
                  }`}
                >
                  {flourWaterKg > 0.85
                    ? '吸水能力超強：此麵粉過度添加改良劑或有問題的機會較高！建議選用中筋或 SQF 驗證麵粉。'
                    : '吸水量正常（1 公斤約吸一斤多一點的水），麵粉天然性佳。'}
                </p>
              </div>

              <div className="border-t border-slate-200 pt-4">
                <label htmlFor="tap-input" className="block text-xs font-semibold text-slate-800">
                  3. 茶葉產銷履歷 TAP 追溯碼驗證（須為 15 碼）
                </label>
                <input
                  id="tap-input"
                  type="text"
                  value={tapCodeInput}
                  onChange={(e) => setTapCodeInput(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-xs text-slate-900"
                />
                <p
                  className={`mt-1 text-xs font-medium ${
                    isTapValid ? 'text-emerald-700' : 'text-red-700'
                  }`}
                >
                  {isTapValid
                    ? `驗證通過：共 ${cleanTap.length} 碼數字，符合 TAP 15 碼規範。`
                    : `疑似假冒！目前為 ${cleanTap.length} 碼（非 15 碼就是假的）。`}
                </p>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <label className="font-medium text-slate-700">
                    沖泡水溫：<span className="font-mono tabular-nums">{teaBrewTemp} °C</span>
                  </label>
                  <input
                    type="range"
                    min={50}
                    max={100}
                    value={teaBrewTemp}
                    onChange={(e) => setTeaBrewTemp(Number(e.target.value))}
                    className="w-32 accent-emerald-700"
                  />
                  <label className="flex cursor-pointer items-center gap-1.5 font-medium text-slate-700">
                    <input
                      type="checkbox"
                      checked={discardFirstBrew}
                      onChange={(e) => setDiscardFirstBrew(e.target.checked)}
                      className="h-3.5 w-3.5 accent-emerald-700"
                    />
                    <span>倒掉第一泡</span>
                  </label>
                </div>
                <p className="mt-1 text-xs text-slate-600">
                  {teaBrewTemp > 80 && discardFirstBrew
                    ? '自保成功：以高於 80°C 熱水沖泡並倒掉第一泡，可去除大部分農藥殘留。'
                    : '提醒：須以「高於 80°C」熱水沖泡並「將第一泡倒掉」，才能有效去除大部分農藥殘留。'}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Scenario Diagnostic Questions */}
        <div className="mt-8 border-t border-slate-200 pt-6">
          <h4 className="text-base font-bold text-slate-900">
            本情境實務判斷測驗
          </h4>
          <div className="mt-4 space-y-5">
            {activeModule.questions.map((sq, qIndex) => {
              const selected = scenarioAnswers[sq.id];
              const answered = selected !== undefined;
              const isCorrect = selected === sq.correctIndex;

              return (
                <div
                  key={sq.id}
                  className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-5"
                >
                  <p className="text-sm font-semibold leading-relaxed text-slate-900">
                    情境題 {qIndex + 1}：{sq.prompt}
                  </p>
                  <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {sq.options.map((opt, optIdx) => {
                      const chosen = selected === optIdx;
                      const rightOpt = sq.correctIndex === optIdx;
                      let cls =
                        'border-slate-200 bg-white text-slate-700 hover:border-slate-400';
                      if (answered) {
                        if (rightOpt) {
                          cls = 'border-emerald-600 bg-emerald-50 text-emerald-950 font-semibold';
                        } else if (chosen) {
                          cls = 'border-red-500 bg-red-50 text-red-950';
                        }
                      }
                      return (
                        <button
                          key={optIdx}
                          type="button"
                          onClick={() => handleAnswer(sq.id, optIdx, sq.correctIndex)}
                          className={`flex cursor-pointer items-start gap-2 rounded-lg border px-3.5 py-2.5 text-left text-xs leading-relaxed transition-colors ${cls}`}
                        >
                          <span className="font-mono font-semibold">
                            {String.fromCharCode(65 + optIdx)}.
                          </span>
                          <span className="flex-1">{opt}</span>
                          {answered && rightOpt && (
                            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700" />
                          )}
                          {answered && chosen && !rightOpt && (
                            <XCircle className="h-4 w-4 shrink-0 text-red-600" />
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {answered && (
                    <p
                      className={`mt-3 rounded-lg border px-3.5 py-2.5 text-xs leading-relaxed ${
                        isCorrect
                          ? 'border-emerald-200 bg-emerald-50 text-emerald-950'
                          : 'border-amber-200 bg-amber-50 text-slate-900'
                      }`}
                    >
                      <strong>診斷說明：</strong>
                      {sq.rationale}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
