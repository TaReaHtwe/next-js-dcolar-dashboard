import type { Monitor } from '@/lib/monitor';

function time(epoch:number) {
  return new Date(epoch*1000).toLocaleString('en-GB',{timeZone:'Asia/Yangon',dateStyle:'medium',timeStyle:'short'});
}

export default function IncidentPanel({monitor:m}:{monitor:Monitor|null}) {
  if(!m) return <p role="alert" className="card p-4 text-amber-800">Alert monitor unavailable. Check the VPS timer.</p>;
  const stale=Date.now()/1000-m.checked>180;
  const active=m.incidents.filter(i=>!i.end);
  const closed=m.incidents.filter(i=>i.end);
  return <section className="card p-5 space-y-3" aria-label="Alerts and summaries">
    <div className="flex flex-wrap justify-between gap-2">
      <h2 className="font-semibold">Monitoring alerts</h2>
      <span className="text-sm text-ink-500">Checked {time(m.checked)} · {m.mail}</span>
    </div>
    {stale && <p role="alert" className="text-red-700">Monitor overdue. These results may be outdated.</p>}
    {!stale && !active.length && <p className="text-green-800">No active alerts</p>}
    {active.map(i=><div key={i.key} role="alert" className="bg-red-50 text-red-900 rounded-lg p-3">
      <strong>{i.title}</strong> · {i.detail}<p className="text-sm">Since {time(i.start)}</p>
    </div>)}
    <details><summary className="cursor-pointer font-medium">Resolved incidents ({closed.length})</summary>
      <ul className="divide-y max-h-72 overflow-auto">{closed.map(i=>
        <li key={i.key+i.start} className="py-2 text-sm"><strong>{i.title}</strong> · {i.detail}
          <div>{time(i.start)} – {time(i.end)}</div></li>)}</ul>
    </details>
    <details><summary className="cursor-pointer font-medium">Daily summaries · 08:00 Myanmar time</summary>
      {!m.days.length && <p className="mt-2 text-sm">The first summary will appear after the next daily check.</p>}
      <ul className="divide-y max-h-72 overflow-auto">{m.days.map(d=>
        <li key={d.date} className="py-2 text-sm"><strong>{d.date}</strong> · {d.text}</li>)}</ul>
    </details>
    <details className="text-sm text-ink-600"><summary className="cursor-pointer">Alert thresholds</summary>
      <p className="mt-2">Two consecutive failed service checks, or three readings at 85% or more for CPU, memory or disk. Checks run every minute.</p>
      <p>Alerts also flag any email or push failure within 10 minutes and 10 or more rejected sign-ins across accounts within 5 minutes. A spike alone does not confirm an attack.</p>
    </details>
  </section>;
}
