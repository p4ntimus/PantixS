import {initializeApp} from 'firebase/app';
import {getMessaging,onBackgroundMessage} from 'firebase/messaging/sw';

self.addEventListener('notificationclick',event=>{
  event.notification.close();
  event.waitUntil((async()=>{
    const root=self.registration.scope;
    const windows=await self.clients.matchAll({type:'window',includeUncontrolled:true});
    const client=windows.find(c=>c.url.startsWith(root));
    return client ? client.focus() : self.clients.openWindow(root);
  })());
});
const messaging=getMessaging(initializeApp(CONFIG));
onBackgroundMessage(messaging,({data})=>{
  if(data?.kind!=='message') return;
  return self.registration.showNotification('PantixS',{
    body:'Neue Nachricht',icon:'./icon-512.png',tag:'message-'+data.id
  });
});
