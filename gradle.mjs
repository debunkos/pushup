// Baut die Debug-APK: android/app/build/outputs/apk/debug/app-debug.apk
import { spawnSync } from "node:child_process";
const win = process.platform === "win32";
const r = spawnSync(win ? "gradlew.bat" : "./gradlew", ["assembleDebug"], { cwd: "android", stdio: "inherit", shell: win });
if (r.status === 0) console.log("\nFertig: android/app/build/outputs/apk/debug/app-debug.apk");
process.exit(r.status ?? 1);
