export const channels = {
  activity: 'Live activity',
  notifications: 'Notifications',
  email: 'Email & codes',
  errors: 'Errors',
  audit: 'Admin & security',
};
export type Channel = keyof typeof channels;
export type Entry = {time:string; ref:string; channel:string; event:string; outcome:string; detail:string};
export type Snapshot = {
  monitor:import('./monitor').Monitor|null;
  today:string; first:string; rows:Entry[]; more:boolean;
  health: {
    connections:number; dbMs:number; uptime:number; cpu:number; memory:number; disk:number;
    push:boolean; mail:boolean; dropped:number;
    day:{pushes:number; emails:number; failures:number; denied:number};
  };
};

export function operationsQuery(input:URLSearchParams) {
  const channel = input.get('channel') || 'activity';
  const page = input.get('page') || '0';
  const q = (input.get('q') || '').trim();
  if (!Object.hasOwn(channels,channel) || !/^\d{1,6}$/.test(page) || q.length>80) return null;
  const params = new URLSearchParams({channel,page,q});
  for (const field of ['from','to']) {
    const value = input.get(field);
    if (!value) continue;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
    params.set(field,value);
  }
  return params;
}

export function csv(rows:Entry[]) {
  const escape = (s:string) => {
    const value = String(s ?? '');
    const safe = /^[\s]*[=+@-]/.test(value) ? "'"+value : value;
    return '"'+safe.replaceAll('"','""')+'"';
  };
  return ['Myanmar time,Reference,Channel,Event,Status,Detail',
    ...rows.map(r=>[r.time,r.ref,r.channel,r.event,r.outcome,r.detail].map(escape).join(','))
  ].join('\r\n');
}
