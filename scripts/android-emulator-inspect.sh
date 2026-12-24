#!/bin/sh
set -eu

ROOT="${GITHUB_WORKSPACE:-$(pwd)}"
ARTIFACT_DIR="$ROOT/artifacts"
APK="$ROOT/apps/mobile/android/app/build/outputs/apk/release/app-release.apk"
WINDOW="$ARTIFACT_DIR/android-window.xml"
SCREEN="$ARTIFACT_DIR/android-home.png"
UIA_LOG="$ARTIFACT_DIR/android-uiautomator.log"
DUMP_DIAGNOSTICS="$ARTIFACT_DIR/android-uiautomator-diagnostics.txt"
RESULT_JSON="$ARTIFACT_DIR/android-emulator-result.json"

mkdir -p "$ARTIFACT_DIR"

run_deadline() {
  seconds="$1"
  shift
  if command -v gtimeout >/dev/null 2>&1; then
    gtimeout "$seconds" "$@"
  elif command -v timeout >/dev/null 2>&1; then
    timeout --signal=TERM --kill-after=5s "$seconds" "$@"
  elif command -v perl >/dev/null 2>&1; then
    perl -e 'alarm shift; exec @ARGV' "$seconds" "$@"
  else
    "$@"
  fi
}

: > "$UIA_LOG"
: > "$DUMP_DIAGNOSTICS"

log_uia() {
  printf '%s %s\n' "$(date -u +%Y-%m-%dT%H:%M:%SZ)" "$*" >> "$UIA_LOG"
}
write_result() {
  result="$1"
  reason="$2"
  network_ready_value="${network_ready:-0}"
  ui_rendered_value=0
  api_connected_value=0
  if [ -s "$WINDOW" ] && grep -Eiq "Your next favorite piece is waiting|Staff sign-in|PRICE IN STORE|Shop the Look" "$WINDOW"; then
    ui_rendered_value=1
  fi
  if [ -s "$WINDOW" ] && grep -Eiq "API connected" "$WINDOW"; then
    api_connected_value=1
  fi
  {
    printf '{\n'
    printf '  "result": "%s",\n' "$result"
    printf '  "reason": "%s",\n' "$reason"
    printf '  "networkPreflight": %s,\n' "$network_ready_value"
    printf '  "uiRendered": %s,\n' "$ui_rendered_value"
    printf '  "apiConnected": %s\n' "$api_connected_value"
    printf '}\n'
  } > "$RESULT_JSON" 2>/dev/null || true
}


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
    echo "--- target package ---"
    adb shell cmd package path com.laposta.boutique || true
    echo "--- activity state ---"
    adb shell dumpsys activity activities | grep -E "mResumedActivity|mFocusedApp|com\.laposta\.boutique" | tail -n 20 || true
    echo "--- window state ---"
    adb shell dumpsys window windows | grep -E "mCurrentFocus|mFocusedApp|com\.laposta\.boutique" | tail -n 20 || true
    echo "--- package list probe ---"
    adb shell cmd package list packages | grep -E "com\.laposta\.boutique|android" | head -n 20 || true
    echo "--- UIAutomator log ---"
    cat "$UIA_LOG" || true
    echo "--- UIAutomator diagnostics ---"
    cat "$DUMP_DIAGNOSTICS" || true
    echo "--- window file ---"
    if [ -s "$WINDOW" ]; then
      head -c 4000 "$WINDOW" || true
    else
      echo "No usable UI hierarchy file was pulled."
    fi
  } > artifacts/android-emulator-diagnostics.txt 2>&1 || true
  adb logcat -d -t 500 > artifacts/android-logcat.txt 2>&1 || true
}

finish() {
  status="$?"
  trap - EXIT
  # Preserve a screenshot even when UIAutomator cannot produce a hierarchy.
  run_deadline 30 adb exec-out screencap -p > "$SCREEN" 2>>"$UIA_LOG" || true
  if [ "$status" -eq 0 ]; then
    write_result "passed" "canonical staging API-connected marker verified"
  elif [ "${network_ready:-0}" -ne 1 ]; then
    write_result "inconclusive_network" "Android emulator could not resolve the canonical staging host"
  elif [ "${dumped:-0}" -ne 1 ]; then
    write_result "emulator_or_ui_capture_failed" "Android emulator did not produce a usable La Posta UI hierarchy"
  else
    write_result "app_or_api_validation_failed" "La Posta UI rendered but the API-connected contract was not satisfied"
  fi
  if [ "$status" -ne 0 ]; then
    diagnose "$status"
  fi
  exit "$status"
}
trap finish EXIT

run_deadline 60 adb wait-for-device

# Hosted API 35 images can spend minutes in Play Protect/package-integrity verification
# and then surface a system ANR dialog. This emulator is ephemeral and staging-only;
# disable those checks so the device milestone measures La Posta rather than image health.
for verifier_setting in package_verifier_enable verifier_verify_adb_installs anr_show_background; do
  run_deadline 20 adb shell settings put global "$verifier_setting" 0 >/dev/null 2>&1 || true
done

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

