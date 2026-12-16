import { errorResponse, jsonResponse, verifyAdminRequest } from './_auth';

export async function onRequestPost({ request, env }) {
  if (!(await verifyAdminRequest(request, env))) {
    return errorResponse('Akses ditolak. Silakan login sebagai admin.', 401);
  }
  if (!env?.DB) {
    return errorResponse('Database D1 (binding: DB) belum terhubung.', 500);
  }

  try {
    const item = await request.json();
    const id = String(item?.id || '').trim();
    const type = item?.type === 'income' ? 'income' : 'expense';
    const title = String(item?.title || '').trim();
    const quantity = String(item?.quantity || '').trim();
    const unitPrice = Number(item?.unitPrice) || 0;
    const amount = Number(item?.amount) || 0;
    const date = String(item?.date || '').trim();
    const note = String(item?.note || '').trim();

    if (!id || !title || amount <= 0 || !date) {
      return errorResponse('Data transaksi tidak lengkap.', 400);
    }

    await env.DB.prepare(
      `INSERT INTO transactions (id, type, title, quantity, unit_price, amount, date, note)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT(id) DO UPDATE SET
         type = excluded.type,
         title = excluded.title,
         quantity = excluded.quantity,
         unit_price = excluded.unit_price,
         amount = excluded.amount,
         date = excluded.date,
         note = excluded.note`
    )
      .bind(id, type, title, quantity, unitPrice, amount, date, note)
      .run();

    return jsonResponse({
      item: { id, type, title, quantity, unitPrice, amount, date, note },
    });
  } catch (err) {
    return errorResponse(`Gagal menyimpan transaksi: ${err.message}`, 500);
  }
}

export async function onRequestDelete({ request, env }) {
  if (!(await verifyAdminRequest(request, env))) {
    return errorResponse('Akses ditolak. Silakan login sebagai admin.', 401);
  }
  if (!env?.DB) {
    return errorResponse('Database D1 (binding: DB) belum terhubung.', 500);
  }

  try {
    const url = new URL(request.url);
    const id = url.searchParams.get('id');
    if (!id) {
      return errorResponse('ID transaksi wajib diisi.', 400);
    }

    await env.DB.prepare('DELETE FROM transactions WHERE id = ?').bind(id).run();
    return jsonResponse({ deleted: id });
  } catch (err) {
    return errorResponse(`Gagal menghapus transaksi: ${err.message}`, 500);
  }
}
