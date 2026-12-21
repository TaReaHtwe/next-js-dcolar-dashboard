'use client';
import {useActionState,useState} from 'react';
import type {TemplateFormState} from '@/actions/card-templates';
import ImageField from './ImageField';
import {parseCoordinates,validateCoordinates,type Point} from '@/lib/coordinates';
type Initial={templateId:string|null;stampCount:number;path:string;stampXY:string};
export default function CardTemplateForm({action,initial,submitLabel='Save'}:{action:(prev:TemplateFormState,data:FormData)=>Promise<TemplateFormState>;initial?:Partial<Initial>;submitLabel?:string}){
 const [state,formAction,pending]=useActionState(action,{ok:false});
 const [count,setCount]=useState(initial?.stampCount??10),[path,setPath]=useState(initial?.path??'');
 const [points,setPoints]=useState<Point[]>(()=>{try{return parseCoordinates(initial?.stampXY??'[]');}catch{return[];}});
 const [size,setSize]=useState({width:0,height:0}),[preview,setPreview]=useState(0);
 const error=validateCoordinates(points,count,size.width,size.height);
 return <form action={formAction} className="space-y-5">
 {state.message&&<p role="status" className={state.ok?'text-ok':'text-danger'}>{state.message}</p>}
 <div className="card p-6 space-y-4"><label className="label">Template ID<input name="templateId" className="input" defaultValue={initial?.templateId??''} placeholder="Generated if blank"/></label>
 <label className="label">Number of stamps<input type="number" min="1" max="100" name="stampCount" value={count} className="input" onChange={e=>setCount(Number(e.target.value))}/></label>
 <label className="label">Template image</label><ImageField name="path" initial={path} onChange={v=>{setPath(v);setSize({width:0,height:0});}}/>
 <p>Click the card to place stamp centers, in earning order. Each stamp is 45 × 45 pixels in the original template.</p>
 {path&&<div className="relative w-fit max-w-full" onClick={e=>{if(points.length>=count)return;const rect=e.currentTarget.getBoundingClientRect();setPoints([...points,{x:Math.round((e.clientX-rect.left)*size.width/rect.width),y:Math.round((e.clientY-rect.top)*size.height/rect.height)}]);}}>
 <img src={path} alt="Click to place stamps" className="block max-w-full" onLoad={e=>setSize({width:e.currentTarget.naturalWidth,height:e.currentTarget.naturalHeight})} onError={()=>setSize({width:0,height:0})}/>
 {size.width>0&&points.map((p,i)=><span key={i} style={{position:'absolute',left:`${100*p.x/size.width}%`,top:`${100*p.y/size.height}%`,width:`${4500/size.width}%`,height:`${4500/size.height}%`,transform:'translate(-50%,-50%)'}} className={`pointer-events-none flex items-center justify-center rounded-full border-2 border-stamp-600 ${i<preview?'bg-stamp-500 text-white':'bg-white/70 text-ink-900'}`}>{i+1}</span>)}
 </div>}
 <label className="label">Preview earned stamps: {preview}<input type="range" min="0" max={count} value={preview} onChange={e=>setPreview(Number(e.target.value))} className="w-full"/></label>
 <div className="grid sm:grid-cols-3 gap-3">{points.map((p,i)=><div key={i} className="flex gap-1 items-center"><span>{i+1}.</span>{(['x','y'] as const).map(axis=><input key={axis} aria-label={`Stamp ${i+1} ${axis}`} type="number" step="0.5" value={p[axis]} className="input" onChange={e=>setPoints(points.map((point,n)=>n===i?{...point,[axis]:Number(e.target.value)}:point))}/>)}<button type="button" aria-label={`Remove stamp ${i+1}`} onClick={()=>setPoints(points.filter((_,n)=>n!==i))}>×</button></div>)}</div>
 <button type="button" className="btn-ghost" onClick={()=>setPoints([])}>Clear positions</button>
 <input type="hidden" name="stampXY" value={JSON.stringify(points)}/><input type="hidden" name="canvasWidth" value={size.width}/><input type="hidden" name="canvasHeight" value={size.height}/>
 {error&&<p role="alert" className="text-danger">{error}</p>}
 {Object.values(state.errors??{}).flat().map((message,i)=><p key={i} className="text-danger">{message}</p>)}
 <button disabled={pending||!!error} className="btn-accent">{pending?'Saving…':submitLabel}</button></div></form>;
}
