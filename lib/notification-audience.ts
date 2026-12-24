export function notificationAudience(form:FormData) {
 const mode=String(form.get('audience')??'individual');
 if(mode==='everyone')return {everyone:true,userIds:[]};
 if(mode==='filtered'){
  const gender=String(form.get('gender')??'').trim(),region=String(form.get('region')??'').trim();
  const birthdayMode=String(form.get('birthdayMode')??'');
  if(!['','today','month'].includes(birthdayMode))throw new Error('Invalid birthday filter');
  const birthday=birthdayMode==='today'?'today':'';
  const birthMonth=birthdayMode==='month'?String(form.get('birthMonth')??''):'';
  if(birthdayMode==='month'&&!/^(?:[1-9]|1[0-2])$/.test(birthMonth))throw new Error('Choose a birth month');
  if(!gender&&!region&&!birthday&&!birthMonth)throw new Error('Choose at least one filter');
  return {everyone:false,userIds:[],filters:{gender,region,birthday,birthMonth}};
 }
 if(mode!=='individual')throw new Error('Invalid audience');
 const userIds=[...new Set(String(form.get('users')??'').split(/[\s,]+/).filter(Boolean))];
 if(!userIds.length)throw new Error('Enter recipients');
 return {everyone:false,userIds};
}

// In persisted inbox history, an empty recipient list means a broadcast.
// Filtered sends have already been resolved to individual account IDs.
export function historyAudience(userIds: readonly string[] | null): string {
  const count = new Set(userIds).size;
  if (!count) return 'Everyone';
  return count === 1 ? '1 recipient' : `${count} recipients`;
}

export function noticeTime(date:Date|null) {
  if(!date)return '—';
  return date.toLocaleString('en-GB',{timeZone:'Asia/Yangon',dateStyle:'medium',timeStyle:'short'});
}
