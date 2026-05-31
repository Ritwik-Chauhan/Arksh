import { useMemo, useState } from "react";

import finalProofs from "./data/finalProofs.json";
import { POLICIES } from "./policy/policies.js";
import { PROOF_KEY_MAP } from "./config/proofMap.js";
import { PROOF_TO_RAW_FIELD } from "./config/proofToRawField.js";

import "./App.css";

const FIELD_LABELS = {
  name: "Full name",
  dob: "Date of birth",
  country: "Country",
  aadhaar: "Aadhaar number",
  address: "Residential address",
  pan: "PAN",
  income: "Monthly income",
};

const PROOF_LABELS = {
  name: "Name present",
  age_over_18: "Age is over 18",
  age_over_21: "Age is over 21",
  citizenship_india: "Country is India",
  identity_verified: "Valid Aadhaar / government ID",
  address_verified: "Address verified",
  pan_verified: "PAN verified",
  income_verified: "Income threshold met",
};

const INDIA_VALUES = new Set(["india", "in", "bharat"]);

function isIndia(value = "") {
  return INDIA_VALUES.has(value.trim().toLowerCase());
}

function calculateAge(dob) {
  const birthDate = new Date(dob);
  if (Number.isNaN(birthDate.getTime())) return null;

  const today = new Date();
  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();

  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
    age -= 1;
  }

  return age;
}

function isAgeAtLeast(dob, minimumAge) {
  const age = calculateAge(dob);
  return age !== null && age >= minimumAge;
}

