# Dana owner-setup and business-approval checklist

**Purpose:** close the owner and business-data gates required before La Posta begins a restricted internal cash/check pilot.

**Environment:** staging only  
**Pilot scope:** approved staff, approved SKUs, cash/check tenders only  
**Do not send through chat:** PINs, passwords, tokens, database URLs, payment credentials, or real customer data.

## Ready-to-send notification to Dana

**Subject:** La Posta staging pilot — owner approvals needed

Hi Dana,

The La Posta staging build is ready for your business review, but the internal pilot cannot start until you complete the owner approvals and business-data checklist.

Please review the staging catalog and complete the attached checklist. We need your approval or corrections for the ten missing prices, opening stock counts, real product photos, store hours, return/hold/shipping policies, support and privacy links, and the Launch Answers.

When you are ready to test the owner workflow, claim the owner place and enter your PIN directly in the staging app. Please do not send your PIN, password, token, payment information, or database information to me or anyone else.

The pilot is limited to approved staff, approved products, staging only, and cash/check tenders. It does not authorize production changes, live card payments, App Store or Google Play submission, or a public launch.

After the business information is approved, please complete the unaided cash/check, duplicate-tap, refund, void, inventory, and closeout walkthrough. Record any failure or correction in the checklist and sign the final approval section only after reviewing the evidence.

Please return the completed checklist or mark each item in the shared launch packet. If an item is not ready, write the condition and the person responsible rather than approving it provisionally.

Thank you,  
____________________

## Dana’s completion checklist

### 1. Business identity and operating details

- [ ] Business name is correct.
- [ ] Store address is correct: `412 N Broadway St, Post, TX 79356`.
- [ ] Store phone is correct: `(806) 495-2648`.
- [ ] Regular hours are correct.
- [ ] Holiday hours are supplied or marked not yet applicable.
- [ ] Support contact or support URL is approved.
- [ ] Privacy URL is approved.
- [ ] Public signup decision is recorded for the internal pilot.

**Corrections or notes:**

__________________________________________________________________

### 2. Catalog and inventory approval

- [ ] The 11-product catalog is correct.
- [ ] Opening stock counts totaling 81 units are correct.
- [ ] The ten currently unpriced products have approved prices or are explicitly approved as `Price in store` for the pilot.
- [ ] The Turquoise Belt price of `$98.90` is correct.
- [ ] No unapproved price was copied from an old page, image, or legacy catalog.
- [ ] Product names, sizes, colors, and descriptions are correct.
- [ ] Products excluded from the pilot are marked clearly.

**Price/data corrections:**

| Product | Approved price or `Price in store` | Stock correction | Dana initials |
|---|---:|---:|---|
| | | | |
| | | | |
| | | | |
| | | | |
| | | | |
| | | | |
| | | | |
| | | | |
| | | | |
| | | | |
| | | | |

### 3. Product-photo approval

- [ ] Real product photos are supplied or approved.
- [ ] Each photo matches the product and does not show a different item or size.
- [ ] Photos are approved for staging use.
- [ ] Products without approved photos are intentionally marked as photo-pending.
- [ ] No generated or placeholder photo is being presented as a real product photo.

**Photo notes:**

__________________________________________________________________

### 4. Store policy and Launch Answers

- [ ] Return policy is approved.
- [ ] Hold/reservation policy is approved.
- [ ] Shipping policy is approved, or shipping is disabled for the pilot.
- [ ] Store pickup instructions are approved.
- [ ] Privacy wording is approved.
- [ ] Support wording is approved.
- [ ] Launch Answers are complete and use HTTPS URLs where a URL is required.
- [ ] Policies do not promise live card processing during the cash/check pilot.

**Policy conditions:**

__________________________________________________________________

### 5. Private owner setup

Complete these steps in the staging app. Do not write the PIN or any credential on this form.

- [ ] Dana claimed the test owner place herself.
- [ ] Dana entered the owner PIN privately.
- [ ] Wrong-PIN behavior was checked without recording the PIN.
- [ ] Login persists across the approved restart test.
- [ ] Owner-only controls are visible only to the owner role.
- [ ] Staff roles and permissions were reviewed.

**Record only:** date, tester, result, and evidence filename. Never record the secret.

**Test date:** __________  **Tester:** ____________________  **Result:** `PASS` / `BLOCKED`

### 6. Unaided pilot approval

Use staging and approved test data only.

- [ ] Cash sale: `$98.90` price, `$8.16` tax, `$107.06` total, `$110.00` tender, `$2.94` change.
- [ ] Check sale rejects a missing check number.
- [ ] Check sale with a check number remains `pending`.
- [ ] Receipt wording is truthful for cash and check.
- [ ] Repeated request with the same client reference creates one sale.
- [ ] Refund behavior is approved.
- [ ] Void behavior is approved.
- [ ] Inventory movement is restored once.
- [ ] Closeout matches the approved transactions.
- [ ] Dana completes the workflow without coaching.

**Open issue IDs or evidence filenames:**

__________________________________________________________________

### 7. Dana’s final approval

- [ ] I reviewed the staging-only pilot boundaries.
- [ ] I approved the business data listed above.
- [ ] I understand that the pilot permits cash/check testing only.
- [ ] I understand that this approval does not authorize production writes.
- [ ] I understand that this approval does not authorize live card payments.
- [ ] I understand that this approval does not authorize store submission or public launch.
- [ ] I reviewed the engineering and device evidence.
- [ ] I listed every remaining condition below.

**Remaining conditions, owner, and due date:**

| Condition | Owner | Due date | Pilot-blocking? |
|---|---|---|---|
| | | | |
| | | | |

**Dana signature:** ______________________________  **Date:** __________

**Project lead witness:** ________________________  **Date:** __________
