import React, { useEffect, useRef, useState } from "react";
import {
  extractKnownQuoteDetails,
  quoteFieldOrder,
  validateQuote,
  validateQuoteField,
} from "./chat/quote.js";
import { siteData } from "./data/siteData.js";

const initialMessages = [
  {
    role: "assistant",
    content: "Hello! Ask about our welding and fabrication work in English or Kannada, or request a quotation.",
  },
];

const fieldPrompts = {
  en: {
    name: "What name should we use?",
    mobile: "What is your 10-digit mobile number?",
    area: "Which village or area is the work in?",
    workType: "What type of work do you need?",
    dimensions: "What are the approximate length and height? Include feet or metres.",
    material: "Which material do you prefer: MS, stainless steel, or not sure?",
    neededWhen: "When do you need the work?",
  },
  kn: {
    name: "ನಿಮ್ಮ ಹೆಸರು ಏನು?",
    mobile: "ನಿಮ್ಮ 10 ಅಂಕಿಗಳ ಮೊಬೈಲ್ ಸಂಖ್ಯೆ ಏನು?",
    area: "ಕೆಲಸ ಯಾವ ಊರು ಅಥವಾ ಪ್ರದೇಶದಲ್ಲಿ ಇದೆ?",
    workType: "ನಿಮಗೆ ಯಾವ ಕೆಲಸ ಬೇಕು?",
    dimensions: "ಅಂದಾಜು ಉದ್ದ ಮತ್ತು ಎತ್ತರ ಎಷ್ಟು? ಅಡಿ ಅಥವಾ ಮೀಟರ್ ಸೇರಿಸಿ.",
    material: "ಯಾವ ವಸ್ತು ಬೇಕು: MS, ಸ್ಟೇನ್‌ಲೆಸ್ ಸ್ಟೀಲ್, ಅಥವಾ ಖಚಿತವಿಲ್ಲವೇ?",
    neededWhen: "ಕೆಲಸ ಯಾವಾಗ ಬೇಕು?",
  },
  roman: {
    name: "Nimma hesaru enu?",
    mobile: "Nimma 10-digit mobile number enu?",
    area: "Kelasa yaava ooru athava area-dalli ide?",
    workType: "Nimage yaava kelasa beku?",
    dimensions: "Andaju uddha mattu ettara eshtu? Feet athava metres serisi.",
    material: "Yaava material beku: MS, stainless steel, athava gotthilla?",
    neededWhen: "Kelasa yaavaga beku?",
  },
};

function languageFromText(text) {
  if (/[\u0c80-\u0cff]/.test(text)) return "kn";
  if (/\b(nanage|nanna|beku|yenu|enu|yaava|yaavaga|eshtu|ooru|kelasa|maadi|heli|kodi|gotthilla)\b/i.test(text)) {
    return "roman";
  }
  return "en";
}

function messageLanguage(messages) {
  return languageFromText(
    messages.filter((message) => message.role === "user").map((message) => message.content).join(" "),
  );
}

function hasQuoteIntent(text) {
  return /\b(quote|quotation|estimate)\b|ಕೋಟೇಶನ್|ಅಂದಾಜು|\b(?:quote|quotation|estimate)\s+(?:beku|ಬೇಕು)/i.test(text);
}

function fieldError(field, language) {
  if (language === "kn") {
    if (field === "mobile") return "ದಯವಿಟ್ಟು 10 ಅಂಕಿಗಳ ಮೊಬೈಲ್ ಸಂಖ್ಯೆಯನ್ನು ನಮೂದಿಸಿ.";
    if (field === "dimensions") return "ದಯವಿಟ್ಟು ಉದ್ದ ಮತ್ತು ಎತ್ತರವನ್ನು ಅಡಿ ಅಥವಾ ಮೀಟರ್ ಜೊತೆಗೆ ನಮೂದಿಸಿ.";
    return "ದಯವಿಟ್ಟು ಈ ವಿವರವನ್ನು ಪರಿಶೀಲಿಸಿ ಮತ್ತೆ ನಮೂದಿಸಿ.";
  }
  if (language === "roman") {
    if (field === "mobile") return "Dayavittu 10-digit mobile number kodi.";
    if (field === "dimensions") return "Dayavittu uddha mattu ettaravannu feet athava metres jothe kodi.";
    return "Dayavittu ee vivaravannu sariyagi matte kodi.";
  }
  if (field === "mobile") return "Please enter a 10-digit mobile number.";
  if (field === "dimensions") return "Please include both measurements and a unit, such as 8 ft x 6 ft.";
  return "Please check that detail and enter it again.";
}

