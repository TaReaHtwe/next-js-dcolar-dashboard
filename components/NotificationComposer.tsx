'use client';
import {useActionState,useState,useTransition,useRef,useEffect} from 'react';
import {saveNotification,sendNotification,previewNotificationAudience} from '@/actions/notifications';
type Template={id:number;templateId:string;templateName:string;templateBody:string;isPush:boolean|null};
export default function NotificationComposer({templates,regions}:{templates:Template[];regions:string[]}){
 const [saved,save,saving]=useActionState(saveNotification,{message:''}),[sent,send,sending]=useActionState(sendNotification,{message:''});
 const [mode,setMode]=useState('filtered'),[birthday,setBirthday]=useState(''),[preview,setPreview]=useState<{count?:number;message:string}>({message:''}),[previewing,startPreview]=useTransition();
 const revision=useRef(0);
 useEffect(()=>{revision.current++;setPreview({message:''});},[sent]);
 const [selected,setSelected]=useState('');const current=templates.find(t=>String(t.id)===selected);
 return <div className="grid lg:grid-cols-2 gap-5"><div className="card p-5"><h2 className="font-semibold">Create or edit a template</h2><select className="input my-3" value={selected} onChange={e=>setSelected(e.target.value)}><option value="">New template</option>{templates.map(t=><option key={t.id} value={t.id}>{t.templateName}</option>)}</select><form key={selected} action={save} className="space-y-3"><input type="hidden" name="id" value={selected}/><label className="label">Title<input name="name" className="input" defaultValue={current?.templateName} required maxLength={255}/></label><label className="label">Message<textarea name="body" className="input" defaultValue={current?.templateBody} required/></label><label className="flex gap-2"><input type="checkbox" name="push" defaultChecked={!!current?.isPush}/>Also send push notifications</label><p>Saved notifications appear in the customer app after sending.</p><button className="btn-accent" disabled={saving}>Save template</button><p role="status">{saved.message}</p></form></div>
 <form action={send} onChange={e=>{if((e.target as unknown as HTMLInputElement).name==='confirmed')return;revision.current++;setPreview({message:''});}} className="card p-5 space-y-4">
 <h2 className="font-semibold">Send notification</h2>
 <label className="label">Notification template<select name="templateId" className="input" required>{templates.map(t=><option key={t.id} value={t.templateId}>{t.templateName}</option>)}</select></label>
 <label className="label">Send to<select name="audience" className="input" value={mode} onChange={e=>setMode(e.target.value)}><option value="filtered">Filtered customers</option><option value="individual">Specific recipients</option><option value="everyone">Everyone</option></select></label>
 {mode==='filtered'&&<fieldset className="space-y-3"><legend className="font-medium">Customer filters</legend><p className="text-sm text-ink-500">Customers must match all selected filters. Locked and deleted accounts are excluded.</p>
 <div className="grid sm:grid-cols-2 gap-3"><label className="label">Gender<select name="gender" className="input"><option value="">Any gender</option><option>Male</option><option>Female</option><option>Other</option></select></label>
 <label className="label">Region<select name="region" className="input"><option value="">Any region</option>{regions.map(r=><option key={r}>{r}</option>)}</select></label></div>
 <label className="label">Birthday<select name="birthdayMode" className="input" value={birthday} onChange={e=>setBirthday(e.target.value)}><option value="">Any birthday</option><option value="today">Birthdays today</option><option value="month">Birth month</option></select></label>
 {birthday==='month'&&<label className="label">Birth month<select name="birthMonth" className="input" defaultValue="" required><option value="" disabled>Choose a month</option>{['January','February','March','April','May','June','July','August','September','October','November','December'].map((m,i)=><option key={m} value={i+1}>{m}</option>)}</select></label>}
 <p className="text-sm text-ink-500">Birthdays today uses Myanmar time (Asia/Yangon). Birth month matches any year.</p>
 <button type="button" className="btn-accent" disabled={previewing} onClick={e=>{const form=new FormData(e.currentTarget.form!);const version=revision.current;startPreview(async()=>{const result=await previewNotificationAudience(form);if(version===revision.current)setPreview(result);});}}>{previewing?'Checking…':'Preview recipient count'}</button><p role="status">{preview.message}</p>
 </fieldset>}
 {mode==='individual'&&<label className="label">Recipient phone numbers / user IDs<textarea name="users" className="input" placeholder="Separate recipients with commas or new lines" required/></label>}
 {mode==='everyone'&&<p>This sends the notification to everyone.</p>}
 <label className="flex gap-2"><input type="checkbox" name="confirmed" required/>I have checked the message and recipients.</label>
 <button className="btn-accent" disabled={sending||!templates.length||previewing||(mode==='filtered'&&!(preview.count&&preview.count>0))}>{sending?'Sending…':'Send notification'}</button>
 <p className="text-sm text-ink-500">The matching audience is checked again when sending.</p><p role="status">{sent.message}</p></form></div>;
}
