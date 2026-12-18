import {getMessaging,getToken,deleteToken,isSupported} from 'firebase/messaging';

export function notifications(app,auth) {
  const button=document.querySelector('#push');
  const status=document.querySelector('#pushStatus');
  let device, busy=false;
  async function post(user,body) {
    const response=await fetch('/api/push',{method:'POST',keepalive:true,
      headers:{'Content-Type':'application/json',Authorization:'Bearer '+await user.getIdToken()},
      body:JSON.stringify(body)});
    if (!response.ok) throw Error('Push request failed');
  }
  async function disable() {
    if (!device) return;
    const {user,token}=device;
    await post(user,{action:'disable',token});
    device=null;
    localStorage.removeItem('pantixs-push-consent');
    button.textContent='Mitteilungen aktivieren';
    await deleteToken(getMessaging(app)).catch(()=>{});
  }
  async function toggle(user,automatic=false) {
    if(busy) return;
    busy=button.disabled=true;
    try {
      if(device) {
        if(!automatic) await disable();
        return;
      }
      if (!('Notification' in window) || !('serviceWorker' in navigator)) {
        status.textContent='Auf dem iPhone zuerst vom Home-Bildschirm öffnen.';
        return;
      }
      if(Notification.permission!=='granted' &&
          (automatic || await Notification.requestPermission()!=='granted')){
        status.textContent='Mitteilungen sind aus. Du kannst im Chat weiterschreiben.';
        return;
      }
      if(!await isSupported()) throw Error();
      await navigator.serviceWorker.register('./push-worker.js');
      const registration=await navigator.serviceWorker.ready;
      const token=await getToken(getMessaging(app),{vapidKey:VAPID,serviceWorkerRegistration:registration});
      if(!token || auth.currentUser!==user) throw Error();
      await post(user,{action:'enable',token});
      device={user,token};
      localStorage.setItem('pantixs-push-consent',user.uid);
      button.textContent='Mitteilungen deaktivieren';
    } catch {
      status.textContent='Push konnte nicht eingerichtet werden. Bitte Verbindung und Berechtigungen prüfen.';
    } finally {busy=button.disabled=false;}
  }
  return {
    setup(user){
      button.hidden=false;
      button.onclick=()=>{status.textContent='';toggle(user);};
      if(localStorage.getItem('pantixs-push-consent')===user.uid && 'Notification' in window && Notification.permission==='granted') toggle(user,true);
    },
    notify(user,id){
      post(user,{action:'notify',id}).catch(()=>{
        if(auth.currentUser===user) status.textContent='Nachricht gespeichert. Push konnte nicht bestätigt werden.';
      });
    },
    async disconnect(){
      if(busy) throw Error();
      await disable();
      status.textContent='';
    }
  };
}