function quoteSummary(quote, language) {
  const labels = language === "kn"
    ? ["ಹೆಸರು", "ಮೊಬೈಲ್", "ಊರು / ಪ್ರದೇಶ", "ಕೆಲಸ", "ಅಳತೆ", "ವಸ್ತು", "ಬೇಕಾಗುವ ಸಮಯ"]
    : language === "roman"
      ? ["Hesaru", "Mobile", "Ooru / area", "Kelasa", "Alate", "Material", "Yaavaga beku"]
      : ["Name", "Mobile", "Village / area", "Work", "Measurements", "Material", "Needed when"];
  const values = quoteFieldOrder.map((field) => quote[field]);
  return `${labels.map((label, index) => `${label}: ${values[index]}`).join("\n")}\n\n${
    language === "kn"
      ? "ಈ quotation ವಿನಂತಿಯನ್ನು ಸಲ್ಲಿಸಬೇಕೇ?"
      : language === "roman"
        ? "Ee quotation request submit maadabahude?"
        : "Would you like to submit this quotation request?"
  }`;
}

function quoteNotice(language) {
  if (language === "kn") return "ನಿಮ್ಮ ವಿವರಗಳನ್ನು ಈ quotation ಕುರಿತು ನಿಮ್ಮನ್ನು ಸಂಪರ್ಕಿಸಲು ಮಾತ್ರ ಬಳಸಲಾಗುತ್ತದೆ.";
  if (language === "roman") return "Nimma vivaragalannu ee quotation bagge nimmannu contact maadalu matra balasalaguttade.";
  return "Your details are used only to contact you about this quotation.";
}

function nextPrompt(quote, language) {
  const { invalidField } = validateQuote(quote);
  return invalidField ? fieldPrompts[language][invalidField] : "";
}

function makeWhatsAppUrl() {
  return `${siteData.whatsappLink}?text=${encodeURIComponent("Hello, I would like to send photos for my quotation.")}`;
}

