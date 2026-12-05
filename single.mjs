// Baut aus www/ eine einzelne HTML-Datei (Pushup.html) zum direkten Öffnen.
import { readFileSync, writeFileSync } from "node:fs";
let h = readFileSync("www/index.html", "utf8");
h = h.replace('<link rel="manifest" href="manifest.webmanifest">\n', "")
     .replace(/<!--native-->[\s\S]*?<!--\/native-->\n/, "")
     .replace('<link rel="stylesheet" href="app.css">', () => "<style>\n" + readFileSync("www/app.css", "utf8") + "</style>")
     .replace('<script src="app.js"></script>', () => "<script>\n" + readFileSync("www/app.js", "utf8") + "</script>");
writeFileSync("Pushup.html", h);
console.log("Pushup.html erstellt.");