# The hosted API 35 Google APIs image can crash its Bluetooth system app and
# leave a Bluetooth error dialog over the launcher. Bluetooth is not part of
# La Posta's staging contract, so disable Bluetooth and its optional system
# packages on this ephemeral emulator before installing the app. Failure is
# non-fatal because some images do not expose a package to the shell user.
run_deadline 20 adb shell svc bluetooth disable >/dev/null 2>&1 || true
for optional_package in com.android.bluetooth com.google.android.bluetooth com.google.android.apps.wellbeing; do
  optional_disable="$(run_deadline 20 adb shell pm disable-user --user 0 "$optional_package" 2>&1 || true)"
  log_uia "Optional system-package preflight $optional_package: $optional_disable"
  run_deadline 20 adb shell am force-stop "$optional_package" >/dev/null 2>&1 || true
done

# The hosted image may inherit a Private DNS mode that cannot resolve through
# the ephemeral Netsim network. This is scoped to the disposable emulator only.
run_deadline 20 adb shell settings put global private_dns_mode off >/dev/null 2>&1 || true
run_deadline 20 adb shell settings delete global private_dns_specifier >/dev/null 2>&1 || true

# Prove the hosted emulator has DNS/network access to the canonical staging host
# before treating a later app-level fetch failure as an API defect. This is a
# bounded diagnostic only; the strict UI marker below remains the pass condition.
NETWORK_PREFLIGHT="$ARTIFACT_DIR/android-network-preflight.txt"
STAGING_HOST="la-posta-boutique-staging.vercel.app"
network_attempt=1
network_ready=0
: > "$NETWORK_PREFLIGHT"
while [ "$network_attempt" -le 12 ]; do
  {
    echo "attempt=$network_attempt timestamp_utc=$(date -u +%Y-%m-%dT%H:%M:%SZ)"
    echo "--- dns properties ---"
    adb shell getprop net.dns1 || true
    adb shell getprop net.dns2 || true
    echo "--- connectivity summary ---"
    adb shell dumpsys connectivity | grep -E "VALIDATED|NetworkAgentInfo|WIFI|TRANSPORT" | head -n 30 || true
    echo "--- ping $STAGING_HOST ---"
  } >> "$NETWORK_PREFLIGHT" 2>&1
  if run_deadline 20 adb shell ping -c 1 -W 2 "$STAGING_HOST" >> "$NETWORK_PREFLIGHT" 2>&1; then
    network_ready=1
    log_uia "Android emulator DNS/network preflight passed on attempt $network_attempt"
    break
  fi
  log_uia "Android emulator DNS/network preflight not ready on attempt $network_attempt"
  sleep 5
  network_attempt=$((network_attempt + 1))
done
if [ "$network_ready" -ne 1 ]; then
  log_uia "Android emulator DNS/network preflight did not pass; continuing so UI evidence records the strict failure"
fi

install_apk() {
  install_path="/data/local/tmp/la-posta-staging-release.apk"
  if run_deadline 300 adb push "$APK" "$install_path" &&
     run_deadline 600 adb shell pm install -r --user 0 --skip-verification "$install_path"; then
    log_uia "Installed APK via pm --skip-verification"
    return 0
  fi
  log_uia "pm --skip-verification install failed; falling back to adb install"
  run_deadline 600 adb install -r --no-incremental "$APK"
}

install_attempt=1
installed=0
install_settling=0
while [ "$install_attempt" -le 8 ]; do
  if install_apk; then
    installed=1
    break
  fi

  # On the hosted macOS image, adb can time out after package installation has
  # already completed. Treat a package-service hit as success so we can launch
  # and inspect the installed app instead of reinstalling the same APK forever.
  installed_path="$(run_deadline 20 adb shell cmd package path com.laposta.boutique 2>/dev/null || true)"
  case "$installed_path" in
    package:*)
      log_uia "adb install timed out but com.laposta.boutique is installed; waiting for package installation to settle"
      installed=1
      install_settling=1
      break
      ;;
  esac

  adb reconnect offline || true
  sleep 15
  install_attempt=$((install_attempt + 1))
done
test "$installed" -eq 1

# If adb timed out after package registration, Android may still hold the
# package frozen while dex/install work completes. Do not launch into that race.
if [ "$install_settling" -eq 1 ]; then
  log_uia "Waiting 45 seconds for the timed-out Android package install to settle"
  sleep 45
fi

sleep 15
launch_attempt=1
launched=0
while [ "$launch_attempt" -le 8 ]; do
  if run_deadline 30 adb shell am force-stop com.laposta.boutique && run_deadline 60 adb shell am start -W -n com.laposta.boutique/.MainActivity; then
    launched=1
    break
  fi
  adb reconnect offline || true
  sleep 10
  launch_attempt=$((launch_attempt + 1))
done
test "$launched" -eq 1

sleep 30

