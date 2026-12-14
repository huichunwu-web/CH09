export type TopicCategory =
  | 'fire'
  | 'rice_flour'
  | 'oil'
  | 'salt'
  | 'soy_sauce'
  | 'vinegar'
  | 'tea';

export interface CategoryMeta {
  id: TopicCategory;
  label: string;
  shortLabel: string;
  chapterCode: string;
  description: string;
}

export const CATEGORIES: CategoryMeta[] = [
  {
    id: 'fire',
    label: '壹、材：火的安全',
    shortLabel: '火與瓦斯',
    chapterCode: '01',
    description: 'PVC瓦斯管路與安全閥機制、甲醇與乙醇酒精膏特性比較',
  },
  {
    id: 'rice_flour',
    label: '貳、米及麵粉',
    shortLabel: '米與麵粉',
    chapterCode: '02',
    description: '白米選購冷藏、真假紫糯米花青素判定、黃麴毒素、麵粉蛋白質與SQF',
  },
  {
    id: 'oil',
    label: '參、油品安全',
    shortLabel: '食用油脂',
    chapterCode: '03',
    description: '酸價與總極性化合物、發煙點與稽查四指標、橄欖油、苦茶油、反式脂肪',
  },
  {
    id: 'salt',
    label: '肆、鹽的辨識',
    shortLabel: '食鹽安全',
    chapterCode: '04',
    description: '工業副生鹽危害、A4白紙黑點辨識法、複方鹽與團膳精鹽規範',
  },
  {
    id: 'soy_sauce',
    label: '伍、醬油釀造與檢驗',
    shortLabel: '醬油鑑識',
    chapterCode: '05',
    description: '傳統釀造流程、鹽酸水解與3-MCPD及4-MEI限量、掛壁酒精與發泡測試',
  },
  {
    id: 'vinegar',
    label: '陸、醋的釀造與辨別',
    shortLabel: '食醋辨別',
    chapterCode: '06',
    description: 'WHO/美國/CAS定義、澱粉釀醋三階段、道德與不道德醋、看搖聞喝分辨',
  },
  {
    id: 'tea',
    label: '柒、茶葉食安與自保',
    shortLabel: '茶葉溯源',
    chapterCode: '07',
    description: '三大進口國與混茶農藥問題、TAP 15碼產銷履歷與80°C沖泡自保',
  },
];

export interface StudentProfile {
  studentId: string;
  studentName: string;
  className: string;
}

export interface Flashcard {
  id: string;
  category: TopicCategory;
  frontTitle: string;
  frontPrompt: string;
  backAnswer: string;
  keyDataPoints: string[];
  sourceRef: string;
}

export interface McqQuestion {
  id: number;
  category: TopicCategory;
  question: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
}

export interface RubricCriterion {
  label: string;
  keywords: string[];
  points: number;
}

export interface EssayQuestion {
  id: number;
  category: TopicCategory;
  question: string;
  maxPoints: number;
  rubric: RubricCriterion[];
  sampleAnswer: string;
}

export interface ScenarioQuestion {
  id: string;
  prompt: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  rationale: string;
}

export type AppSection = 'flashcards' | 'mcq' | 'essay' | 'scenarios' | 'report';
