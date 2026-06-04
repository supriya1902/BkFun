export default function EmptyState({ title, text }: { title: string; text: string }) {
  return (
    <div className="card p-5 text-center">
      <h3 className="break-safe text-lg font-black text-white">{title}</h3>
      <p className="mt-2 break-safe text-sm text-readable">{text}</p>
    </div>
  );
}
