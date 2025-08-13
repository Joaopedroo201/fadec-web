export function SkeletonRow() {
  return (
    <div className="animate-pulse bg-white rounded-xl border border-slate-200 p-4">
      <div className="flex items-center gap-2 mb-2">
        <div className="h-4 w-16 bg-slate-200 rounded" />
        <div className="h-4 w-24 bg-slate-200 rounded" />
      </div>
      <div className="h-5 w-1/2 bg-slate-200 rounded mb-2" />
      <div className="h-4 w-1/3 bg-slate-200 rounded" />
    </div>
  );
}