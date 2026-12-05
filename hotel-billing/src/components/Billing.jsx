import { useEffect, useMemo, useRef, useState } from 'react';
import { Minus, Plus, Printer, Save, Search, Trash2, UtensilsCrossed } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatDateTime, money, round2, uid } from '../utils/format';
import ReceiptModal from './ReceiptModal';

/** Quantity box: digits only, 1 to 999. Reverts to the last valid value on blur. */
function QtyInput({ value, onChange }) {
  const [text, setText] = useState(String(value));
  useEffect(() => setText(String(value)), [value]);
  const invalid = text === '' || Number(text) < 1;

  return (
    <input
      value={text}
      inputMode="numeric"
      aria-label="Quantity"
      onChange={(e) => {
        const t = e.target.value.replace(/\D/g, '').slice(0, 3);
        setText(t);
        if (t !== '' && Number(t) >= 1) onChange(Number(t));
      }}
      onBlur={() => setText(String(value))}
      className={`h-8 w-12 rounded-md border text-center text-sm font-semibold ${
        invalid ? 'border-red-400 bg-red-50' : 'border-gray-300'
      }`}
    />
  );
}

export default function Billing({ onNavigate }) {
  const { menu, saveBill, peekBillNo } = useApp();
  const [search, setSearch] = useState('');
  const [cart, setCart] = useState([]); // [{ itemId, qty }]
  const [customer, setCustomer] = useState('');
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(null); // { bill, print }
  const [clock, setClock] = useState(Date.now());

  const draftId = useRef(uid()); // one draft = one bill (duplicate guard)
  const locked = useRef(false); // blocks rapid double-clicks

  useEffect(() => {
    const t = setInterval(() => setClock(Date.now()), 10000);
    return () => clearInterval(t);
  }, []);

  // Cart lines use the CURRENT menu price; the price is frozen into the bill when it is saved.
  const lines = useMemo(
    () =>
      cart
        .map((c) => {
          const m = menu.find((i) => i.id === c.itemId);
          return m
            ? { itemId: m.id, name: m.name, price: m.price, qty: c.qty, total: round2(m.price * c.qty) }
            : null;
        })
        .filter(Boolean),
    [cart, menu]
  );

  const grandTotal = round2(lines.reduce((s, l) => s + l.total, 0));
  const totalQty = lines.reduce((s, l) => s + l.qty, 0);
  const filtered = menu.filter((i) => i.name.toLowerCase().includes(search.trim().toLowerCase()));
  const qtyInCart = (id) => cart.find((c) => c.itemId === id)?.qty || 0;

  const addToCart = (id) => {
    setError('');
    setCart((c) =>
      c.some((x) => x.itemId === id)
        ? c.map((x) => (x.itemId === id ? { ...x, qty: Math.min(999, x.qty + 1) } : x))
        : [...c, { itemId: id, qty: 1 }]
    );
  };
  const setQty = (id, qty) =>
    setCart((c) => c.map((x) => (x.itemId === id ? { ...x, qty: Math.max(1, Math.min(999, qty)) } : x)));
  const removeLine = (id) => setCart((c) => c.filter((x) => x.itemId !== id));
  const clearBill = () => {
    setCart([]);
    setCustomer('');
    setError('');
  };

  const handleSave = (print) => {
    if (locked.current) return;
    if (lines.length === 0) {
      setError('Add at least one item before saving the bill.');
      return;
    }
    locked.current = true;
    const res = saveBill({ draftId: draftId.current, customerName: customer, lines });
    if (!res.ok) {
      setError(res.error);
      locked.current = false;
      return;
    }
    setSaved({ bill: res.bill, print });
    clearBill();
    draftId.current = uid();
    setTimeout(() => (locked.current = false), 800);
  };

  if (menu.length === 0) {
    return (
      <div className="card p-10 text-center">
        <UtensilsCrossed className="mx-auto text-gray-300" size={40} />
        <p className="mt-3 text-gray-600">Your menu is empty. Add food items before creating a bill.</p>
        <button className="btn-primary mt-4" onClick={() => onNavigate('menu')}>
          Add menu items
        </button>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
      {/* Item picker */}
      <section className="space-y-4 lg:col-span-3">
        <div className="relative">
          <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            className="input pl-10"
            placeholder="Search food items..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {filtered.length === 0 ? (
          <p className="card p-8 text-center text-sm text-gray-500">No item matches "{search}".</p>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
            {filtered.map((item) => {
              const q = qtyInCart(item.id);
              return (
                <button
                  key={item.id}
                  onClick={() => addToCart(item.id)}
                  className={`card relative p-4 text-left transition-all hover:-translate-y-0.5 hover:border-green-400 hover:shadow-md active:scale-[0.97] ${
                    q ? 'border-green-400 bg-green-50/40' : ''
                  }`}
                >
                  {q > 0 && (
                    <span className="absolute right-2 top-2 flex h-6 min-w-6 items-center justify-center rounded-full bg-green-600 px-1.5 text-xs font-bold text-white">
                      {q}
                    </span>
                  )}
                  <p className="pr-6 font-semibold text-gray-900">{item.name}</p>
                  <p className="mt-1 font-bold text-green-700">{money(item.price)}</p>
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* Current bill */}
      <section className="lg:col-span-2">
        <div className="card flex flex-col lg:sticky lg:top-20">
          <div className="border-b border-gray-100 p-5">
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-gray-900">Current bill</h2>
              <span className="rounded-md bg-gray-100 px-2 py-1 text-xs font-medium text-gray-600">
                {peekBillNo()}
              </span>
            </div>
            <p className="mt-1 text-xs text-gray-500">{formatDateTime(clock)}</p>
            <input
              className="input mt-3"
              placeholder="Customer name (optional)"
              maxLength={40}
              value={customer}
              onChange={(e) => setCustomer(e.target.value)}
            />
          </div>

          <div className="max-h-[40vh] overflow-y-auto">
            {lines.length === 0 ? (
              <p className="p-8 text-center text-sm text-gray-500">Tap an item to add it to the bill.</p>
            ) : (
              <ul className="divide-y divide-gray-100">
                {lines.map((l) => (
                  <li key={l.itemId} className="px-5 py-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-gray-900">{l.name}</p>
                        <p className="text-xs text-gray-500">{money(l.price)} each</p>
                      </div>
                      <p className="font-bold text-gray-900">{money(l.total)}</p>
                    </div>
                    <div className="mt-2 flex items-center justify-between">
                      <div className="flex items-center gap-1">
                        <button
                          className="icon-btn border border-gray-200"
                          onClick={() => setQty(l.itemId, l.qty - 1)}
                          disabled={l.qty <= 1}
                          aria-label="Decrease quantity"
                        >
                          <Minus size={14} />
                        </button>
                        <QtyInput value={l.qty} onChange={(q) => setQty(l.itemId, q)} />
                        <button
                          className="icon-btn border border-gray-200"
                          onClick={() => setQty(l.itemId, l.qty + 1)}
                          disabled={l.qty >= 999}
                          aria-label="Increase quantity"
                        >
                          <Plus size={14} />
                        </button>
                      </div>
                      <button
                        className="icon-btn hover:bg-red-50 hover:text-red-600"
                        onClick={() => removeLine(l.itemId)}
                        aria-label={`Remove ${l.name}`}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="border-t border-gray-100 p-5">
            <div className="flex items-center justify-between text-sm text-gray-500">
              <span>Items</span>
              <span>{totalQty}</span>
            </div>
            <div className="mt-1 flex items-center justify-between">
              <span className="font-semibold text-gray-900">Grand total</span>
              <span className="text-2xl font-bold text-green-700">{money(grandTotal)}</span>
            </div>

            {error && (
              <p role="alert" className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
                {error}
              </p>
            )}

            <div className="mt-4 grid grid-cols-2 gap-3">
              <button className="btn-outline" onClick={() => handleSave(false)}>
                <Save size={16} /> Save bill
              </button>
              <button className="btn-primary" onClick={() => handleSave(true)}>
                <Printer size={16} /> Save & print
              </button>
            </div>
            <button
              className="mt-3 w-full text-sm font-medium text-gray-500 hover:text-red-600 disabled:opacity-40"
              onClick={clearBill}
              disabled={lines.length === 0 && !customer}
            >
              Clear bill
            </button>
          </div>
        </div>
      </section>

      {saved && (
        <ReceiptModal bill={saved.bill} autoPrint={saved.print} onClose={() => setSaved(null)} />
      )}
    </div>
  );
}
