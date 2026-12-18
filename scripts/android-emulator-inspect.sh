#!/bin/sh
set -eu

APK="apps/mobile/android/app/build/outputs/apk/release/app-release.apk"
WINDOW="artifacts/android-window.xml"
SCREEN="artifacts/android-home.png"

diagnose() {
  status="$1"
  {
    echo "helper_exit_status=$status"
    echo "timestamp_utc=$(date -u +%Y-%m-%dT%H:%M:%SZ)"
    echo "--- adb get-state ---"
    adb get-state || true
    echo "--- boot properties ---"
    adb shell getprop sys.boot_completed || true
    adb shell getprop dev.bootcomplete || true
    echo "--- package service ---"
    adb shell cmd package path android || true
    echo "--- package list probe ---"
    adb shell cmd package list packages | head -n 20 || true
  } > artifacts/android-emulator-diagnostics.txt 2>&1 || true
  adb logcat -d -t 500 > artifacts/android-logcat.txt 2>&1 || true
}

finish() {
  status="$?"
  trap - EXIT
  if [ "$status" -ne 0 ]; then
    diagnose "$status"
  fi
  exit "$status"
}
trap finish EXIT

adb wait-for-device

# Boot-complete alone is not enough on software-emulated or cold-started images.
# Wait until Android's package service answers a real query before installing.
framework_attempt=1
framework_ready=0
while [ "$framework_attempt" -le 60 ]; do
  boot_completed="$(adb shell getprop sys.boot_completed 2>/dev/null | tr -d '\r' || true)"
  dev_boot_completed="$(adb shell getprop dev.bootcomplete 2>/dev/null | tr -d '\r' || true)"
  package_path="$(adb shell cmd package path android 2>/dev/null | head -n 1 || true)"
  if [ "$boot_completed" = "1" ] && [ "$dev_boot_completed" = "1" ] && printf '%s' "$package_path" | grep -q '^package:'; then
    framework_ready=1
    break
  fi
  sleep 5
  framework_attempt=$((framework_attempt + 1))
done
test "$framework_ready" -eq 1

install_attempt=1
installed=0
while [ "$install_attempt" -le 8 ]; do
  if adb install -r "$APK"; then
    installed=1
    break
  fi
  adb reconnect || true
  sleep 15
  install_attempt=$((install_attempt + 1))
done
test "$installed" -eq 1

sleep 15
launch_attempt=1
launched=0
while [ "$launch_attempt" -le 8 ]; do
  if adb shell am force-stop com.laposta.boutique && adb shell am start -W -n com.laposta.boutique/.MainActivity; then
    launched=1
    break
  fi
  adb reconnect || true
  sleep 10
  launch_attempt=$((launch_attempt + 1))
done
test "$launched" -eq 1

sleep 30

dump_attempt=1
dumped=0
while [ "$dump_attempt" -le 18 ]; do
  if adb shell uiautomator dump --compressed /sdcard/window.xml >/tmp/la-posta-uiautomator.log 2>&1; then
    if adb pull /sdcard/window.xml "$WINDOW" >/dev/null 2>&1 && grep -q "La Posta" "$WINDOW"; then
      dumped=1
      break
    fi
  fi
  adb reconnect || true
  sleep 10
  dump_attempt=$((dump_attempt + 1))
done
test "$dumped" -eq 1

adb exec-out screencap -p > "$SCREEN"
