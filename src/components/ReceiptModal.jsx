import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Printer, X } from 'lucide-react';
import Receipt from './Receipt';

/**
 * Shows a receipt in a popup. A second copy is rendered into #print-root
 * (hidden on screen, the only thing visible when printing).
 */
export default function ReceiptModal({ bill, onClose, autoPrint = false }) {
  useEffect(() => {
    if (!autoPrint) return;
    const t = setTimeout(() => window.print(), 350);
    return () => clearTimeout(t);
  }, [autoPrint]);

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const printRoot = document.getElementById('print-root');

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={onClose}>
        <div
          className="flex max-h-[92vh] w-full max-w-sm flex-col rounded-2xl bg-white shadow-xl"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center justify-between border-b border-gray-100 px-5 py-3">
            <h3 className="font-bold text-gray-900">Bill {bill.billNo}</h3>
            <button className="icon-btn" onClick={onClose} aria-label="Close">
              <X size={18} />
            </button>
          </div>

          <div className="overflow-y-auto bg-gray-100 p-4">
            <div className="rounded-lg shadow-sm">
              <Receipt bill={bill} />
            </div>
          </div>

          <div className="flex justify-end gap-3 border-t border-gray-100 px-5 py-3">
            <button className="btn-outline" onClick={onClose}>
              Close
            </button>
            <button className="btn-primary" onClick={() => window.print()}>
              <Printer size={16} /> Print receipt
            </button>
          </div>
        </div>
      </div>
      {printRoot && createPortal(<Receipt bill={bill} />, printRoot)}
    </>
  );
}
