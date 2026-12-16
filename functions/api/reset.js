import { errorResponse, jsonResponse, verifyAdminRequest } from './_auth';

export async function onRequestPost({ request, env }) {
  if (!(await verifyAdminRequest(request, env))) {
    return errorResponse('Akses ditolak. Silakan login sebagai admin.', 401);
  }
  if (!env?.DB) {
    return errorResponse('Database D1 (binding: DB) belum terhubung.', 500);
  }

  try {
    await env.DB.batch([
      env.DB.prepare('DELETE FROM transactions'),
      env.DB.prepare('DELETE FROM monthly_budgets'),
    ]);

    return jsonResponse({ ok: true });
  } catch (err) {
    return errorResponse(`Gagal mereset data: ${err.message}`, 500);
  }
}
