import { useState, useMemo, useEffect, useRef, useCallback } from 'react';
import { Plus, RotateCcw } from 'lucide-react';
import Navbar from './components/Navbar';
import MonthSelector from './components/MonthSelector';
import SummaryCards from './components/SummaryCards';
import TransactionForm from './components/TransactionForm';
import TransactionList from './components/TransactionList';
import MonthlyBudgetModal from './components/MonthlyBudgetModal';
import LoginModal from './components/LoginModal';
import { useLocalStorage } from './hooks/useLocalStorage';
import { useTheme } from './hooks/useTheme';
import {
  apiDeleteTransaction,
  apiSaveBudget,
  apiSaveTransaction,
  fetchAllData,
  getStoredToken,
  loginAdmin,
  setStoredToken,
} from './utils/api';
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
  const [budgetModalTab, setBudgetModalTab] = useState('add');
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);

  const [adminToken, setAdminToken] = useState(() => getStoredToken());
  const [forcePublicView, setForcePublicView] = useState(() => {
    try {
      return new URLSearchParams(window.location.search).get('view') === 'public';
    } catch {
      return false;
    }
  });
  const [storageMode, setStorageMode] = useState('local');
  const [isLoadingData, setIsLoadingData] = useState(true);

  const [toast, setToast] = useState(null);

  const isAdmin = !forcePublicView && Boolean(adminToken);
  const lastSnapshotRef = useRef('');
  const syncInFlightRef = useRef(false);

  const syncFromCloud = useCallback(async () => {
    if (syncInFlightRef.current) return;
    syncInFlightRef.current = true;
    try {
      const res = await fetchAllData();
      if (res.mode === 'cloud') {
        setStorageMode('cloud');
        const nextSnapshot = JSON.stringify({
          transactions: res.transactions,
          monthlyBudgets: res.monthlyBudgets,
        });
        if (nextSnapshot !== lastSnapshotRef.current) {
          lastSnapshotRef.current = nextSnapshot;
          setTransactions(res.transactions);
          setMonthlyBudgets(res.monthlyBudgets);
        }
      }
    } finally {
      syncInFlightRef.current = false;
    }
  }, [setTransactions, setMonthlyBudgets]);

  // Initial load from Cloudflare D1 (falls back to localStorage on plain localhost)
  useEffect(() => {
    let active = true;
    syncFromCloud().finally(() => {
      if (active) setIsLoadingData(false);
    });
    return () => {
      active = false;
    };
  }, [syncFromCloud]);

  // Live real-time sync: poll Cloudflare D1 every 3s while tab is visible + instant refresh on focus/online
  useEffect(() => {
    if (storageMode !== 'cloud') return;

    const triggerSync = () => {
      if (document.visibilityState === 'visible') {
        syncFromCloud();
      }
    };

    const intervalId = setInterval(triggerSync, 3000);
    document.addEventListener('visibilitychange', triggerSync);
    window.addEventListener('focus', triggerSync);
    window.addEventListener('online', triggerSync);

    let channel = null;
    if (typeof BroadcastChannel !== 'undefined') {
      channel = new BroadcastChannel('uangbulanan_c211_sync');
      channel.onmessage = () => syncFromCloud();
    }

    return () => {
      clearInterval(intervalId);
      document.removeEventListener('visibilitychange', triggerSync);
      window.removeEventListener('focus', triggerSync);
      window.removeEventListener('online', triggerSync);
      if (channel) channel.close();
    };
  }, [storageMode, syncFromCloud]);

  // Instant cross-tab sync when testing locally with localStorage
  useEffect(() => {
    if (storageMode !== 'local') return;
    const handleStorage = (e) => {
      if (e.key === STORAGE_KEY && e.newValue) {
        try {
          setTransactions(JSON.parse(e.newValue));
        } catch {
          // ignore
        }
      } else if (e.key === BUDGETS_KEY && e.newValue) {
        try {
          setMonthlyBudgets(JSON.parse(e.newValue));
        } catch {
          // ignore
        }
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, [storageMode, setTransactions, setMonthlyBudgets]);

  const notifyOtherTabs = () => {
    lastSnapshotRef.current = '';
    if (typeof BroadcastChannel !== 'undefined') {
      try {
        const ch = new BroadcastChannel('uangbulanan_c211_sync');
        ch.postMessage('updated');
        ch.close();
      } catch {
        // ignore
      }
    }
  };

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
    let incomeCount = 0;
    let totalExpense = 0;
    let expenseCount = 0;

    monthTransactions.forEach((t) => {
      const val = Number(t.amount) || 0;
      if (t.type === 'income') {
        extraIncome += val;
        incomeCount += 1;
      } else {
        totalExpense += val;
        expenseCount += 1;
      }
    });

    return { extraIncome, incomeCount, totalExpense, expenseCount };
  }, [monthTransactions]);

  const monthIncomeEntries = useMemo(() => {
    return monthTransactions
      .filter((t) => t.type === 'income')
      .sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  }, [monthTransactions]);

  const openBudgetModal = (tab = 'add') => {
    setBudgetModalTab(tab);
    setIsBudgetModalOpen(true);
  };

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

  const handleLogin = async (username, password) => {
    const { token } = await loginAdmin(username, password);
    setStoredToken(token);
    setAdminToken(token);
    if (forcePublicView) {
      setForcePublicView(false);
      try {
        const url = new URL(window.location.href);
        url.searchParams.delete('view');
        window.history.replaceState({}, '', url.pathname + url.search);
      } catch {
        // ignore
      }
    }
    setToast({ message: 'Berhasil masuk ke mode Admin.' });
  };

  const handleLogout = () => {
    setStoredToken('');
    setAdminToken('');
    setEditingItem(null);
    setIsMobileModalOpen(false);
    setIsBudgetModalOpen(false);
    setToast({ message: 'Keluar dari mode Admin.' });
  };

  const handleSaveMonthlyBudget = async (monthKey, amount) => {
    try {
      if (storageMode === 'cloud') {
        await apiSaveBudget(monthKey, amount, adminToken);
      }
      setMonthlyBudgets((prev) => ({
        ...prev,
        [monthKey]: amount,
      }));
      notifyOtherTabs();
      setToast({
        message: `Uang bulanan ${formatMonthLabel(monthKey)} diatur ke ${formatRupiah(amount)}.`,
      });
    } catch (err) {
      setToast({ message: err.message || 'Gagal menyimpan uang bulanan.' });
    }
  };

  const handleSaveTransaction = async (item) => {
    const isEditing = transactions.some((t) => t.id === item.id);
    try {
      if (storageMode === 'cloud') {
        await apiSaveTransaction(item, adminToken);
      }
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
      notifyOtherTabs();
    } catch (err) {
      setToast({ message: err.message || 'Gagal menyimpan transaksi.' });
    }
  };

  const handleEditClick = (item) => {
    if (!isAdmin) return;
    setEditingItem(item);
    if (window.innerWidth < 1024) {
      setIsMobileModalOpen(true);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleDeleteTransaction = async (item) => {
    if (!isAdmin) return;
    try {
      if (storageMode === 'cloud') {
        await apiDeleteTransaction(item.id, adminToken);
      }
      setTransactions((prev) => prev.filter((t) => t.id !== item.id));
      if (editingItem?.id === item.id) {
        setEditingItem(null);
      }
      setToast({
        message: `"${item.title}" dihapus.`,
        undoItem: item,
      });
      notifyOtherTabs();
    } catch (err) {
      setToast({ message: err.message || 'Gagal menghapus transaksi.' });
    }
  };

  const handleUndoDelete = async () => {
    if (!toast?.undoItem) return;
    const item = toast.undoItem;
    try {
      if (storageMode === 'cloud') {
        await apiSaveTransaction(item, adminToken);
      }
      setTransactions((prev) => [item, ...prev]);
      setToast(null);
      notifyOtherTabs();
    } catch (err) {
      setToast({ message: err.message || 'Gagal memulihkan transaksi.' });
    }
  };

  const handleLoadSample = async () => {
    if (!isAdmin) return;
    const samples = createSampleTransactions(selectedMonth);
    try {
      if (storageMode === 'cloud') {
        for (const s of samples) {
          await apiSaveTransaction(s, adminToken);
        }
        if (currentMonthlyBudget === 0) {
          await apiSaveBudget(selectedMonth, 3000000, adminToken);
        }
      }
      setTransactions((prev) => [...samples, ...prev]);
      if (currentMonthlyBudget === 0) {
        setMonthlyBudgets((prev) => ({
          ...prev,
          [selectedMonth]: 3000000,
        }));
      }
      setFilterType('all');
      setSearchQuery('');
      notifyOtherTabs();
      setToast({
        message: `Contoh data & uang bulanan ${formatMonthLabel(selectedMonth)} dimuat.`,
      });
    } catch (err) {
      setToast({ message: err.message || 'Gagal memuat contoh data.' });
    }
  };

  const handleExportData = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      transactions,
      monthlyBudgets,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `uangbulanan-c211-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setToast({ message: `Berhasil export ${transactions.length} transaksi.` });
  };

  const handleImportData = async (file) => {
    if (!isAdmin) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const importedTx = Array.isArray(parsed?.transactions) ? parsed.transactions : [];
      const importedBudgets =
        parsed?.monthlyBudgets && typeof parsed.monthlyBudgets === 'object'
          ? parsed.monthlyBudgets
          : {};

      if (importedTx.length === 0 && Object.keys(importedBudgets).length === 0) {
        setToast({ message: 'File JSON kosong atau format tidak sesuai.' });
        return;
      }

      setToast({ message: `Mengimpor ${importedTx.length} transaksi...` });

      if (storageMode === 'cloud') {
        for (const item of importedTx) {
          await apiSaveTransaction(item, adminToken);
        }
        for (const [monthKey, amount] of Object.entries(importedBudgets)) {
          await apiSaveBudget(monthKey, Number(amount) || 0, adminToken);
        }
        lastSnapshotRef.current = '';
        await syncFromCloud();
        notifyOtherTabs();
      } else {
        setTransactions((prev) => {
          const map = new Map(prev.map((t) => [t.id, t]));
          importedTx.forEach((t) => map.set(t.id, t));
          return Array.from(map.values());
        });
        setMonthlyBudgets((prev) => ({ ...prev, ...importedBudgets }));
        notifyOtherTabs();
      }

      setToast({
        message: `Berhasil migrasi ${importedTx.length} transaksi & uang bulanan!`,
      });
    } catch (err) {
      setToast({ message: err.message || 'Gagal mengimpor file JSON.' });
    }
  };

  return (
    <div className="min-h-screen lg:h-screen lg:overflow-hidden flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <Navbar
        theme={theme}
        onToggleTheme={toggleTheme}
        isAdmin={isAdmin}
        onOpenLogin={() => setIsLoginModalOpen(true)}
        onLogout={handleLogout}
        onExportData={handleExportData}
        onImportData={handleImportData}
      />

      <main className="flex-1 flex flex-col lg:min-h-0 lg:overflow-hidden w-full max-w-6xl mx-auto px-4 sm:px-6 py-4 sm:py-5 pb-24 lg:pb-5 gap-4">
        {isLoadingData ? (
          <div className="rounded-2xl p-8 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 text-center text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Memuat catatan keuangan...
          </div>
        ) : (
          <>
            {/* Selector Bulan + Tombol Uang Bulanan */}
            <div className="shrink-0">
              <MonthSelector
                selectedMonth={selectedMonth}
                onChangeMonth={(nextMonth) => {
                  setSelectedMonth(nextMonth);
                  setEditingItem(null);
                }}
                totalFunds={currentMonthlyBudget + summary.extraIncome}
                onAddBudget={() => openBudgetModal('add')}
                onEditBudget={() => openBudgetModal('edit')}
                isAdmin={isAdmin}
              />
            </div>

            {/* Ringkasan Uang Bulanan */}
            <div className="shrink-0">
              <SummaryCards
                selectedMonth={selectedMonth}
                monthlyBudget={currentMonthlyBudget}
                extraIncome={summary.extraIncome}
                incomeCount={summary.incomeCount}
                totalExpense={summary.totalExpense}
                expenseCount={summary.expenseCount}
                onAddBudget={() => openBudgetModal('add')}
                onEditBudget={() => openBudgetModal('edit')}
                isAdmin={isAdmin}
              />
            </div>

            {/* Konten Utama: Publik 1 kolom, Admin 2 kolom di desktop — hanya list yang scroll di desktop */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 lg:flex-1 lg:min-h-0 lg:items-stretch">
              {/* Kolom Kiri (Desktop, Admin only): Form tetap diam / sticky */}
              {isAdmin && (
                <aside className="hidden lg:block lg:col-span-5 lg:h-full lg:overflow-y-auto pr-0.5">
                  <div className="rounded-2xl p-5 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs">
                    <TransactionForm
                      selectedMonth={selectedMonth}
                      editingItem={editingItem}
                      onSave={handleSaveTransaction}
                      onCancelEdit={() => setEditingItem(null)}
                    />
                  </div>
                </aside>
              )}

              {/* Riwayat Transaksi: hanya daftar item di dalamnya yang scroll di desktop */}
              <div className={`${isAdmin ? 'lg:col-span-7' : 'lg:col-span-12'} lg:h-full lg:min-h-0 flex flex-col`}>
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
                  isAdmin={isAdmin}
                  isLive={storageMode === 'cloud'}
                />
              </div>
            </div>
          </>
        )}
      </main>

      {/* Floating Action Button untuk Mobile (Admin only) */}
      {isAdmin && (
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
      )}

      {/* Modal Login Admin */}
      <LoginModal
        isOpen={isLoginModalOpen}
        onClose={() => setIsLoginModalOpen(false)}
        onLogin={handleLogin}
      />

      {/* Modal Atur / Tambah Uang Bulanan (Admin only) */}
      {isAdmin && (
        <MonthlyBudgetModal
          isOpen={isBudgetModalOpen}
          initialTab={budgetModalTab}
          monthKey={selectedMonth}
          currentBudget={currentMonthlyBudget}
          incomeEntries={monthIncomeEntries}
          onAddIncomeEntry={handleSaveTransaction}
          onUpdateIncomeEntry={handleSaveTransaction}
          onDeleteIncomeEntry={handleDeleteTransaction}
          onSaveBaseBudget={handleSaveMonthlyBudget}
          onClose={() => setIsBudgetModalOpen(false)}
        />
      )}

      {/* Modal Form untuk Mobile / Tablet (Admin only) */}
      {isAdmin && isMobileModalOpen && (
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
