# 🦋 PantixS

## PantixS 2.0 · Stand 18.12.2026

**Nächster Schritt am PC** · [Geprüftes Hosting-Paket veröffentlichen](v2/README.md#am-windows-pc-fortsetzen). Der Firebase-Testchat ist eingerichtet. Die Website ist noch nicht veröffentlicht.

Zwei Testkonten haben in Frankfurt erfolgreich geschrieben und gelesen. Die Installation auf Android und iPhone sowie die Zustellung bei gesperrtem Bildschirm stehen noch aus. [Testprotokoll](docs/TESTS.md) · [Projektplan](docs/PLAN.md)

## Bisheriger Prototyp auf main

PantixS entstand als Vater-Tochter-Projekt. Das erste Ziel ist ein privater Chat, den zwei Menschen auf Android und iPhone jeden Tag zuverlässig nutzen können. Wenn sich das bewährt, soll daraus ein Messenger für weitere Kontakte werden.

**Stand am 18. Dezember 2026** · Prototyp · [Geprüfter Quellstand](https://github.com/p4ntimus/PantixS/tree/808dd5241ae3b85f5c1a013756c292ed510c99d5)

Im bisherigen Einsatz konnten beide Seiten Nachrichten lesen und senden. Auf dem iPhone gelang die Installation nicht. Auf beiden Geräten blieben Push-Mitteilungen aus. Die Zugriffsregeln der laufenden Datenbank sind ungeprüft. Für die nächsten Tests sind ausschließlich Testkonten und erfundene Nachrichten vorgesehen.

## Einstieg

| Frage | Dokument |
| --- | --- |
| Was bauen wir zuerst und wann lohnt sich ein Ausbau? | [Projektplan und Kosten](docs/PLAN.md) |
| Wie funktioniert der Prototyp und was lässt sich wiederverwenden? | [Technik und Vorprojekte](docs/TECHNIK.md) |
| Wie prüfen wir den Chat auf zwei echten Geräten? | [Testplan und Protokoll](docs/TESTS.md) |

## Orientierung im Code

- [Startseite](public/start.html) und [Manifest](public/manifest.json) bestimmen den Einstieg vom Home-Bildschirm.
- [Chatseite](public/index.html) lädt [main.js](public/main.js). Die einzelnen Funktionen liegen in [public/modules](public/modules).
- [package.json](package.json) enthält Lint-Skripte für `src`. Die tatsächlich ausgelieferten Module unter `public` sind damit nicht abgedeckt.

Für einen lokalen Test zuerst eine isolierte Firebase-Testumgebung konfigurieren. Der vorhandene Code verweist auf ein bestehendes Projekt. Anschließend aus dem Repository mit `python3 -m http.server 8080 --bind 127.0.0.1 --directory public` starten und [die Startseite](http://127.0.0.1:8080/start.html) öffnen. Für die Gerätetests eine separate HTTPS-Testadresse verwenden. Der lokale Webserver allein verschickt keine Push-Mitteilungen.

Bei Änderungen am Verhalten die passende Testzeile aktualisieren und technische Entscheidungen samt Begründung im Projektplan festhalten.
