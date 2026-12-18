# PantixS 2.0 · erster privater Testchat

Stand 18.12.2026. Nur Entwicklung. Das bestehende Firebase-Projekt und der Chat unter public bleiben unberührt. Ohne Testkonfiguration baut Vercel die flüchtige Vorschau. Vor einer Übernahme in main die Deployment-Konfiguration neu entscheiden, da sonst die Vorschau die alte App ersetzen würde.

## Am Windows-PC fortsetzen

1. Das bereits vorbereitete Archiv `PantixS-Hosting.zip` entpacken. Es enthält den fertigen Test-Build. Ein erneuter Build ist dafür nicht nötig.
2. Im entpackten Ordner neben `firebase.hosting.json` die Eingabeaufforderung öffnen. Node.js und npm müssen verfügbar sein.
3. Mit dem Google-Konto des Projekts PantixS Test anmelden und erst nach erfolgreicher Anmeldung den zweiten Befehl ausführen.

```bat
npx --yes firebase-tools@14.27.0 login
npx --yes firebase-tools@14.27.0 deploy --only hosting --project pantixs-test --config firebase.hosting.json
```

4. Nach „Deploy complete!“ [die neue Testadresse](https://pantixs-test.web.app/) im privaten Browserfenster prüfen. Die PantixS-Anmeldung sollte direkt erscheinen.
5. Mit Testkonto A und B auf getrennten Geräten anmelden. Die alte Vercel-Adresse in den Kontounterlagen durch die neue Testadresse ersetzen. Nur Testtexte verwenden. Ergebnisse im [Testprotokoll](../docs/TESTS.md) ergänzen.

## Lokal starten

Node 22 oder 24, Java 21 und Firebase CLI 14 im PATH verwenden. Alle folgenden Befehle im Verzeichnis v2 ausführen. Die App verwendet die beiden vorhandenen Symbole aus dem übergeordneten Projekt.

1. Mit `npm ci` die Abhängigkeiten installieren.
2. Mit `npm test` die Firestore-Regeln und die Live-Abfrage prüfen. Der Test startet eigene Emulatoren und leert ausschließlich die lokale Testdatenbank demo-pantixs. Vorher andere Testläufe beenden.
3. In Terminal A `npm run emulate` starten. Auf die Bereitschaft von Auth und Firestore warten.
4. In Terminal B `node test/seed.js`, dann `node build.js --local` und `python3 -m http.server 8124 --bind 127.0.0.1 --directory dist` ausführen.
5. [Testchat öffnen](http://127.0.0.1:8124) und in getrennten Browserprofilen anmelden.

| Konto | Lokales Testpasswort | Erwartung |
| --- | --- | --- |
| a@example.test | testkonto-a | Mitglied |
| b@example.test | testkonto-b | Mitglied |
| c@example.test | testkonto-c | Abgewiesen |

Die Beispieldaten gelten ausschließlich für die Emulatoren. Das lokale Build akzeptiert nur localhost und 127.0.0.1. Die Anmeldung bleibt im Tab erhalten. Auf Wunsch bleibt sie auch nach dem Schließen aktiv. Testkonten niemals für echte Inhalte verwenden.

## Vorschau

`npm run build` erzeugt eine getrennte, rein lokale Beispielunterhaltung in dist. Sie enthält keinen Firebase-Client und sendet nichts an andere Geräte. Neuladen verwirft die Beispieleingaben. Das Installationsmenü bietet eine Safari-Anleitung. Ein echter iPhone-Test steht aus.

## Stand und Grenzen

- Der Raum rooms/pair wird vom Testskript mit zwei Mitgliedern angelegt. Firestore prüft die Konto-ID bei jedem Zugriff. Nur neue Textnachrichten mit passendem Absender und Serverzeit sind zulässig.
- Die neueste Seite enthält höchstens 30 Dokumente. Ältere Seiten verwenden Zeitstempel und Dokument-ID als stabilen Cursor. Neue Nachrichten werden anhand der ID zusammengeführt.
- Lokal bestanden sind die Zugriffsprüfungen, die Ablehnung gefälschter Absender und das Nachladen von 65 Dokumenten bei einer zusätzlichen Live-Nachricht.
- Im mobilen Chromium-Test bestanden der Austausch A ↔ B, die Abweisung von C, Neuladen, Abmelden und die Anzeige des Safari-Hinweises mit simulierter iPhone-Kennung.
- Offen sind die Anbindung eines separaten HTTPS-Testprojekts, die Offline-Warteschlange und Push-Tests mit echten Geräten. Ende-zu-Ende-Verschlüsselung ist offen. Die Regeln gelten nur für das neue Testmodell und dürfen die bisherigen Firebase-Regeln nicht ungeprüft ersetzen.

## Zwei Geräte und Push · 18.12.2026

Das Standard-Build zeigt weiterhin nur den Beispielchat. Der Entwicklungsbranch hat einen eigenen Modus für ein separates Firebase-Testprojekt. Die alte Projekt-ID ist gesperrt. Kein Tarifwechsel, keine produktiven Regeln und keine Migration von Gesprächen.

1. In einem neuen Firebase-Testprojekt E-Mail/Passwort und Firestore einrichten. Die Regeln aus firestore.rules nur auf dieses Testprojekt anwenden. Zwei Testkonten erstellen. Im Dokument rooms/pair das Array members mit den beiden UIDs befüllen. Die Regeln lassen keine Änderungen der Mitgliedschaft durch Clients zu.
2. Für eine stabile HTTPS-Testadresse ausschließlich im passenden Vercel-Preview-Branch PANTIXS_MODE auf staging und PANTIXS_WEB_CONFIG auf das JSON-Objekt mit apiKey, authDomain, projectId, appId und messagingSenderId der Firebase-Web-App setzen. Nach dem Build An- und Abmeldung beider Testkonten prüfen. Keine echten privaten Inhalte verwenden.
3. Für optionales Push die Cloud-Messaging-API und das Web-Schlüsselpaar des Testprojekts prüfen. Nur den öffentlichen VAPID-Schlüssel in PANTIXS_VAPID_PUBLIC eintragen. Der Server erwartet PANTIXS_SERVICE_ACCOUNT als geschütztes Dienstkonto-JSON desselben Testprojekts mit den erforderlichen Rechten für Auth-Nutzerprüfung, Firestore und FCM. Kein Schlüsselmaterial in Git, Browsercode, Chat oder Logs übernehmen. Keine Zugangsdaten an nicht vertrauenswürdige Preview-Builds weitergeben.
4. Neu bauen. Auf dem iPhone die App vom Home-Bildschirm öffnen. Auf beiden Geräten Mitteilungen aktivieren, Chat schließen, Gerät sperren und in beide Richtungen senden. Beim Öffnen der Mitteilung den Chat prüfen. Nach dem Abmelden soll das Gerät keine weiteren Hinweise erhalten.

Der Browser meldet nach dem Speichern die Nachrichten-ID an /api/push. Der Dienst prüft das Firebase-ID-Token, Mitgliedschaft, Absender und Alter der gespeicherten Nachricht. Er reserviert jede ID einmal und sendet an bis zu zehn registrierte Geräte des anderen Kontos. Die Mitteilung enthält keinen Nachrichtentext. Die Registrierung erfolgt pro Token. Die Daten in pushDevices und pushClaims sind für Browser gesperrt.

**Grenzen des Tests** · Bei sofortigem Schließen des Tabs, einem Verbindungsfehler oder einem Ausfall nach Reservierung kann Push ausbleiben. Es gibt noch keine dauerhafte Versandwarteschlange. Alte Reservierungen und Geräte benötigen vor einem größeren Test ein Bereinigungskonzept. Für die spätere Freigabe müssen außerdem Anmeldebeschränkung, Versandlimits, Dienstkonto-Berechtigungen und Kontowechsel auf gemeinsam genutzten Geräten geprüft werden.

**Nachweis** · npm test prüft Firestore-Regeln, Seitenwechsel und Empfängerwahl mit einem simulierten FCM-Transport. Zwei parallele Versandaufrufe erzeugten einen Auftrag. Der Chromium-Test bestätigte den Austausch, die Sperre von Konto C, die optionale Anmeldung über das Schließen des Tabs hinaus und den Logout. Reale Hintergrundzustellung bleibt offen.

## Testbetrieb in Frankfurt · 18.12.2026

Das getrennte Projekt pantixs-test verwendet Spark und Cloud Firestore Standard in europe-west3. Der Entwicklungsbranch hat eine eigene Web-Konfiguration. E-Mail/Passwort ist aktiv, die Regeln wurden veröffentlicht und rooms/pair enthält genau zwei Testmitglieder. Beide konnten über die Firestore-API schreiben und den Verlauf mit der App-Abfrage lesen. Anonyme Zugriffe auf den Raum wurden abgewiesen. Dies ist noch kein Gerätetest.

Nur erfundene Testdaten verwenden. Die Testadressen haben kein Postfach. Das Startpasswort nach der Anmeldung über „Passwort ändern“ ersetzen und sicher aufbewahren. Anmeldedaten gehören weder ins Repository noch in Fehlerberichte. Push bleibt bis zur gesonderten Einrichtung der Versandberechtigungen deaktiviert.

## Firebase Hosting für das Testprojekt

Die Umgebungsvariable PANTIXS_WEB_CONFIG muss die öffentliche Web-Konfiguration des Testprojekts als JSON enthalten. Die separate Konfiguration firebase.hosting.json zielt auf pantixs-test. Für die statische Testversion im Ordner v2 mit Node 22 oder 24 ausführen.

```sh
npm ci
node build-hosting.js
firebase deploy --config firebase.hosting.json --only hosting --project pantixs-test
```

Der zweite Schritt prüft die Web-Konfiguration und den Inhalt des Ausgabeordners. Das Standard-Build für die Vorschau und der Emulator-Build sind für diese Veröffentlichung ungeeignet. Das Hosting-Paket enthält ausschließlich die Web-App und die Hosting-Konfiguration. Der Versanddienst unter /api/push läuft hier nicht, deshalb bleibt Push in diesem Build deaktiviert.

Zieladresse nach erfolgreicher Veröffentlichung ist https://pantixs-test.web.app/. Der Zugang zur Anmeldeseite ist öffentlich. Der Chat setzt die Anmeldung und die Mitgliedschaft in rooms/pair voraus. Der Browser speichert Anmeldungen getrennt je Domain. Beim Wechsel von Vercel einmal neu anmelden und die neue Adresse zum Home-Bildschirm hinzufügen.
