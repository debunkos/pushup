// Wird nur in der Android-App geladen (npm run build -> www/native.js).
// Stellt die nativen Capacitor-Plugins für app.js als window.Native bereit.
import { Capacitor, registerPlugin } from "@capacitor/core";
import { BleClient } from "@capacitor-community/bluetooth-le";
import { TextToSpeech } from "@capacitor-community/text-to-speech";
import { KeepAwake } from "@capacitor-community/keep-awake";
import { LocalNotifications } from "@capacitor/local-notifications";
import { Filesystem } from "@capacitor/filesystem";
import { Share } from "@capacitor/share";
import { App as CapApp } from "@capacitor/app";
import { Preferences } from "@capacitor/preferences";
const Proximity = registerPlugin("Proximity");
window.Native = { Proximity, Capacitor, BleClient, TextToSpeech, KeepAwake, LocalNotifications, Filesystem, Share, CapApp, Preferences };
