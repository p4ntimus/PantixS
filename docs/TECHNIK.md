# Technik und Vorprojekte

[Übersicht](../README.md) · [Projektplan](PLAN.md) · [Tests](TESTS.md)

## PantixS 2.0 · Testbetrieb

Der Branch `feature/pantixs-2.0` nutzt das getrennte Firebase-Projekt `pantixs-test` mit Firestore Standard in Frankfurt und Anmeldung per E-Mail und Passwort. Der Raum `rooms/pair` ist für zwei Konto-IDs eingerichtet. [Regeln](../v2/firestore.rules) · [Hosting-Konfiguration](../v2/firebase.hosting.json)

Der statische Build enthält die Anmeldung und den Chat. Der Server unter `/api/push` wird von Firebase Hosting in dieser Konfiguration nicht bereitgestellt. Push bleibt deaktiviert. Die Testadresse ist erst nach der Veröffentlichung nutzbar. Zugangsdaten gehören ausschließlich in die getrennten persönlichen Testunterlagen.

## Altbestand auf main am 18.12.2026

Vercel führt für das Projekt `pantix-s` den [Produktionsstand 808dd52](https://github.com/p4ntimus/PantixS/commit/808dd5241ae3b85f5c1a013756c292ed510c99d5) aus dem Branch `main` als bereit. Die Zuordnung zu GitHub Pages ist ungeklärt. Der Status des Deployments sagt nichts über die Zustellung von Nachrichten aus.

| Fundstelle | Befund | Konsequenz |
| --- | --- | --- |
| [username.js](../public/modules/username.js) | Der Browser speichert einen Namen und erzeugt bei Bedarf einen Gastnamen. | Für Berechtigungen eine geprüfte Konto-ID verwenden. |
| [chat.js](../public/modules/chat.js) | Eine gemeinsame Sammlung `messages` wird nach Zeit sortiert abgerufen. | Vor weiteren Kontakten die Abfrage auf eine Unterhaltung begrenzen und ältere Nachrichten seitenweise laden. |
| [pwa.js](../public/modules/pwa.js) und [Startseite](../public/start.html) | Der Installationshinweis wartet auf `beforeinstallprompt`. | Auf dem iPhone eine eigene Anleitung anbieten. Das konkrete frühere Hindernis ist noch offen. |
| [push.js](../public/modules/push.js) | Beim Start wird ein Token angefordert. | Berechtigung erst nach Antippen anfordern. Bei Ablehnung muss der Chat weiterlaufen. |
| [push-storage.js](../public/modules/push-storage.js) | Der Name dient als Dokument-ID für einen Token. Auch chat.js definiert eine Speicherfunktion. | Geräte getrennt verwalten und beim Abmelden entkoppeln. |
| [Messaging-Worker](../public/firebase-messaging-sw.js) | Die Firebase-Konfiguration enthält Platzhalter. | Konfiguration im ausgelieferten Worker prüfen und mit dem Testprojekt abgleichen. |

### Installation und Push getrennt untersuchen

1. Die Startseite registriert [service-worker.js](../public/service-worker.js). Das Push-Modul registriert den Messaging-Worker am Stamm der Website. In pwa.js existiert außerdem eine Hilfsfunktion für `sw.js`, die [main.js](../public/main.js) nicht aufruft. Auf dem Gerät aktive Registrierung und Geltungsbereich prüfen. Bei gleichem Geltungsbereich können sich Registrierungen ersetzen.
2. Einen eindeutigen Worker für den Tokenbezug festlegen und den Empfang auf einem einzelnen Gerät prüfen. Erst danach die automatische Auslösung testen.
3. Der geprüfte Sendepfad schreibt Nachrichten nach Firestore. Ein automatischer Versanddienst ist im betrachteten Code nicht belegt. In der Firebase-Konsole vorhandene Funktionen und Ausführungsprotokolle prüfen, bevor ein zweiter Versandweg entsteht.

### Zielbild für zwei und mehr Konten

Jede Unterhaltung hat eine ID und eine Mitgliederliste. Jede Nachricht gehört zu genau einer Unterhaltung. Die Datenbank prüft Mitgliedschaft und Absender bei jedem Zugriff. Eine stabile Nachrichten-ID verhindert doppelte Einträge bei erneuten Sendeversuchen. Geräte erhalten eigene Registrierungen je Konto.

Nach dem Speichern bestimmt ein vertrauenswürdiger Dienst die übrigen Mitglieder und deren aktive Geräte. Er vermeidet Mehrfachversand bei wiederholten Ereignissen. Die Mitteilung zeigt standardmäßig nur „Neue Nachricht“. Beim Öffnen prüft die App den Zugriff erneut. Ende-zu-Ende-Verschlüsselung ist bisher nicht nachgewiesen.

## Was aus früheren Projekten nützlich ist

| Quelle | Brauchbare Idee | Grenze |
| --- | --- | --- |
| [PantiChat 2.0 – Navigation](https://github.com/p4ntimus/Pantichat2.0/blob/1803f487d2288276a6bc283b1b5bf99c40fc0708/PantiChat_2.0/core/modeController.js) | Später zwischen Freunden, Gruppen und Familie wechseln. | Die Auswahl basiert auf Beispieldaten. Der [Chat](https://github.com/p4ntimus/Pantichat2.0/blob/1803f487d2288276a6bc283b1b5bf99c40fc0708/PantiChat_2.0/modules/chat/chat.js) fragt unabhängig vom Kanal dieselbe Sammlung ab. |
| [PantiCord – Index.html](https://github.com/p4ntimus/panticord/blob/a030ec37ff8f6b011d2ccb5fb76257cfc222efe4/Index.html) | Zuletzt gewählten Kanal merken, Seitenmenü beim Tippen schließen, Reaktionen direkt an der Nachricht anbieten. | Verlauf und Avatar liegen lokal. Der Sprachkanal ändert die Anzeige, eine Audioübertragung ist dort nicht implementiert. Die Wischgeste am linken Rand auf Konflikte mit der Zurück-Geste testen. |

Für den ersten Test genügt ein einzelner Chat. Als Erstes die Idee des letzten Kanals auf die zuletzt geöffnete Unterhaltung übertragen, sobald mehrere Gespräche existieren. Beim Kontowechsel die Auswahl verwerfen.

## Referenzen

[Apple zur Installation](https://support.apple.com/de-de/guide/iphone/iphea86e5236/ios) · [WebKit zu Web Push](https://webkit.org/blog/13878/web-push-for-web-apps-on-ios-and-ipados/) · [Firebase zum Empfang](https://firebase.google.com/docs/cloud-messaging/web/receive-messages) · [Firebase zum Versand](https://firebase.google.com/docs/cloud-messaging/server-environment)
