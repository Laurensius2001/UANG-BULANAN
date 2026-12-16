const TOKEN_KEY = 'dompetku_admin_token';

export function getStoredToken() {
  try {
    return window.localStorage.getItem(TOKEN_KEY) || '';
  } catch {
    return '';
  }
}

export function setStoredToken(token) {
  try {
    if (token) {
      window.localStorage.setItem(TOKEN_KEY, token);
    } else {
      window.localStorage.removeItem(TOKEN_KEY);
    }
  } catch {
    // ignore storage errors
  }
}

async function parseJsonSafe(res) {
  const contentType = res.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) {
    return null;
  }
  try {
    return await res.json();
  } catch {
    return null;
  }
}

export async function loginAdmin(username, password) {
  try {
    const res = await fetch('/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password }),
    });
    const data = await parseJsonSafe(res);

    // If API endpoint exists and returned JSON
    if (data !== null) {
      if (!res.ok) {
        throw new Error(data.error || 'Login gagal.');
      }
      return { token: data.token, mode: 'cloud' };
    }
  } catch (err) {
    // If it's an explicit auth error from API, rethrow
    if (err.message && err.message !== 'Failed to fetch') {
      throw err;
    }
  }

  // Fallback for plain `vite` dev server (localhost:5173 without Pages Functions)
  if (username.trim() === 'admin' && password === 'satu2345') {
    return { token: 'local-admin-session', mode: 'local' };
  }
  throw new Error('Username atau password salah.');
}

export async function verifyAdminToken(token) {
  if (!token) return false;
  try {
    const res = await fetch('/api/verify', {
      headers: {
        Authorization: `Bearer ${token}`,
      },
      cache: 'no-store',
    });
    const data = await parseJsonSafe(res);
    if (data !== null) {
      return res.ok && Boolean(data.ok);
    }
  } catch {
    // fallback to local check
  }
  return token === 'local-admin-session';
}

export async function fetchAllData() {
  try {
    const res = await fetch(`/api/data?_t=${Date.now()}`, { cache: 'no-store' });
    const data = await parseJsonSafe(res);
    if (data !== null && res.ok) {
      return {
        transactions: Array.isArray(data.transactions) ? data.transactions : [],
        monthlyBudgets: data.monthlyBudgets || {},
        mode: 'cloud',
      };
    }
  } catch {
    // fallback to local
  }
  return { transactions: null, monthlyBudgets: null, mode: 'local' };
}

export async function apiSaveTransaction(item, token) {
  const res = await fetch('/api/transactions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(item),
  });
  const data = await parseJsonSafe(res);
  if (data === null) return { mode: 'local' };
  if (!res.ok) throw new Error(data.error || 'Gagal menyimpan transaksi.');
  return { item: data.item, mode: 'cloud' };
}

export async function apiDeleteTransaction(id, token) {
  const res = await fetch(`/api/transactions?id=${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  const data = await parseJsonSafe(res);
  if (data === null) return { mode: 'local' };
  if (!res.ok) throw new Error(data.error || 'Gagal menghapus transaksi.');
  return { deleted: data.deleted, mode: 'cloud' };
}

export async function apiSaveBudget(monthKey, amount, token) {
  const res = await fetch('/api/budgets', {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ monthKey, amount }),
  });
  const data = await parseJsonSafe(res);
  if (data === null) return { mode: 'local' };
  if (!res.ok) throw new Error(data.error || 'Gagal menyimpan uang bulanan.');
  return { monthKey: data.monthKey, amount: data.amount, mode: 'cloud' };
}

export async function apiResetAll(token) {
  const res = await fetch('/api/reset', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  const data = await parseJsonSafe(res);
  if (data === null) return { mode: 'local' };
  if (!res.ok) throw new Error(data.error || 'Gagal mereset data.');
  return { ok: true, mode: 'cloud' };
}
