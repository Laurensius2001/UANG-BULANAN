import { createToken, errorResponse, jsonResponse } from './_auth';

export async function onRequestPost({ request, env }) {
  try {
    const body = await request.json();
    const username = String(body?.username || '').trim();
    const password = String(body?.password || '');

    const validUser = env?.ADMIN_USERNAME || 'admin';
    const validPass = env?.ADMIN_PASSWORD || 'satu2345';

    if (username !== validUser || password !== validPass) {
      return errorResponse('Username atau password salah.', 401);
    }

    const token = await createToken(username, env);
    return jsonResponse({ token, username });
  } catch {
    return errorResponse('Permintaan login tidak valid.', 400);
  }
}
