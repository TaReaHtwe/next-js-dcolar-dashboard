'use client';

import { useEffect, useState } from 'react';
import IncidentPanel from './IncidentPanel';
import Link from 'next/link';
import { channels, csv, type Channel, type Snapshot } from '@/lib/operations';

const hints: Record<Channel,string> = {
  activity:'Customer registrations, stamps, rewards, sign-ins, password resets and API starts.',
  notifications:'Available means stored in the inbox. Firebase acceptance counts devices per batch, not confirmed deliveries or opens.',
  email:'Requested means a code was requested. Accepted means Brevo accepted the message. Delivery and bounces are not tracked here.',
  errors:'Includes failed and rejected sign-ins, code checks, rate limits, API errors and provider failures. Check repeated failures before retrying a send.',
  audit:'Masked administrator actions and account access events. See Audit trail for change details.',
};

function Meter({name,value}:{name:string;value:number}) {
  const high = value >= 85;
  return <div>
    <div className="flex justify-between text-sm"><span>{name}</span>
      <strong className={high?'text-red-700':''}>{value < 0 ? 'Sampling' : value+'%'}</strong></div>
    <div className="mt-2 h-2 rounded bg-ink-100 overflow-hidden">
      <div className={'h-full rounded '+(high?'bg-danger':'bg-stamp-500')}
        style={{width:Math.max(0,Math.min(value,100))+'%'}} />
    </div>
  </div>;
}

function Health({health:h}:{health:Snapshot['health']}) {
  const minutes = Math.floor(h.uptime / 60);
  const items = [
    ['API uptime', Math.floor(minutes/60)+'h '+minutes%60+'m'],
    ['PostgreSQL', h.dbMs+' ms · '+h.connections+' sessions'],
    ['Brevo SMTP',h.mail?'Configured':'Off'],
    ['Firebase',h.push?'Initialized':'Off'],
  ];
  return <>
    <div className="card overflow-hidden">
      <dl className="grid grid-cols-2 xl:grid-cols-4 gap-5 p-5">
        {items.map(([label,value])=><div key={label}>
          <dt className="text-sm text-ink-500">{label}</dt>
          <dd className="mt-1 font-semibold text-ink-900">{value}</dd>
        </div>)}
      </dl>
      <div className="border-t border-ink-100 grid gap-5 sm:grid-cols-3 p-5">
        <Meter name="CPU" value={h.cpu}/><Meter name="Memory" value={h.memory}/><Meter name="Root disk" value={h.disk}/>
      </div>
    </div>
    <div className="grid grid-cols-2 xl:grid-cols-4 gap-3">
      {Object.entries({'Push accepted':h.day.pushes,'Email accepted':h.day.emails,
        'Failed events':h.day.failures,'Unsuccessful sign-ins':h.day.denied}).map(([label,value])=>
        <div className="card p-4" key={label}><div className="text-xs text-ink-500">{label} today</div>
          <strong className="text-2xl tabular-nums">{value.toLocaleString()}</strong></div>)}
    </div>
    {h.dropped>0 && <p role="alert">Monitoring missed {h.dropped} events since API startup. Totals may be incomplete.</p>}
  </>;
}

