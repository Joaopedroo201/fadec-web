export default function Badge({ children, color = 'slate' }:
  { children: string; color?: 'slate'|'indigo'|'emerald'|'rose' }) {
  const palette: Record<string, string> = {
    slate: 'bg-slate-100 text-slate-700',
    indigo: 'bg-indigo-100 text-indigo-700',
    emerald: 'bg-emerald-100 text-emerald-700',
    rose: 'bg-rose-100 text-rose-700',
  };
  return <span className={`text-xs px-2 py-0.5 rounded-full ${palette[color]}`}>{children}</span>;
}