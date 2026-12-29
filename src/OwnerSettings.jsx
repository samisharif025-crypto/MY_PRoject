import React, { useEffect, useState } from "react";
import { emptyRoofSettings } from "./roofEstimate.js";

const numericFields = [
  ["overhangFt", "Overhang on each roof edge", "ft", "The rule used for the roof area calculation."],
  ["rafterSpacingFt", "Rafter/frame spacing", "ft", "Owner-approved maximum spacing."],
  ["purlinSpacingFt", "Purlin spacing", "ft", "Owner-approved maximum spacing."],
  ["postLengthFt", "Post length used in estimate", "ft", "Use the owner's confirmed estimating length."],
  ["sheetWastePercent", "Sheet wastage", "%", "Additional sheet allowance."],
  ["pipeWastePercent", "Pipe wastage", "%", "Additional pipe allowance."],
  ["screwDensityPerSqFt", "Screws per square foot", "screws / sq ft", "Use the sheet/fixing rule you have confirmed."],
  ["screwWastePercent", "Screw wastage", "%", "Additional screw allowance."],
  ["screwPriceLow", "Screw low rate", "INR / screw", ""],
  ["screwPriceHigh", "Screw high rate", "INR / screw", ""],
  ["laborLowPerSqFt", "Labor low rate", "INR / sq ft", ""],
  ["laborHighPerSqFt", "Labor high rate", "INR / sq ft", ""],
  ["transportLow", "Transport low rate", "INR", "Per enquiry."],
  ["transportHigh", "Transport high rate", "INR", "Per enquiry."],
];

const sheetFields = [
  ["name", "Sheet type"],
  ["coverWidthFt", "Usable cover width (ft)"],
  ["maxLengthFt", "Max sheet length (ft)"],
  ["endLapFt", "End lap (ft)"],
  ["priceLowPerSqFt", "Low rate (INR / sq ft)"],
  ["priceHighPerSqFt", "High rate (INR / sq ft)"],
];
const pipeFields = [
  ["name", "Pipe size and thickness"],
  ["thicknessMm", "Thickness (mm)"],
  ["priceLowPerFt", "Low rate (INR / ft)"],
  ["priceHighPerFt", "High rate (INR / ft)"],
];

function emptyOption(fields) {
  return Object.fromEntries(fields.map(([field]) => [field, ""]));
}

