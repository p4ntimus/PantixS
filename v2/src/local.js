import {initializeApp} from 'firebase/app';
import {initializeAuth,browserSessionPersistence,connectAuthEmulator,onAuthStateChanged,signInWithEmailAndPassword,signOut} from 'firebase/auth';
import {getFirestore,connectFirestoreEmulator,doc,getDocFromServer} from 'firebase/firestore';
import {channel} from './messages.js';

export function local(ready, showLogin, error) {
  if (!['localhost','127.0.0.1'].includes(location.hostname)) throw Error('Local test only');
  const app = initializeApp({projectId:'demo-pantixs',apiKey:'demo-test-key',appId:'demo'});
  const auth = initializeAuth(app,{persistence:browserSessionPersistence});
  connectAuthEmulator(auth,'http://127.0.0.1:9099',{disableWarnings:true});
  const db = getFirestore(app);
  connectFirestoreEmulator(db,'127.0.0.1',8080);
  onAuthStateChanged(auth,async user=>{
    if (!user) return showLogin();
    try {
      await getDocFromServer(doc(db,'rooms/pair'));
      if (auth.currentUser === user) ready(user.uid,channel(db,'pair'));
    } catch {
      await signOut(auth);
      error('Kein Zugriff auf den Testchat. Mitgliedschaft und Verbindung prüfen.');
    }
  });
  return {
    login:(email,password)=>signInWithEmailAndPassword(auth,email,password),
    logout:()=>signOut(auth)
  };
}
