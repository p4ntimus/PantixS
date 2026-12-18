# Projektplan und Kosten

[Übersicht](../README.md) · [Technik](TECHNIK.md) · [Tests](TESTS.md)

## Aktueller Stand · 18.12.2026

- **Erledigt** · Firebase-Testprojekt auf Spark, geschützte Unterhaltung für zwei Konten, erster Datenaustausch, Passwortwechsel im Emulator und Prüfung des Hosting-Pakets.
- **Am PC** · [Firebase Hosting veröffentlichen](../v2/README.md#am-windows-pc-fortsetzen). Die lokale Firebase CLI hatte keine angemeldete Sitzung. Die Cloud Shell war nicht erreichbar.
- **Danach** · Erst die Anmeldung und den Chat auf zwei Geräten prüfen. Anschließend die Installation und später Push separat testen.
- **Unverändert** · Die bisherige PantixS-App, Pantilist und dessen Vercel-Freigabe bleiben bestehen. Kein kostenpflichtiger Tarif wurde aktiviert.

## Ziel und Reihenfolge

| Schritt | Arbeit | Überprüfbares Ergebnis |
| --- | --- | --- |
| 1. Bestand absichern | Testumgebung trennen, Firebase-Regeln und vorhandene Versanddienste erfassen. Zwei eingeladene Konten einrichten. | Nur die beiden Mitglieder können den Testchat lesen und schreiben. |
| 2. Installation | Auf dem iPhone den manuellen Weg erklären. Android erhält eine passende Installationshilfe. | Beide starten vom App-Symbol und landen nach einem Neustart im richtigen Konto. |
| 3. Zustellung | Geräte einzeln registrieren, Test-Push auslösen, danach Versand bei neuen Nachrichten einrichten. | Der Empfänger bekommt bei geschlossener App genau eine Mitteilung. Beide Richtungen bestehen den Test. |
| 4. Alltag | Wiederverbindung, Mehrfachversand und Gerätewechsel prüfen. | Die [Pflichttests](TESTS.md) bestehen. Keine ungeklärten Nachrichtenverluste oder fremden Zugriffe. |
| 5. Ausbau | Zuerst weitere Einzelchats mit Einladungen und Blockieren. Danach Medien und Gruppen nach Bedarf. | Zwei parallele Gespräche bleiben bei Verlauf, Benachrichtigung und Suche getrennt. |

Als Praxistest schlagen wir vier Wochen zu zweit vor. Erst danach über einen größeren Testkreis entscheiden. Vor einer öffentlichen Beta müssen unter anderem Verschlüsselung, Wiederherstellung, Löschung, Missbrauchsmeldungen und Betrieb geklärt sein.

## Entscheidungen vom 18.12.2026

- **Festgelegt** · Der private Chat hat Vorrang. Ein öffentlicher Messenger und Monetarisierung bleiben mögliche spätere Schritte.
- **Empfehlung** · Die Fehler zunächst im bestehenden JavaScript- und Firebase-Aufbau isolieren. Einen späteren Wechsel erst anhand von Aufwand, Kosten und Testergebnissen beurteilen.
- **Offen** · Umgang mit alten Verläufen, Anmeldeverfahren, Ende-zu-Ende-Verschlüsselung und Finanzierung. Vor einer Migration klären, wie die Beteiligten alte Daten behalten oder löschen können.

## Panticloud und Geschäftsmodell

PantixS und Pantilist sollen künftig unter dem gemeinsamen Namen **Panticloud** laufen. Das Gewerbe ist noch nicht angemeldet. Für beide Projekte gilt bis zur Gründung die Entscheidung des Projektinhabers, auf Werbung, kostenpflichtige Tarife und sonstige Monetarisierung zu verzichten. Danach werden Modelle, Kosten und Startzeitpunkt gesondert entschieden. Es gibt keine automatische Freischaltung.

## Nachrichtenverlauf

**Beschlossen für die Umsetzung** · Beim Öffnen einer Unterhaltung höchstens die 30 neuesten Nachrichten laden. Ältere Nachrichten beim Hochscrollen über einen Abfragecursor nachladen. Die Zahl 30 begrenzt den ersten Abruf. Sie bestimmt weder die Lebensdauer noch die Zugriffsrechte einer Nachricht.

**Abnahmetest** · Bei 65 Testnachrichten zuerst 36–65 anzeigen. Beim Hochscrollen folgen 6–35 und 1–5. Trifft zwischenzeitlich Nachricht 66 ein, müssen am Ende alle 66 Nachrichten genau einmal und in richtiger Reihenfolge sichtbar sein.

**Offene Tarifidee** · Für den kostenlosen Tarif wurde ein Verlauf von 30 Tagen vorgeschlagen, für höhere Stufen ein längerer Zeitraum. Ein Zugriffslimit, eine Aufbewahrungsfrist für Sicherungen und das endgültige Löschen sind drei verschiedene Entscheidungen. Keine davon ist beschlossen. Bestehende Nachrichten bleiben von dieser Planung unberührt.

Vor einer Umsetzung klären, was bei unterschiedlichen Tarifen im selben Chat und bei einem Tarifwechsel passiert. Empfehlung für die Prüfung: Textverläufe erhalten und zunächst zusätzlichen Medienspeicher oder längere Mediensicherungen anbieten. Eine automatische Löschung nur als klar erkennbare, gemeinsam gewählte Chatfunktion prüfen.

## Kosten vor dem Ausbau messen

Ziel für den Prototyp sind 0 € zusätzliche laufende Kosten. Ob das gelingt, hängt von den aktiven Tarifen und dem Versanddienst ab. Aktuelle Rechnungen und Kontingente wurden nicht geprüft.

| Messwert pro Monat | Wofür er gebraucht wird |
| --- | --- |
| Aktive Konten, gesendete Nachrichten und gelesene Datensätze | Kosten für Verlauf, Echtzeitabfragen und erneutes Laden |
| Ausgeführte Versandfunktionen und Wiederholungen | Aufwand pro tatsächlich zugestellter Nachricht |
| Gespeicherte Medien und übertragene GB | Entscheidung über Größenlimits und Aufbewahrung |
| Hosting und weitere feste Gebühren | Monatliche Grundkosten |

Vor einem kostenpflichtigen Schritt Tarif, Ausgabenlimit und Warnschwelle festlegen. Pro aktivem Konto die Gesamtkosten durch die Zahl aktiver Konten teilen. Für eine spätere Finanzierung zuerst freiwillige Designs oder zusätzlichen Speicher prüfen. Preise und Zahlungsbereitschaft sind offen. Keine privaten Nachrichteninhalte für diese Messung erfassen.

## Backendvergleich vom 18.12.2026

**Entschieden am 18.12.2026** · Für den Zwei-Personen-Test bleibt PantixS bei Firebase mit Cloud Firestore. Kein Tarifwechsel beschlossen. Die vorhandene Anwendung nutzt bereits Firebase, und Firestore kann lokal gepufferte Schreibvorgänge nach einer Netzunterbrechung synchronisieren. Die bisherige eigene Warteschlange auf Doppelversand prüfen. Authentifizierung und Mitgliedschaftsregeln fehlen als geprüfte Grundlage in beiden Varianten.

**Push** · FCM ist kostenfrei. Für eine bereitgestellte Firebase Cloud Function ist Blaze erforderlich. Vor der Aktivierung Tarif und vorhandene Funktionen prüfen. Ohne Tarifwechsel zuerst lokal im Emulator testen. Für echten automatischen Versand alternativ einen vorhandenen vertrauenswürdigen Server mit geprüftem Tarif nutzen. Supabase unterstützt ebenfalls FCM über einen Datenbank-Webhook und eine Edge Function. Der Dienstwechsel allein behebt weder die iPhone-Installation noch die Worker-Konfiguration.

### Vergleichsrechnung für 30 Tage

Pro täglich aktivem Konto 20 gesendete Texte, zwei Geräte mit aktivem Abo je Nachricht und zwei weitere Verlaufsabrufe mit je 30 Dokumenten pro Konto und Tag. Eine Versandfunktion je Text. Daraus folgen pro Konto und Tag 20 Writes, 100 Reads und 40 Supabase-Änderungsereignisse. Reine Modellwerte in US-Dollar. Firestore Standard nutzt hier den veröffentlichten Beispielpreis für Iowa, die echte Projektregion ist offen.

| Täglich aktiv | Texte im Monat | Firestore Reads + Writes | Supabase Tarif + Realtime | Aufrufe der Versandfunktion Firebase / Supabase |
| ---: | ---: | ---: | ---: | ---: |
| 2 | 1.200 | 0 | 0 | 0 / 0 |
| 100 | 60.000 | 0 | 0 | 0 / 0 |
| 1.000 | 600.000 | 0,45 | 25,00 | 0 / 0 |
| 10.000 | 6.000.000 | 13,41 | 42,50 | 1,60 / 8,00 |

- Firestore pro Tag 50.000 freie Reads und 20.000 freie Writes. Darüber je 100.000 Operationen 0,03 bzw. 0,09 USD. Bei 10.000 Konten fallen täglich 950.000 berechnete Reads und 180.000 berechnete Writes an.
- Supabase Free umfasst 500.000 Funktionsaufrufe und zwei Millionen Realtime-Ereignisse. Im Modell ist bei 1.000 Konten die Zahl der Aufrufe ausschlaggebend. Pro ab 25 USD für ein Projekt umfasst fünf Millionen Ereignisse, darüber 2,50 USD je angefangener Million. Gezählt wird Postgres Changes, kein Broadcast.
- Aufrufe über zwei Millionen pro Monat kosten bei Firebase 0,40 USD und bei Supabase Pro 2 USD je Million. Die Tabelle nimmt ungenutzte Freikontingente an.
- Die Tabelle zeigt Teilkosten. Speicher, Medien, Netzwerk, zusätzliche Datenbankzugriffe für Berechtigungen und Push, Rechenzeit, Spitzenverbindungen, weitere Projekte und Steuern fehlen. Der aktuelle unbeschränkte Verlaufsabruf erfüllt die Modellannahme erst nach einer Änderung. Bei 1.000 Konten steigen die Firestore-Operationskosten mit 300 statt 30 Dokumenten je Abruf von 0,45 auf 5,31 USD im Monat.

**Neu bewerten** · Vor Gruppen und öffentlicher Beta reale Reads, Ereignisse, Speicher, ausgehenden Traffic und gleichzeitige Verbindungen messen. Bei komplexen Mitgliedschaften, Rollen und Berichten einen Postgres-Prototyp mit Row Level Security gegen denselben Testplan prüfen. Vor einem Wechsel Offline-Synchronisation und Migration mit einrechnen.

**Quellen** · [Firebase-Preise](https://firebase.google.com/pricing) · [Firestore-Regionen](https://cloud.google.com/firestore/pricing) · [Listener](https://firebase.google.com/docs/firestore/pricing) · [Offline](https://firebase.google.com/docs/firestore/manage-data/enable-offline) · [Cloud Functions](https://firebase.google.com/docs/functions/get-started) · [Supabase-Preise](https://supabase.com/pricing) · [Realtime](https://supabase.com/docs/guides/platform/manage-your-usage/realtime-messages) · [Push](https://supabase.com/docs/guides/functions/examples/push-notifications) · [RLS](https://supabase.com/docs/guides/database/postgres/row-level-security)
