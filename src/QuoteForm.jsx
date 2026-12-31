import React, { useRef, useState } from "react";
import { siteData } from "./data/siteData.js";
import { sendEnquiryEmail } from "./emailDelivery.js";
import { quoteWorkTypes, validateQuoteForm } from "./quoteForm.js";

const initialForm = {
  name: "",
  mobile: "",
  place: "",
  work: "",
  dimensions: "",
  material: "",
  neededWhen: "",
  details: "",
  contactConsent: false,
  website: "",
};

function formatSubmittedAt(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Kolkata",
  }).format(date);
}

function makeQuoteWhatsAppUrl(quote, reference, submittedAt) {
  const message = [
    "Hello, I submitted a quote enquiry.",
    `Reference: ${reference}`,
    `Date and time: ${submittedAt}`,
    `Name: ${quote.name}`,
    `Mobile: ${quote.mobile}`,
    `Place / area: ${quote.place}`,
    `Type of work: ${quote.work}`,
    `Size / measurements: ${quote.dimensions || "Not provided"}`,
    `Material: ${quote.material || "Not provided"}`,
    `Date needed: ${quote.neededWhen || "Not provided"}`,
    "Estimate: Not calculated for this quote form enquiry.",
    `Details: ${quote.details || "Not provided"}`,
    "Contact permission: Yes",
  ].join("\n");
  return `${siteData.whatsappLink}?text=${encodeURIComponent(message)}`;
}

export default function QuoteForm() {
  const [form, setForm] = useState(initialForm);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [submission, setSubmission] = useState(null);
  const submissionLock = useRef(false);

  const updateField = (event) => {
    const { checked, name, type, value } = event.target;
    setForm((current) => ({
      ...current,
      [name]: type === "checkbox" ? checked : value,
    }));
    if (error) setError("");
  };

  const updateMobile = (event) => {
    setForm((current) => ({ ...current, mobile: event.target.value.replace(/\D/g, "").slice(0, 10) }));
    if (error) setError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (submissionLock.current) return;

    const validation = validateQuoteForm(form);
    if (validation.error) {
      setError(validation.error);
      return;
    }

    submissionLock.current = true;
    setIsSubmitting(true);
    setError("");

    try {
      const response = await fetch("/api/quote-form", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ ...validation.data, website: form.website }),
      });
      const data = await response.json();
      if (
        !response.ok
        || data?.ok !== true
        || typeof data.email?.subject !== "string"
        || typeof data.email?.message !== "string"
        || typeof data.reference !== "string"
        || typeof data.submittedAt !== "string"
      ) {
        throw new Error(data?.error || "Your enquiry could not be sent. Please try again or call 9972587697.");
      }

      const delivery = await sendEnquiryEmail(data.email);
      if (!delivery.sent) throw new Error(delivery.error);

      const submittedAt = formatSubmittedAt(data.submittedAt);
      setSubmission({
        quote: validation.data,
        reference: data.reference,
        submittedAt: submittedAt || data.submittedAt,
      });
    } catch (requestError) {
      setError(requestError instanceof Error
        ? requestError.message
        : "Your enquiry could not be sent. Please try again or call 9972587697.");
    } finally {
      submissionLock.current = false;
      setIsSubmitting(false);
    }
  };

  return (
    <section className="section quote-section" id="quote">
      <div className="section-heading">
        <div>
          <p className="eyebrow"><span />GET A QUOTE</p>
          <h2>Tell us about your work</h2>
        </div>
        <p className="section-intro">Share your contact details and request. We will call to discuss the work.</p>
      </div>

      {submission ? (
        <div className="quote-success" role="status">
          <h3>Thank you, we will call you soon</h3>
          <p>Reference number: <strong>{submission.reference}</strong></p>
          <p>Received: {submission.submittedAt}</p>
          <a
            className="button button--orange"
            href={makeQuoteWhatsAppUrl(submission.quote, submission.reference, submission.submittedAt)}
            target="_blank"
            rel="noopener noreferrer"
          >
            Send on WhatsApp too
          </a>
        </div>
      ) : (
        <form className="quote-form" onSubmit={handleSubmit}>
          <div className="quote-fields">
            <label className="quote-field">
              <span>Name <strong aria-hidden="true">*</strong></span>
              <input
                type="text"
                name="name"
                value={form.name}
                onChange={updateField}
                maxLength={80}
                autoComplete="name"
                required
              />
            </label>

            <label className="quote-field">
              <span>Mobile number <strong aria-hidden="true">*</strong></span>
              <input
                type="tel"
                name="mobile"
                value={form.mobile}
                onChange={updateMobile}
                inputMode="numeric"
                pattern="[6-9][0-9]{9}"
                minLength={10}
                maxLength={10}
                autoComplete="tel-national"
                aria-describedby="quote-mobile-help"
                required
              />
              <small id="quote-mobile-help">Enter a 10-digit Indian mobile number.</small>
            </label>

            <label className="quote-field">
              <span>Place / area <strong aria-hidden="true">*</strong></span>
              <input
                type="text"
                name="place"
                value={form.place}
                onChange={updateField}
                maxLength={120}
                autoComplete="address-level2"
                required
              />
            </label>

            <label className="quote-field">
              <span>Type of work <strong aria-hidden="true">*</strong></span>
              <select name="work" value={form.work} onChange={updateField} required>
                <option value="">Choose a type of work</option>
                {quoteWorkTypes.map((work) => <option key={work} value={work}>{work}</option>)}
              </select>
            </label>

            <label className="quote-field">
              <span>Size / measurements <small>(optional)</small></span>
              <input
                type="text"
                name="dimensions"
                value={form.dimensions}
                onChange={updateField}
                maxLength={100}
                placeholder="For example, 10 ft x 6 ft"
              />
            </label>

            <label className="quote-field">
              <span>Material <small>(optional)</small></span>
              <select name="material" value={form.material} onChange={updateField}>
                <option value="">Choose material</option>
                <option value="MS">MS</option>
                <option value="Stainless steel">Stainless steel</option>
                <option value="Not sure">Not sure</option>
              </select>
            </label>

            <label className="quote-field">
              <span>When do you need the work? <small>(optional)</small></span>
              <input
                type="text"
                name="neededWhen"
                value={form.neededWhen}
                onChange={updateField}
                maxLength={100}
                placeholder="For example, next month"
              />
            </label>

            <label className="quote-field quote-field--full">
              <span>Details <small>(optional)</small></span>
              <textarea
                name="details"
                value={form.details}
                onChange={updateField}
                maxLength={2000}
                rows={4}
              />
            </label>

            <div className="quote-honeypot" aria-hidden="true">
              <label htmlFor="quote-website">Leave this field empty</label>
              <input
                id="quote-website"
                type="text"
                name="website"
                value={form.website}
                onChange={updateField}
                tabIndex={-1}
                autoComplete="off"
              />
            </div>

            <label className="quote-consent quote-field--full">
              <input
                type="checkbox"
                name="contactConsent"
                checked={form.contactConsent}
                onChange={updateField}
                required
              />
              <span>You may contact me about this enquiry</span>
            </label>
          </div>

          <p className="quote-privacy-note">Your details will be emailed to Hassan Engineering Works to respond to this enquiry.</p>
          {error && <p className="quote-error" role="alert">{error}</p>}
          <button className="button button--orange quote-submit" type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Sending…" : "Send quote request"}
          </button>
        </form>
      )}
    </section>
  );
}
