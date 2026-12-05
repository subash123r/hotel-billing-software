import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { load, save } from '../utils/storage';
import { localDateKey, round2, uid } from '../utils/format';
import { DAY_MS } from '../config';

const KEYS = {
  menu: 'hbs_menu',
  bills: 'hbs_bills', // every bill ever saved - never deleted
  lifetime: 'hbs_lifetime', // separate lifetime counter - never reset
  counter: 'hbs_bill_counter', // running number used for unique bill numbers
};

const DEFAULT_MENU = [
  ['Idly', 10],
  ['Dosa', 40],
  ['Poori', 35],
  ['Pongal', 40],
  ['Meals', 100],
  ['Tea', 12],
  ['Coffee', 15],
].map(([name, price]) => ({ id: uid(), name, price }));

const sumQty = (items) => items.reduce((s, i) => s + i.qty, 0);

function computeLifetime(bills) {
  return bills.reduce(
    (acc, b) => ({
      sales: round2(acc.sales + b.grandTotal),
      bills: acc.bills + 1,
      items: acc.items + sumQty(b.items),
    }),
    { sales: 0, bills: 0, items: 0 }
  );
}

function readMenu() {
  const stored = load(KEYS.menu, null);
  if (Array.isArray(stored)) return stored;
  save(KEYS.menu, DEFAULT_MENU);
  return DEFAULT_MENU;
}

function readLifetime(bills) {
  const stored = load(KEYS.lifetime, null);
  const computed = computeLifetime(bills);
  // Self-heal: lifetime can never be lower than what the saved bills add up to.
  const ok = stored && stored.sales >= computed.sales && stored.bills >= computed.bills;
  const value = ok ? stored : computed;
  if (!ok) save(KEYS.lifetime, value);
  return value;
}

export function makeBillNo(ts, counter) {
  return `INV-${localDateKey(ts).replace(/-/g, '')}-${String(counter).padStart(4, '0')}`;
}

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [menu, setMenu] = useState(readMenu);
  const [bills, setBills] = useState(() => load(KEYS.bills, []));
  const [lifetime, setLifetime] = useState(() => readLifetime(load(KEYS.bills, [])));
  const [now, setNow] = useState(Date.now());

  // Re-evaluate the rolling 24-hour window every 30 seconds.
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 30000);
    return () => clearInterval(t);
  }, []);

  // Keep several open tabs in sync.
  useEffect(() => {
    const onStorage = (e) => {
      if (e.key && !Object.values(KEYS).includes(e.key)) return;
      const b = load(KEYS.bills, []);
      setMenu(load(KEYS.menu, []));
      setBills(b);
      setLifetime(readLifetime(b));
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  /* ---------------- Menu ---------------- */

  const validateItem = useCallback(
    (name, price, ignoreId) => {
      const n = String(name).trim();
      const p = String(price).trim();
      if (!n) return 'Enter an item name.';
      if (n.length > 40) return 'Item name can be at most 40 characters.';
      if (!/^\d+(\.\d{1,2})?$/.test(p) || Number(p) <= 0)
        return 'Enter a valid price greater than 0 (up to 2 decimals).';
      if (Number(p) > 100000) return 'Price cannot be more than ₹1,00,000.';
      if (menu.some((i) => i.id !== ignoreId && i.name.toLowerCase() === n.toLowerCase()))
        return `"${n}" is already on the menu.`;
      return null;
    },
    [menu]
  );

  const commitMenu = (next) => {
    save(KEYS.menu, next);
    setMenu(next);
  };

  const addItem = (name, price) => {
    const error = validateItem(name, price);
    if (error) return { ok: false, error };
    commitMenu([...menu, { id: uid(), name: String(name).trim(), price: Number(price) }]);
    return { ok: true };
  };

  // Only changes the menu. Saved bills hold their own copy of name + price.
  const updateItem = (id, name, price) => {
    const error = validateItem(name, price, id);
    if (error) return { ok: false, error };
    commitMenu(
      menu.map((i) =>
        i.id === id ? { ...i, name: String(name).trim(), price: Number(price) } : i
      )
    );
    return { ok: true };
  };

  const deleteItem = (id) => commitMenu(menu.filter((i) => i.id !== id));

  /* ---------------- Billing ---------------- */

  const peekBillNo = () => makeBillNo(Date.now(), load(KEYS.counter, 0) + 1);

  const saveBill = ({ draftId, customerName, lines }) => {
    // Duplicate-submission guard: a draft can only become one bill.
    const stored = load(KEYS.bills, []);
    const existing = stored.find((b) => b.draftId === draftId);
    if (existing) return { ok: true, bill: existing, duplicate: true };

    if (!lines || lines.length === 0)
      return { ok: false, error: 'Add at least one item before saving the bill.' };
    if (lines.some((l) => !Number.isInteger(l.qty) || l.qty < 1 || l.qty > 999))
      return { ok: false, error: 'Quantity must be a whole number between 1 and 999.' };
    if (lines.some((l) => !Number.isFinite(l.price) || l.price <= 0))
      return { ok: false, error: 'An item in this bill has an invalid price.' };

    // Snapshot of names + prices - this is what keeps old bills unchanged.
    const items = lines.map((l) => ({
      itemId: l.itemId,
      name: l.name,
      price: l.price,
      qty: l.qty,
      total: round2(l.price * l.qty),
    }));
    const grandTotal = round2(items.reduce((s, i) => s + i.total, 0));
    const ts = Date.now();
    const counter = load(KEYS.counter, 0) + 1;

    const bill = {
      id: uid(),
      draftId,
      billNo: makeBillNo(ts, counter),
      customerName: String(customerName || '').trim(),
      items,
      grandTotal,
      timestamp: ts,
      createdAt: new Date(ts).toISOString(),
    };

    const prev = load(KEYS.lifetime, null) || computeLifetime(stored);
    const nextLifetime = {
      sales: round2(prev.sales + grandTotal),
      bills: prev.bills + 1,
      items: prev.items + sumQty(items),
    };
    const nextBills = [bill, ...stored];

    if (!save(KEYS.bills, nextBills))
      return { ok: false, error: 'Could not save. Browser storage is full or blocked.' };
    save(KEYS.counter, counter);
    save(KEYS.lifetime, nextLifetime);

    setBills(nextBills);
    setLifetime(nextLifetime);
    setNow(Date.now());
    return { ok: true, bill };
  };

  /* ---------------- Derived: rolling 24 hours ---------------- */

  const todayBills = useMemo(
    () => bills.filter((b) => b.timestamp > now - DAY_MS),
    [bills, now]
  );

  const todayStats = useMemo(() => {
    const byItem = {};
    let sales = 0;
    let items = 0;
    todayBills.forEach((b) => {
      sales += b.grandTotal;
      b.items.forEach((i) => {
        items += i.qty;
        const row = byItem[i.name] || { name: i.name, qty: 0, amount: 0 };
        row.qty += i.qty;
        row.amount = round2(row.amount + i.total);
        byItem[i.name] = row;
      });
    });
    return {
      sales: round2(sales),
      count: todayBills.length,
      items,
      breakdown: Object.values(byItem).sort((a, b) => b.amount - a.amount),
    };
  }, [todayBills]);

  const value = {
    menu,
    bills,
    lifetime,
    now,
    todayBills,
    todayStats,
    addItem,
    updateItem,
    deleteItem,
    saveBill,
    peekBillNo,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside <AppProvider>');
  return ctx;
}
