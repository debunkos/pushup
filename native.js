import {Capacitor} from '@capacitor/core';
import {Preferences} from '@capacitor/preferences';
import {App as CapApp} from '@capacitor/app';
import {Filesystem} from '@capacitor/filesystem';
import {Share} from '@capacitor/share';
import {LocalNotifications} from '@capacitor/local-notifications';
import {KeepAwake} from '@capacitor-community/keep-awake';
import {TextToSpeech} from '@capacitor-community/text-to-speech';
import {BleClient} from '@capacitor-community/bluetooth-le';

window.Native = {Capacitor, Preferences, CapApp, Filesystem, Share, LocalNotifications, KeepAwake, TextToSpeech, BleClient};
