import { db } from './db.ts';
import { round2 } from '../shared/finance.ts';

interface FinancialContextSnapshot {
  currency: string;
  business_name: string;
  current_month: string;
  previous_month: string;
  summary: {
    total_invoiced: number;
    total_collected_revenue: number;
    outstanding_receivables: number;
    total_expenses: number;
    net_profit: number;
    expense_to_revenue_ratio_pct: number;
  };
  this_month: {
    invoiced: number;
    collected: number;
    expenses: number;
  };
  previous_month_totals: {
    invoiced: number;
    collected: number;
    expenses: number;
  };
  expense_by_category: Array<{ category: string; total: number }>;
  unpaid_or_partial_invoices: Array<{
    invoice_number: string;
    customer_name: string;
    grand_total: number;
    amount_paid: number;
    balance_due: number;
    payment_status: string;
    due_date: string;
  }>;
  monthly_breakdown: Array<{
    month: string;
    revenue: number;
    expenses: number;
  }>;
}

export function buildUserFinancialContext(userId: string): FinancialContextSnapshot {
  const user = db
    .prepare('SELECT currency FROM users WHERE id = ?')
    .get(userId) as { currency: string } | undefined;
  const biz = db
    .prepare('SELECT business_name FROM business_profiles WHERE user_id = ?')
    .get(userId) as { business_name: string } | undefined;

  const now = new Date();
  const currentMonth = now.toISOString().slice(0, 7);
  const prevDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const previousMonth = prevDate.toISOString().slice(0, 7);

  const invAgg = db
    .prepare(
      `SELECT
         COALESCE(SUM(grand_total), 0) AS total_invoiced,
         COALESCE(SUM(amount_paid), 0) AS total_collected,
         COALESCE(SUM(balance_due), 0) AS outstanding
       FROM invoices
       WHERE user_id = ?`
    )
    .get(userId) as { total_invoiced: number; total_collected: number; outstanding: number };

  const expAgg = db
    .prepare('SELECT COALESCE(SUM(amount), 0) AS total_expenses FROM expenses WHERE user_id = ?')
    .get(userId) as { total_expenses: number };

  const thisMonthInv = db
    .prepare(
      `SELECT COALESCE(SUM(grand_total), 0) AS invoiced, COALESCE(SUM(amount_paid), 0) AS collected
       FROM invoices WHERE user_id = ? AND substr(invoice_date, 1, 7) = ?`
    )
    .get(userId, currentMonth) as { invoiced: number; collected: number };

  const thisMonthExp = db
    .prepare(
      `SELECT COALESCE(SUM(amount), 0) AS expenses
       FROM expenses WHERE user_id = ? AND substr(expense_date, 1, 7) = ?`
    )
    .get(userId, currentMonth) as { expenses: number };

  const prevMonthInv = db
    .prepare(
      `SELECT COALESCE(SUM(grand_total), 0) AS invoiced, COALESCE(SUM(amount_paid), 0) AS collected
       FROM invoices WHERE user_id = ? AND substr(invoice_date, 1, 7) = ?`
    )
    .get(userId, previousMonth) as { invoiced: number; collected: number };

  const prevMonthExp = db
    .prepare(
      `SELECT COALESCE(SUM(amount), 0) AS expenses
       FROM expenses WHERE user_id = ? AND substr(expense_date, 1, 7) = ?`
    )
    .get(userId, previousMonth) as { expenses: number };

  const expByCat = db
    .prepare(
      `SELECT category_name AS category, ROUND(SUM(amount), 2) AS total
       FROM expenses
       WHERE user_id = ?
       GROUP BY category_name
       ORDER BY total DESC`
    )
    .all(userId) as Array<{ category: string; total: number }>;

  const unpaidInvoices = db
    .prepare(
      `SELECT i.invoice_number, c.name AS customer_name, i.grand_total, i.amount_paid,
              i.balance_due, i.payment_status, i.due_date
       FROM invoices i
       JOIN customers c ON c.id = i.customer_id
       WHERE i.user_id = ? AND i.payment_status IN ('UNPAID', 'PARTIALLY_PAID')
       ORDER BY i.due_date ASC
       LIMIT 25`
    )
    .all(userId) as FinancialContextSnapshot['unpaid_or_partial_invoices'];

  const monthlyRev = db
    .prepare(
      `SELECT substr(invoice_date, 1, 7) AS month, ROUND(SUM(grand_total), 2) AS revenue
       FROM invoices WHERE user_id = ?
       GROUP BY substr(invoice_date, 1, 7)
       ORDER BY month DESC LIMIT 12`
    )
    .all(userId) as Array<{ month: string; revenue: number }>;

  const monthlyExp = db
    .prepare(
      `SELECT substr(expense_date, 1, 7) AS month, ROUND(SUM(amount), 2) AS expenses
       FROM expenses WHERE user_id = ?
       GROUP BY substr(expense_date, 1, 7)
       ORDER BY month DESC LIMIT 12`
    )
    .all(userId) as Array<{ month: string; expenses: number }>;

  const monthMap = new Map<string, { month: string; revenue: number; expenses: number }>();
  for (const r of monthlyRev) {
    monthMap.set(r.month, { month: r.month, revenue: r.revenue, expenses: 0 });
  }
  for (const e of monthlyExp) {
    const cur = monthMap.get(e.month) || { month: e.month, revenue: 0, expenses: 0 };
    cur.expenses = e.expenses;
    monthMap.set(e.month, cur);
  }

  const totalRevenue = round2(invAgg.total_invoiced);
  const totalExpenses = round2(expAgg.total_expenses);
  const netProfit = round2(totalRevenue - totalExpenses);
  const ratio = totalRevenue > 0 ? round2((totalExpenses / totalRevenue) * 100) : 0;

  return {
    currency: user?.currency || 'INR',
    business_name: biz?.business_name || 'Your Business',
    current_month: currentMonth,
    previous_month: previousMonth,
    summary: {
      total_invoiced: totalRevenue,
      total_collected_revenue: round2(invAgg.total_collected),
      outstanding_receivables: round2(invAgg.outstanding),
      total_expenses: totalExpenses,
      net_profit: netProfit,
      expense_to_revenue_ratio_pct: ratio,
    },
    this_month: {
      invoiced: round2(thisMonthInv.invoiced),
      collected: round2(thisMonthInv.collected),
      expenses: round2(thisMonthExp.expenses),
    },
    previous_month_totals: {
      invoiced: round2(prevMonthInv.invoiced),
      collected: round2(prevMonthInv.collected),
      expenses: round2(prevMonthExp.expenses),
    },
    expense_by_category: expByCat,
    unpaid_or_partial_invoices: unpaidInvoices,
    monthly_breakdown: Array.from(monthMap.values()).sort((a, b) => a.month.localeCompare(b.month)),
  };
}

