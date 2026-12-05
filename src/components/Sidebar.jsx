import { ChefHat, History, LayoutDashboard, Receipt, UtensilsCrossed, X } from 'lucide-react';
import { HOTEL } from '../config';

const NAV = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'billing', label: 'New Bill', icon: Receipt },
  { id: 'menu', label: 'Menu Items', icon: UtensilsCrossed },
  { id: 'history', label: 'Bill History', icon: History },
];

export default function Sidebar({ page, onNavigate, open, onClose }) {
  return (
    <>
      {/* Mobile backdrop */}
      {open && (
        <div className="fixed inset-0 z-30 bg-black/40 lg:hidden" onClick={onClose} aria-hidden="true" />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-gray-200 bg-white
          transition-transform duration-200 lg:sticky lg:top-0 lg:h-screen lg:translate-x-0
          ${open ? 'translate-x-0' : '-translate-x-full'}`}
      >
        <div className="flex items-center justify-between border-b border-gray-100 px-5 py-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-green-600 text-white">
              <ChefHat size={22} />
            </div>
            <div className="leading-tight">
              <p className="text-sm font-bold text-gray-900">{HOTEL.name}</p>
              <p className="text-xs text-gray-500">Billing</p>
            </div>
          </div>
          <button className="icon-btn lg:hidden" onClick={onClose} aria-label="Close menu">
            <X size={20} />
          </button>
        </div>

        <nav className="flex-1 space-y-1 p-3">
          {NAV.map(({ id, label, icon: Icon }) => {
            const active = page === id;
            return (
              <button
                key={id}
                onClick={() => onNavigate(id)}
                className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors
                  ${active ? 'bg-green-50 text-green-700' : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'}`}
              >
                <Icon size={19} />
                {label}
              </button>
            );
          })}
        </nav>

        <p className="border-t border-gray-100 px-5 py-4 text-xs text-gray-400">
          Data is saved in this browser only.
        </p>
      </aside>
    </>
  );
}
