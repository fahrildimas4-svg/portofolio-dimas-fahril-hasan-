export type ExpenseCategory =
  | 'Makanan & Minuman'
  | 'Transportasi'
  | 'Belanja Pribadi'
  | 'Tagihan & Utilitas'
  | 'Hiburan & Rekreasi'
  | 'Kesehatan'
  | 'Lain-lain';

export interface Expense {
  id: string;
  title: string;
  amount: number;
  category: ExpenseCategory;
  date: string; // YYYY-MM-DD
  notes?: string;
}

export interface BudgetConfig {
  monthlyLimit: number;
  categoryLimits: Record<ExpenseCategory, number>;
}

export interface AIAnalysisResult {
  summary: string;
  suggestions: string[];
  healthScore: number; // 0 - 100 representing financial tracking health / saving discipline
  categoryReview: {
    category: ExpenseCategory;
    status: 'Aman' | 'Peringatan' | 'Bahaya'; // Safe, Warning, Danger
    message: string;
  }[];
  timestamp: string;
}

export const CATEGORY_COLORS: Record<ExpenseCategory, string> = {
  'Makanan & Minuman': '#692a1a', // Vintage reddish-brown
  'Transportasi': '#1c3e35',     // Matte dark green
  'Belanja Pribadi': '#8f6828',  // Antique brass/gold
  'Tagihan & Utilitas': '#1d3557',// Deep Prussian blue
  'Hiburan & Rekreasi': '#4a2840',// Dark plum/magenta
  'Kesehatan': '#405952',        // Muted sage/teal
  'Lain-lain': '#4f5d75',         // Steel gray
};

export const CATEGORY_ICONS: Record<ExpenseCategory, string> = {
  'Makanan & Minuman': 'Utensils',
  'Transportasi': 'Car',
  'Belanja Pribadi': 'ShoppingBag',
  'Tagihan & Utilitas': 'Receipt',
  'Hiburan & Rekreasi': 'Sparkles',
  'Kesehatan': 'HeartPulse',
  'Lain-lain': 'FolderClosed',
};
