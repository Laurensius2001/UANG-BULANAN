import { Wallet, Coins, TrendingDown, TrendingUp, Pencil, Plus } from 'lucide-react';
import { formatRupiah, formatMonthLabel } from '../utils/format';

export default function SummaryCards({
  selectedMonth,
  monthlyBudget,
  extraIncome,
  incomeCount = 0,
  totalExpense,
  expenseCount,
  onAddBudget,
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
      className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4"
    >
      {/* Sisa Uang Bulan Ini (Full width di mobile & tablet, 1 kolom di desktop) */}
      <div
        className={`col-span-2 lg:col-span-1 relative overflow-hidden rounded-2xl p-4 sm:p-5 bg-gradient-to-br text-white shadow-lg ${heroGradient}`}
      >
        <div className="absolute -right-6 -top-6 w-28 h-28 rounded-full bg-white/10 blur-xl pointer-events-none" />
        <div className="flex items-start justify-between gap-2 mb-1 sm:mb-2">
          <div>
            <span className="text-xs sm:text-sm font-medium text-white/90 block">
              Sisa Uang • {formatMonthLabel(selectedMonth)}
            </span>
            <p className="text-2xl sm:text-3xl font-extrabold tracking-tight truncate mt-0.5 sm:mt-1">
              {formatRupiah(remaining)}
            </p>
          </div>
          <div className="w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
            <Wallet className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mt-3 sm:mt-4 sm:pt-3 sm:border-t sm:border-white/15 space-y-1.5">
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
          <div className="w-full h-1.5 sm:h-2 rounded-full bg-black/20 overflow-hidden">
            <div
              className="h-full rounded-full bg-white transition-all duration-500"
              style={{ width: `${totalFunds > 0 ? clampedBar : 0}%` }}
            />
          </div>
        </div>
      </div>

      {/* Uang Bulanan (Kiri bawah di mobile, tengah di desktop) */}
      <div
        onClick={() => {
          if (isAdmin && window.innerWidth < 640) {
            onEditBudget();
          }
        }}
        className={`rounded-2xl p-3.5 sm:p-5 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs flex flex-col justify-between ${
          isAdmin ? 'cursor-pointer sm:cursor-default active:scale-[0.99] sm:active:scale-100 transition' : ''
        }`}
      >
        <div>
          <div className="flex items-center justify-between gap-1.5 mb-1.5 sm:mb-3">
            <span className="text-xs sm:text-sm font-medium text-slate-600 dark:text-slate-300 truncate">
              Uang Bulanan
            </span>

            {/* Mobile: clean icon badge matching mockup */}
            <div className="sm:hidden w-7 h-7 rounded-lg bg-emerald-50 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
              <TrendingUp className="w-3.5 h-3.5" />
            </div>

            {/* Desktop/Tablet: Admin quick buttons */}
            {isAdmin && (
              <div className="hidden sm:flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={onAddBudget}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white transition cursor-pointer"
                >
                  <Plus className="w-3 h-3" />
                  Tambah
                </button>
                <button
                  type="button"
                  onClick={onEditBudget}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-semibold bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-500/10 dark:hover:bg-emerald-500/20 text-emerald-700 dark:text-emerald-400 transition cursor-pointer"
                >
                  <Pencil className="w-3 h-3" />
                  Edit
                </button>
              </div>
            )}
          </div>

          <p className="text-base sm:text-2xl font-extrabold sm:font-bold tracking-tight text-slate-900 dark:text-white truncate">
            {formatRupiah(totalFunds)}
          </p>
        </div>

        <div className="mt-2 sm:mt-3 flex items-center justify-between gap-1.5 text-[11px] sm:text-xs text-slate-500 dark:text-slate-400">
          {monthlyBudget > 0 && extraIncome > 0 ? (
            <span className="text-emerald-600 dark:text-emerald-400 font-medium leading-snug line-clamp-2">
              Awal {formatRupiah(monthlyBudget)} + {formatRupiah(extraIncome)}
            </span>
          ) : incomeCount > 0 ? (
            <span className="text-emerald-600 dark:text-emerald-400 font-medium leading-snug line-clamp-2">
              {incomeCount} kali uang masuk bulan ini
            </span>
          ) : (
            <span className="leading-snug line-clamp-2">
              {monthlyBudget > 0
                ? 'Dana utama bulan ini'
                : isAdmin
                  ? 'Tap untuk atur / tambah'
                  : 'Belum diatur'}
            </span>
          )}
          <Coins className="hidden sm:block w-4 h-4 text-emerald-500 shrink-0" />
        </div>
      </div>

      {/* Total Pengeluaran Bulan Ini (Kanan bawah di mobile, kanan di desktop) */}
      <div className="rounded-2xl p-3.5 sm:p-5 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between gap-1.5 mb-1.5 sm:mb-3">
            <span className="text-xs sm:text-sm font-medium text-slate-600 dark:text-slate-300 truncate">
              Total Pengeluaran
            </span>
            <div className="w-7 h-7 sm:w-9 sm:h-9 rounded-lg sm:rounded-xl bg-rose-50 dark:bg-rose-500/10 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
              <TrendingDown className="w-3.5 h-3.5 sm:w-5 sm:h-5" />
            </div>
          </div>

          <p className="text-base sm:text-2xl font-extrabold sm:font-bold tracking-tight text-rose-600 dark:text-rose-400 truncate">
            {totalExpense > 0 ? `- ${formatRupiah(totalExpense)}` : formatRupiah(0)}
          </p>
        </div>

        <p className="mt-2 sm:mt-3 text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 leading-snug line-clamp-2">
          {expenseCount} transaksi pengeluaran bulan ini
        </p>
      </div>
    </section>
  );
}
