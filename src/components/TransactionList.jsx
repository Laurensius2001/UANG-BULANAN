import {
  Search,
  Pencil,
  Trash2,
  ArrowDownLeft,
  ArrowUpRight,
  Sparkles,
  ReceiptText,
} from 'lucide-react';
import {
  formatRupiah,
  formatDate,
  formatMonthLabel,
} from '../utils/format';

export default function TransactionList({
  selectedMonth,
  transactions,
  allCount,
  filterType,
  onFilterTypeChange,
  searchQuery,
  onSearchChange,
  onEdit,
  onDelete,
  onLoadSample,
  isAdmin = false,
}) {
  return (
    <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs overflow-hidden">
      {/* Header & Filters */}
      <div className="p-3.5 sm:p-5 border-b border-slate-100 dark:border-slate-800 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
          <div>
            <h2 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
              Riwayat • {formatMonthLabel(selectedMonth)}
            </h2>
            <p className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400">
              Menampilkan {transactions.length} dari {allCount} transaksi bulan ini
            </p>
          </div>
        </div>

        {/* Search + Type Pills */}
        <div className="flex flex-col sm:flex-row gap-2">
          <div className="relative flex-1">
            <Search className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-slate-400 absolute left-3 sm:left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Cari transaksi atau catatan..."
              className="w-full pl-8.5 sm:pl-9 pr-3 py-1.5 sm:py-2 rounded-xl text-xs sm:text-sm bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/40 focus:border-emerald-500 transition"
            />
          </div>

          <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800/80 shrink-0">
            {[
              { value: 'all', label: 'Semua' },
              { value: 'income', label: 'Masuk' },
              { value: 'expense', label: 'Keluar' },
            ].map((tab) => (
              <button
                key={tab.value}
                type="button"
                onClick={() => onFilterTypeChange(tab.value)}
                className={`px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-lg text-[11px] sm:text-xs font-semibold transition cursor-pointer ${
                  filterType === tab.value
                    ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* List Content */}
      {transactions.length === 0 ? (
        <div className="py-14 px-6 text-center">
          <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-400 mx-auto mb-3 flex items-center justify-center">
            <ReceiptText className="w-6 h-6" />
          </div>
          <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">
            {allCount === 0 ? 'Belum ada catatan transaksi' : 'Transaksi tidak ditemukan'}
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-xs mx-auto">
            {allCount === 0
              ? isAdmin
                ? 'Mulai catat pemasukan atau pengeluaran pertama Anda, atau muat contoh data untuk mencoba.'
                : 'Belum ada catatan transaksi pada bulan ini.'
              : 'Coba ubah kata kunci pencarian atau filter yang dipilih.'}
          </p>
          {allCount === 0 && isAdmin && (
            <button
              type="button"
              onClick={onLoadSample}
              className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-500/10 dark:hover:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 transition cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              Muat Contoh Data
            </button>
          )}
        </div>
      ) : (
        <ul className="divide-y divide-slate-100 dark:divide-slate-800/80">
          {transactions.map((item) => {
            const isIncome = item.type === 'income';

            return (
              <li
                key={item.id}
                className="p-3 sm:px-5 sm:py-4 hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
              >
                <div className="flex items-start gap-2.5 sm:gap-3">
                  {/* Icon */}
                  <div
                    className={`w-8 h-8 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center shrink-0 mt-0.5 sm:mt-0 ${
                      isIncome
                        ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400'
                        : 'bg-rose-50 text-rose-600 dark:bg-rose-500/15 dark:text-rose-400'
                    }`}
                  >
                    {isIncome ? (
                      <ArrowDownLeft className="w-4 h-4 sm:w-5 sm:h-5" />
                    ) : (
                      <ArrowUpRight className="w-4 h-4 sm:w-5 sm:h-5" />
                    )}
                  </div>

                  {/* Content */}
                  <div className="min-w-0 flex-1 space-y-1">
                    {/* Top Row: Title + Amount */}
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-white leading-snug min-w-0 flex-1 [overflow-wrap:anywhere]">
                        {item.title}
                      </p>
                      <span
                        className={`text-xs sm:text-base font-bold whitespace-nowrap shrink-0 ${
                          isIncome
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-rose-600 dark:text-rose-400'
                        }`}
                      >
                        {isIncome ? '+' : '-'} {formatRupiah(item.amount)}
                      </span>
                    </div>

                    {/* Bottom Row: Date/Qty/UnitPrice + Actions */}
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1 sm:gap-1.5 min-w-0">
                        <span className="text-[11px] sm:text-xs text-slate-400 dark:text-slate-500">
                          {formatDate(item.date)}
                        </span>
                        {item.quantity && (
                          <span className="inline-flex items-center px-1.5 sm:px-2 py-0.5 rounded-md text-[10px] sm:text-[11px] font-semibold bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                            {item.quantity}
                          </span>
                        )}
                        {item.unitPrice > 0 && (
                          <span className="inline-flex items-center px-1.5 sm:px-2 py-0.5 rounded-md text-[10px] sm:text-[11px] font-medium bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300">
                            @ {formatRupiah(item.unitPrice)}
                          </span>
                        )}
                      </div>

                      {isAdmin && (
                        <div className="flex items-center gap-0.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => onEdit(item)}
                            aria-label={`Edit ${item.title}`}
                            title="Edit"
                            className="p-1 sm:p-1.5 rounded-lg text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 dark:hover:text-emerald-400 dark:hover:bg-emerald-500/10 transition cursor-pointer"
                          >
                            <Pencil className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDelete(item)}
                            aria-label={`Hapus ${item.title}`}
                            title="Hapus"
                            className="p-1 sm:p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:text-rose-400 dark:hover:bg-rose-500/10 transition cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                          </button>
                        </div>
                      )}
                    </div>

                    {item.note && (
                      <p className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
                        {item.note}
                      </p>
                    )}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
