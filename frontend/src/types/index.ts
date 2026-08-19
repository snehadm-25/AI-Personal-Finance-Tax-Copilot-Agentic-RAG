export interface User {
  id: string;
  email: string;
  full_name: string;
  created_at: string;
}

export interface Income {
  id: string;
  user_id: string;
  amount: number;
  category: string;
  date: string;
  description?: string;
  created_at: string;
}

export interface Expense {
  id: string;
  user_id: string;
  amount: number;
  category: string;
  date: string;
  description?: string;
  created_at: string;
}

export interface Budget {
  id: string;
  user_id: string;
  category: string;
  monthly_limit: number;
  month_year: string;
  spent_amount: number;
  remaining_amount: number;
  utilization_percentage: number;
  created_at: string;
}

export interface CategoryExpenseSummary {
  category: string;
  amount: number;
  percentage: number;
}

export interface MonthlyTrend {
  month: string;
  income: number;
  expenses: number;
  savings: number;
}

export interface InsightItem {
  category: 'SAVINGS INSIGHT' | 'BUDGET ALERT' | 'SPENDING INSIGHT' | 'TAX INSIGHT' | 'RECOMMENDATION';
  title: string;
  text: string;
  source_indicator: string;
  evidence_excerpt?: string;
}

export interface DashboardSummary {
  total_income: number;
  total_expenses: number;
  total_savings: number;
  savings_rate: number;
  income_mom_change: number;
  expense_mom_change: number;
  monthly_budget: number;
  remaining_budget: number;
  is_over_budget: boolean;
  over_budget_amount: number;
  selected_tax_year: string;
  category_expenses: CategoryExpenseSummary[];
  monthly_trends: MonthlyTrend[];
  budget_utilization: Budget[];
  categorized_insights: InsightItem[];
  insights: string[];
}

export interface DocumentItem {
  id: string;
  user_id: string;
  filename: string;
  file_path: string;
  file_size: number;
  mime_type: string;
  status: 'UPLOADING' | 'PROCESSING' | 'INDEXED' | 'FAILED';
  error_message?: string;
  document_type: string;
  chunk_count: number;
  uploaded_at: string;
}

export interface Citation {
  document_id?: string;
  filename: string;
  page_number?: number;
  section?: string;
  source_type: 'document' | 'tax_knowledge' | 'financial_record';
  excerpt: string;
  tax_year?: string;
}

export interface ToolUsed {
  tool_name: string;
  arguments: Record<string, any>;
  result: any;
}

export interface ChatMessage {
  id: string;
  conversation_id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  citations: Citation[];
  tools_used: ToolUsed[];
  confidence_score: string;
  created_at: string;
}

export interface Conversation {
  id: string;
  user_id: string;
  title: string;
  created_at: string;
  updated_at: string;
  message_count: number;
  messages: ChatMessage[];
}

export interface TaxEstimate {
  tax_year: string;
  filing_status: string;
  gross_income: number;
  standard_deduction: number;
  itemized_deductions: number;
  effective_deduction: number;
  taxable_income: number;
  estimated_tax: number;
  effective_tax_rate: number;
  marginal_tax_rate: number;
  bracket_breakdown: {
    rate: number;
    taxable_in_bracket: number;
    tax_amount: number;
  }[];
  disclaimer: string;
}
