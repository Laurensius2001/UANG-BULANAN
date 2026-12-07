import { useState, useEffect } from 'react';
import { ArrowDownLeft, ArrowUpRight, Check, X } from 'lucide-react';
import {
  formatNumberID,
  formatRupiah,
  getDefaultDateForMonth,
} from '../utils/format';

function parseQuantityMultiplier(value) {
  if (!value) return 1;
  const match = String(value).trim().match(/^\d+(?:[.,]\d+)?/);
  if (!match) return 1;
  const num = Number(match[0].replace(',', '.'));
  return num > 0 ? num : 1;
}

export default function TransactionForm({
  selectedMonth,
  editingItem,
  onSave,
  onCancelEdit,
  isModal = false,
}) {
  const [type, setType] = useState('expense');
  const [title, setTitle] = useState('');
  const [quantity, setQuantity] = useState('');
  const [unitPrice, setUnitPrice] = useState('');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(() => getDefaultDateForMonth(selectedMonth));
  const [note, setNote] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (editingItem) {
      setType(editingItem.type);
      setTitle(editingItem.title);
      setQuantity(editingItem.quantity || '');
      setUnitPrice(editingItem.unitPrice ? String(editingItem.unitPrice) : '');
      setAmount(String(editingItem.amount));
      setDate(editingItem.date || getDefaultDateForMonth(selectedMonth));
      setNote(editingItem.note || '');
      setError('');
    } else {
      setType('expense');
      setTitle('');
      setQuantity('');
      setUnitPrice('');
      setAmount('');
      setDate(getDefaultDateForMonth(selectedMonth));
      setNote('');
      setError('');
    }
  }, [editingItem, selectedMonth]);

  const handleTypeChange = (nextType) => {
    setType(nextType);
  };

  const handleQuantityChange = (e) => {
    const nextQty = e.target.value;
    setQuantity(nextQty);
    const numericUnit = Number(unitPrice);
    if (numericUnit > 0) {
      const total = Math.round(numericUnit * parseQuantityMultiplier(nextQty));
      setAmount(String(total));
    }
  };

  const handleUnitPriceChange = (e) => {
    const digits = e.target.value.replace(/[^\d]/g, '');
    setUnitPrice(digits);
    const numericUnit = Number(digits);
    if (numericUnit > 0) {
      const total = Math.round(numericUnit * parseQuantityMultiplier(quantity));
      setAmount(String(total));
    } else if (!digits) {
      setAmount('');
    }
    if (error) setError('');
  };

  const handleAmountChange = (e) => {
    const digits = e.target.value.replace(/[^\d]/g, '');
    setAmount(digits);
    if (error) setError('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmedTitle = title.trim();
    const numericAmount = Number(amount);

    if (!trimmedTitle) {
      setError('Judul transaksi wajib diisi.');
      return;
    }
    if (!numericAmount || numericAmount <= 0) {
      setError('Nominal harus lebih dari Rp 0.');
      return;
    }

    onSave({
      id: editingItem?.id || (crypto.randomUUID ? crypto.randomUUID() : String(Date.now())),
      type,
      title: trimmedTitle,
      quantity: type === 'expense' ? quantity.trim() : '',
      unitPrice: type === 'expense' && Number(unitPrice) > 0 ? Number(unitPrice) : 0,
      amount: numericAmount,
      date: date || getDefaultDateForMonth(selectedMonth),
      note: note.trim(),
    });

    if (!editingItem) {
      setTitle('');
      setQuantity('');
      setUnitPrice('');
      setAmount('');
      setNote('');
      setDate(getDefaultDateForMonth(selectedMonth));
      setError('');
    }
  };

  const qtyMultiplier = parseQuantityMultiplier(quantity);

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            {editingItem ? 'Edit Transaksi' : 'Catat Transaksi Baru'}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Data tersimpan otomatis di browser Anda
          </p>
        </div>
        {(editingItem || isModal) && onCancelEdit && (
          <button
            type="button"
            onClick={onCancelEdit}
            aria-label="Tutup form"
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 dark:hover:text-slate-200 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Type Switcher */}
      <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-slate-100 dark:bg-slate-800/80">
        <button
          type="button"
          onClick={() => handleTypeChange('expense')}
          className={`flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-lg text-sm font-semibold transition-all cursor-pointer ${
            type === 'expense'
              ? 'bg-rose-600 text-white shadow-sm'
              : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <ArrowUpRight className="w-4 h-4" />
          Pengeluaran
        </button>
        <button
          type="button"
          onClick={() => handleTypeChange('income')}
          className={`flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-lg text-sm font-semibold transition-all cursor-pointer ${
            type === 'income'
              ? 'bg-emerald-600 text-white shadow-sm'
              : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <ArrowDownLeft className="w-4 h-4" />
          Pemasukan
        </button>
      </div>

      {/* Title & Quantity */}
      <div className={type === 'expense' ? 'grid grid-cols-1 sm:grid-cols-3 gap-3' : ''}>
        <div className={type === 'expense' ? 'sm:col-span-2' : ''}>
          <label htmlFor="tx-title" className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
            {type === 'expense' ? 'Nama Barang / Keterangan' : 'Keterangan'}
          </label>
          <input
            id="tx-title"
            type="text"
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              if (error) setError('');
            }}
            placeholder={type === 'expense' ? 'Contoh: Beras, Kopi, Bensin...' : 'Contoh: Gaji, Bonus, Proyek...'}
            className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/40 focus:border-emerald-500 transition"
          />
        </div>

        {type === 'expense' && (
          <div>
            <label htmlFor="tx-quantity" className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
              Jumlah <span className="font-normal text-slate-400">(opsional)</span>
            </label>
            <input
              id="tx-quantity"
              type="text"
              value={quantity}
              onChange={handleQuantityChange}
              placeholder="2 / 1 kg / 3 pcs"
              className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/40 focus:border-emerald-500 transition"
            />
          </div>
        )}
      </div>

      {/* Unit Price & Total Amount */}
      <div>
        {type === 'expense' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="tx-unit-price" className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                  Harga Satuan <span className="font-normal text-slate-400">(opsional)</span>
                </label>
              </div>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-semibold text-slate-400">
                  Rp
                </span>
                <input
                  id="tx-unit-price"
                  type="text"
                  inputMode="numeric"
                  value={formatNumberID(unitPrice)}
                  onChange={handleUnitPriceChange}
                  placeholder="0"
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl text-sm font-semibold bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/40 focus:border-emerald-500 transition"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5 gap-2">
                <label htmlFor="tx-amount" className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                  Total (Rp)
                </label>
                {Number(unitPrice) > 0 ? (
                  <span className="text-[11px] font-medium text-emerald-600 dark:text-emerald-400 truncate">
                    {formatRupiah(unitPrice)} × {qtyMultiplier}
                  </span>
                ) : (
                  Number(amount) > 0 && (
                    <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
                      {formatRupiah(amount)}
                    </span>
                  )
                )}
              </div>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-semibold text-slate-400">
                  Rp
                </span>
                <input
                  id="tx-amount"
                  type="text"
                  inputMode="numeric"
                  value={formatNumberID(amount)}
                  onChange={handleAmountChange}
                  placeholder="0"
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl text-sm font-semibold bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/40 focus:border-emerald-500 transition"
                />
              </div>
            </div>
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="tx-amount" className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                Nominal (Rp)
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
                id="tx-amount"
                type="text"
                inputMode="numeric"
                value={formatNumberID(amount)}
                onChange={handleAmountChange}
                placeholder="0"
                className="w-full pl-10 pr-3.5 py-2.5 rounded-xl text-sm font-semibold bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/40 focus:border-emerald-500 transition"
              />
            </div>
          </>
        )}
      </div>

      {/* Date */}
      <div>
        <label htmlFor="tx-date" className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
          Tanggal
        </label>
        <input
          id="tx-date"
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="w-full px-3 py-2.5 rounded-xl text-sm bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/40 focus:border-emerald-500 transition"
        />
      </div>

      {/* Note */}
      <div>
        <label htmlFor="tx-note" className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
          Catatan <span className="font-normal text-slate-400">(opsional)</span>
        </label>
        <input
          id="tx-note"
          type="text"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Tambahkan detail singkat..."
          className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/40 focus:border-emerald-500 transition"
        />
      </div>

      {/* Error */}
      {error && (
        <p className="text-xs font-medium text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-500/10 px-3 py-2 rounded-lg">
          {error}
        </p>
      )}

      {/* Submit */}
      <div className="flex items-center gap-2 pt-1">
        <button
          type="submit"
          className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-sm font-semibold text-white shadow-sm active:scale-[0.99] transition cursor-pointer ${
            type === 'income'
              ? 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-600/20'
              : 'bg-rose-600 hover:bg-rose-700 shadow-rose-600/20'
          }`}
        >
          <Check className="w-4 h-4" />
          {editingItem ? 'Simpan Perubahan' : 'Simpan Transaksi'}
        </button>

        {editingItem && onCancelEdit && (
          <button
            type="button"
            onClick={onCancelEdit}
            className="px-4 py-2.5 rounded-xl text-sm font-semibold border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
          >
            Batal
          </button>
        )}
      </div>
    </form>
  );
}
