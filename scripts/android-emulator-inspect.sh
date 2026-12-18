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

launch_attempt=1
launched=0
while [ "$launch_attempt" -le 6 ]; do
  if adb shell am force-stop com.laposta.boutique && adb shell monkey -p com.laposta.boutique 1; then
    launched=1
    break
  fi
  adb reconnect || true
  sleep 10
  launch_attempt=$((launch_attempt + 1))
done
test "$launched" -eq 1

sleep 8

dump_attempt=1
dumped=0
while [ "$dump_attempt" -le 6 ]; do
  if adb shell uiautomator dump /sdcard/window.xml; then
    dumped=1
    break
  fi
  adb reconnect || true
  sleep 10
  dump_attempt=$((dump_attempt + 1))
done
test "$dumped" -eq 1

adb pull /sdcard/window.xml "$WINDOW"
adb exec-out screencap -p > "$SCREEN"
grep -q "La Posta" "$WINDOW"
