import { useState, useEffect } from 'react';
import { Coins, Check, X } from 'lucide-react';
import { formatMonthLabel, formatNumberID, formatRupiah } from '../utils/format';

const PRESET_BUDGETS = [1000000, 2000000, 3000000, 5000000];

export default function MonthlyBudgetModal({
  isOpen,
  monthKey,
  currentBudget,
  onSave,
  onClose,
}) {
  const [amount, setAmount] = useState('');

  useEffect(() => {
    if (isOpen) {
      setAmount(currentBudget > 0 ? String(currentBudget) : '');
    }
  }, [isOpen, currentBudget, monthKey]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    const digits = e.target.value.replace(/[^\d]/g, '');
    setAmount(digits);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const numeric = Number(amount) || 0;
    onSave(monthKey, numeric);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/60 backdrop-blur-xs p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-md rounded-t-3xl sm:rounded-2xl bg-white dark:bg-slate-900 border-t sm:border border-slate-200 dark:border-slate-800 p-5 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-10 h-1.5 rounded-full bg-slate-200 dark:bg-slate-700 mx-auto mb-4 sm:hidden" />

        <div className="flex items-start justify-between gap-3 mb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
              <Coins className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Uang Bulanan
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {formatMonthLabel(monthKey)} • tiap bulan bisa berbeda
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 dark:hover:text-slate-200 dark:hover:bg-slate-800 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label
                htmlFor="monthly-budget-input"
                className="text-xs font-semibold text-slate-600 dark:text-slate-300"
              >
                Total Uang Bulan Ini (Rp)
              </label>
              {Number(amount) > 0 && (
                <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
                  {formatRupiah(amount)}
                </span>
              )}
            </div>

            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-semibold text-slate-400">
                Rp
              </span>
              <input
                id="monthly-budget-input"
                type="text"
                inputMode="numeric"
                autoFocus
                value={formatNumberID(amount)}
                onChange={handleChange}
                placeholder="Contoh: 3.000.000"
                className="w-full pl-10 pr-3.5 py-3 rounded-xl text-base font-bold bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/40 focus:border-emerald-500 transition"
              />
            </div>

            <div className="flex flex-wrap gap-1.5 mt-2.5">
              {PRESET_BUDGETS.map((val) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setAmount(String(val))}
                  className="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition cursor-pointer"
                >
                  {formatRupiah(val)}
                </button>
              ))}
            </div>
          </div>

          <p className="text-xs text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/60 p-3 rounded-xl">
            Setiap pengeluaran yang dicatat di <strong>{formatMonthLabel(monthKey)}</strong> akan otomatis mengurangi sisa uang bulanan ini.
          </p>

          <div className="flex items-center gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl text-sm font-semibold border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-sm font-semibold bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm shadow-emerald-600/20 active:scale-[0.99] transition cursor-pointer"
            >
              <Check className="w-4 h-4" />
              Simpan Uang Bulanan
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
