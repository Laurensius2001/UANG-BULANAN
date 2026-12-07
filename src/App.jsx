import { useState, useMemo, useEffect } from 'react';
import { Plus, RotateCcw, AlertTriangle } from 'lucide-react';
import Navbar from './components/Navbar';
import MonthSelector from './components/MonthSelector';
import SummaryCards from './components/SummaryCards';
import TransactionForm from './components/TransactionForm';
import TransactionList from './components/TransactionList';
import MonthlyBudgetModal from './components/MonthlyBudgetModal';
import { useLocalStorage } from './hooks/useLocalStorage';
import { useTheme } from './hooks/useTheme';
import {
  createSampleTransactions,
  formatMonthLabel,
  formatRupiah,
  getCurrentMonthKey,
} from './utils/format';

const STORAGE_KEY = 'dompetku_transactions';
const BUDGETS_KEY = 'dompetku_monthly_budgets';

export default function App() {
  const { theme, toggleTheme } = useTheme();
  const [transactions, setTransactions] = useLocalStorage(STORAGE_KEY, []);
  const [monthlyBudgets, setMonthlyBudgets] = useLocalStorage(BUDGETS_KEY, {});

  const [selectedMonth, setSelectedMonth] = useState(() => getCurrentMonthKey());
  const [filterType, setFilterType] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  const [editingItem, setEditingItem] = useState(null);
  const [isMobileModalOpen, setIsMobileModalOpen] = useState(false);
  const [isBudgetModalOpen, setIsBudgetModalOpen] = useState(false);
  const [isResetModalOpen, setIsResetModalOpen] = useState(false);

  const [toast, setToast] = useState(null);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 4000);
    return () => clearTimeout(timer);
  }, [toast]);

  const currentMonthlyBudget = Number(monthlyBudgets?.[selectedMonth]) || 0;

  // Transactions for the selected month
  const monthTransactions = useMemo(() => {
    return transactions.filter((t) => t.date?.startsWith(selectedMonth));
  }, [transactions, selectedMonth]);

  // Monthly summary
  const summary = useMemo(() => {
    let extraIncome = 0;
    let totalExpense = 0;
    let expenseCount = 0;

    monthTransactions.forEach((t) => {
      const val = Number(t.amount) || 0;
      if (t.type === 'income') {
        extraIncome += val;
      } else {
        totalExpense += val;
        expenseCount += 1;
      }
    });

    return { extraIncome, totalExpense, expenseCount };
  }, [monthTransactions]);

  // Filtered & sorted transactions for the list
  const filteredTransactions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return monthTransactions
      .filter((t) => {
        if (filterType !== 'all' && t.type !== filterType) return false;
        if (!q) return true;
        return (
          t.title.toLowerCase().includes(q) ||
          (t.quantity && t.quantity.toLowerCase().includes(q)) ||
          (t.note && t.note.toLowerCase().includes(q))
        );
      })
      .sort((a, b) => {
        const dateDiff = (b.date || '').localeCompare(a.date || '');
        if (dateDiff !== 0) return dateDiff;
        return String(b.id).localeCompare(String(a.id));
      });
  }, [monthTransactions, filterType, searchQuery]);

  const handleSaveMonthlyBudget = (monthKey, amount) => {
    setMonthlyBudgets((prev) => ({
      ...prev,
      [monthKey]: amount,
    }));
    setToast({
      message: `Uang bulanan ${formatMonthLabel(monthKey)} diatur ke ${formatRupiah(amount)}.`,
    });
  };

  const handleSaveTransaction = (item) => {
    const isEditing = transactions.some((t) => t.id === item.id);
    if (isEditing) {
      setTransactions((prev) => prev.map((t) => (t.id === item.id ? item : t)));
      setToast({ message: 'Transaksi berhasil diperbarui.' });
    } else {
      setTransactions((prev) => [item, ...prev]);
      setToast({ message: 'Transaksi berhasil dicatat.' });
    }
    // Switch to the transaction's month if user picked a date in another month
    if (item.date && item.date.length >= 7) {
      const itemMonth = item.date.slice(0, 7);
      if (itemMonth !== selectedMonth) {
        setSelectedMonth(itemMonth);
      }
    }
    setEditingItem(null);
    setIsMobileModalOpen(false);
  };

  const handleEditClick = (item) => {
    setEditingItem(item);
    if (window.innerWidth < 1024) {
      setIsMobileModalOpen(true);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleDeleteTransaction = (item) => {
    setTransactions((prev) => prev.filter((t) => t.id !== item.id));
    if (editingItem?.id === item.id) {
      setEditingItem(null);
    }
    setToast({
      message: `"${item.title}" dihapus.`,
      undoItem: item,
    });
  };

  const handleUndoDelete = () => {
    if (!toast?.undoItem) return;
    setTransactions((prev) => [toast.undoItem, ...prev]);
    setToast(null);
  };

  const handleLoadSample = () => {
    const samples = createSampleTransactions(selectedMonth);
    setTransactions((prev) => [...samples, ...prev]);
    if (currentMonthlyBudget === 0) {
      setMonthlyBudgets((prev) => ({
        ...prev,
        [selectedMonth]: 3000000,
      }));
    }
    setFilterType('all');
    setSearchQuery('');
    setToast({
      message: `Contoh data & uang bulanan ${formatMonthLabel(selectedMonth)} dimuat.`,
    });
  };

  const handleConfirmReset = () => {
    setTransactions([]);
    setMonthlyBudgets({});
    setEditingItem(null);
    setFilterType('all');
    setSearchQuery('');
    setIsResetModalOpen(false);
    setToast({ message: 'Semua data transaksi & uang bulanan telah dihapus.' });
  };

  const hasAnyData =
    transactions.length > 0 || Object.values(monthlyBudgets || {}).some((v) => Number(v) > 0);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <Navbar
        theme={theme}
        onToggleTheme={toggleTheme}
        onOpenAddModal={() => {
          setEditingItem(null);
          setIsMobileModalOpen(true);
        }}
        hasTransactions={hasAnyData}
        onClearAll={() => setIsResetModalOpen(true)}
      />

      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-5 sm:py-6 pb-24 lg:pb-10 space-y-4 sm:space-y-5">
        {/* Selector Bulan + Tombol Uang Bulanan */}
        <MonthSelector
          selectedMonth={selectedMonth}
          onChangeMonth={(nextMonth) => {
            setSelectedMonth(nextMonth);
            setEditingItem(null);
          }}
          monthlyBudget={currentMonthlyBudget}
          onEditBudget={() => setIsBudgetModalOpen(true)}
        />

        {/* Ringkasan Uang Bulanan */}
        <SummaryCards
          selectedMonth={selectedMonth}
          monthlyBudget={currentMonthlyBudget}
          extraIncome={summary.extraIncome}
          totalExpense={summary.totalExpense}
          expenseCount={summary.expenseCount}
          onEditBudget={() => setIsBudgetModalOpen(true)}
        />

        {/* Konten Utama: 1 kolom di mobile, 2 kolom di desktop */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-start">
          {/* Kolom Kiri (Desktop): Form */}
          <aside className="hidden lg:block lg:col-span-5 space-y-5 sticky top-22">
            <div className="rounded-2xl p-5 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs">
              <TransactionForm
                selectedMonth={selectedMonth}
                editingItem={editingItem}
                onSave={handleSaveTransaction}
                onCancelEdit={() => setEditingItem(null)}
              />
            </div>
          </aside>

          {/* Kolom Kanan (Desktop) / Utama (Mobile): Riwayat Transaksi */}
          <div className="lg:col-span-7 space-y-5">
            <TransactionList
              selectedMonth={selectedMonth}
              transactions={filteredTransactions}
              allCount={monthTransactions.length}
              filterType={filterType}
              onFilterTypeChange={setFilterType}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              onEdit={handleEditClick}
              onDelete={handleDeleteTransaction}
              onLoadSample={handleLoadSample}
            />
          </div>
        </div>
      </main>

      {/* Floating Action Button untuk Mobile */}
      <button
        type="button"
        onClick={() => {
          setEditingItem(null);
          setIsMobileModalOpen(true);
        }}
        aria-label="Catat transaksi baru"
        className="lg:hidden fixed right-5 bottom-5 z-30 w-14 h-14 rounded-2xl bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white shadow-lg shadow-emerald-600/30 flex items-center justify-center transition cursor-pointer"
      >
        <Plus className="w-6 h-6" />
      </button>

      {/* Modal Atur Uang Bulanan */}
      <MonthlyBudgetModal
        isOpen={isBudgetModalOpen}
        monthKey={selectedMonth}
        currentBudget={currentMonthlyBudget}
        onSave={handleSaveMonthlyBudget}
        onClose={() => setIsBudgetModalOpen(false)}
      />

      {/* Modal Form untuk Mobile / Tablet */}
      {isMobileModalOpen && (
        <div
          className="lg:hidden fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/60 backdrop-blur-xs p-0 sm:p-4"
          onClick={() => {
            setIsMobileModalOpen(false);
            setEditingItem(null);
          }}
        >
          <div
            className="w-full sm:max-w-md max-h-[90vh] overflow-y-auto rounded-t-3xl sm:rounded-2xl bg-white dark:bg-slate-900 border-t sm:border border-slate-200 dark:border-slate-800 p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-10 h-1.5 rounded-full bg-slate-200 dark:bg-slate-700 mx-auto mb-4 sm:hidden" />
            <TransactionForm
              selectedMonth={selectedMonth}
              editingItem={editingItem}
              onSave={handleSaveTransaction}
              onCancelEdit={() => {
                setIsMobileModalOpen(false);
                setEditingItem(null);
              }}
              isModal
            />
          </div>
        </div>
      )}

      {/* Modal Konfirmasi Reset */}
      {isResetModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4"
          onClick={() => setIsResetModalOpen(false)}
        >
          <div
            className="w-full max-w-sm rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-rose-100 dark:bg-rose-500/15 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Hapus Semua Data?
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Seluruh riwayat transaksi dan pengaturan uang bulanan di localStorage akan dihapus permanen.
                </p>
              </div>
            </div>
            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setIsResetModalOpen(false)}
                className="px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleConfirmReset}
                className="px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-rose-600 hover:bg-rose-700 text-white transition cursor-pointer"
              >
                Ya, Hapus Semua
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-20 lg:bottom-6 left-1/2 -translate-x-1/2 z-40 flex items-center gap-3 px-4 py-2.5 rounded-xl bg-slate-900 dark:bg-slate-800 text-white text-xs sm:text-sm font-medium shadow-xl border border-slate-700/60">
          <span>{toast.message}</span>
          {toast.undoItem && (
            <button
              type="button"
              onClick={handleUndoDelete}
              className="inline-flex items-center gap-1 text-emerald-400 hover:text-emerald-300 font-semibold cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Urungkan
            </button>
          )}
        </div>
      )}
    </div>
  );
}
