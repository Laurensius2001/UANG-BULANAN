import { useState, useEffect } from 'react';
import { Coins, Check, X, Plus, Pencil, Trash2, Calendar } from 'lucide-react';
import {
  formatDate,
  formatMonthLabel,
  formatNumberID,
  formatRupiah,
  getDefaultDateForMonth,
} from '../utils/format';

export default function MonthlyBudgetModal({
  isOpen,
  initialTab = 'add',
  monthKey,
  currentBudget,
  incomeEntries = [],
  onAddIncomeEntry,
  onUpdateIncomeEntry,
  onDeleteIncomeEntry,
  onSaveBaseBudget,
  onClose,
}) {
  const [activeTab, setActiveTab] = useState(initialTab);

  // Add tab state
  const [addAmount, setAddAmount] = useState('');
  const [addDate, setAddDate] = useState(() => getDefaultDateForMonth(monthKey));
  const [addTitle, setAddTitle] = useState('');
  const [addError, setAddError] = useState('');

  // Edit base budget state
  const [baseAmount, setBaseAmount] = useState('');

  // Edit specific income entry state
  const [editingEntryId, setEditingEntryId] = useState(null);
  const [editEntryTitle, setEditEntryTitle] = useState('');
  const [editEntryAmount, setEditEntryAmount] = useState('');
  const [editEntryDate, setEditEntryDate] = useState('');
  const [editEntryError, setEditEntryError] = useState('');

  const totalIncomeEntries = incomeEntries.reduce((sum, item) => sum + (Number(item.amount) || 0), 0);
  const totalCurrentFunds = (Number(currentBudget) || 0) + totalIncomeEntries;

  useEffect(() => {
    if (isOpen) {
      setActiveTab(initialTab);
      setAddAmount('');
      setAddDate(getDefaultDateForMonth(monthKey));
      setAddTitle('');
      setAddError('');
      setBaseAmount(currentBudget > 0 ? String(currentBudget) : '');
      setEditingEntryId(null);
      setEditEntryError('');
    }
  }, [isOpen, initialTab, currentBudget, monthKey]);

  if (!isOpen) return null;

  const handleAddSubmit = async (e) => {
    e.preventDefault();
    const numeric = Number(addAmount) || 0;
    if (numeric <= 0) {
      setAddError('Nominal tambahan harus lebih dari Rp 0.');
      return;
    }

    const defaultLabel = totalCurrentFunds > 0 ? 'Tambahan Uang Bulanan' : 'Uang Bulanan';
    const entry = {
      id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
      type: 'income',
      title: addTitle.trim() || defaultLabel,
      quantity: '',
      unitPrice: 0,
      amount: numeric,
      date: addDate || getDefaultDateForMonth(monthKey),
      note: '',
    };

    await onAddIncomeEntry(entry);
    onClose();
  };

  const handleBaseBudgetSubmit = async (e) => {
    e.preventDefault();
    const numeric = Number(baseAmount) || 0;
    await onSaveBaseBudget(monthKey, numeric);
    if (incomeEntries.length === 0) {
      onClose();
    }
  };

  const startEditEntry = (entry) => {
    setEditingEntryId(entry.id);
    setEditEntryTitle(entry.title || '');
    setEditEntryAmount(String(entry.amount || ''));
    setEditEntryDate(entry.date || getDefaultDateForMonth(monthKey));
    setEditEntryError('');
  };

  const handleSaveEntryEdit = async (entry) => {
    const numeric = Number(editEntryAmount) || 0;
    if (numeric <= 0) {
      setEditEntryError('Nominal harus lebih dari Rp 0.');
      return;
    }

    await onUpdateIncomeEntry({
      ...entry,
      title: editEntryTitle.trim() || 'Uang Bulanan',
      amount: numeric,
      date: editEntryDate || entry.date,
    });
    setEditingEntryId(null);
    setEditEntryError('');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/60 backdrop-blur-xs p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-md max-h-[90vh] overflow-y-auto rounded-t-3xl sm:rounded-2xl bg-white dark:bg-slate-900 border-t sm:border border-slate-200 dark:border-slate-800 p-5 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-10 h-1.5 rounded-full bg-slate-200 dark:bg-slate-700 mx-auto mb-4 sm:hidden" />

        {/* Header */}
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
                {formatMonthLabel(monthKey)} • Total saat ini:{' '}
                <strong className="text-emerald-600 dark:text-emerald-400">
                  {formatRupiah(totalCurrentFunds)}
                </strong>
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

        {/* Tab Switcher */}
        <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-slate-800/80 mb-4">
          <button
            type="button"
            onClick={() => setActiveTab('add')}
            className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs sm:text-sm font-semibold transition cursor-pointer ${
              activeTab === 'add'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Plus className="w-4 h-4" />
            Tambah Uang
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('edit')}
            className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs sm:text-sm font-semibold transition cursor-pointer ${
              activeTab === 'edit'
                ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Pencil className="w-3.5 h-3.5" />
            Edit Uang Bulanan
          </button>
        </div>

        {activeTab === 'add' ? (
          <form onSubmit={handleAddSubmit} className="space-y-3.5">
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label
                  htmlFor="add-budget-amount"
                  className="text-xs font-semibold text-slate-600 dark:text-slate-300"
                >
                  Nominal Uang Masuk (Rp)
                </label>
                {Number(addAmount) > 0 && (
                  <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
                    + {formatRupiah(addAmount)}
                  </span>
                )}
              </div>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-semibold text-slate-400">
                  Rp
                </span>
                <input
                  id="add-budget-amount"
                  type="text"
                  inputMode="numeric"
                  autoFocus
                  value={formatNumberID(addAmount)}
                  onChange={(e) => {
                    setAddAmount(e.target.value.replace(/[^\d]/g, ''));
                    if (addError) setAddError('');
                  }}
                  placeholder="Contoh: 700.000 atau 200.000"
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl text-base font-bold bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/40 focus:border-emerald-500 transition"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="add-budget-date"
                className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
              >
                Tanggal Masuk
              </label>
              <input
                id="add-budget-date"
                type="date"
                value={addDate}
                onChange={(e) => setAddDate(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl text-sm bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/40 focus:border-emerald-500 transition"
              />
            </div>

            <div>
              <label
                htmlFor="add-budget-title"
                className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
              >
                Keterangan <span className="font-normal text-slate-400">(opsional)</span>
              </label>
              <input
                id="add-budget-title"
                type="text"
                value={addTitle}
                onChange={(e) => setAddTitle(e.target.value)}
                placeholder={totalCurrentFunds > 0 ? 'Tambahan Uang Bulanan' : 'Uang Bulanan'}
                className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/40 focus:border-emerald-500 transition"
              />
            </div>

            {Number(addAmount) > 0 && (
              <div className="text-xs text-slate-600 dark:text-slate-300 bg-emerald-50/70 dark:bg-emerald-500/10 border border-emerald-200/70 dark:border-emerald-500/20 p-3 rounded-xl flex items-center justify-between gap-2">
                <span>Total Uang Bulanan setelah ditambah:</span>
                <strong className="text-emerald-700 dark:text-emerald-400 whitespace-nowrap">
                  {formatRupiah(totalCurrentFunds + (Number(addAmount) || 0))}
                </strong>
              </div>
            )}

            {addError && (
              <p className="text-xs font-medium text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-500/10 px-3 py-2 rounded-lg">
                {addError}
              </p>
            )}

            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-xs sm:text-sm font-semibold bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm shadow-emerald-600/20 active:scale-[0.99] transition cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                Tambahkan Uang Bulanan
              </button>
            </div>
          </form>
        ) : (
          <div className="space-y-4">
            {/* Edit Base Monthly Budget */}
            <form onSubmit={handleBaseBudgetSubmit} className="space-y-2.5">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="monthly-budget-input"
                  className="text-xs font-semibold text-slate-600 dark:text-slate-300"
                >
                  Uang Bulanan Awal (Rp)
                </label>
                {Number(baseAmount) > 0 && (
                  <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
                    {formatRupiah(baseAmount)}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2">
                <div className="relative flex-1">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-semibold text-slate-400">
                    Rp
                  </span>
                  <input
                    id="monthly-budget-input"
                    type="text"
                    inputMode="numeric"
                    value={formatNumberID(baseAmount)}
                    onChange={(e) => setBaseAmount(e.target.value.replace(/[^\d]/g, ''))}
                    placeholder="0"
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-xl text-sm font-bold bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/40 focus:border-emerald-500 transition"
                  />
                </div>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold bg-emerald-600 hover:bg-emerald-700 text-white transition cursor-pointer shrink-0"
                >
                  <Check className="w-4 h-4" />
                  Simpan
                </button>
              </div>
            </form>

            {/* List of Dated Additions (Income entries) */}
            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2.5">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold text-slate-700 dark:text-slate-200">
                  Daftar Uang Masuk ({incomeEntries.length})
                </h3>
                <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                  {formatRupiah(totalIncomeEntries)}
                </span>
              </div>

              {incomeEntries.length === 0 ? (
                <p className="text-xs text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/50 p-3 rounded-xl text-center">
                  Belum ada tambahan uang bulanan bertanggal di bulan ini.
                </p>
              ) : (
                <ul className="space-y-2 max-h-56 overflow-y-auto pr-0.5">
                  {incomeEntries.map((entry) => {
                    const isEditing = editingEntryId === entry.id;
                    return (
                      <li
                        key={entry.id}
                        className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700/70"
                      >
                        {isEditing ? (
                          <div className="space-y-2">
                            <input
                              type="text"
                              value={editEntryTitle}
                              onChange={(e) => setEditEntryTitle(e.target.value)}
                              placeholder="Keterangan"
                              className="w-full px-2.5 py-1.5 rounded-lg text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                            />
                            <div className="grid grid-cols-2 gap-2">
                              <div className="relative">
                                <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-400">
                                  Rp
                                </span>
                                <input
                                  type="text"
                                  inputMode="numeric"
                                  value={formatNumberID(editEntryAmount)}
                                  onChange={(e) => {
                                    setEditEntryAmount(e.target.value.replace(/[^\d]/g, ''));
                                    if (editEntryError) setEditEntryError('');
                                  }}
                                  className="w-full pl-8 pr-2.5 py-1.5 rounded-lg text-xs font-bold bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                                />
                              </div>
                              <input
                                type="date"
                                value={editEntryDate}
                                onChange={(e) => setEditEntryDate(e.target.value)}
                                className="w-full px-2 py-1.5 rounded-lg text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                              />
                            </div>
                            {editEntryError && (
                              <p className="text-[11px] text-rose-500">{editEntryError}</p>
                            )}
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                type="button"
                                onClick={() => setEditingEntryId(null)}
                                className="px-2.5 py-1 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-700 cursor-pointer"
                              >
                                Batal
                              </button>
                              <button
                                type="button"
                                onClick={() => handleSaveEntryEdit(entry)}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer"
                              >
                                <Check className="w-3.5 h-3.5" />
                                Simpan
                              </button>
                            </div>
                          </div>
                        ) : (
                          <div className="flex items-center justify-between gap-2">
                            <div className="min-w-0">
                              <p className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                                {entry.title}
                              </p>
                              <div className="flex items-center gap-2 mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                                <span className="inline-flex items-center gap-1">
                                  <Calendar className="w-3 h-3" />
                                  {formatDate(entry.date)}
                                </span>
                                <span className="font-bold text-emerald-600 dark:text-emerald-400">
                                  + {formatRupiah(entry.amount)}
                                </span>
                              </div>
                            </div>
                            <div className="flex items-center gap-0.5 shrink-0">
                              <button
                                type="button"
                                onClick={() => startEditEntry(entry)}
                                title="Edit"
                                className="p-1.5 rounded-lg text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 dark:hover:text-emerald-400 dark:hover:bg-emerald-500/10 transition cursor-pointer"
                              >
                                <Pencil className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => onDeleteIncomeEntry(entry)}
                                title="Hapus"
                                className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:text-rose-400 dark:hover:bg-rose-500/10 transition cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            <div className="flex justify-end pt-1">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
              >
                Tutup
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
