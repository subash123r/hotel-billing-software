import { HOTEL } from '../config';
import { formatDateTime, money } from '../utils/format';

// Pure presentational receipt. Uses the prices stored INSIDE the bill.
export default function Receipt({ bill }) {
  const totalQty = bill.items.reduce((s, i) => s + i.qty, 0);

  return (
    <div className="mx-auto w-[300px] bg-white p-4 font-mono text-[12px] leading-5 text-black">
      <div className="text-center">
        <p className="text-base font-bold">{HOTEL.name}</p>
        {HOTEL.tagline && <p>{HOTEL.tagline}</p>}
        {HOTEL.address && <p>{HOTEL.address}</p>}
        {HOTEL.phone && <p>Ph: {HOTEL.phone}</p>}
      </div>

      <div className="my-2 border-t border-dashed border-black" />

      <p>Bill No : {bill.billNo}</p>
      <p>Date    : {formatDateTime(bill.timestamp)}</p>
      <p>Customer: {bill.customerName || 'Walk-in'}</p>

      <div className="my-2 border-t border-dashed border-black" />

      <div className="grid grid-cols-[1fr_auto_auto] gap-x-3 font-bold">
        <span>Item</span>
        <span className="text-right">Qty x Rate</span>
        <span className="w-16 text-right">Amount</span>
      </div>
      <div className="mt-1 space-y-1">
        {bill.items.map((i, idx) => (
          <div key={idx} className="grid grid-cols-[1fr_auto_auto] gap-x-3">
            <span className="break-words">{i.name}</span>
            <span className="text-right">
              {i.qty} x {i.price}
            </span>
            <span className="w-16 text-right">{i.total}</span>
          </div>
        ))}
      </div>

      <div className="my-2 border-t border-dashed border-black" />

      <div className="flex justify-between">
        <span>Total items</span>
        <span>{totalQty}</span>
      </div>
      <div className="mt-1 flex justify-between text-base font-bold">
        <span>GRAND TOTAL</span>
        <span>{money(bill.grandTotal)}</span>
      </div>

      <div className="my-2 border-t border-dashed border-black" />
      <p className="text-center">Thank you! Visit again.</p>
    </div>
  );
}
