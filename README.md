# Arksh Privacy-Preserving KYC Documentation

## Overview

Arksh is a privacy-preserving KYC proof-of-concept. It shows how a user can prove eligibility for a service without exposing raw identity details to the relying company.

The project is split into four main parts:

- Issuer service: signs the raw KYC credential.
- Verifier service: verifies that the credential signature is valid.
- ZKP engine: converts verified raw attributes into proof results.
- React frontend: lets a user select a service and shows whether required proofs are satisfied.

## Current Demo Data

The demo DOB is set to:

```text
2006-01-10
```

As of 2026, this user is 20 years old. The expected age proof behavior is:

| Proof | Expected result |
| --- | --- |
| age_over_18 | true |
| age_over_21 | false |

This is intentional so the demo can show that the 21+ policy does not reuse the 18+ proof.

## Credential Flow

1. The user submits raw KYC data such as name, DOB, citizenship, Aadhaar, PAN, and address.
2. The issuer service receives this data at `/issue-credential`.
3. The issuer wraps the raw data into a credential and signs it with its private key.
4. The verifier service receives the credential and signature at `/verify-credential`.
5. The verifier validates the issuer signature with the public key.
6. Only after signature validation, the orchestrator passes `credential["raw_data"]` into the ZKP engine.
7. The ZKP engine generates proof results such as `age18`, `age21`, `citizenship_IN`, `valid_gov_id`, `address_zone`, and `pan_verified`.
8. The frontend maps service policies to these proof results and approves only when every required proof is `true`.

## Age Proof Logic

The ZKP prover now has separate age proof paths:

- `generate_proof_from_dob(...)` creates `age18`.
- `generate_proof_from_dob_21(...)` creates `age21`.

The service mapping is:

```js
age_over_18 -> age18
age_over_21 -> age21
```

This prevents a 21+ service from accidentally accepting the 18+ proof.

## Important Files

| File | Purpose |
| --- | --- |
| `issuer_service/app.py` | Issues and signs KYC credentials |
| `verifier_service/app.py` | Verifies issuer signatures |
| `EXTRA FILES  BUT IMP/Backendconnections.py` | Orchestrates issuer, verifier, and ZKP flow |
| `ZKP/prover.py` | Generates ZKP-style proof objects |
| `ZKP/demo.py` | Runs all proof generation from verified attributes |
| `ZKP/kyc_record.py` | Demo government-side KYC record |
| `services/zkpOrchestrator.js` | Maps policy proof names to Python proof keys |
| `zkp-frontend/src/config/proofMap.js` | Frontend proof-name mapping |
| `zkp-frontend/src/data/finalProofs.json` | Demo frontend proof fixture |
| `zkp-frontend/src/App.jsx` | React UI and approval/rejection display |

## Expected Demo Result

For a service requiring only `age_over_18`, the frontend should show:

```text
age_over_18: true
APPROVED
```

For a service requiring `age_over_21`, the frontend should show:

```text
age_over_21: False (reason: Age must be at least 21)
REJECTED
```

## Running Locally

From the frontend folder:

```powershell
cd "D:\pp KYC Arksh\zkp-frontend"
npm install
npm run dev
```

For a production-style check:

```powershell
npm run build
```

## Safe GitHub/Vercel Workflow

Because the GitHub repository is connected to Vercel, push changes through a feature branch:

```powershell
git checkout -b fix/age-21-proof
git add <changed-files>
git commit -m "Fix 21 plus age proof demo"
git push -u origin fix/age-21-proof
```

Open a pull request on GitHub, wait for the Vercel preview deployment, test the preview, and merge only after the preview is correct.
