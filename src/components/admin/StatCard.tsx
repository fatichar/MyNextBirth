export function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-void-900/40 p-4">
      <p className="text-xs uppercase tracking-wider text-void-500">{label}</p>
      <p className="mt-2 font-serif text-2xl text-void-50">{value}</p>
    </div>
  );
}
