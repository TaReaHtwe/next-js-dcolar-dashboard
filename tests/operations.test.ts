import { test } from 'node:test';
import assert from 'node:assert/strict';
import { operationsQuery, csv } from '../lib/operations';

test('monitoring filters allow only known channels, dates and bounded pagination',()=>{
  for(const query of ['channel=__proto__','channel=all','page=-1','q='+'a'.repeat(81),'to=next']){
    assert.equal(operationsQuery(new URLSearchParams(query)),null);
  }
  const result=operationsQuery(new URLSearchParams('channel=errors&q=login%26page%3D1&from=2026-10-01&token=private'));
  assert.equal(result?.get('q'),'login&page=1');
  assert.equal(result?.get('page'),'0');
  assert.equal(result?.has('token'),false);
});
test('CSV exports only visible columns and neutralizes formulas',()=>{
  const row={time:'2026-01-01',ref:'account-1',event:'=CMD()',channel:'audit',outcome:'Recorded',detail:'A "test", B',email:'hidden@example.org'};
  const out=csv([row]);
  assert.ok(!out.includes('hidden'));
  assert.ok(out.includes("'=CMD()"));
  assert.ok(out.includes('A ""test"", B'));
});