dismiss_system_dialog() {
  dialog_file="/tmp/la-posta-system-dialog.xml"
  if run_deadline 25 adb shell uiautomator dump --compressed /sdcard/la-posta-system-dialog.xml >"$dialog_file" 2>&1 &&
     run_deadline 25 adb pull /sdcard/la-posta-system-dialog.xml "$dialog_file" >>"$UIA_LOG" 2>&1 &&
     grep -Eiq "Process system isn't responding|System UI isn't responding|Settings isn't responding|Settings keeps stopping" "$dialog_file"; then
    log_uia "Android system dialog detected; tapping Wait and relaunching La Posta"
    run_deadline 15 adb shell input tap 540 1363 >/dev/null 2>&1 || true
    sleep 5
    run_deadline 30 adb shell am force-stop com.laposta.boutique || true
    run_deadline 60 adb shell am start -W -n com.laposta.boutique/.MainActivity >>"$UIA_LOG" 2>&1 || true
    sleep 10
  fi
}

capture_launch_diagnostics() {
  {
    echo "timestamp_utc=$(date -u +%Y-%m-%dT%H:%M:%SZ)"
    echo "--- pid ---"
    adb shell pidof com.laposta.boutique || true
    echo "--- package ---"
    adb shell dumpsys package com.laposta.boutique | grep -E "versionName|versionCode|MainActivity|MAIN|LAUNCHER" | head -n 80 || true
    echo "--- activity ---"
    adb shell dumpsys activity activities | grep -E "mResumedActivity|mFocusedApp|com\\.laposta\\.boutique|nexuslauncher" | tail -n 40 || true
    echo "--- logcat launch tail ---"
    adb logcat -d -b all -v threadtime -t 1500 2>/dev/null | grep -E "com\\.laposta\\.boutique|AndroidRuntime|FATAL EXCEPTION|ReactNative|SoLoader|JSApplication|Unable to start activity|UnsatisfiedLink|ClassNotFound" | tail -n 240 || true
  } > artifacts/android-launch-runtime.txt 2>&1 || true
}

dismiss_system_dialog
capture_launch_diagnostics

dump_attempt=1
dumped=0
while [ "$dump_attempt" -le 18 ]; do
  state="$(adb get-state 2>/dev/null | tr -d '\r' || true)"
  log_uia "attempt=$dump_attempt adb_state=$state"
  if [ "$state" = "device" ]; then
    attempt_log="/tmp/la-posta-uiautomator-$dump_attempt.log"
    if run_deadline 25 adb shell uiautomator dump --compressed /sdcard/window.xml >"$attempt_log" 2>&1; then
      cat "$attempt_log" >> "$UIA_LOG"
      if run_deadline 25 adb pull /sdcard/window.xml "$WINDOW" >>"$UIA_LOG" 2>&1; then
        if grep -Eiq "Your next favorite piece is waiting|Staff sign-in|PRICE IN STORE|Shop the Look" "$WINDOW" && ! grep -Eiq "DevLauncherMainScreen|Development servers|Start a local development server" "$WINDOW"; then
          dumped=1
          break
        fi
        if grep -Eiq "Process system isn't responding|System UI isn't responding|Settings isn't responding|Settings keeps stopping" "$WINDOW"; then
          dismiss_system_dialog
          capture_launch_diagnostics
        elif [ "$dump_attempt" -le 3 ] && grep -Eq 'package="com\\.google\\.android\\.apps\\.nexuslauncher"' "$WINDOW"; then
          log_uia "attempt=$dump_attempt launcher is foreground; bounded force-stop/relaunch of La Posta"
          run_deadline 30 adb shell am force-stop com.laposta.boutique >>"$UIA_LOG" 2>&1 || true
          run_deadline 60 adb shell am start -W -n com.laposta.boutique/.MainActivity >>"$UIA_LOG" 2>&1 || true
          sleep 15
          capture_launch_diagnostics
        fi
        log_uia "attempt=$dump_attempt hierarchy pulled but did not contain a La Posta marker"
        head -c 4000 "$WINDOW" >> "$DUMP_DIAGNOSTICS" 2>/dev/null || true
        printf '\n' >> "$DUMP_DIAGNOSTICS"
      else
        log_uia "attempt=$dump_attempt adb pull failed"
      fi
    else
      cat "$attempt_log" >> "$UIA_LOG"
      log_uia "attempt=$dump_attempt uiautomator dump failed"
    fi
  else
    log_uia "attempt=$dump_attempt device was not online"
  fi
  run_deadline 15 adb shell dumpsys activity activities >>"$DUMP_DIAGNOSTICS" 2>&1 || true
  run_deadline 15 adb shell dumpsys window windows >>"$DUMP_DIAGNOSTICS" 2>&1 || true
  run_deadline 15 adb reconnect offline >>"$UIA_LOG" 2>&1 || true
  sleep 10
  dump_attempt=$((dump_attempt + 1))
done
test "$dumped" -eq 1

# A visible La Posta screen is not enough: the hosted-device milestone must
# prove that this installed build reached the canonical staging API.
if ! grep -Eiq "API connected" "$WINDOW"; then
  log_uia "La Posta screen found, but the API-connected marker is missing"
  exit 1
fi
if grep -Eiq "Seed preview|API unreachable|showing the approved seed catalog|Network request failed" "$WINDOW"; then
  log_uia "Seed fallback or API-unreachable marker found in the final UI hierarchy"
  exit 1
fi
log_uia "Canonical staging API-connected marker verified"
