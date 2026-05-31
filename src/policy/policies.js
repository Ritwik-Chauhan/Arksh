export const POLICIES = {
  buy_sim: {
    name: "BharatTel SIM Onboarding",
    category: "Telecom",
    description: "Purchase a mobile SIM card",
    onboardingGoal: "Activate a prepaid mobile connection",
    regulator: "DoT",
    required_proofs: ["name","age_over_18", "citizenship_india", "identity_verified"]
  },
  open_bank_account: {
    name: "Arksh Bank Account Opening",
    category: "Banking",
    description: "Open a bank account",
    onboardingGoal: "Open a savings account without exposing Aadhaar or address text",
    regulator: "RBI",
    required_proofs: ["name","age_over_18", "citizenship_india", "address_verified", "identity_verified"]
  },
  buy_alcohol: {
    name: "Age-Gated Retail Checkout",
    category: "Retail",
    description: "Purchase alcohol",
    onboardingGoal: "Approve age-restricted checkout",
    regulator: "State Government",
    required_proofs: ["name", "age_over_21"]
  },
  apply_credit_card: {
    name: "FinTrust Credit Card",
    category: "Fintech",
    description: "Apply for a credit card",
    onboardingGoal: "Run eligibility checks for a starter credit card",
    regulator: "RBI",
    required_proofs: ["name", "age_over_18", "citizenship_india", "income_verified", "pan_verified"]
  },
  apply_loan: {
    name: "QuickLoan NBFC Onboarding",
    category: "NBFC",
    description: "Apply for a loan",
    onboardingGoal: "Pre-approve a personal loan application",
    regulator: "RBI",
    required_proofs: ["name", "age_over_18", "citizenship_india", "address_verified", "pan_verified"]
  },
  open_crypto_exchange_account: {
    name: "CoinSetu Exchange KYC",
    category: "Virtual Digital Asset",
    description: "Open crypto exchange account",
    onboardingGoal: "Create a 21+ compliant exchange trading profile",
    regulator: "FIU-IND",
    required_proofs: ["name", "age_over_21", "citizenship_india", "identity_verified", "pan_verified"]
  }
};
