import { Clock, Menu } from 'lucide-react';
import { useEffect, useState } from 'react';
import { formatDate, formatTime } from '../utils/format';

export default function Navbar({ title, onMenuClick }) {
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 15000);
    return () => clearInterval(t);
  }, []);

  return (
    <header className="sticky top-0 z-20 flex items-center justify-between border-b border-gray-200 bg-white/90 px-4 py-3 backdrop-blur sm:px-6">
      <div className="flex items-center gap-3">
        <button className="icon-btn lg:hidden" onClick={onMenuClick} aria-label="Open menu">
          <Menu size={22} />
        </button>
        <h1 className="text-lg font-bold text-gray-900 sm:text-xl">{title}</h1>
      </div>
      <div className="flex items-center gap-2 text-sm text-gray-600">
        <Clock size={16} className="text-green-600" />
        <span className="hidden sm:inline">{formatDate(now)},</span>
        <span className="font-medium">{formatTime(now)}</span>
      </div>
    </header>
  );
}
