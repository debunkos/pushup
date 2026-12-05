// Ergänzt nach 'npx cap add android' die nötigen Berechtigungen im AndroidManifest.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
const f = "android/app/src/main/AndroidManifest.xml";
let x = readFileSync(f, "utf8");
if (!x.includes('xmlns:tools=')) x = x.replace("<manifest ", '<manifest xmlns:tools="http://schemas.android.com/tools" ');
const perms = [
  '<uses-permission android:name="android.permission.CAMERA" />',
  '<uses-feature android:name="android.hardware.camera.front" android:required="false" />',
  '<uses-permission android:name="android.permission.VIBRATE" />',
  '<uses-permission android:name="android.permission.WAKE_LOCK" />',
  '<uses-permission android:name="android.permission.POST_NOTIFICATIONS" />',
  '<uses-permission android:name="android.permission.BLUETOOTH" android:maxSdkVersion="30" />',
  '<uses-permission android:name="android.permission.BLUETOOTH_ADMIN" android:maxSdkVersion="30" />',
  '<uses-permission android:name="android.permission.ACCESS_COARSE_LOCATION" android:maxSdkVersion="30" />',
  '<uses-permission android:name="android.permission.ACCESS_FINE_LOCATION" android:maxSdkVersion="30" />',
  '<uses-permission android:name="android.permission.BLUETOOTH_SCAN" android:usesPermissionFlags="neverForLocation" tools:targetApi="s" />',
  '<uses-permission android:name="android.permission.BLUETOOTH_CONNECT" />',
  '<uses-feature android:name="android.hardware.bluetooth_le" android:required="false" />'
];
const add = perms.filter(p => !x.includes(p.match(/name="([^"]+)"/)[1] + '"'));
x = x.replace("</manifest>", add.map(p => "    " + p).join("\n") + "\n</manifest>");
x = x.replace(/<activity(?![^>]*screenOrientation)/, '<activity android:screenOrientation="portrait"');
writeFileSync(f, x);
console.log("AndroidManifest ergänzt: " + add.length + " Einträge.");

// Eigenes Plugin für den Näherungssensor einbauen
const pkg = JSON.parse(readFileSync("capacitor.config.json", "utf8")).appId;
const dir = "android/app/src/main/java/" + pkg.replace(/\./g, "/");
mkdirSync(dir, { recursive: true });
for (const n of ["ProximityPlugin.java", "MainActivity.java"])
  writeFileSync(dir + "/" + n, readFileSync("native/android/" + n, "utf8").replace("__PKG__", pkg));
console.log("Näherungssensor-Plugin eingebaut: " + dir);