export default function ChatWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState(initialMessages);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [quote, setQuote] = useState(null);
  const [quoteLanguage, setQuoteLanguage] = useState("en");
  const [quoteSaved, setQuoteSaved] = useState(false);
  const [error, setError] = useState("");
  const messageListRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (messageListRef.current) {
      messageListRef.current.scrollTop = messageListRef.current.scrollHeight;
    }
  }, [messages, busy]);

  useEffect(() => {
    if (isOpen && inputRef.current) inputRef.current.focus();
  }, [isOpen, quote, quoteSaved]);

  const appendAssistant = (content) => {
    setMessages((current) => [...current, { role: "assistant", content }]);
  };

  const startQuote = (history) => {
    const language = messageLanguage(history);
    const initialQuote = extractKnownQuoteDetails(history);
    setQuoteLanguage(language);
    setQuote(initialQuote);
    setQuoteSaved(false);
    setError("");

    const prompt = nextPrompt(initialQuote, language);
    const messagesToAdd = [
      { role: "assistant", content: quoteNotice(language) },
      {
        role: "assistant",
        content: prompt || quoteSummary(initialQuote, language),
      },
    ];
    setMessages((current) => [...history, ...messagesToAdd]);
  };

  const sendChatMessage = async (history) => {
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ messages: history.slice(-12) }),
      });
      const data = await response.json();
      if (!response.ok || typeof data.reply !== "string") {
        throw new Error(data.error || "Chat is temporarily unavailable.");
      }
      appendAssistant(data.reply);
    } catch (requestError) {
      setError(requestError.message || "Chat is temporarily unavailable. Please call 9972587697.");
    } finally {
      setBusy(false);
    }
  };

  const sendQuoteMessage = (text, history) => {
    const supplied = extractKnownQuoteDetails(history);
    const updatedQuote = { ...quote, ...Object.fromEntries(
      Object.entries(supplied).filter(([, value]) => value),
    ) };
    const { invalidField: currentField } = validateQuote(updatedQuote);
    const hasOtherKnownDetails = Object.entries(supplied).some(
      ([field, value]) => field !== currentField && value,
    );
    let invalidCurrentAnswer = false;
    if (currentField && !validateQuoteField(currentField, updatedQuote[currentField])) {
      const directValue = currentField === "mobile" ? text.replace(/\D/g, "") : text.trim();
      if (validateQuoteField(currentField, directValue)) updatedQuote[currentField] = directValue;
      else if (!hasOtherKnownDetails) invalidCurrentAnswer = true;
    }

    const validation = validateQuote(updatedQuote);
    const detectedLanguage = languageFromText(text);
    const responseLanguage = detectedLanguage === "en" ? quoteLanguage : detectedLanguage;
    setQuoteLanguage(responseLanguage);
    setQuote(updatedQuote);
    if (validation.invalidField) {
      if (invalidCurrentAnswer) {
        appendAssistant(`${fieldError(currentField, responseLanguage)}\n\n${fieldPrompts[responseLanguage][currentField]}`);
      } else {
        appendAssistant(fieldPrompts[responseLanguage][validation.invalidField]);
      }
      return;
    }
    const prompt = nextPrompt(updatedQuote, responseLanguage);
    appendAssistant(prompt || quoteSummary(updatedQuote, responseLanguage));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const text = input.trim();
    if (!text || busy || quoteSaved) return;

    setInput("");
    setError("");
    const history = [...messages, { role: "user", content: text }];
    setMessages(history);

    if (quote) {
      sendQuoteMessage(text, history);
      return;
    }

    if (hasQuoteIntent(text)) {
      startQuote(history);
      return;
    }

    await sendChatMessage(history);
  };

  const beginQuote = () => {
    if (busy || quote) return;
    startQuote(messages);
  };

  const confirmQuote = async () => {
    if (!quote || busy || quoteSaved) return;
    const validation = validateQuote(quote);
    if (validation.invalidField) {
      appendAssistant(fieldPrompts[quoteLanguage][validation.invalidField]);
      return;
    }

    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/quote", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ confirmed: true, quote: validation.quote }),
      });
      const data = await response.json();
      if (!response.ok || data.ok !== true) {
        throw new Error(data.error || "The quotation could not be submitted.");
      }

      setQuoteSaved(true);
      appendAssistant(
        quoteLanguage === "kn"
          ? "ಧನ್ಯವಾದಗಳು. ಮಾಲೀಕರು ಈ quotation ಕುರಿತು ನಿಮ್ಮನ್ನು ಸಂಪರ್ಕಿಸುತ್ತಾರೆ. ಫೋಟೋಗಳನ್ನು WhatsApp ಮೂಲಕ ಕಳುಹಿಸಬಹುದು."
          : quoteLanguage === "roman"
            ? "Dhanyavaadagalu. Owner ee quotation bagge nimmanna contact maaduttare. Photos-na WhatsApp moolaka kalisabahudu."
            : "Thank you. The owner will contact you about this quotation. You can send photos on WhatsApp.",
      );
    } catch (requestError) {
      setError(requestError.message || "The quotation could not be submitted. Please call 9972587697.");
    } finally {
      setBusy(false);
    }
  };

  const cancelQuote = () => {
    setQuote(null);
    setQuoteSaved(false);
    setError("");
    appendAssistant(
      quoteLanguage === "kn"
        ? "ಸರಿ, ಈ quotation ವಿವರಗಳನ್ನು ಉಳಿಸಿಲ್ಲ."
        : quoteLanguage === "roman"
          ? "Sari, ee quotation details save maadilla."
          : "Okay, these quotation details have not been saved.",
    );
  };

  const isConfirming = quote && !quoteSaved && !validateQuote(quote).invalidField;
  const showMaterialChoices = quote && !quoteSaved && validateQuote(quote).invalidField === "material";

  return (
    <div className="customer-chat">
      {isOpen && (
        <section className="chat-panel" role="dialog" aria-modal="false" aria-labelledby="chat-title">
          <header className="chat-header">
            <div>
              <strong id="chat-title">Hassan Engineering Works</strong>
              <span>Customer assistant</span>
            </div>
            <button type="button" className="chat-close" aria-label="Close chat" onClick={() => setIsOpen(false)}>×</button>
          </header>
          <div className="chat-messages" ref={messageListRef} aria-live="polite">
            {messages.map((message, index) => (
              <p className={`chat-message chat-message--${message.role}`} key={`${index}-${message.content.slice(0, 18)}`}>
                {message.content}
              </p>
            ))}
            {quoteSaved && (
              <a className="chat-whatsapp-link" href={makeWhatsAppUrl()} target="_blank" rel="noreferrer">
                Send photos on WhatsApp: 9148229864
              </a>
            )}
            {busy && <p className="chat-status" role="status">One moment…</p>}
          </div>
          {error && <p className="chat-error" role="alert">{error}</p>}
          {quote && !quoteSaved && (
            <div className="chat-quote-actions">
              {showMaterialChoices && (
                <div className="chat-material-options" aria-label="Choose material">
                  {[
                    ["MS", "MS"],
                    [
                      "Stainless steel",
                      quoteLanguage === "kn" ? "ಸ್ಟೇನ್‌ಲೆಸ್ ಸ್ಟೀಲ್ / SS" : quoteLanguage === "roman" ? "Stainless steel / SS" : "Stainless steel / SS",
                    ],
                    [
                      "Not sure",
                      quoteLanguage === "kn" ? "ಖಚಿತವಿಲ್ಲ" : quoteLanguage === "roman" ? "Gotthilla" : "Not sure",
                    ],
                  ].map(([value, label]) => (
                    <button
                      type="button"
                      key={value}
                      disabled={busy}
                      onClick={() => {
                        const nextQuote = { ...quote, material: value };
                        setQuote(nextQuote);
                        if (!validateQuote(nextQuote).invalidField) appendAssistant(quoteSummary(nextQuote, quoteLanguage));
                        else appendAssistant(fieldPrompts[quoteLanguage][validateQuote(nextQuote).invalidField]);
                      }}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              )}
              {isConfirming && (
                <div className="chat-confirm-options">
                  <button type="button" disabled={busy} onClick={confirmQuote}>
                    {quoteLanguage === "kn" ? "ವಿವರಗಳನ್ನು ದೃಢೀಕರಿಸಿ" : quoteLanguage === "roman" ? "Details confirm maadi" : "Confirm details"}
                  </button>
                  <button type="button" disabled={busy} onClick={cancelQuote}>
                    {quoteLanguage === "kn" ? "ರದ್ದುಮಾಡಿ" : quoteLanguage === "roman" ? "Cancel" : "Cancel"}
                  </button>
                </div>
              )}
            </div>
          )}
          {!quoteSaved && (
            <form className="chat-input-form" onSubmit={handleSubmit}>
              <input
                ref={inputRef}
                value={input}
                onChange={(event) => setInput(event.target.value)}
                maxLength={1000}
                placeholder={quote ? "Type your answer…" : "Ask a question…"}
                aria-label={quote ? "Quotation answer" : "Ask a question"}
                disabled={busy || isConfirming}
              />
              <button type="submit" disabled={busy || isConfirming || !input.trim()}>Send</button>
            </form>
          )}
          {!quote && (
            <div className="chat-shortcuts">
              <button type="button" disabled={busy} onClick={beginQuote}>Request a quote</button>
              <a href={siteData.phoneLink}>Call 9972587697</a>
            </div>
          )}
        </section>
      )}
      <button
        className={`chat-launcher${isOpen ? " chat-launcher--open" : ""}`}
        type="button"
        aria-expanded={isOpen}
        aria-label={isOpen ? "Close customer chatbot" : "Open customer chatbot"}
        onClick={() => setIsOpen((open) => !open)}
      >
        {isOpen ? (
          <span className="chat-launcher-close" aria-hidden="true">×</span>
        ) : (
          <>
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
              <path d="M20 11.5a7.5 7.5 0 0 1-11.1 6.56L4 20l1.94-4.08A7.5 7.5 0 1 1 20 11.5Z" />
              <circle cx="9" cy="11.5" r="1" fill="currentColor" stroke="none" />
              <circle cx="12" cy="11.5" r="1" fill="currentColor" stroke="none" />
              <circle cx="15" cy="11.5" r="1" fill="currentColor" stroke="none" />
            </svg>
            <span>Chatbot</span>
          </>
        )}
      </button>
      <a
        className="whatsapp-float"
        href="https://wa.me/919148229764?text=Hello%2C%20I%20would%20like%20to%20enquire%20about%20welding%20work."
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat on WhatsApp"
      >
        <svg aria-hidden="true" viewBox="0 0 24 24">
          <path d="M20.1 11.6a8.4 8.4 0 0 1-12.5 7.3L3 20l1.2-4.3A8.4 8.4 0 1 1 20.1 11.6Z" />
          <path d="M8.3 7.3c-.2-.4-.5-.4-.7-.4H7c-.2 0-.5.1-.7.3-.3.3-.9.9-.9 2s.8 2.2.9 2.4c.1.2 1.6 2.4 3.8 3.4s2.8.8 3.3.7c.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.1-1.2-.1-.1-.3-.2-.6-.4-.3-.1-1.4-.7-1.6-.8-.2-.1-.4-.1-.6.1-.2.2-.6.8-.8 1-.1.2-.3.2-.5.1-.2-.1-1-.4-1.9-1.2-.7-.6-1.2-1.4-1.3-1.7-.1-.2 0-.4.1-.5l.4-.5c.1-.2.2-.3.3-.5.1-.2.1-.3 0-.5-.1-.2-.6-1.3-.8-1.7-.2-.5-.5-.5-.7-.5Z" />
        </svg>
        <span className="whatsapp-float-label" aria-hidden="true">Chat on WhatsApp</span>
      </a>
    </div>
  );
}
