// Kopiert MediaPipe (Gesichtserkennung) lokal nach www/vendor, damit die App offline arbeitet.
import { cpSync, mkdirSync, existsSync, writeFileSync } from "node:fs";
const src = "node_modules/@mediapipe/tasks-vision", out = "www/vendor/mediapipe";
const MODEL = "https://storage.googleapis.com/mediapipe-models/face_detector/blaze_face_short_range/float16/1/blaze_face_short_range.tflite";
if (!existsSync(src)) { console.error("Bitte zuerst 'npm install' ausführen."); process.exit(1); }
mkdirSync(out, { recursive: true });
cpSync(src + "/vision_bundle.mjs", out + "/vision_bundle.mjs");
cpSync(src + "/wasm", out + "/wasm", { recursive: true });
const r = await fetch(MODEL);
if (!r.ok) { console.error("Modell-Download fehlgeschlagen: " + r.status); process.exit(1); }
writeFileSync(out + "/blaze_face_short_range.tflite", Buffer.from(await r.arrayBuffer()));
console.log("MediaPipe nach " + out + " kopiert.");
