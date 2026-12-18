const $ = s => document.querySelector(s);
const install=$('#install'), state=$('#state'), historyBox=$('#history'), list=$('#list');
const login=$('#login'), leave=$('#leave'), more=$('#more'), form=$('#compose'), input=$('textarea');
const error = message => {$('#notice').textContent=message;};
const standalone = matchMedia('(display-mode: standalone)');
const apple = /iPhone|iPad|iPod/.test(navigator.userAgent) ||
  (navigator.platform==='MacIntel' && navigator.maxTouchPoints>1);
let prompt;
install.hidden = standalone.matches || !!navigator.standalone;
window.addEventListener('beforeinstallprompt',event=>{event.preventDefault();prompt=event;});
window.addEventListener('appinstalled',()=>{install.hidden=true;});
install.onclick=async()=>{
  if (prompt) {
    const current=prompt;
    prompt=null;
    return current.prompt();
  }
  $('#steps').textContent=apple
    ? 'Öffne diese Seite in Safari. Tippe auf Teilen und dann auf „Zu Home-Bildschirm hinzufügen“. Falls angeboten, aktiviere „Als Web-App öffnen“. Tippe auf „Hinzufügen“ und starte PantixS über das neue Symbol.'
    : 'Öffne das Browsermenü und wähle „App installieren“ oder „Zum Startbildschirm hinzufügen“. Auf dem iPhone findest du die Option in Safari unter „Teilen“.';
  $('#installBox').showModal();
};

let session, close=()=>{}, version=0;
function reset() {
  version++;
  close();
  close=()=>{};
  $('#account').hidden=true;
  $('#passwordBox').close();
  $('#push').hidden=true;
  $('#pushStatus').textContent='';
  list.replaceChildren();
  form.reset();
  login.reset();
  input.style.height='';
  input.readOnly=false;
  form.querySelector('button').disabled=true;
  historyBox.hidden=more.hidden=form.hidden=leave.hidden=login.hidden=true;
  error('');
}
function ready(uid,chat) {
  reset();
  const current=version, nodes=new Map();
  let cursor, loading=false, sending=false;
  historyBox.hidden=form.hidden=false;
  $('#account').hidden=leave.hidden=!(LOCAL || STAGING);
  state.textContent=(LOCAL || STAGING)?'Privater Testchat':'Chatvorschau';
  function draw(rows, prepend=false) {
    if (version!==current) return;
    const atBottom=historyBox.scrollHeight-historyBox.scrollTop-historyBox.clientHeight<60;
    const oldHeight=historyBox.scrollHeight;
    const oldTop=historyBox.scrollTop;
    const fragment=document.createDocumentFragment();
    for (const row of [...rows].reverse()) {
      if (nodes.has(row.id)) continue;
      const {sender,text,createdAt}=row.data();
      const bubble=document.createElement('article');
      if (sender===uid) bubble.className='mine';
      bubble.textContent=text;
      const time=document.createElement('time');
      const date=createdAt.toDate();
      time.dateTime=date.toISOString();
      time.textContent=date.toLocaleString('de-DE',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'});
      bubble.append(time);
      nodes.set(row.id,bubble);
      fragment.append(bubble);
    }
    const first=!cursor;
    if (first || prepend) {
      cursor=rows.at(-1) || cursor;
      more.hidden=rows.length<30;
    }
    if (prepend) {
      list.prepend(fragment);
      historyBox.scrollTop=oldTop+historyBox.scrollHeight-oldHeight;
    } else {
      list.append(fragment);
      if (first || atBottom) historyBox.scrollTop=historyBox.scrollHeight;
    }
  }
  close=chat.watch(rows=>draw(rows),()=>{
    if(current===version){
      reset();
      leave.hidden=false;
      error('Zugriff unterbrochen. Bitte neu anmelden.');
    }
  });
  more.onclick=async()=>{
    if (!cursor || loading) return;
    loading=more.disabled=true;
    error('');
    try {draw(await chat.older(cursor),true);}
    catch {if(current===version) error('Verlauf konnte nicht geladen werden. Erneut versuchen.');}
    finally {loading=more.disabled=false;}
  };
  input.oninput=()=>{
    input.style.height='auto';
    input.style.height=input.scrollHeight+'px';
    form.querySelector('button').disabled=sending || !input.value.trim();
  };
  form.onsubmit=async event=>{
    event.preventDefault();
    const text=input.value.trim();
    if (!text || sending) return;
    sending=true;
    input.readOnly=true;
    input.oninput();
    error(LOCAL?'Warte auf Bestätigung …':'');
    try {
      await chat.send(uid,text);
      if (version!==current) return;
      input.value='';
      error('');
      historyBox.scrollTop=historyBox.scrollHeight;
    } catch { if(current===version) error('Senden fehlgeschlagen. Dein Entwurf ist noch da.'); }
    finally {
      if(version===current){
        sending=false;
        input.readOnly=false;
        input.oninput();
        input.focus();
      }
    }
  };
}
if (LOCAL || STAGING) {
  if(STAGING) $('#environment').textContent='Testumgebung · Nur Testdaten verwenden';
  session=require('./local.js').local(ready,()=>{
    reset();
    login.hidden=false;
    state.textContent=LOCAL?'Lokale Testumgebung':'PantixS · Testumgebung';
  },error);
  login.onsubmit=async event=>{
    event.preventDefault();
    error('');
    try {await session.login($('#mail').value,$('#pass').value,$('#remember').checked);}
    catch {error('Anmeldung fehlgeschlagen. Bitte Testkonto und Verbindung prüfen.');}
  };
  const box=$('#passwordBox'), update=$('#update');
  $('#change').onclick=()=>box.showModal();
  $('#cancel').onclick=()=>box.close();
  box.onclose=()=>{update.reset();$('#updateError').textContent='';};
  update.onsubmit=async event=>{
    event.preventDefault();
    const password=$('#newPassword').value;
    if(password!==$('#repeat').value){
      $('#updateError').textContent='Die Passwörter stimmen nicht überein.';
      return;
    }
    $('#save').disabled=true;
    try {
      await session.changePassword(password);
      box.close();
      error('Passwort geändert.');
    } catch (e) {
      $('#updateError').textContent=e.code==='auth/requires-recent-login'?
        'Melde dich zuerst erneut an.':'Änderung fehlgeschlagen. Prüfe Verbindung und Passwort.';
    } finally {$('#save').disabled=false;}
  };
  leave.onclick=()=>session.logout().catch(()=>error('Abmeldung noch offen. Verbindung prüfen und erneut versuchen.'));
} else {
  $('#banner').hidden=false;
  let append, seq=0;
  function row(sender,text,minutes=0) {
    const id=String(++seq), date=new Date(Date.now()-minutes*60000);
    return {id,data:()=>({sender,text,createdAt:{toDate:()=>date}})};
  }
  ready('me',{
    watch(next){
      append=next;
      next([row('guest','Und wenn du auf „Installieren“ tippst, siehst du die Anleitung für dein Handy. 🦋',1),
        row('me','Kann ich hier schon etwas ausprobieren?',2),
        row('guest','Willkommen bei PantixS! Das ist ein Beispielchat. Schreib eine Testnachricht.',3)]);
      return ()=>{};
    },
    async send(uid,text){append([row(uid,text)]);}
  });
}
