import { useState, useRef, useEffect } from 'react';
import { ChevronLeft, ChevronRight, ChevronDown, CalendarDays, Plus, Pencil } from 'lucide-react';
import { formatMonthLabel, getCurrentMonthKey, shiftMonth } from '../utils/format';

export default function MonthSelector({
  selectedMonth,
  onChangeMonth,
  totalFunds = 0,
  onAddBudget,
  onEditBudget,
  isAdmin = false,
}) {
  const [isMobilePickerOpen, setIsMobilePickerOpen] = useState(false);
  const pickerRef = useRef(null);
  const isCurrentMonth = selectedMonth === getCurrentMonthKey();

  useEffect(() => {
    if (!isMobilePickerOpen) return;
    const handleOutside = (e) => {
      if (pickerRef.current && !pickerRef.current.contains(e.target)) {
        setIsMobilePickerOpen(false);
      }
    };
    const handleKey = (e) => {
      if (e.key === 'Escape') setIsMobilePickerOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, [isMobilePickerOpen]);

  return (
    <section aria-label="Pilih Bulan">
      {/* Mobile Compact Pill Bar (< sm) */}
      <div className="sm:hidden flex items-center justify-between gap-2">
        <div className="relative" ref={pickerRef}>
          <button
            type="button"
            onClick={() => setIsMobilePickerOpen((prev) => !prev)}
            className="h-9 inline-flex items-center gap-1.5 px-3 rounded-full bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs text-xs font-bold text-slate-900 dark:text-white cursor-pointer active:scale-[0.98] transition"
          >
            <CalendarDays className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span className="whitespace-nowrap">{formatMonthLabel(selectedMonth)}</span>
            <ChevronDown
              className={`w-3.5 h-3.5 text-slate-400 transition-transform ${
                isMobilePickerOpen ? 'rotate-180' : ''
              }`}
            />
          </button>

          {isMobilePickerOpen && (
            <div className="absolute left-0 mt-2 w-60 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl p-3 z-40 space-y-2.5">
              <div className="flex items-center justify-between gap-1.5">
                <button
                  type="button"
                  onClick={() => onChangeMonth(shiftMonth(selectedMonth, -1))}
                  aria-label="Bulan sebelumnya"
                  className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <span className="text-xs font-bold text-slate-900 dark:text-white">
                  {formatMonthLabel(selectedMonth)}
                </span>
                <button
                  type="button"
                  onClick={() => onChangeMonth(shiftMonth(selectedMonth, 1))}
                  aria-label="Bulan berikutnya"
                  className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              <input
                type="month"
                value={selectedMonth}
                onChange={(e) => {
                  if (e.target.value) {
                    onChangeMonth(e.target.value);
                    setIsMobilePickerOpen(false);
                  }
                }}
                className="w-full px-2.5 py-1.5 rounded-xl text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
              />

              {!isCurrentMonth && (
                <button
                  type="button"
                  onClick={() => {
                    onChangeMonth(getCurrentMonthKey());
                    setIsMobilePickerOpen(false);
                  }}
                  className="w-full py-1.5 rounded-xl text-xs font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-500/15 transition cursor-pointer"
                >
                  Kembali ke Bulan Ini
                </button>
              )}
            </div>
          )}
        </div>

        {isAdmin && (
          <button
            type="button"
            onClick={onAddBudget}
            className="h-9 inline-flex items-center justify-center gap-1 px-3.5 rounded-full bg-emerald-600 hover:bg-emerald-700 active:scale-[0.98] text-white text-xs font-semibold shadow-sm shadow-emerald-600/20 transition cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5 shrink-0" />
            <span>Tambah Uang Bulanan</span>
          </button>
        )}
      </div>

      {/* Desktop / Tablet Card Bar (sm+) */}
      <div className="hidden sm:flex rounded-2xl px-5 py-3.5 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs items-center justify-between gap-3">
        {/* Month navigation */}
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => onChangeMonth(shiftMonth(selectedMonth, -1))}
              aria-label="Bulan sebelumnya"
              className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 transition cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 min-w-[160px] justify-center">
              <CalendarDays className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span className="text-base font-bold text-slate-900 dark:text-white">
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
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onAddBudget}
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-semibold bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm shadow-emerald-600/20 transition cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Tambah Uang Bulanan</span>
            </button>
            {totalFunds > 0 && (
              <button
                type="button"
                onClick={onEditBudget}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-sm font-semibold border border-emerald-200 dark:border-emerald-500/30 bg-emerald-50/70 hover:bg-emerald-100/80 dark:bg-emerald-500/10 dark:hover:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 transition cursor-pointer"
              >
                <Pencil className="w-3.5 h-3.5" />
                <span>Edit</span>
              </button>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
