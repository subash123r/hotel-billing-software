const TONES = {
  green: 'bg-green-50 text-green-600',
  gray: 'bg-gray-100 text-gray-600',
};

export default function StatCard({ label, value, hint, icon: Icon, tone = 'gray', highlight = false }) {
  return (
    <div
      className={`card p-5 transition-shadow hover:shadow-md ${
        highlight ? 'border-green-200 ring-1 ring-green-100' : ''
      }`}
    >
      <div className="flex items-start justify-between">
        <div className="min-w-0">
          <p className="text-sm font-medium text-gray-500">{label}</p>
          <p className={`mt-2 truncate text-2xl font-bold sm:text-3xl ${tone === 'green' ? 'text-green-700' : 'text-gray-900'}`}>
            {value}
          </p>
        </div>
        <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${TONES[tone]}`}>
          <Icon size={22} />
        </div>
      </div>
      {hint && <p className="mt-3 text-xs text-gray-500">{hint}</p>}
    </div>
  );
}
