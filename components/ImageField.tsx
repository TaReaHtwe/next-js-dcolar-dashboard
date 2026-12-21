'use client';
import {useState} from 'react';
export default function ImageField({name,initial='',onChange}:{name:string;initial?:string|null;onChange?:(value:string)=>void}){
 const [value,setValue]=useState(initial??''),[busy,setBusy]=useState(false),[error,setError]=useState('');
 function change(next:string){setValue(next);onChange?.(next);}
 return <div className="space-y-2"><input name={name} className="input" value={value} onChange={e=>change(e.target.value)} pattern="/img_src/[^?#]+" title="Use an /img_src/ image path or upload a PNG/JPEG/WebP" placeholder="/img_src/ image path or upload a PNG/JPEG/WebP" />
 <input aria-label={`Upload ${name}`} type="file" accept="image/png,image/jpeg,image/webp" disabled={busy} onChange={async e=>{
  const file=e.target.files?.[0];if(!file)return;setBusy(true);setError('');
  try {if(file.size>5*1024*1024)throw new Error('Choose an image under 5 MB');const body=new FormData();body.set('file',file);body.set('field',name);
   const response=await fetch('/api/images',{method:'POST',body});const data=await response.json();if(!response.ok)throw new Error(data.message??'Upload failed');change(data.path);
  }catch(e){setError(e instanceof Error?e.message:'Upload failed');}finally{setBusy(false);}
 }}/><p className="text-xs text-ink-500">Uploads are optimized to WebP. Card artwork keeps its original dimensions and transparency.</p>{busy&&<p>Optimizing and uploading…</p>}{error&&<p role="alert" className="text-danger">{error}</p>}
 {value&&<img src={value} alt="Image preview" className="max-h-32 max-w-full object-contain"/>}</div>;
}
