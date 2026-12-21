'use client';
import {useActionState} from 'react';
import {assignShop} from '@/actions/memberships';
export default function StaffAssignment({userId,shops}:{userId:string;shops:{tenantId:string;tenantName:string}[]}){
 const [state,action,pending]=useActionState(assignShop,{message:''});
 return <form action={action} className="card p-6 space-y-3"><h2 className="font-semibold">Assign staff to a shop</h2><p>This replaces the staff member’s current shop assignment.</p><input type="hidden" name="userId" value={userId}/><select name="tenantId" className="input" required>{shops.map(s=><option key={s.tenantId} value={s.tenantId}>{s.tenantName}</option>)}</select><button className="btn-accent" disabled={pending||!shops.length}>Assign shop</button><p role="status">{state.message}</p></form>;
}
