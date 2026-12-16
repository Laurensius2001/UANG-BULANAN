import { errorResponse, jsonResponse, verifyAdminRequest } from './_auth';

export async function onRequestGet({ request, env }) {
  const valid = await verifyAdminRequest(request, env);
  if (!valid) {
    return errorResponse('Sesi admin tidak valid atau sudah berakhir.', 401);
  }
  return jsonResponse({ ok: true });
}
