'use client';
import {useEffect} from 'react';
export default function Providers({children}:{children:React.ReactNode}){
 useEffect(()=>{const timer=setInterval(()=>{fetch('/api/auth/refresh',{method:'POST'}).then(r=>{if(r.status===401)location.assign('/login');}).catch(()=>{});},5*60*1000);return()=>clearInterval(timer);},[]);
 return <>{children}</>;
}