function App() {
  const [enter, setEnter] = useState(false);
  const [mode, setMode] = useState("user");
  const [selectedService, setSelectedService] = useState("buy_sim");
  const [rawInputs, setRawInputs] = useState({});
  const [submittedRawData, setSubmittedRawData] = useState(null);
  const [zkpResults, setZkpResults] = useState(null);
  const [proofPacket, setProofPacket] = useState(null);
  const [validationError, setValidationError] = useState("");

  const selectedPolicy = POLICIES[selectedService];

  const requiredRawFields = useMemo(() => {
    const fields = new Set();

    selectedPolicy.required_proofs.forEach((proof) => {
      const field = PROOF_TO_RAW_FIELD[proof];
      if (field) fields.add(field);
    });

    fields.add("name");
    return Array.from(fields);
  }, [selectedPolicy]);

  function resetFlow() {
    setRawInputs({});
    setSubmittedRawData(null);
    setZkpResults(null);
    setProofPacket(null);
    setValidationError("");
  }

  function handleServiceSelect(serviceKey) {
    setSelectedService(serviceKey);
    resetFlow();
  }

  function validateCountryForRawDisclosure() {
    const requiresIndia = selectedPolicy.required_proofs.includes("citizenship_india");
    const enteredCountry = rawInputs.country?.trim();

    if (requiresIndia && enteredCountry && !isIndia(enteredCountry)) {
      setValidationError("Not a valid country for this service. This onboarding flow accepts India only.");
      return true;
    }

    setValidationError("");
    return true;
  }

  function getSharedRawData() {
    return requiredRawFields.reduce((acc, field) => {
      const value = rawInputs[field]?.trim();
      if (value) {
        acc[field] = value;
      }
      return acc;
    }, {});
  }

  function handleSubmitRawData() {
    if (!validateCountryForRawDisclosure()) return;

    const sharedData = getSharedRawData();

    setSubmittedRawData({
      service: selectedService,
      serviceName: selectedPolicy.name,
      data: sharedData,
      time: new Date().toLocaleString(),
    });
  }

  function handleGenerateProofs() {
    if (!validateCountryForRawDisclosure()) return;

    const rawData = getSharedRawData();
    const results = {};
    const proofGeneratedFor = [];

    selectedPolicy.required_proofs.forEach((proof) => {
      const field = PROOF_TO_RAW_FIELD[proof];

      if (proof === "age_over_18" && rawData.dob) {
        results[proof] = isAgeAtLeast(rawData.dob, 18);
        return;
      }

      if (proof === "age_over_21" && rawData.dob) {
        results[proof] = isAgeAtLeast(rawData.dob, 21);
        return;
      }

      if (field && rawData[field]) {
        results[proof] = proof === "citizenship_india" ? isIndia(rawData[field]) : true;
        return;
      }

      if (proof === "name") {
        results[proof] = Boolean(finalProofs.credential?.name);
        if (!rawData.name) proofGeneratedFor.push(proof);
        return;
      }

      const zkpKey = PROOF_KEY_MAP[proof];
      results[proof] = finalProofs.zkp_output.results[zkpKey] ?? false;
      proofGeneratedFor.push(proof);
    });

    const allProofsSatisfied = Object.values(results).every((value) => value === true);
    const hiddenFields = requiredRawFields.filter((field) => !rawData[field]);

    setZkpResults(results);
    setSubmittedRawData((current) => current || {
      service: selectedService,
      serviceName: selectedPolicy.name,
      data: rawData,
      time: new Date().toLocaleString(),
    });
    setProofPacket({
      id: `ARKSH-${Date.now().toString(36).toUpperCase()}`,
      service: selectedService,
      serviceName: selectedPolicy.name,
      createdAt: new Date().toLocaleString(),
      decision: allProofsSatisfied ? "Approved" : "Rejected",
      rawFields: Object.keys(rawData),
      proofGeneratedFor,
      hiddenFields,
    });
    setMode("company");
  }

  const allProofsSatisfied = zkpResults
    ? Object.values(zkpResults).every((value) => value === true)
    : false;

  return (
    <>
      {!enter && (
        <div className="landing-overlay">
          <div className="landing-box project-landing">
            <div className="landing-kicker">Arksh Privacy-Preserving KYC</div>
            <h1>Arksh: Privacy-Preserving System</h1>
            <p className="copyright">Copyright 2026 Arksh. All rights reserved.</p>

            <p>
              A next-generation KYC system built using <strong>Zero-Knowledge Proofs (ZKP)</strong>,
              enabling users to verify eligibility without revealing sensitive personal data.
            </p>

            <p>
              Designed in alignment with India's <strong>DPDP Act</strong>, ensuring privacy,
              security, purpose limitation, and user control in digital identity verification.
            </p>

            <div className="landing-info-grid">
              <div>
                <h3>Privacy Benefits</h3>
                <ul>
                  <li>Eliminates unnecessary data sharing</li>
                  <li>Protects against data breaches and identity theft</li>
                  <li>Supports DPDP compliance</li>
                  <li>Gives users control over what they disclose</li>
                </ul>
              </div>
              <div>
                <h3>How It Works</h3>
                <ul>
                  <li>User selects a mock onboarding service</li>
                  <li>User chooses raw disclosure or ZK proof per field</li>
                  <li>Verifier receives only the selected raw data and proof results</li>
                </ul>
              </div>
            </div>

            <button className="enter-btn-landing" onClick={() => setEnter(true)}>
              Continue to onboarding
            </button>
          </div>
        </div>
      )}

      <div className="app-container">
        <div className="header">
          <p className="eyebrow">Privacy-preserving KYC system</p>
          <h1>{selectedPolicy.name}</h1>
          <p>{selectedPolicy.description}</p>
          <p>
            Integrated mock service: <strong>{selectedPolicy.category}</strong> under{" "}
            <strong>{selectedPolicy.regulator}</strong>
          </p>

          <div className="header-actions">
            <button className="secondary-btn" onClick={() => setEnter(false)}>
              Project info
            </button>
            <button
              className="secondary-btn"
              onClick={() => setMode(mode === "user" ? "company" : "user")}
            >
              Switch to {mode === "user" ? "Company Panel" : "User Wallet"}
            </button>
          </div>
        </div>

        {mode === "user" && (
          <>
            <div className="card">
              <h2 className="section-title">Select Mock Service</h2>
              <div className="service-buttons">
                {Object.entries(POLICIES).map(([serviceKey, policy]) => (
                  <button
                    key={serviceKey}
                    className={`service-button ${selectedService === serviceKey ? "active" : ""}`}
                    onClick={() => handleServiceSelect(serviceKey)}
                  >
                    <span>{policy.category}</span>
                    <strong>{policy.name}</strong>
                  </button>
                ))}
              </div>
            </div>

            <div className="card service-context">
              <div>
                <h2 className="section-title">Service Requirement</h2>
                <p>{selectedPolicy.onboardingGoal}</p>
              </div>
              <div className="proof-chips">
                {selectedPolicy.required_proofs.map((proof) => (
                  <span key={proof}>{PROOF_LABELS[proof] || proof}</span>
                ))}
              </div>
            </div>

            <div className="card">
              <h3 className="section-title">Choose Raw Data or ZK Proof</h3>
              <p className="privacy-note">
                Enter any field you want to share as raw data and submit it. Any field left
                empty will be handled through the ZK proof packet.
              </p>

              {validationError && <p className="error-banner">{validationError}</p>}

              <div className="grid-2">
                {requiredRawFields.map((field) => (
                  <div className="input-group disclosure-field" key={field}>
                    <div className="field-heading">
                      <label>{FIELD_LABELS[field] || field}</label>
                      <span className="raw-pill">
                        {rawInputs[field]?.trim() ? "Raw data" : "ZK proof"}
                      </span>
                    </div>
                    <input
                      type={field === "dob" ? "date" : "text"}
                      value={rawInputs[field] || ""}
                      onChange={(event) =>
                        setRawInputs({
                          ...rawInputs,
                          [field]: event.target.value,
                        })
                      }
                      placeholder={
                        field === "country"
                          ? "India"
                          : FIELD_LABELS[field] || field
                      }
                    />
                    <small>
                      {rawInputs[field]?.trim()
                        ? "This value will be sent as raw data after submit."
                        : "Leave blank to verify this requirement using ZKP."}
                    </small>
                  </div>
                ))}
              </div>

              <div className="button-row">
                <button className="secondary-btn" onClick={handleSubmitRawData}>
                  Submit entered raw data
                </button>
                <button className="primary-btn" onClick={handleGenerateProofs}>
                  Generate ZK proofs for remaining fields
                </button>
              </div>
            </div>

            {submittedRawData && (
              <div className="card">
                <h3 className="section-title">Raw Data Submitted</h3>
                {Object.keys(submittedRawData.data).length === 0 ? (
                  <p>No raw fields selected. You can still continue with ZK proofs only.</p>
                ) : (
                  <ul className="proof-list">
                    {Object.entries(submittedRawData.data).map(([field, value]) => (
                      <li key={field} className="proof-item">
                        <span>{FIELD_LABELS[field] || field}</span>
                        <span>{value}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}

            {zkpResults && (
              <div className="card">
                <h3 className="section-title">ZKP Proof Results</h3>
                <ul className="proof-list">
                  {Object.entries(zkpResults).map(([proof, value]) => (
                    <li key={proof} className="proof-item">
                      <span>{PROOF_LABELS[proof] || proof}</span>
                      <span>{value === true ? "Satisfied" : "Not satisfied"}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </>
        )}

        {mode === "company" && (
          <div className="card">
            <h2 className="section-title">Mock Service Onboarding Panel</h2>
            <p>
              <strong>Service:</strong> {selectedPolicy.name}
            </p>
            <p>
              <strong>Purpose:</strong> {selectedPolicy.onboardingGoal}
            </p>

            {!proofPacket || !zkpResults ? (
              <p>No proof packet received yet. Generate proofs from the user wallet first.</p>
            ) : (
              <>
                <div className="status-banner">
                  <div>
                    <span>Packet ID</span>
                    <strong>{proofPacket.id}</strong>
                  </div>
                  <div>
                    <span>Verification</span>
                    <strong>{proofPacket.decision}</strong>
                  </div>
                  <div>
                    <span>Received</span>
                    <strong>{proofPacket.createdAt}</strong>
                  </div>
                </div>

                <h4>Raw Data Received</h4>
                {submittedRawData && Object.keys(submittedRawData.data).length > 0 ? (
                  <ul className="proof-list">
                    {Object.entries(submittedRawData.data).map(([field, value]) => (
                      <li key={field} className="proof-item">
                        <span>{FIELD_LABELS[field] || field}</span>
                        <span>{value}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p>No raw data was disclosed for this onboarding request.</p>
                )}

                <h4>Selective Disclosure Proofs</h4>
                <ul className="proof-list">
                  {Object.entries(zkpResults).map(([proof, value]) => (
                    <li key={proof} className="proof-item">
                      <span>{PROOF_LABELS[proof] || proof}</span>
                      <span>{value === true ? "Satisfied" : "Not satisfied"}</span>
                    </li>
                  ))}
                </ul>

                <div className="privacy-summary">
                  <div>
                    <h4>Shared as raw data</h4>
                    <p>
                      {proofPacket.rawFields.length
                        ? proofPacket.rawFields.map((field) => FIELD_LABELS[field] || field).join(", ")
                        : "None"}
                    </p>
                  </div>
                  <div>
                    <h4>Handled through ZK proof</h4>
                    <p>
                      {proofPacket.hiddenFields.length
                        ? proofPacket.hiddenFields.map((field) => FIELD_LABELS[field] || field).join(", ")
                        : "None"}
                    </p>
                  </div>
                </div>

                <p className={`decision ${allProofsSatisfied ? "approved" : "rejected"}`}>
                  {allProofsSatisfied
                    ? "ONBOARDING APPROVED"
                    : "ONBOARDING REJECTED"}
                </p>
              </>
            )}
          </div>
        )}
      </div>
    </>
  );
}

export default App;
