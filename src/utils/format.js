export const EXPENSE_CATEGORIES = [
  { id: 'makanan', label: 'Makanan & Minuman', color: 'bg-orange-500', soft: 'bg-orange-100 text-orange-700 dark:bg-orange-500/15 dark:text-orange-300' },
  { id: 'transportasi', label: 'Transportasi', color: 'bg-sky-500', soft: 'bg-sky-100 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300' },
  { id: 'belanja', label: 'Belanja', color: 'bg-pink-500', soft: 'bg-pink-100 text-pink-700 dark:bg-pink-500/15 dark:text-pink-300' },
  { id: 'tagihan', label: 'Tagihan & Utilitas', color: 'bg-amber-500', soft: 'bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300' },
  { id: 'gas_lpg', label: 'Gas LPG rumah tangga', color: 'bg-red-500', soft: 'bg-red-100 text-red-700 dark:bg-red-500/15 dark:text-red-300' },
  { id: 'hiburan', label: 'Hiburan', color: 'bg-violet-500', soft: 'bg-violet-100 text-violet-700 dark:bg-violet-500/15 dark:text-violet-300' },
  { id: 'kesehatan', label: 'Kesehatan', color: 'bg-rose-500', soft: 'bg-rose-100 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300' },
  { id: 'pendidikan', label: 'Pendidikan', color: 'bg-indigo-500', soft: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300' },
  { id: 'lainnya_keluar', label: 'Lainnya', color: 'bg-slate-500', soft: 'bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-300' },
];

export const INCOME_CATEGORIES = [
  { id: 'gaji', label: 'Gaji', color: 'bg-emerald-500', soft: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300' },
  { id: 'freelance', label: 'Freelance / Proyek', color: 'bg-teal-500', soft: 'bg-teal-100 text-teal-700 dark:bg-teal-500/15 dark:text-teal-300' },
  { id: 'bonus', label: 'Bonus / THR', color: 'bg-cyan-500', soft: 'bg-cyan-100 text-cyan-700 dark:bg-cyan-500/15 dark:text-cyan-300' },
  { id: 'investasi', label: 'Investasi', color: 'bg-blue-500', soft: 'bg-blue-100 text-blue-700 dark:bg-blue-500/15 dark:text-blue-300' },
  { id: 'hadiah', label: 'Hadiah', color: 'bg-lime-500', soft: 'bg-lime-100 text-lime-700 dark:bg-lime-500/15 dark:text-lime-300' },
  { id: 'lainnya_masuk', label: 'Lainnya', color: 'bg-slate-500', soft: 'bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-300' },
];

export const ALL_CATEGORIES = [...EXPENSE_CATEGORIES, ...INCOME_CATEGORIES];

export function getCategoryById(id) {
  return (
    ALL_CATEGORIES.find((cat) => cat.id === id) || {
      id: 'lainnya',
      label: 'Lainnya',
      color: 'bg-slate-500',
      soft: 'bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-300',
    }
  );
}

export function formatNumberID(value) {
  const digits = String(value ?? '').replace(/[^\d]/g, '');
  if (!digits) return '';
  return new Intl.NumberFormat('id-ID').format(Number(digits));
}

export function formatRupiah(amount) {
  const num = Number(amount) || 0;
  const isNegative = num < 0;
  const formatted = new Intl.NumberFormat('id-ID', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(Math.abs(num));
  return `${isNegative ? '-' : ''}Rp ${formatted}`;
}

export function formatDate(dateStr) {
  if (!dateStr) return '-';
  const [year, month, day] = dateStr.split('-').map(Number);
  if (!year || !month || !day) return dateStr;
  const date = new Date(year, month - 1, day);
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

export function formatMonthLabel(monthKey) {
  if (!monthKey || monthKey === 'all') return 'Semua Bulan';
  const [year, month] = monthKey.split('-').map(Number);
  if (!year || !month) return monthKey;
  const date = new Date(year, month - 1, 1);
  return new Intl.DateTimeFormat('id-ID', {
    month: 'long',
    year: 'numeric',
  }).format(date);
}

export function getTodayISO() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getCurrentMonthKey() {
  return getTodayISO().slice(0, 7);
}

export function shiftMonth(monthKey, delta) {
  const [year, month] = monthKey.split('-').map(Number);
  const date = new Date(year, month - 1 + delta, 1);
  const nextYear = date.getFullYear();
  const nextMonth = String(date.getMonth() + 1).padStart(2, '0');
  return `${nextYear}-${nextMonth}`;
}

export function getDefaultDateForMonth(monthKey) {
  const currentMonth = getCurrentMonthKey();
  if (monthKey === currentMonth) return getTodayISO();
  return `${monthKey}-01`;
}

export function createSampleTransactions(monthKey = getCurrentMonthKey()) {
  const [year, month] = monthKey.split('-').map(Number);
  const maxDay = new Date(year, month, 0).getDate();
  const today = new Date();
  const isCurrentMonth = monthKey === getCurrentMonthKey();
  const baseDay = isCurrentMonth ? today.getDate() : Math.min(15, maxDay);

  const makeDate = (offset) => {
    const day = Math.max(1, Math.min(maxDay, baseDay - offset));
    return `${monthKey}-${String(day).padStart(2, '0')}`;
  };

  return [
    {
      id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now() + 1),
      type: 'expense',
      title: 'Belanja Kebutuhan Bulanan',
      amount: 450000,
      category: 'belanja',
      date: makeDate(3),
      note: 'Sabun, beras, dan kebutuhan harian',
    },
    {
      id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now() + 2),
      type: 'expense',
      title: 'Token Listrik & WiFi',
      amount: 350000,
      category: 'tagihan',
      date: makeDate(2),
      note: 'Tagihan rutin bulanan',
    },
    {
      id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now() + 3),
      type: 'expense',
      title: 'Makan Siang & Kopi',
      quantity: '2 porsi',
      amount: 65000,
      category: 'makanan',
      date: makeDate(1),
      note: 'Nasi padang + es kopi susu',
    },
    {
      id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now() + 4),
      type: 'expense',
      title: 'Bensin Motor',
      quantity: '3 liter',
      amount: 40000,
      category: 'transportasi',
      date: makeDate(0),
      note: 'Pertamax full tank',
    },
    {
      id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now() + 5),
      type: 'income',
      title: 'Pemasukan Tambahan',
      amount: 250000,
      category: 'freelance',
      date: makeDate(1),
      note: 'Tambahan uang saku bulan ini',
    },
  ];
}
