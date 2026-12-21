# La Posta Physical Device Test Record

Use one copy of this record per device or browser surface. This is a staging-only evidence template. Do not enter a production PIN, real customer information, real payment information, database URLs, access tokens, certificates, private keys, or unredacted personal data.

## Record identity

- Test record ID:
- Tester:
- Date/time with timezone:
- Surface: iPhone / iPad / Android / Mac browser
- Device model:
- OS version:
- App build ID or APK/IPA identifier:
- Git branch: `codex/staging-native-rebased`
- Git commit:
- API base URL: `https://la-posta-boutique-staging.vercel.app`
- CI/workflow URL:
- Artifact URL:
- Evidence folder or sanitized attachment location:

## Safety confirmation

- [ ] This was staging only.
- [ ] Synthetic test account and synthetic data only.
- [ ] No production PIN, real customer data, real card data, or provider credential was used.
- [ ] No secret, token, database URL, UDID, certificate, private key, or PIN appears in the evidence.
- [ ] No App Store or Google Play submission occurred.
- [ ] Staging was returned to the approved invariant state after testing.

## Test results

Use **PASS**, **FAIL**, or **NOT RUN**. Include a screenshot filename or sanitized receipt ID where one exists.

| Area | Result | Evidence / receipt ID | Notes |
|---|---|---|---|
| Install and clean launch | NOT RUN |  |  |
| STAGING / Development label visible | NOT RUN |  |  |
| Canonical staging API target confirmed | NOT RUN |  |  |
| Synthetic staff sign-in | NOT RUN |  |  |
| Wrong PIN refused | NOT RUN |  |  |
| Session survives app restart | NOT RUN |  |  |
| Catalog shows 11 products / 81 units | NOT RUN |  |  |
| Turquoise Belt shows $98.90 | NOT RUN |  |  |
| Unpriced items cannot be sold or reserved | NOT RUN |  |  |
| Synthetic product photo capture | NOT RUN |  |  |
| Photo persists after reload/restart | NOT RUN |  |  |
| Stock adjustment creates one ledger entry | NOT RUN |  |  |
| Cash sale totals $107.06 | NOT RUN |  |  |
| $110 tender returns $2.94 change | NOT RUN |  |  |
| Receipt appears once | NOT RUN |  |  |
| Duplicate tap does not create a second sale | NOT RUN |  |  |
| Check sale remains pending | NOT RUN |  |  |
| Refund restores expected stock | NOT RUN |  |  |
| Void restores expected stock | NOT RUN |  |  |
| Closeout reconciles synthetic cash | NOT RUN |  |  |
| Offline queue shows waiting state | NOT RUN |  |  |
| Reconnect syncs queued work once | NOT RUN |  |  |
| Card state remains disabled/truthful | NOT RUN |  |  |
| Customer registration consent persists | NOT RUN |  |  |
| Reservation flow and oversell guard | NOT RUN |  |  |
| Required staff permissions enforced | NOT RUN |  |  |
| iPad rotation / wide register layout | NOT RUN |  |  |
| Mac browser responsive layout | NOT RUN |  |  |

## Final invariant check

Record the observed values after cleanup:

- Product count:
- Unit count:
- Priced products:
- Sales created during test:
- Orders/reservations created during test:
- Photos created during test:
- Ledger entries created during test:
- Database reset/reseed evidence:
- Backup/restore evidence:
- Production write check:
- Final result: PASS / FAIL / NOT RUN

## Sign-off

- Tester:
- Engineering reviewer:
- Dana/business reviewer:
- Follow-up issue links:
- Approval status: NOT APPROVED / INTERNAL PILOT APPROVED
