import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {initializeTestEnvironment, assertFails} from '@firebase/rules-unit-testing';
import {doc, collection, query, limit, getDocs, getDoc, setDoc, deleteDoc, serverTimestamp, writeBatch, Timestamp} from 'firebase/firestore';
import {channel} from '../src/messages.js';

test('Private conversation, paging and live delivery', {timeout:30000}, async t => {
  const env = await initializeTestEnvironment({projectId:'demo-pantixs',
    firestore:{rules:readFileSync('firestore.rules','utf8')}});
  t.after(() => env.cleanup());
  await env.clearFirestore();
  const path = 'rooms/pair/messages';
  await env.withSecurityRulesDisabled(async ctx => {
    const db = ctx.firestore(), batch = writeBatch(db);
    batch.set(doc(db,'rooms/pair'), {members:['a','b']});
    for (let n=1;n<=65;n++) {
      batch.set(doc(db,path,String(n).padStart(3,'0')), {
        sender:'a', text:String(n), createdAt:Timestamp.fromMillis(1000)
      });
    }
    await batch.commit();
  });
  const [a,b,c] = ['a','b','c'].map(uid => env.authenticatedContext(uid).firestore());
  await t.test('reject third party and guest reads and writes',async () => {
    for (const db of [c,env.unauthenticatedContext().firestore()]) {
      await assertFails(getDoc(doc(db,path,'001')));
      await assertFails(getDocs(query(collection(db,path),limit(30))));
      await assertFails(channel(db,'pair').send('c','test'));
    }
  });
  await t.test('reject impersonation, tampering and unbounded reads',async () => {
    await assertFails(channel(a,'pair').send('b','test'));
    await assertFails(setDoc(doc(a,'rooms/pair'),{members:['a','c']}));
    await assertFails(deleteDoc(doc(a,path,'001')));
    await assertFails(getDocs(collection(a,path)));
    await assertFails(channel(a,'pair').send('a','  '));
    await assertFails(channel(a,'pair').send('a','x'.repeat(2001)));
    await assertFails(setDoc(doc(a,path,'001'),{sender:'a',text:'change',createdAt:serverTimestamp()}));
  });
  await t.test('65 entries with identical timestamps + one incoming while paging',async () => {
    const chat=channel(b,'pair'), seen=new Set();
    const first=Promise.withResolvers(), live=Promise.withResolvers();
    const stop=chat.watch(rows=>{
      for (const d of rows) seen.add(d.data().text);
      first.resolve(rows);
      if (seen.has('66')) live.resolve();
    },err=>{first.reject(err);live.reject(err);});
    try {
      const initial=await first.promise;
      assert.equal(initial.length,30);
      assert.equal(initial.at(-1).data().text,'36');
      await channel(a,'pair').send('a','66');
      await live.promise;
      const second=await chat.older(initial.at(-1));
      const third=await chat.older(second.at(-1));
      assert.deepEqual([second.length,third.length],[30,5]);
      for (const d of [...second,...third]) seen.add(d.data().text);
      assert.deepEqual([...seen].map(Number).sort((a,b)=>a-b),Array.from({length:66},(_,i)=>i+1));
    } finally {stop();}
  });
});
