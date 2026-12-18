import {initializeApp} from 'firebase/app';
import {initializeAuth,updatePassword,browserLocalPersistence,browserSessionPersistence,setPersistence,connectAuthEmulator,onAuthStateChanged,signInWithEmailAndPassword,signOut} from 'firebase/auth';
import {getFirestore,connectFirestoreEmulator,doc,getDocFromServer} from 'firebase/firestore';
import {channel} from './messages.js';

export function local(ready, showLogin, error) {
  if (LOCAL && !['localhost','127.0.0.1'].includes(location.hostname)) throw Error('Local test only');
  const app = initializeApp(STAGING?CONFIG:{projectId:'demo-pantixs',apiKey:'demo-test-key',appId:'demo'});
  const auth = initializeAuth(app,{persistence:[browserLocalPersistence,browserSessionPersistence]});
  if(LOCAL) connectAuthEmulator(auth,'http://127.0.0.1:9099',{disableWarnings:true});
  const db = getFirestore(app);
  if(LOCAL) connectFirestoreEmulator(db,'127.0.0.1',8080);
  const push=STAGING && VAPID ? require('./push.js').notifications(app,auth) : null;
  onAuthStateChanged(auth,async user=>{
    if (!user) return showLogin();
    try {
      await getDocFromServer(doc(db,'rooms/pair'));
      if (auth.currentUser !== user) return;
      const chat=channel(db,'pair');
      const send=chat.send;
      chat.send=async (uid,text)=>{
        const id=await send(uid,text);
        push?.notify(user,id);
      };
      ready(user.uid,chat);
      push?.setup(user);
    } catch {
      await signOut(auth);
      error('Kein Zugriff auf den Testchat. Mitgliedschaft und Verbindung prüfen.');
    }
  });
  return {
    async login(email,password,remember){
      await setPersistence(auth,remember?browserLocalPersistence:browserSessionPersistence);
      return signInWithEmailAndPassword(auth,email,password);
    },
    changePassword(password){return updatePassword(auth.currentUser,password);},
    async logout(){await push?.disconnect();await signOut(auth);}
  };
}
