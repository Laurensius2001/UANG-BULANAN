import { Wallet, Coins, TrendingDown, Pencil } from 'lucide-react';
import { formatRupiah, formatMonthLabel } from '../utils/format';

export default function SummaryCards({
  selectedMonth,
  monthlyBudget,
  extraIncome,
  totalExpense,
  expenseCount,
  onEditBudget,
  isAdmin = false,
}) {
  const totalFunds = monthlyBudget + extraIncome;
  const remaining = totalFunds - totalExpense;
  const spentPercent = totalFunds > 0 ? Math.round((totalExpense / totalFunds) * 100) : 0;
  const clampedBar = Math.min(100, Math.max(0, spentPercent));
  const isOverBudget = totalFunds > 0 && remaining < 0;
  const isWarning = !isOverBudget && totalFunds > 0 && spentPercent >= 80;

  const heroGradient = isOverBudget
    ? 'from-rose-600 via-rose-600 to-red-700 shadow-rose-600/20'
    : isWarning
      ? 'from-amber-500 via-orange-500 to-orange-600 shadow-orange-500/20'
      : 'from-emerald-600 via-emerald-600 to-teal-700 dark:from-emerald-600 dark:via-teal-700 dark:to-slate-900 shadow-emerald-600/15';

  return (
    <section
      aria-label="Ringkasan Keuangan Bulanan"
      className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-4"
    >
      {/* Sisa Uang Bulan Ini */}
      <div
        className={`sm:col-span-2 lg:col-span-1 relative overflow-hidden rounded-2xl p-5 bg-gradient-to-br text-white shadow-lg ${heroGradient}`}
      >
        <div className="absolute -right-6 -top-6 w-28 h-28 rounded-full bg-white/10 blur-xl pointer-events-none" />
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs sm:text-sm font-medium text-white/90">
            Sisa Uang • {formatMonthLabel(selectedMonth)}
          </span>
          <div className="w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center">
            <Wallet className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
          </div>
        </div>

        <p className="text-xl sm:text-3xl font-extrabold tracking-tight truncate">
          {formatRupiah(remaining)}
        </p>

        {/* Progress Bar */}
        <div className="mt-3 sm:mt-4 pt-2.5 sm:pt-3 border-t border-white/15 space-y-1.5">
          <div className="flex items-center justify-between text-[11px] sm:text-xs text-white/90">
            <span>
              {totalFunds > 0
                ? isOverBudget
                  ? 'Melebihi uang bulanan!'
                  : `Terpakai ${spentPercent}%`
                : 'Belum ada uang bulanan'}
            </span>
            {totalFunds > 0 && (
              <span className="font-semibold text-white">
                {Math.max(0, 100 - spentPercent)}% tersisa
              </span>
            )}
          </div>
          <div className="w-full h-2 rounded-full bg-black/20 overflow-hidden">
            <div
              className="h-full rounded-full bg-white transition-all duration-500"
              style={{ width: `${totalFunds > 0 ? clampedBar : 0}%` }}
            />
          </div>
        </div>
      </div>

      {/* Uang Bulanan (Total Dana) */}
      <div className="rounded-2xl p-5 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs sm:text-sm font-medium text-slate-500 dark:text-slate-400">
              Uang Bulanan
            </span>
            {isAdmin && (
              <button
                type="button"
                onClick={onEditBudget}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-500/10 dark:hover:bg-emerald-500/20 text-emerald-700 dark:text-emerald-400 transition cursor-pointer"
              >
                <Pencil className="w-3 h-3" />
                {monthlyBudget > 0 ? 'Ubah' : 'Atur'}
              </button>
            )}
          </div>

          <p className="text-lg sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white truncate">
            {formatRupiah(monthlyBudget)}
          </p>
        </div>

        <div className="mt-2.5 sm:mt-3 flex items-center justify-between gap-2 text-[11px] sm:text-xs text-slate-500 dark:text-slate-400">
          {extraIncome > 0 ? (
            <span className="text-emerald-600 dark:text-emerald-400 font-medium truncate">
              + {formatRupiah(extraIncome)} tambahan
            </span>
          ) : (
            <span className="truncate">
              {monthlyBudget > 0
                ? 'Dana utama bulan ini'
                : isAdmin
                  ? 'Klik "Atur" untuk mengisi'
                  : 'Belum diatur'}
            </span>
          )}
          <Coins className="w-4 h-4 text-emerald-500 shrink-0" />
        </div>
      </div>

      {/* Total Pengeluaran Bulan Ini */}
      <div className="rounded-2xl p-5 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs sm:text-sm font-medium text-slate-500 dark:text-slate-400">
              Total Pengeluaran
            </span>
            <div className="w-9 h-9 rounded-xl bg-rose-50 dark:bg-rose-500/10 text-rose-600 dark:text-rose-400 flex items-center justify-center">
              <TrendingDown className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
          </div>

          <p className="text-lg sm:text-2xl font-bold tracking-tight text-rose-600 dark:text-rose-400 truncate">
            {totalExpense > 0 ? `- ${formatRupiah(totalExpense)}` : formatRupiah(0)}
          </p>
        </div>

        <p className="mt-2.5 sm:mt-3 text-[11px] sm:text-xs text-slate-500 dark:text-slate-400">
          {expenseCount} transaksi pengeluaran bulan ini
        </p>
      </div>
    </section>
  );
}
