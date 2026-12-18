import test from 'node:test';
import assert from 'node:assert/strict';
import {initializeApp,deleteApp} from 'firebase-admin/app';
import {getFirestore,FieldValue} from 'firebase-admin/firestore';
import {dispatch} from '../server.mjs';

test('Private push routing via local Firestore',async t=>{
  assert.match(process.env.FIRESTORE_EMULATOR_HOST||'',/^(127\.0\.0\.1|localhost):8080$/);
  const app=initializeApp({projectId:'demo-pantixs'});
  t.after(()=>deleteApp(app));
  const db=getFirestore(app);
  const sent=[];
  const messenger={async sendEachForMulticast(payload){
    sent.push(payload);
    return {responses:payload.tokens.map(()=>({success:true})),failureCount:0};
  }};
  const call=(uid,action,params)=>dispatch(db,messenger,uid,{action,...params});
  const room=db.doc('rooms/pair');
  await room.set({members:['a','b']});
  const a='a'.repeat(48), b='b'.repeat(48), mobile='m'.repeat(48);
  await assert.rejects(call('c','enable',{token:a}),{status:403});
  for(const [uid,token] of [['a',a],['b',b],['b',mobile]]) await call(uid,'enable',{token});
  const message=async()=>{
    const ref=await room.collection('messages').add({sender:'a',text:'private',createdAt:FieldValue.serverTimestamp()});
    return ref.id;
  };
  const id=await message();
  await assert.rejects(call('b','notify',{id}),{status:403});
  await assert.rejects(call('c','notify',{id}),{status:403});
  await assert.rejects(call('a','notify',{id:'x'.repeat(20)}),{status:403});
  await Promise.all([call('a','notify',{id}),call('a','notify',{id})]);
  assert.equal(sent.length,1);
  assert.deepEqual(sent[0].tokens.sort(),[b,mobile]);
  assert.deepEqual(sent[0].data,{kind:'message',id});
  await call('b','disable',{token:mobile});
  await call('a','disable',{token:b});
  await call('a','notify',{id:await message()});
  assert.deepEqual(sent[1].tokens,[b]);
});
