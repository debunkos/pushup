# Pushup 2.2: Web, installierbare Web-App und Android-APK

Alle drei Varianten nutzen denselben Code im Ordner `www/`.

| Variante | Was tun |
|---|---|
| **Einzeldatei** | `Pushup.html` direkt im Browser öffnen (Chrome/Edge empfohlen). |
| **Web-App (PWA)** | Inhalt von `www/` auf einen HTTPS-Webspace laden, z. B. GitHub Pages, dann im Handy-Browser „App installieren“. |
| **Android-APK** | Schritte unten. In der APK laufen Pulssensor, Sprachtrainer, Erinnerungen und Bildschirm-an über native Android-Funktionen. |

## APK über GitHub bauen (ohne eigene Installation)

1. Auf github.com anmelden und oben rechts **+ › New repository** wählen. Name z. B. `pushup`, **Private** ist möglich, ohne README anlegen, dann **Create repository**.
2. Auf der leeren Repository-Seite auf **uploading an existing file** klicken.
3. Den **Inhalt** des Ordners `pushup-app` (nicht den Ordner selbst) ins Browserfenster ziehen, inklusive der Ordner `.github`, `assets`, `native`, `scripts`, `signing` und `www`. Unten **Commit changes** klicken.
   - Falls der Ordner `.github` beim Hochladen fehlt: Im Repository **Add file › Create new file** wählen, als Namen `.github/workflows/build-apk.yml` eintippen und den Inhalt der Datei `build-apk.yml` hineinkopieren.
   - Der Ordner `.github` ist auf manchen Computern versteckt. Unter Windows im Explorer **Ansicht › Einblenden › Ausgeblendete Elemente** aktivieren, auf dem Mac im Finder **Cmd + Shift + .** drücken.
4. Der Build startet automatisch. Unter dem Reiter **Actions** siehst du den Fortschritt, er dauert etwa 5 bis 10 Minuten.
5. Danach liegt die APK rechts unter **Releases › Pushup (aktuellste APK) › Pushup.apk**. Diese Seite am besten direkt auf dem Handy öffnen und installieren.

Bei jeder späteren Änderung an den Dateien baut GitHub automatisch eine neue APK. Dank des festen Schlüssels in `signing/` lässt sie sich über die alte installieren, deine Daten bleiben erhalten.
Der Schlüssel ist ein reiner Testschlüssel. Für den Play Store brauchst du einen eigenen, geheim gehaltenen Schlüssel.

## APK auf dem eigenen Computer bauen

**Einmalig installieren:**
- Node.js 20 oder neuer (nodejs.org)
- Android Studio (bringt Java und das Android SDK mit). Einmal öffnen und den Einrichtungsassistenten durchlaufen lassen.

**Im Projektordner (Eingabeaufforderung oder Terminal):**

```
npm install
npm run setup     # nur beim ersten Mal: MediaPipe holen, Android-Projekt anlegen, Berechtigungen, Icons
npm run apk       # baut die APK
```

Die APK liegt danach in `android/app/build/outputs/apk/debug/app-debug.apk`.
Kopiere sie aufs Handy und installiere sie. Dafür muss „Installation aus unbekannten Quellen“ für den Dateimanager erlaubt sein.

Nach Änderungen an `www/` genügt wieder `npm run apk`.
`npm run open` öffnet das Projekt in Android Studio, z. B. zum Testen direkt auf dem per USB verbundenen Handy.

**Für den Play Store:** In Android Studio unter *Build › Generate Signed App Bundle* eine signierte `.aab` erstellen.

## Aufbau

- `www/index.html`, `www/app.css`, `www/app.js`: die App
- `native/plugins.js`: bindet die Android-Plugins ein (Bluetooth LE, Sprachausgabe, Benachrichtigungen, Bildschirm-an, Dateien, Teilen). `npm run build` erzeugt daraus `www/native.js`.
- `scripts/`: Hilfsskripte für MediaPipe, Berechtigungen, APK und Einzeldatei (`npm run single`)
- `assets/`: Quellbilder für App-Icon und Startbildschirm
- `.github/workflows/build-apk.yml`: automatischer APK-Build auf GitHub
- `signing/`: fester Testschlüssel, damit Updates sich über die alte Version installieren lassen

## Hinweise

- **Gesichtserkennung:** Das Modell (MediaPipe BlazeFace) wird mit `npm run vendor` in die App gepackt und läuft offline. Im Browser ohne diese Dateien lädt es beim ersten Kamera-Start aus dem Internet (ca. 10 MB). Ohne erkanntes Gesicht zählt die App automatisch per Bildvergleich weiter.
- **Pulssensor in der APK:** Android fragt beim ersten Verbinden nach der Berechtigung „Geräte in der Nähe“.
- **Daten übernehmen:** Verlauf in der alten Version unter Verlauf › Export sichern und in der APK unter Verlauf › Import laden.
