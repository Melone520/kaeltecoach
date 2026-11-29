# KälteCoach

Lern-App (installierbare Web-App) für Mechatroniker/-innen für Kältetechnik – Deutsch/Englisch, läuft offline, speichert nur lokal auf dem Gerät.

## Starten
```
python3 -m http.server 8000
```
Dann `http://localhost:8000` öffnen. Im Browser „Zum Startbildschirm hinzufügen“ installiert die App.

## Inhalt
- 225 Fragen zu allen 17 Lernfeldern + 24 WiSo-Fragen, 92 Begriffe, 21 Rechentrainer – jede Aussage mit Quelle (Prüfdatum in `content.js`, `KC.CHECKED`)
- Lektionen: LF 1 ausführlich, LF 2–17 als Kapitel mit Merkkarten und Kapitel-Check
- Wissen: Übersicht, Lernfeld-Seiten mit animierten Illustrationen, Suche, Formelsammlung, geprüfte Videos & Links
- Prüfung Teil 1: Probeprüfung (30 Fragen/60 Min., 100-Punkte-Schlüssel), Fachgespräch-Training, Fehlerkiste, Lernzettel-PDF (`lernzettel-gp1.pdf`)
- Termine mit Live-Countdown, eigene Materialien → Lernkarten (regelbasiert, ohne KI)
- 11 Spiele, Tages-Truhe, Tagesquests, Spieler-Level und Ränge, Abzeichen, Eis-Effekte, optionale Töne/Vibration
- Sicherung als Datei (Profil → Sicherung)

## Dateien
- `index.html` – Aufbau und Gestaltung
- `content.js` – Quellen, Lernfelder, LF-1-Einheiten, Begriffe
- `content2.js` – Fragenbank, Begriffe, Sortierspiele, Rechentrainer, Lektionskapitel, Videos, WiSo
- `app.js` – App-Logik
- `sw.js`, `manifest.webmanifest`, Icons – Offline/Installation

## Hinweise
Keine offiziellen Prüfungsaufgaben. Kälti ist ein Demo-Platzhalter ohne KI. Rechtsstand und Termine sind zeitabhängig.
