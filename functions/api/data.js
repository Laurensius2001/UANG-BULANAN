import { errorResponse, jsonResponse } from './_auth';

export async function onRequestGet({ env }) {
  if (!env?.DB) {
    return errorResponse('Database D1 (binding: DB) belum terhubung.', 500);
  }

  try {
    const txResult = await env.DB.prepare(
      'SELECT id, type, title, quantity, unit_price AS unitPrice, amount, date, note FROM transactions ORDER BY date DESC, created_at DESC'
    ).all();

    const budgetResult = await env.DB.prepare(
      'SELECT month_key, amount FROM monthly_budgets'
    ).all();

    const monthlyBudgets = {};
    for (const row of budgetResult.results || []) {
      monthlyBudgets[row.month_key] = Number(row.amount) || 0;
    }

    return jsonResponse({
      transactions: txResult.results || [],
      monthlyBudgets,
    });
  } catch (err) {
    return errorResponse(`Gagal mengambil data: ${err.message}`, 500);
  }
}
