export default function SearchField({ label, icon: Icon, error, hint, children }) {
  return (
    <div className="space-y-1.5">
      <label className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-600">
        {Icon && <Icon className="h-3.5 w-3.5 text-slate-400" />}
        <span>{label}</span>
      </label>
      {children}
      {hint && !error && <p className="text-[11px] font-medium text-slate-500">{hint}</p>}
      {error && <p className="pop-in text-xs font-semibold text-rose-600">{error}</p>}
    </div>
  );
}
