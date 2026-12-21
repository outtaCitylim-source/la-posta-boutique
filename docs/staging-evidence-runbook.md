# La Posta staging evidence runbook

This runbook is for the staging-only pilot gate. It does not authorize production writes, live card payments, Apple App Store submission, or Google Play submission.

## Before starting

- Branch: codex/staging-native-rebased
- API target: https://la-posta-boutique-staging.vercel.app
- Required repository secrets: STAGING_OWNER_ID and STAGING_OWNER_PIN
- Do not put either secret in chat, source files, logs, or artifacts.
- The user must intentionally enter the exact workflow input YES for each write workflow.

## Cash/check and void evidence

1. Open the [Staging write evidence workflow](https://github.com/outtaCitylim-source/la-posta-boutique/actions/workflows/staging-write-evidence.yml).
2. Choose Run workflow.
3. Select branch codex/staging-native-rebased.
4. Enter YES in the confirmation field.
5. Start the workflow.
6. Retain the sanitized artifact named staging-write-evidence-<run-id>.

The verifier is restricted to the canonical staging URL. It exercises synthetic cash/check receipt behavior and immediately voids the synthetic records. A successful run must show the expected sale math, duplicate/idempotency behavior, check pending state, refund/void behavior, and a clean post-run staging invariant.

## Product-photo evidence

1. Open the [Staging photo evidence workflow](https://github.com/outtaCitylim-source/la-posta-boutique/actions/workflows/staging-photo-evidence.yml).
2. Choose Run workflow.
3. Select branch codex/staging-native-rebased.
4. Enter YES in the confirmation field.
5. Start the workflow.
6. Retain the sanitized artifact named staging-photo-evidence-<run-id>.

A successful run must prove that a synthetic photo can be written, reloaded, verified, and restored exactly.

## Evidence review

Record the workflow URL, run ID, commit SHA, artifact URL, conclusion, and sanitized verifier output in the release evidence index. The workflow artifact is backend persistence evidence; it does not replace physical camera evidence on an iPhone, iPad, Android device, or Mac browser.

## Current open gates

- Physical Android install and screenshots
- Apple-signed iPhone/iPad development build
- iPhone/iPad/Mac evidence
- Successful synthetic cash/check/refund/void/closeout workflow
- Successful product-photo persistence workflow
- Dana's business-data and usability pilot
- Separate authorized card-provider test matrix
- Store metadata and submission approval
