import { prisma } from '@/lib/prisma';
import { fmtDateTime } from '@/lib/format';
import ListPager from './ListPager';

type Entry = {kind:string; id:number; at:Date|null; slip:string|null; quantity:number; total:number; gift:string|null};

export default async function CardHistory({cardId,tenant,page}:{cardId:number;tenant:string;page:number}) {
  // The parent authorizes the card. Repeat the shop constraint in both raw queries.
  const rows = await prisma.$queryRaw<Entry[]>`
    SELECT 'Award' AS kind,s.id,s.stamp_at AS at,s.slip_id AS slip,a.quantity,
           s.stamp_count AS total,NULL::text AS gift
    FROM stamp_card a JOIN stamp s ON s.id=a.stamp_id
    WHERE a.card_row_id=${cardId} AND s.tenant_id=${tenant}
    UNION ALL
    SELECT 'Redemption',r.id,r.redeem_datetime,r.slip_id,1,r.redeem_card,coalesce(r.gift_name,r.gift_id)
    FROM redemption_card a JOIN gift_redeem_history r ON r.id=a.redemption_id
    WHERE a.card_row_id=${cardId} AND r.tenant_id=${tenant}
    ORDER BY at DESC NULLS LAST,id DESC,kind LIMIT 21 OFFSET ${(page-1)*20}`;
  return <section className="card p-5" id="transactions">
    <h2 className="font-semibold text-ink-900">Transaction history</h2>
    <p className="text-sm text-ink-500 mt-1">Myanmar time · Only receipts linked to this card appear here. Older transactions may be missing.</p>
    {!rows.length && <p className="py-5">{page===1?'No linked transactions for this card.':'No further transactions.'}</p>}
    <ol className="divide-y divide-ink-100">
      {rows.slice(0,20).map(r=><li key={r.kind+r.id} className="py-4 space-y-1">
        <div className="flex flex-wrap justify-between gap-2 items-center">
          <span className={r.kind==='Award'?'badge-ok':'badge-warn'}>
            {r.kind==='Award'? `+${r.quantity} stamp${r.quantity===1?'':'s'}`:'Card redeemed'}
          </span>
          <span className="text-sm text-ink-600">{fmtDateTime(r.at)}</span>
        </div>
        <p className="break-words">{r.kind==='Award'
          ? `${r.quantity} of ${r.total} stamps on this receipt`
          : `${r.gift} · 1 of ${r.total} cards exchanged`}</p>
        <p className="font-mono text-xs break-all text-ink-600">Receipt · {r.slip || '#'+r.id}</p>
      </li>)}
    </ol>
    {(page>1 || rows.length>20) && <ListPager page={page} hasNext={rows.length>20} params={{}}/>}
  </section>;
}