function OwnerSettingsForm() {
  const [settings, setSettings] = useState(emptyRoofSettings);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadSettings = async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/owner/settings");
      const data = await response.json();
      if (response.status === 401) return "login";
      if (!response.ok || !data.settings) throw new Error(data.error || "Could not load owner settings.");
      setSettings(data.settings);
      return "ready";
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Could not load owner settings.");
      return "error";
    } finally {
      setLoading(false);
    }
  };

  const [signedIn, setSignedIn] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);
  const [password, setPassword] = useState("");

  useEffect(() => {
    let active = true;
    fetch("/api/owner/settings")
      .then(async (response) => {
        const data = await response.json();
        if (!active) return;
        if (response.status === 401) {
          setSignedIn(false);
          setError("");
          return;
        }
        if (!response.ok || !data.settings) throw new Error(data.error || "Could not load owner settings.");
        setSettings(data.settings);
        setSignedIn(true);
      })
      .catch((requestError) => {
        if (active) setError(requestError instanceof Error ? requestError.message : "Could not load owner settings.");
      })
      .finally(() => {
        if (active) {
          setCheckingSession(false);
          setLoading(false);
        }
      });
    return () => { active = false; };
  }, []);

  const handleLogin = async (event) => {
    event.preventDefault();
    setError("");
    try {
      const response = await fetch("/api/owner/login", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Sign-in failed.");
      setPassword("");
      const result = await loadSettings();
      if (result === "ready") setSignedIn(true);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Sign-in failed.");
    }
  };

  const handleSave = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const response = await fetch("/api/owner/settings", {
        method: "PUT",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ settings }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Settings could not be saved.");
      setSettings(data.settings);
      setNotice("Settings saved. Quotes will use only the rules and rates entered here.");
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Settings could not be saved.");
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    setError("");
    try {
      const response = await fetch("/api/owner/logout", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: "{}",
      });
      if (!response.ok) throw new Error("Could not sign out.");
      setSignedIn(false);
      setSettings(emptyRoofSettings);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Could not sign out.");
    }
  };

  const setField = (field, value) => {
    setSettings((current) => ({ ...current, [field]: value }));
    setNotice("");
  };

  const updateOption = (kind, index, field, value) => {
    const key = kind === "sheet" ? "sheetOptions" : "pipeOptions";
    setSettings((current) => ({
      ...current,
      [key]: current[key].map((option, optionIndex) => (
        optionIndex === index ? { ...option, [field]: value } : option
      )),
    }));
    setNotice("");
  };

  const addOption = (kind) => {
    const key = kind === "sheet" ? "sheetOptions" : "pipeOptions";
    const fields = kind === "sheet" ? sheetFields : pipeFields;
    setSettings((current) => ({
      ...current,
      [key]: [...current[key], emptyOption(fields)],
    }));
  };

  const removeOption = (kind, index) => {
    const key = kind === "sheet" ? "sheetOptions" : "pipeOptions";
    setSettings((current) => ({
      ...current,
      [key]: current[key].filter((_, optionIndex) => optionIndex !== index),
    }));
    setNotice("");
  };

  const renderOptions = (kind, fields) => {
    const key = kind === "sheet" ? "sheetOptions" : "pipeOptions";
    const options = settings[key];
    return (
      <div className="owner-options">
        {options.map((option, index) => (
          <div className="owner-option-row" key={`${kind}-${index}`}>
            {fields.map(([field, label]) => (
              <label className="owner-field" key={field}>
                <span>{label}</span>
                <input
                  type={field === "name" ? "text" : "number"}
                  min={field === "name" ? undefined : "0"}
                  step={field === "name" ? undefined : "any"}
                  value={option[field] ?? ""}
                  onChange={(event) => updateOption(kind, index, field, event.target.value)}
                />
              </label>
            ))}
            <button type="button" className="owner-remove" onClick={() => removeOption(kind, index)}>Remove</button>
          </div>
        ))}
        <button type="button" className="owner-add" onClick={() => addOption(kind)}>
          Add {kind === "sheet" ? "sheet type" : "pipe option"}
        </button>
      </div>
    );
  };

  return (
    <main className="owner-page">
      <header className="owner-header">
        <a className="brand" href="/" aria-label="Hassan Engineering Works home">
          <img className="brand-logo" src="/images/hassan-engineering-works-logo.jpg" alt="" />
          <span className="brand-name">Hassan Engineering Works</span>
        </a>
        <a href="tel:+919972587697">Call 9972587697</a>
      </header>

      <section className="owner-card">
        <p className="eyebrow"><span />OWNER SETTINGS</p>
        <h1>Roof estimate rules and rates</h1>
        {!signedIn ? (
          checkingSession ? (
            <p className="owner-muted" role="status">Checking owner access…</p>
          ) : (
            <form className="owner-login" onSubmit={handleLogin}>
              <p className="owner-muted">Sign in to manage the material options, rules, and rates used for estimates.</p>
              <label className="owner-field">
                <span>Owner password</span>
                <input
                  type="password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  autoComplete="current-password"
                  required
                />
              </label>
              {error && <p className="owner-error" role="alert">{error}</p>}
              <button className="button button--orange" type="submit">Sign in</button>
              <p className="owner-hint">Configure the password with <code>npx wrangler secret put OWNER_SETTINGS_PASSWORD</code>. Use at least 16 characters.</p>
            </form>
          )
        ) : loading ? (
          <p className="owner-muted" role="status">Loading settings…</p>
        ) : (
          <>
            <p className="owner-muted">Only enter rules and rates you have confirmed with your supplier or qualified professional. No blank value is replaced by a default. If any value required for a roof is blank, its material quantities and total will not be calculated. Enter 0 explicitly when zero is the confirmed value.</p>
            <form className="owner-form" onSubmit={handleSave}>
              <section className="owner-group">
                <h2>Roof geometry</h2>
                <div className="owner-grid">
                  <label className="owner-field">
                    <span>Roof design used for this estimate</span>
                    <select value={settings.roofDesign} onChange={(event) => setField("roofDesign", event.target.value)}>
                      <option value="">Not configured</option>
                      <option value="single-slope">Single-slope</option>
                    </select>
                  </label>
                  <label className="owner-field">
                    <span>Direction of roof slope</span>
                    <select value={settings.slopeAxis} onChange={(event) => setField("slopeAxis", event.target.value)}>
                      <option value="">Not configured</option>
                      <option value="length">Along the length</option>
                      <option value="width">Along the width</option>
                    </select>
                  </label>
                  {numericFields.slice(0, 1).map(([field, label, unit, hint]) => (
                    <label className="owner-field" key={field}>
                      <span>{label} ({unit})</span>
                      <input type="number" min="0" step="any" value={settings[field] ?? ""} onChange={(event) => setField(field, event.target.value)} />
                      <small>{hint}</small>
                    </label>
                  ))}
                </div>
              </section>

              <section className="owner-group">
                <h2>Roof sheets</h2>
                <p className="owner-muted">Enter usable width after side laps, maximum sheet length, end lap, and rates per square foot.</p>
                {renderOptions("sheet", sheetFields)}
              </section>

              <section className="owner-group">
                <h2>Pipe and framing rules</h2>
                <p className="owner-muted">The estimate uses the selected pipe for rafters, purlins, and posts. Enter confirmed spacing, exact post counts for each open-side count, and estimating length.</p>
                {renderOptions("pipe", pipeFields)}
                <div className="owner-grid">
                  {numericFields.slice(1, 4).map(([field, label, unit, hint]) => (
                    <label className="owner-field" key={field}>
                      <span>{label} ({unit})</span>
                      <input type="number" min="0" step="any" value={settings[field] ?? ""} onChange={(event) => setField(field, event.target.value)} />
                      {hint && <small>{hint}</small>}
                    </label>
                  ))}
                  {[0, 1, 2, 3, 4].map((openSides) => (
                    <label className="owner-field" key={`posts-${openSides}`}>
                      <span>Exact posts with {openSides} open sides</span>
                      <input
                        type="number"
                        min="0"
                        step="1"
                        value={settings.postsByOpenSides?.[openSides] ?? ""}
                        onChange={(event) => setSettings((current) => ({
                          ...current,
                          postsByOpenSides: current.postsByOpenSides.map((count, index) => (
                            index === openSides ? event.target.value : count
                          )),
                        }))}
                      />
                    </label>
                  ))}
                </div>
              </section>

              <section className="owner-group">
                <h2>Wastage, screws and other rates</h2>
                <p className="owner-muted">Enter rates on a consistent basis, including any taxes you want reflected in the estimate.</p>
                <div className="owner-grid">
                  {numericFields.slice(4).map(([field, label, unit, hint]) => (
                    <label className="owner-field" key={field}>
                      <span>{label} ({unit})</span>
                      <input type="number" min="0" step="any" value={settings[field] ?? ""} onChange={(event) => setField(field, event.target.value)} />
                      {hint && <small>{hint}</small>}
                    </label>
                  ))}
                </div>
              </section>

              {error && <p className="owner-error" role="alert">{error}</p>}
              {notice && <p className="owner-notice" role="status">{notice}</p>}
              <div className="owner-actions">
                <button className="button button--orange" type="submit" disabled={saving}>{saving ? "Saving…" : "Save estimate settings"}</button>
                <button className="owner-logout" type="button" onClick={handleLogout}>Sign out</button>
              </div>
            </form>
          </>
        )}
      </section>
    </main>
  );
}

export default function OwnerSettings() {
  return <OwnerSettingsForm />;
}
