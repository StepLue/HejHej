# Hej hej! – Schwedisch lernen

Web-App (PWA) zum Schwedischlernen nach GER-Stufen A1 und A2.
Läuft ohne Build-Schritt direkt über GitHub Pages, offline-fähig.

## Installation über GitHub Pages
1. Neues Repository anlegen, z. B. `hejhej`.
2. Den Inhalt dieser ZIP (nicht den Ordner selbst) ins Repository hochladen.
3. Settings → Pages → Branch `main`, Ordner `/ (root)` → Save.
4. Auf dem Android-Handy die Seite in Chrome öffnen → Menü ⋮ → „Zum Startbildschirm hinzufügen“ / „App installieren“.

## Schwedische Stimme (wichtig)
Android-Einstellungen → System → Sprachen → Sprachausgabe → Google Sprachausgabe ⚙︎ →
Sprachdaten installieren → **Schwedisch**.

## Updates
Neue Dateien hochladen und in `sw.js` die `VERSION` erhöhen (und `APP_VERSION` in `js/app.js`).
Der Fortschritt bleibt erhalten (liegt im Browser-Speicher des Geräts).

## Aufbau
- `index.html` – Grundgerüst
- `css/style.css` – Design
- `js/app.js` – App-Logik (Lektionen, Karteikasten, Statistik)
- `js/lektionen.js` – Lerninhalte (neue Lektionen werden hier ergänzt)
- `sw.js`, `manifest.webmanifest`, `icons/` – PWA

Version 1.4.0: Stufe A1 komplett, Vokabeltrainer, Bereich „Üben“ (Aussprache, Grammatik, Sätze bauen, Hören & Diktat, Dialoge, Kultur), A2 als Vorschau.
