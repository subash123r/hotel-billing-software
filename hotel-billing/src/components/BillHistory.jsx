import { useMemo, useState } from 'react';
import { Eye, Printer, Search, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatDateTime, localDateKey, money, round2 } from '../utils/format';
import ReceiptModal from './ReceiptModal';

const PAGE_SIZE = 25;

export default function BillHistory() {
  const { bills } = useApp();
  const [query, setQuery] = useState('');
  const [date, setDate] = useState('');
  const [visible, setVisible] = useState(PAGE_SIZE);
  const [view, setView] = useState(null); // { bill, print }

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return [...bills]
      .sort((a, b) => b.timestamp - a.timestamp)
      .filter(
        (b) =>
          (!q || b.billNo.toLowerCase().includes(q)) &&
          (!date || localDateKey(b.timestamp) === date)
      );
  }, [bills, query, date]);

  const total = round2(filtered.reduce((s, b) => s + b.grandTotal, 0));
  const hasFilter = query || date;

  return (
    <div className="space-y-6">
      <div className="card flex flex-col gap-3 p-5 md:flex-row md:items-center">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            className="input pl-9"
            placeholder="Search by bill number (e.g. INV-20260105-0001)"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setVisible(PAGE_SIZE);
            }}
          />
        </div>
        <input
          type="date"
          className="input md:w-48"
          value={date}
          onChange={(e) => {
            setDate(e.target.value);
            setVisible(PAGE_SIZE);
          }}
          aria-label="Filter by date"
        />
        {hasFilter && (
          <button
            className="btn-outline"
            onClick={() => {
              setQuery('');
              setDate('');
            }}
          >
            <X size={16} /> Clear
          </button>
        )}
      </div>

      <section className="card overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-100 px-5 py-4">
          <h2 className="font-bold text-gray-900">
            {filtered.length} bill{filtered.length !== 1 ? 's' : ''}
          </h2>
          <p className="text-sm text-gray-500">
            Total: <span className="font-bold text-green-700">{money(total)}</span>
          </p>
        </div>

        {filtered.length === 0 ? (
          <p className="p-10 text-center text-sm text-gray-500">
            {bills.length === 0 ? 'No bills saved yet.' : 'No bills match your search.'}
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 text-xs text-gray-500">
                <tr>
                  <th className="px-5 py-3 font-medium">Bill no.</th>
                  <th className="px-3 py-3 font-medium">Date & time</th>
                  <th className="hidden px-3 py-3 font-medium md:table-cell">Customer</th>
                  <th className="hidden px-3 py-3 font-medium sm:table-cell">Items</th>
                  <th className="px-3 py-3 text-right font-medium">Amount</th>
                  <th className="px-5 py-3 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filtered.slice(0, visible).map((b) => (
                  <tr key={b.id} className="transition-colors hover:bg-green-50/40">
                    <td className="whitespace-nowrap px-5 py-3 font-semibold text-gray-900">{b.billNo}</td>
                    <td className="whitespace-nowrap px-3 py-3 text-gray-600">{formatDateTime(b.timestamp)}</td>
                    <td className="hidden px-3 py-3 text-gray-600 md:table-cell">{b.customerName || 'Walk-in'}</td>
                    <td className="hidden px-3 py-3 text-gray-600 sm:table-cell">
                      {b.items.reduce((s, i) => s + i.qty, 0)}
                    </td>
                    <td className="whitespace-nowrap px-3 py-3 text-right font-bold text-green-700">
                      {money(b.grandTotal)}
                    </td>
                    <td className="whitespace-nowrap px-5 py-3 text-right">
                      <button className="icon-btn" onClick={() => setView({ bill: b, print: false })} aria-label="View bill">
                        <Eye size={17} />
                      </button>
                      <button className="icon-btn" onClick={() => setView({ bill: b, print: true })} aria-label="Print bill">
                        <Printer size={17} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {filtered.length > visible && (
          <div className="border-t border-gray-100 p-4 text-center">
            <button className="btn-outline" onClick={() => setVisible((v) => v + PAGE_SIZE)}>
              Show more ({filtered.length - visible} remaining)
            </button>
          </div>
        )}
      </section>

      {view && <ReceiptModal bill={view.bill} autoPrint={view.print} onClose={() => setView(null)} />}
    </div>
  );
}
