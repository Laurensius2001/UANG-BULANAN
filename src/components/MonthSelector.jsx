import { ChevronLeft, ChevronRight, CalendarDays, Coins } from 'lucide-react';
import { formatMonthLabel, getCurrentMonthKey, shiftMonth } from '../utils/format';

export default function MonthSelector({
  selectedMonth,
  onChangeMonth,
  monthlyBudget,
  onEditBudget,
  isAdmin = false,
}) {
  const isCurrentMonth = selectedMonth === getCurrentMonthKey();

  return (
    <section
      aria-label="Pilih Bulan"
      className="rounded-2xl p-3.5 sm:px-5 sm:py-3.5 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3"
    >
      {/* Month navigation */}
      <div className="flex items-center justify-between sm:justify-start gap-2">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onChangeMonth(shiftMonth(selectedMonth, -1))}
            aria-label="Bulan sebelumnya"
            className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 transition cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <div className="flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 py-1.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 min-w-[130px] sm:min-w-[160px] justify-center">
            <CalendarDays className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span className="text-xs sm:text-base font-bold text-slate-900 dark:text-white">
              {formatMonthLabel(selectedMonth)}
            </span>
          </div>

          <button
            type="button"
            onClick={() => onChangeMonth(shiftMonth(selectedMonth, 1))}
            aria-label="Bulan berikutnya"
            className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 transition cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {!isCurrentMonth && (
          <button
            type="button"
            onClick={() => onChangeMonth(getCurrentMonthKey())}
            className="px-2.5 py-1.5 rounded-lg text-xs font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-500/15 dark:hover:bg-emerald-500/25 transition cursor-pointer"
          >
            Bulan Ini
          </button>
        )}
      </div>

      {/* Quick Budget CTA (Admin only) */}
      {isAdmin && (
        <button
          type="button"
          onClick={onEditBudget}
          className={`w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition cursor-pointer ${
            monthlyBudget > 0
              ? 'border border-emerald-200 dark:border-emerald-500/30 bg-emerald-50/70 hover:bg-emerald-100/80 dark:bg-emerald-500/10 dark:hover:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300'
              : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm shadow-emerald-600/20'
          }`}
        >
          <Coins className="w-4 h-4" />
          <span>{monthlyBudget > 0 ? 'Ubah Uang Bulanan' : 'Atur Uang Bulanan'}</span>
        </button>
      )}
    </section>
  );
}
