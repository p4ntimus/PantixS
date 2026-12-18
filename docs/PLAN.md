# Projektplan und Kosten

[Übersicht](../README.md) · [Technik](TECHNIK.md) · [Tests](TESTS.md)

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
- **Empfehlung** · Die Fehler zunächst im bestehenden JavaScript- und Firebase-Aufbau isolieren. Ein Wechsel zu React, TypeScript oder Supabase lässt sich danach anhand von Aufwand, Kosten und Ergebnis beurteilen.
- **Offen** · Umgang mit alten Verläufen, Anmeldeverfahren, Ende-zu-Ende-Verschlüsselung und Finanzierung. Vor einer Migration klären, wie die Beteiligten alte Daten behalten oder löschen können.

## Kosten vor dem Ausbau messen

Ziel für den Prototyp sind 0 € zusätzliche laufende Kosten. Ob das gelingt, hängt von den aktiven Tarifen und dem Versanddienst ab. Aktuelle Rechnungen und Kontingente wurden nicht geprüft.

| Messwert pro Monat | Wofür er gebraucht wird |
| --- | --- |
| Aktive Konten, gesendete Nachrichten und gelesene Datensätze | Kosten für Verlauf, Echtzeitabfragen und erneutes Laden |
| Ausgeführte Versandfunktionen und Wiederholungen | Aufwand pro tatsächlich zugestellter Nachricht |
| Gespeicherte Medien und übertragene GB | Entscheidung über Größenlimits und Aufbewahrung |
| Hosting und weitere feste Gebühren | Monatliche Grundkosten |

Vor einem kostenpflichtigen Schritt Tarif, Ausgabenlimit und Warnschwelle festlegen. Pro aktivem Konto die Gesamtkosten durch die Zahl aktiver Konten teilen. Für eine spätere Finanzierung zuerst freiwillige Designs oder zusätzlichen Speicher prüfen. Preise und Zahlungsbereitschaft sind offen. Keine privaten Nachrichteninhalte für diese Messung erfassen.
