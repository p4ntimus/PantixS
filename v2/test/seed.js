// Fixed local hosts and disposable identities for the Firebase emulators only.
const project='demo-pantixs';
const auth='http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:';
const members=[];
for (const name of ['a','b','c']) {
  const request={method:'POST',headers:{'Content-Type':'application/json'},
    body:JSON.stringify({email:name+'@example.test',password:'testkonto-'+name,returnSecureToken:true})};
  let res=await fetch(auth+'signUp?key=demo',request);
  if (!res.ok) res=await fetch(auth+'signInWithPassword?key=demo',request);
  if (!res.ok) throw Error('Auth emulator unavailable');
  const {localId}=await res.json();
  if (name!=='c') members.push({stringValue:localId});
}
const res=await fetch('http://127.0.0.1:8080/v1/projects/'+project+'/databases/(default)/documents/rooms/pair',{
  method:'PATCH',headers:{Authorization:'Bearer owner','Content-Type':'application/json'},
  body:JSON.stringify({fields:{members:{arrayValue:{values:members}}}})
});
if(!res.ok) throw Error(await res.text());
