import {test} from 'node:test';
import assert from 'node:assert/strict';
import {seal,unseal} from '../lib/session-crypto';
import {parseCoordinates,validateCoordinates} from '../lib/coordinates';
import {reportFilters,csvCell} from '../lib/report-filters';
import {sameOrigin} from '../lib/origin';
process.env.DASHBOARD_SESSION_SECRET='test-only-secret-with-at-least-32-characters';
test('session encryption detects tampering and expiry',()=>{
 const session={userId:'admin',accessToken:'private-access',refreshToken:'private-refresh',role:'owner' as const,expires:Date.now()+60000};
 const cookie=seal(session);assert.ok(!cookie.includes('private-access'));assert.deepEqual(unseal(cookie),session);
 const bytes=Buffer.from(cookie,'base64url');bytes[30]^=1;assert.equal(unseal(bytes.toString('base64url')),null);
 assert.equal(unseal(seal({...session,expires:Date.now()-1})),null);
});
test('legacy coordinates load and invalid layouts are rejected',()=>{
 assert.deepEqual(parseCoordinates('[{x:75,y:130}]'),[{x:75,y:130}]);
 assert.equal(validateCoordinates([{x:75,y:130}],1,400,221),null);
 assert.ok(validateCoordinates([{x:5,y:130}],1,400,221));
 assert.ok(validateCoordinates([{x:75,y:130},{x:80,y:130}],2,400,221));
 assert.ok(validateCoordinates([{x:75,y:130}],10,400,221));
 assert.throws(()=>parseCoordinates('[{"x":"invalid","y":5}]'));
});
test('merchant report ignores another shop supplied in the URL',()=>{
 const result=reportFilters({tenant:'other',from:'2026-01-01',to:'2026-01-31'},{role:'tenant',tenantId:'own'});
 assert.equal(result.tenantId,'own');assert.equal(result.date.lt.toISOString(),'2026-02-01T00:00:00.000Z');
 assert.throws(()=>reportFilters({from:'2026-02-01',to:'2026-01-01'},{role:'owner',tenantId:null}));
});
test('CSV neutralizes spreadsheet formulas and escapes quotes',()=>{
 assert.equal(csvCell('=SUM(A1)'), '"\'=SUM(A1)"');assert.equal(csvCell('a"b'),'"a""b"');
});
test('session mutations reject cross-origin requests',()=>{
 process.env.DASHBOARD_ORIGIN='http://localhost:3000';
 assert.equal(sameOrigin(new Request('http://internal',{headers:{origin:'https://attacker.invalid'}})),false);
 assert.equal(sameOrigin(new Request('http://internal',{headers:{origin:'http://localhost:3000'}})),true);
});

test('report dates reject calendar rollover',()=>{assert.throws(()=>reportFilters({from:'2026-02-31',to:'2026-03-05'},{role:'owner',tenantId:null}));});