const initial = {channel:'activity' as Channel,q:'',from:'',to:'',page:0};
export default function OperationsPanel() {
  const [filters,setFilters] = useState(initial);
  const [data,setData] = useState<Snapshot|null>(null);
  const [error,setError] = useState('');
  const [updated,setUpdated] = useState('');
  const [auto,setAuto] = useState(true);
  const [revision,refresh] = useState(0);
  const {channel,page}=filters;
  useEffect(()=>{
    const controller=new AbortController();
    let busy=false;
    async function load() {
      if(busy || controller.signal.aborted) return;
      busy=true;
      try {
        const params = new URLSearchParams({...filters,page:String(filters.page)});
        const res=await fetch('/api/operations?'+params,{cache:'no-store',signal:controller.signal});
        if(controller.signal.aborted) return;
        if(!res.ok) {
          if(res.status===401 || res.status===403) {
            setData(null); setError('Administrator session required. Sign in again.');
          } else if(res.status===400) setError('Choose a valid range within the last 30 days.');
          else setError('Monitoring unavailable. Check the API and database.');
          return;
        }
        const result = await res.json();
        if(!controller.signal.aborted) {
          setData(result);setError('');
          setUpdated(new Date().toLocaleTimeString('en-GB',{timeZone:'Asia/Yangon'}));
        }
      } catch {
        if(!controller.signal.aborted)setError('Connection lost. Refresh to retry.');
      } finally {busy=false;}
    }
    void load();
    const tick=()=>{if(!document.hidden && auto)void load();};
    const timer=window.setInterval(tick,15000);
    document.addEventListener('visibilitychange',tick);
    return ()=>{controller.abort();clearInterval(timer);document.removeEventListener('visibilitychange',tick);};
  },[auto,filters,revision]);

  function change(next:typeof initial) {
    setData(null);setError('');setUpdated('');setFilters(next);
  }
  function download() {
    if(!data)return;
    const url=URL.createObjectURL(new Blob(['\uFEFF',csv(data.rows)],{type:'text/csv;charset=utf-8'}));
    const a=document.createElement('a');
    a.href=url;a.download='dcolar-'+channel+'-'+data.today+'-page-'+(page+1)+'.csv';a.click();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  return <div className="p-4 lg:p-8 space-y-5">
    <div className="flex flex-wrap gap-3 items-center justify-between">
      <h2 className="font-semibold text-lg">System health</h2>
      <div className="flex flex-wrap items-center gap-3 text-sm text-ink-600">
        {updated && <span>{error?'Last good sample':'Dashboard updated'} {updated}</span>}
        <label className="flex items-center gap-2"><input type="checkbox" checked={auto} onChange={e=>setAuto(e.target.checked)}/>Every 15s</label>
        <button className="btn-primary" onClick={()=>refresh(n=>n+1)}>Refresh</button>
      </div>
    </div>
    {error && <p role="alert" className="rounded-lg p-4 text-red-800 bg-red-50">{error}</p>}
    {data && <IncidentPanel monitor={data.monitor}/>}
    {data && <Health health={data.health}/>}
    <section className="card overflow-hidden">
      <div className="p-4 space-y-4">
        <div className="flex gap-2 flex-wrap" role="group" aria-label="Log category">
          {(Object.keys(channels) as Channel[]).map(c=>
            <button key={c} aria-pressed={channel===c} className={channel===c?'btn-primary':'btn-ghost'}
              onClick={()=>change({...initial,channel:c})}>{channels[c]}</button>)}
        </div>
        <p className="text-sm text-ink-600">{hints[channel]} {channel==='audit'&&
          <Link href="/dashboard/audit" className="underline">Audit trail</Link>}</p>
        <form key={channel} className="flex flex-wrap items-end gap-2" onSubmit={e=>{
          e.preventDefault();const f=new FormData(e.currentTarget);
          change({channel,page:0,q:String(f.get('q')||''),from:String(f.get('from')||''),to:String(f.get('to')||'')});
        }}>
          <label className="flex-1 min-w-40 text-xs">Search events
            <input name="q" className="input mt-1" maxLength={80} placeholder="Event, reference or status"/></label>
          {['from','to'].map(name=><label key={name} className="text-xs">{name==='from'?'From':'Through'}
            <input className="input mt-1" name={name} type="date" min={data?.first} max={data?.today}/></label>)}
          <button className="btn-accent">Apply</button>
          <button type="reset" className="btn-ghost" onClick={()=>change({...initial,channel})}>Clear</button>
          <button type="button" className="btn-ghost" disabled={!data?.rows.length || !!error} onClick={download}>Export page CSV</button>
        </form>
      </div>
      <div className="overflow-x-auto">
        <table className="table-shell">
          <thead><tr><th>Myanmar time</th><th>Event</th><th>Status</th><th>Details</th><th>Reference</th></tr></thead>
          <tbody>{data?.rows.map(row=><tr key={row.ref}>
            <td className="whitespace-nowrap">{row.time}</td>
            <td className="font-medium">{row.event}</td>
            <td><span className={['Failed','Rejected','Partial'].includes(row.outcome)
              ? 'rounded-full px-2 py-1 text-xs text-red-800 bg-red-50'
              : ['Success','Accepted','Available'].includes(row.outcome)?'rounded-full px-2 py-1 text-xs text-green-800 bg-green-50':'badge-muted'}>{row.outcome}</span></td>
            <td>{row.detail}</td><td className="font-mono text-xs">{row.ref}</td>
          </tr>)}</tbody>
        </table>
      </div>
      {!error && !data && <p className="p-6" role="status">Loading operations…</p>}
      {data?.rows.length===0 && <p className="p-6 text-sm">No matching events in this period.</p>}
      <div className="flex items-center justify-between gap-2 p-3 text-sm">
        <span>Page {page+1} · 50 per page</span>
        <div><button className="btn-ghost" disabled={!page} onClick={()=>change({...filters,page:page-1})}>Previous</button>
        <button className="btn-ghost" disabled={!data?.more} onClick={()=>change({...filters,page:page+1})}>Next</button></div>
      </div>
    </section>
    <p className="text-xs text-ink-500">Last 30 days. Provider results and API events start at monitoring activation. Counts exclude earlier activity. No raw logs or message content.</p>
  </div>;
}
