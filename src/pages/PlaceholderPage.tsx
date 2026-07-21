export function PlaceholderPage({
  title,
  description,
}: {
  title: string
  description: string
}) {
  return (
    <div className="glass rounded-3xl border border-sky-500/15 p-8">
      <h2 className="font-display text-2xl font-semibold text-slate-100">{title}</h2>
      <p className="mt-2 max-w-2xl text-slate-400">{description}</p>
      <div className="mt-6 rounded-2xl border border-dashed border-sky-500/30 bg-sky-500/5 p-6 text-sm text-sky-200">
        This module is scaffolded and ready for full Supabase CRUD integration in the next iteration.
      </div>
    </div>
  )
}
