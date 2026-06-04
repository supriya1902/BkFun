export default function StatCard({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="card-soft p-3">
      <p className="text-xs text-zinc-500">{label}</p>
      <p className="mt-1 break-safe text-base font-black text-white">{value}</p>
    </div>
  );
}
