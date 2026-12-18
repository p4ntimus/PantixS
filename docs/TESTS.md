# Praxistest auf Android und iPhone

[Übersicht](../README.md) · [Technik](TECHNIK.md) · [Projektplan](PLAN.md)

**Stand 18.12.2026** · Frühere Beobachtung aus dem Alltag: Textversand und Lesen funktionierten in beide Richtungen. Die iPhone-Installation und Push auf beiden Geräten scheiterten. Die Ergebnisse für Version 2.0 stehen unten. Die Tests auf echten Mobilgeräten bleiben offen.

## Vorbereitung

Separate HTTPS-Testadresse, zwei eingeladene Testkonten A und B sowie ein unbeteiligtes Testkonto C verwenden. A nutzt Android, B ein iPhone mit mindestens iOS 16.4 für Web Push. Versionen, Commit und bestehende Berechtigungen aufschreiben. Keine echten Gespräche, Tokens oder Zugangsdaten protokollieren.

| ID | Durchführung | Erwartetes Ergebnis |
| --- | --- | --- |
| 01 | A schreibt an B. C versucht in der Testumgebung denselben Chat zu lesen und zu beschreiben. | A und B sehen die Nachricht. Die Datenbank weist beide Zugriffe von C ab. |
| 02 | Auf dem iPhone die Startseite in Safari öffnen. Teilen → Zu Home-Bildschirm hinzufügen → falls angeboten „Als Web-App öffnen“ aktivieren → Hinzufügen. Vom Symbol starten. | Die App öffnet sich eigenständig. Nach Anmeldung und Neustart bleibt das richtige Konto aktiv. |
| 03 | Auf Android die App über den Browser installieren und vom Symbol starten. | Chat und Eingabefeld bleiben auch bei geöffneter Tastatur erreichbar. |
| 04 | Auf beiden Geräten in der installierten App „Benachrichtigungen aktivieren“ antippen und erlauben. Eine Testmitteilung pro Gerät auslösen. | Jede Testmitteilung erreicht nur das ausgewählte Gerät. |
| 05 | B schließt die App und sperrt das iPhone. A sendet „Test A1“. Anschließend Rollen tauschen und „Test B1“ senden. | Pro Nachricht genau eine Mitteilung beim Empfänger. Antippen öffnet die richtige Unterhaltung. Der Absender erhält keine eigene Mitteilung. |
| 06 | Beide öffnen den Chat. Nachricht senden, danach Chat erneut öffnen. | Ein Eintrag je Nachricht, keine doppelten Anzeigen. |
| 07 | A geht offline, sendet „Test A2“ und verbindet sich wieder. | Ausstehender Versand ist erkennbar. B erhält genau eine Nachricht. Ein Fehler bleibt sichtbar und erlaubt einen neuen Versuch. |
| 08 | Push ablehnen und weiterchatten. Danach abmelden und erneut an das abgemeldete Konto schreiben. | Textchat funktioniert ohne Push. Das abgemeldete Gerät bekommt keine weiteren Mitteilungen für dieses Konto. |

## Fehler eingrenzen

- **02 scheitert** · Festhalten, ob der Menüpunkt fehlt, kein Symbol entsteht oder der Start vom Symbol scheitert.
- **04 scheitert** · Berechtigung, aktiven Worker, Firebase-Projekt und Geräteregistrierung prüfen.
- **04 besteht, 05 scheitert** · Ereignis nach dem Speichern, Empfängerauswahl und Ergebnis des Versanddienstes prüfen.
- **01 scheitert** · Keine privaten Inhalte verwenden. Regeln korrigieren und den Test erneut durchführen.

## Protokoll zum Ergänzen

Für jeden Durchlauf eine Zeile eintragen. Frühere Ergebnisse stehen lassen.

| Datum | Commit | Gerät, System, Browser | Test-ID und Richtung | Ergebnis | Beobachtung und nächster Schritt |
| --- | --- | --- | --- | --- | --- |
| 18.12.2026 | 3952c49 | Firebase-Emulatoren | 01, 04–05 teilweise | bestanden im Emulator | Konto C und Gast abgewiesen. Empfängerwahl und doppelte Aufrufe mit simuliertem Push-Transport geprüft. |
| 18.12.2026 | 9997988 | Firestore Frankfurt, API | 01 teilweise | bestanden | A und B haben geschrieben und beide Nachrichten gelesen. Anonymer Zugriff abgewiesen. Konto C nur lokal geprüft. |
| 18.12.2026 | 9997988 | Chromium und Emulator | Anmeldung | bestanden | Passwortwechsel, optionale dauerhafte Anmeldung und Abmelden geprüft. |
| 18.12.2026 | 59258b3 | Hosting-Emulator, Chromium | Vorbereitung 02–03 | bestanden | Testanmeldung und Installationshilfe laden. Paket mit dem lokalen Build abgeglichen. |
| – | – | iPhone und Android | 01–08 | offen | Nach Veröffentlichung zuerst Anmeldung und Nachrichtenaustausch testen. Push benötigt einen zusätzlichen Versanddienst. |
