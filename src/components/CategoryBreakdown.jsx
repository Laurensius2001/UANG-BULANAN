import { PieChart } from 'lucide-react';
import { formatRupiah, getCategoryById } from '../utils/format';

export default function CategoryBreakdown({ transactions }) {
  const expenses = transactions.filter((t) => t.type === 'expense');
  const totalExpense = expenses.reduce((sum, t) => sum + Number(t.amount || 0), 0);

  if (expenses.length === 0 || totalExpense === 0) {
    return null;
  }

  const grouped = expenses.reduce((acc, t) => {
    acc[t.category] = (acc[t.category] || 0) + Number(t.amount || 0);
    return acc;
  }, {});

  const sorted = Object.entries(grouped)
    .map(([categoryId, amount]) => ({
      category: getCategoryById(categoryId),
      amount,
      percentage: Math.round((amount / totalExpense) * 100),
    }))
    .sort((a, b) => b.amount - a.amount)
    .slice(0, 5);

  return (
    <div className="rounded-2xl p-5 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <PieChart className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          <h2 className="text-sm font-bold text-slate-900 dark:text-white">
            Pengeluaran Terbesar
          </h2>
        </div>
        <span className="text-xs text-slate-500 dark:text-slate-400">
          Top {sorted.length} kategori
        </span>
      </div>

      <div className="space-y-3.5">
        {sorted.map(({ category, amount, percentage }) => (
          <div key={category.id} className="space-y-1.5">
            <div className="flex items-center justify-between gap-2 text-xs sm:text-sm">
              <span className="font-medium text-slate-700 dark:text-slate-200 truncate">
                {category.label}
              </span>
              <div className="flex items-center gap-2 shrink-0">
                <span className="font-semibold text-slate-900 dark:text-white">
                  {formatRupiah(amount)}
                </span>
                <span className="text-xs text-slate-500 dark:text-slate-400 w-9 text-right">
                  {percentage}%
                </span>
              </div>
            </div>
            <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-500 ${category.color}`}
                style={{ width: `${Math.max(percentage, 4)}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
