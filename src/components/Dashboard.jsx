import { useState } from 'react';
import { IndianRupee, Package, Receipt, TrendingUp, Plus } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { DAY_MS } from '../config';
import { formatDateTime, formatTime, money } from '../utils/format';
import StatCard from './StatCard';
import ReceiptModal from './ReceiptModal';

export default function Dashboard({ onNavigate }) {
  const { todayStats, lifetime, bills, now } = useApp();
  const [viewBill, setViewBill] = useState(null);

  const recent = bills.slice(0, 8);
  const avg = todayStats.count ? todayStats.sales / todayStats.count : 0;
  const topAmount = todayStats.breakdown[0]?.amount || 1;
  const windowStart = now - DAY_MS;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-gray-500">
          Today = last 24 hours (since {formatDateTime(windowStart)})
        </p>
        <button className="btn-primary" onClick={() => onNavigate('billing')}>
          <Plus size={16} /> New bill
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Today's total sales"
          value={money(todayStats.sales)}
          hint="Last 24 hours"
          icon={IndianRupee}
          tone="green"
          highlight
        />
        <StatCard
          label="Today's total bills"
          value={todayStats.count}
          hint={todayStats.count ? `Average ${money(avg)} per bill` : 'No bills yet'}
          icon={Receipt}
        />
        <StatCard
          label="Total items sold"
          value={todayStats.items}
          hint={`Last 24 hours. Lifetime: ${lifetime.items}`}
          icon={Package}
        />
        <StatCard
          label="Overall lifetime sales"
          value={money(lifetime.sales)}
          hint={`${lifetime.bills} bills since you started. Never resets.`}
          icon={TrendingUp}
          tone="green"
        />
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-5">
        {/* Recent transactions */}
        <section className="card overflow-hidden xl:col-span-3">
          <div className="border-b border-gray-100 px-5 py-4">
            <h2 className="font-bold text-gray-900">Recent transactions</h2>
          </div>
          {recent.length === 0 ? (
            <div className="p-10 text-center text-sm text-gray-500">
              No bills yet. Create your first bill to see it here.
              <div className="mt-4">
                <button className="btn-primary" onClick={() => onNavigate('billing')}>
                  Create a bill
                </button>
              </div>
            </div>
          ) : (
            <ul className="divide-y divide-gray-100">
              {recent.map((b) => (
                <li key={b.id}>
                  <button
                    onClick={() => setViewBill(b)}
                    className="flex w-full items-center justify-between gap-4 px-5 py-3 text-left transition-colors hover:bg-green-50/50"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-gray-900">{b.billNo}</p>
                      <p className="truncate text-xs text-gray-500">
                        {b.customerName || 'Walk-in'} · {b.items.length} item{b.items.length > 1 ? 's' : ''} ·{' '}
                        {formatTime(b.timestamp)}
                        {b.timestamp <= windowStart && ' · older than 24h'}
                      </p>
                    </div>
                    <span className="shrink-0 font-bold text-green-700">{money(b.grandTotal)}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Today's summary */}
        <section className="card xl:col-span-2">
          <div className="border-b border-gray-100 px-5 py-4">
            <h2 className="font-bold text-gray-900">Today's sales summary</h2>
          </div>
          {todayStats.breakdown.length === 0 ? (
            <p className="p-10 text-center text-sm text-gray-500">No sales in the last 24 hours.</p>
          ) : (
            <div className="space-y-4 p-5">
              {todayStats.breakdown.map((row) => (
                <div key={row.name}>
                  <div className="mb-1 flex items-center justify-between text-sm">
                    <span className="font-medium text-gray-800">
                      {row.name} <span className="text-gray-400">× {row.qty}</span>
                    </span>
                    <span className="font-semibold text-gray-900">{money(row.amount)}</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-gray-100">
                    <div
                      className="h-full rounded-full bg-green-500 transition-all duration-500"
                      style={{ width: `${Math.max(4, (row.amount / topAmount) * 100)}%` }}
                    />
                  </div>
                </div>
              ))}
              <div className="flex justify-between border-t border-gray-100 pt-4 text-sm font-bold">
                <span>Total</span>
                <span className="text-green-700">{money(todayStats.sales)}</span>
              </div>
            </div>
          )}
        </section>
      </div>

      {viewBill && <ReceiptModal bill={viewBill} onClose={() => setViewBill(null)} />}
    </div>
  );
}
