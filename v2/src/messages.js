import {collection, doc, setDoc, serverTimestamp, query, orderBy, documentId,
  startAfter, limit, onSnapshot, getDocsFromServer} from 'firebase/firestore';

export const SIZE = 30;
export function channel(db, room) {
  const ref = collection(db, 'rooms', room, 'messages');
  const page = cursor => query(ref, orderBy('createdAt', 'desc'), orderBy(documentId(), 'desc'),
    ...(cursor ? [startAfter(cursor)] : []), limit(SIZE));

  return {
    watch(next, fail) {
      // Hold on to documents displaced from the live window while scrolling.
      // Backfill the gap after a long disconnect or a burst larger than a page.
      let newest;
      let active = true;
      let chain = Promise.resolve();
      const stop = onSnapshot(page(), {includeMetadataChanges:true}, snap => {
        if (snap.metadata.fromCache || snap.metadata.hasPendingWrites) return;
        chain = chain.then(async () => {
          if (!active || !snap.size) return;
          let batch = snap.docs;
          const rows = [...batch];
          while (active && newest && batch.length === SIZE && !batch.some(d => d.id === newest)) {
            batch = (await getDocsFromServer(page(batch.at(-1)))).docs;
            rows.push(...batch);
          }
          if (active) {
            newest = snap.docs[0].id;
            next(rows);
          }
        }).catch(fail);
      }, fail);
      return () => {active = false; stop();};
    },
    async older(last) { return (await getDocsFromServer(page(last))).docs; },
    async send(uid, text) {
      const message=doc(ref);
      await setDoc(message, {sender:uid, text:text.trim(), createdAt:serverTimestamp()});
      return message.id;
    }
  };
}
