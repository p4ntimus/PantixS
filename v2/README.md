# PantixS 2.0 · erster privater Testchat

Stand 18.12.2026. Nur Entwicklung. Das bestehende Firebase-Projekt und der Chat unter public bleiben unberührt. Die vercel.json dieses Branches baut ausschließlich die flüchtige Vorschau. Vor einer Übernahme in main die Deployment-Konfiguration neu entscheiden, da sonst die Vorschau die alte App ersetzen würde.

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

Die Beispieldaten gelten ausschließlich für die Emulatoren. Das lokale Build akzeptiert nur localhost und 127.0.0.1. Die Anmeldung überlebt ein Neuladen im Tab. Testkonten niemals für echte Inhalte verwenden.

## Vorschau

`npm run build` erzeugt eine getrennte, rein lokale Beispielunterhaltung in dist. Sie enthält keinen Firebase-Client und sendet nichts an andere Geräte. Neuladen verwirft die Beispieleingaben. Das Installationsmenü bietet eine Safari-Anleitung. Ein echter iPhone-Test steht aus.

## Stand und Grenzen

- Der Raum rooms/pair wird vom Testskript mit zwei Mitgliedern angelegt. Firestore prüft die Konto-ID bei jedem Zugriff. Nur neue Textnachrichten mit passendem Absender und Serverzeit sind zulässig.
- Die neueste Seite enthält höchstens 30 Dokumente. Ältere Seiten verwenden Zeitstempel und Dokument-ID als stabilen Cursor. Neue Nachrichten werden anhand der ID zusammengeführt.
- Lokal bestanden sind die Zugriffsprüfungen, die Ablehnung gefälschter Absender und das Nachladen von 65 Dokumenten bei einer zusätzlichen Live-Nachricht.
- Im mobilen Chromium-Test bestanden der Austausch A ↔ B, die Abweisung von C, Neuladen, Abmelden und die Anzeige des Safari-Hinweises mit simulierter iPhone-Kennung.
- Nächste Schritte sind ein separates HTTPS-Testprojekt, dauerhafte Anmeldung auf vertrauenswürdigen Geräten, Offline-Warteschlange und Push einschließlich Versanddienst. Ende-zu-Ende-Verschlüsselung ist offen. Die Regeln gelten nur für das neue Testmodell und dürfen die bisherigen Firebase-Regeln nicht ungeprüft ersetzen.
