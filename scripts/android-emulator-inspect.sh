#!/bin/sh
set -eu

APK="apps/mobile/android/app/build/outputs/apk/debug/app-debug.apk"
WINDOW="artifacts/android-window.xml"
SCREEN="artifacts/android-home.png"

adb wait-for-device

ready_attempt=1
while [ "$ready_attempt" -le 30 ]; do
  if adb shell pm path android >/dev/null 2>&1; then
    break
  fi
  sleep 5
  ready_attempt=$((ready_attempt + 1))
done
test "$ready_attempt" -le 30

install_attempt=1
installed=0
while [ "$install_attempt" -le 12 ]; do
  if adb install -r "$APK"; then
    installed=1
    break
  fi
  adb reconnect || true
  sleep 10
  install_attempt=$((install_attempt + 1))
done
test "$installed" -eq 1

# Software-emulated Android can report boot complete before the activity/package
# services are responsive. Let them settle, then start the known launcher activity
# directly instead of relying on monkey's diagnostic services.
sleep 20
launch_attempt=1
launched=0
while [ "$launch_attempt" -le 8 ]; do
  if adb shell am force-stop com.laposta.boutique && adb shell am start -W -n com.laposta.boutique/.MainActivity; then
    launched=1
    break
  fi
  adb reconnect || true
  sleep 15
  launch_attempt=$((launch_attempt + 1))
done
test "$launched" -eq 1

sleep 15

dump_attempt=1
dumped=0
while [ "$dump_attempt" -le 12 ]; do
  if adb shell uiautomator dump --compressed /sdcard/window.xml >/tmp/la-posta-uiautomator.log 2>&1; then
    if adb pull /sdcard/window.xml "$WINDOW" >/dev/null 2>&1 && grep -q "La Posta" "$WINDOW"; then
      dumped=1
      break
    fi
  fi
  adb reconnect || true
  sleep 15
  dump_attempt=$((dump_attempt + 1))
done
test "$dumped" -eq 1

adb exec-out screencap -p > "$SCREEN"
