export default function EmptyState({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div className="text-center py-12 bg-white rounded-xl border border-dashed border-slate-300">
      <div className="mx-auto h-12 w-12 rounded-full bg-slate-100 grid place-items-center mb-3">🙈</div>
      <h3 className="font-medium">{title}</h3>
      {subtitle && <p className="text-sm text-slate-600">{subtitle}</p>}
    </div>
  );
}