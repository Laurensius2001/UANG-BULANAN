import { errorResponse, jsonResponse, verifyAdminRequest } from './_auth';

export async function onRequestPut({ request, env }) {
  if (!(await verifyAdminRequest(request, env))) {
    return errorResponse('Akses ditolak. Silakan login sebagai admin.', 401);
  }
  if (!env?.DB) {
    return errorResponse('Database D1 (binding: DB) belum terhubung.', 500);
  }

  try {
    const body = await request.json();
    const monthKey = String(body?.monthKey || '').trim();
    const amount = Number(body?.amount) || 0;

    if (!monthKey || amount < 0) {
      return errorResponse('Data uang bulanan tidak valid.', 400);
    }

    await env.DB.prepare(
      `INSERT INTO monthly_budgets (month_key, amount, updated_at)
       VALUES (?, ?, datetime('now'))
       ON CONFLICT(month_key) DO UPDATE SET
         amount = excluded.amount,
         updated_at = datetime('now')`
    )
      .bind(monthKey, amount)
      .run();

    return jsonResponse({ monthKey, amount });
  } catch (err) {
    return errorResponse(`Gagal menyimpan uang bulanan: ${err.message}`, 500);
  }
}