export function getAiProviderStatus(): { configured: boolean; provider: string | null } {
  if (process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY.trim().length > 0) {
    return { configured: true, provider: 'Google Gemini' };
  }
  if (process.env.OPENAI_API_KEY && process.env.OPENAI_API_KEY.trim().length > 0) {
    return { configured: true, provider: 'OpenAI' };
  }
  return { configured: false, provider: null };
}

export async function askFinancialAssistant(
  userId: string,
  question: string,
  history: Array<{ role: 'user' | 'assistant'; content: string }> = []
): Promise<{
  configured: boolean;
  provider: string | null;
  answer?: string;
  setupMessage?: string;
}> {
  const status = getAiProviderStatus();
  if (!status.configured) {
    return {
      configured: false,
      provider: null,
      setupMessage:
        'AI Financial Assistant is not configured yet. Add GEMINI_API_KEY (or OPENAI_API_KEY) to your server environment (.env) and restart the backend server to enable live AI analysis of your financial records.',
    };
  }

  const snapshot = buildUserFinancialContext(userId);
  const systemInstruction = `You are ARROSA AI Financial Assistant, an intelligent financial advisor for Indian small businesses, freelancers, and creators.
Answer strictly using the authenticated user's real financial data provided below in JSON.
Do not invent numbers, customers, or invoices. Format currency cleanly using ${snapshot.currency === 'INR' ? '₹' : snapshot.currency + ' '} and Indian numbering where appropriate.
Be concise, insightful, and practical.

USER FINANCIAL DATA SNAPSHOT:
${JSON.stringify(snapshot, null, 2)}`;

  if (process.env.GEMINI_API_KEY?.trim()) {
    const apiKey = process.env.GEMINI_API_KEY.trim();
    const model = process.env.GEMINI_MODEL?.trim() || 'gemini-2.5-flash';
    const contents = [
      ...history.slice(-8).map((m) => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: m.content }],
      })),
      { role: 'user', parts: [{ text: question }] },
    ];

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemInstruction }] },
          contents,
          generationConfig: {
            temperature: 0.2,
            maxOutputTokens: 800,
          },
        }),
      }
    );

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`Gemini API request failed (${response.status}): ${errText.slice(0, 200)}`);
    }

    const data = (await response.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    const answer = data.candidates?.[0]?.content?.parts?.map((p) => p.text || '').join('') || '';
    return {
      configured: true,
      provider: 'Google Gemini',
      answer: answer.trim() || 'No response generated by the AI model.',
    };
  }

  // OpenAI fallback if configured
  const openAiKey = process.env.OPENAI_API_KEY!.trim();
  const openAiModel = process.env.OPENAI_MODEL?.trim() || 'gpt-4o-mini';
  const messages = [
    { role: 'system', content: systemInstruction },
    ...history.slice(-8),
    { role: 'user', content: question },
  ];

  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${openAiKey}`,
    },
    body: JSON.stringify({
      model: openAiModel,
      messages,
      temperature: 0.2,
      max_tokens: 800,
    }),
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`OpenAI API request failed (${response.status}): ${errText.slice(0, 200)}`);
  }

  const data = (await response.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };
  const answer = data.choices?.[0]?.message?.content || '';
  return {
    configured: true,
    provider: 'OpenAI',
    answer: answer.trim() || 'No response generated by the AI model.',
  };
}
