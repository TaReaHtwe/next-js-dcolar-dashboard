import {test} from 'node:test';
import assert from 'node:assert/strict';
import {monitorSchema} from '../lib/monitor';

test('monitor only exposes the public snapshot',()=>{
 const safe={checked:1,mail:'Email enabled',incidents:[],days:[]};
 assert.deepEqual(monitorSchema.parse({...safe,password:'secret',pending:['private']}),safe);
 assert.equal(monitorSchema.safeParse({...safe,incidents:[{}]}).success,false);
 assert.equal(monitorSchema.safeParse({...safe,mail:'address@example.com'}).success,false);
});
