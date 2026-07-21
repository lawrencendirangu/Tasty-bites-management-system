export function UnauthorizedPage() {
  return (
    <div className="glass rounded-3xl border border-amber-400/20 p-8 text-slate-100">
      <h2 className="font-display text-2xl font-semibold">Restricted Area</h2>
      <p className="mt-2 text-slate-400">
        Your role does not have permission to view this page. Contact an administrator if you need access.
      </p>
    </div>
  )
}
