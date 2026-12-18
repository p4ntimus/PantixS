import {createHash} from 'node:crypto';
import {initializeApp, getApps, cert} from 'firebase-admin/app';
import {getAuth} from 'firebase-admin/auth';
import {getFirestore, FieldValue} from 'firebase-admin/firestore';
import {getMessaging} from 'firebase-admin/messaging';

const reject = status => {throw Object.assign(new Error('Request rejected'),{status});};
const hash = value => createHash('sha256').update(value).digest('hex');

export async function dispatch(db, messaging, uid, body) {
  const {action, token, id} = body || {};
  const room = db.doc('rooms/pair');
  const devices = db.collection('pushDevices');
  if (action === 'enable' || action === 'disable') {
    if (typeof token !== 'string' || !/^[\w.:-]{24,4096}$/.test(token)) reject(400);
    const ref = devices.doc(hash(token));
    await db.runTransaction(async tx => {
      if (action === 'disable') {
        if ((await tx.get(ref)).get('uid') === uid) tx.delete(ref);
        return;
      }
      const members = (await tx.get(room)).get('members');
      if (!Array.isArray(members) || !members.includes(uid)) reject(403);
      tx.set(ref,{uid,token,updatedAt:FieldValue.serverTimestamp()});
    });
    return;
  }
  if (action !== 'notify' || typeof id !== 'string' || !/^[a-zA-Z0-9]{20}$/.test(id)) reject(400);
  const marker=db.doc('pushClaims/'+id);
  const targets=await db.runTransaction(async tx=>{
    const members=(await tx.get(room)).get('members');
    if (!Array.isArray(members) || members.length!==2 || !members.includes(uid)) reject(403);
    const recipient=members.find(member=>member!==uid);
    if (!recipient) reject(403);
    const msg=await tx.get(room.collection('messages').doc(id));
    if (msg.get('sender')!==uid || !msg.createTime || Date.now()-msg.createTime.toMillis()>300000) reject(403);
    if ((await tx.get(marker)).exists) return [];
    const snapshots=await tx.get(devices.where('uid','==',recipient).limit(10));
    tx.create(marker,{at:FieldValue.serverTimestamp()});
    return snapshots.docs;
  });
  // Claim once to prevent duplicate alerts. Delivery is best effort.
  if (!targets.length) return;
  const result=await messaging.sendEachForMulticast({
    tokens:targets.map(d=>d.get('token')), data:{kind:'message',id},
    webpush:{headers:{TTL:'300'}}
  });
  await Promise.all(result.responses.map(async (response,i)=>{
    const code=response.error?.code;
    if (!['messaging/registration-token-not-registered','messaging/invalid-registration-token'].includes(code)) return;
    const target=targets[i];
    await target.ref.delete({lastUpdateTime:target.updateTime}).catch(()=>{});
  }));
  if (result.failureCount) reject(502);
}

export default async function handler(req,res) {
  res.setHeader('Cache-Control','no-store');
  if (req.method!=='POST') return res.status(405).end();
  if (process.env.PANTIXS_MODE!=='staging' || !process.env.PANTIXS_SERVICE_ACCOUNT) return res.status(503).end();
  const match=/^Bearer (\S+)$/.exec(req.headers.authorization||'');
  if (!match) return res.status(401).end();
  try {
    const key=JSON.parse(process.env.PANTIXS_SERVICE_ACCOUNT);
    const projectId=JSON.parse(process.env.PANTIXS_WEB_CONFIG).projectId;
    if (!projectId || projectId==='pantixs' || key.project_id!==projectId) reject(503);
    const app=getApps().find(a=>a.name==='staging') ||
      initializeApp({projectId,credential:cert(key)},'staging');
    const {uid}=await getAuth(app).verifyIdToken(match[1],true).catch(()=>reject(401));
    await dispatch(getFirestore(app),getMessaging(app),uid,req.body);
    res.status(204).end();
  } catch(e) {
    res.status([400,401,403,502,503].includes(e.status)?e.status:500).end();
  }
}
