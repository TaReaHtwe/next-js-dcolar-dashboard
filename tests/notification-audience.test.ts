import {test} from 'node:test';
import assert from 'node:assert/strict';
import {historyAudience,notificationAudience} from '../lib/notification-audience';
function form(values:Record<string,string>){const f=new FormData();for(const [k,v] of Object.entries(values))f.set(k,v);return f;}
test('combined filters never include hidden manual recipients or everyone',()=>{
 assert.deepEqual(notificationAudience(form({audience:'filtered',gender:'Female',region:'Yangon',birthdayMode:'today',users:'other',everyone:'on',birthMonth:'3'})),{everyone:false,userIds:[],filters:{gender:'Female',region:'Yangon',birthday:'today',birthMonth:''}});
});
test('empty and invalid filtered audiences are rejected',()=>{
 for(const values of [{audience:'filtered'},{audience:'filtered',birthdayMode:'month',birthMonth:'13'},{audience:'filtered',birthdayMode:'invalid'}] as Record<string,string>[])assert.throws(()=>notificationAudience(form(values)));
});
test('birth month, manual recipients and explicit everyone stay separate',()=>{
 assert.equal(notificationAudience(form({audience:'filtered',birthdayMode:'month',birthMonth:'2'})).filters?.birthMonth,'2');
 assert.deepEqual(notificationAudience(form({audience:'individual',users:'a, b\na'})),{everyone:false,userIds:['a','b']});
 assert.deepEqual(notificationAudience(form({audience:'everyone',users:'a'})),{everyone:true,userIds:[]});
});

test('send history labels resolved audiences without exposing account IDs', () => {
  assert.equal(historyAudience([]), 'Everyone');
  assert.equal(historyAudience(null), 'Everyone');
  assert.equal(historyAudience(['a']), '1 recipient');
  assert.equal(historyAudience(['a', 'b']), '2 recipients');
});

import { noticeTime } from '../lib/notification-audience';
test('audience count matches distinct accounts and times use Myanmar dates',()=>{
  assert.equal(historyAudience(['a','a']),'1 recipient');
  assert.match(noticeTime(new Date('2026-12-22T18:30:00Z')),/23 Dec 2026.*01:00/);
});
