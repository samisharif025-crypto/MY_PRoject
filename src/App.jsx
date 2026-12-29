import React, { useEffect, useState } from "react";
import ChatWidget from "./ChatWidget.jsx";
import OwnerSettings from "./OwnerSettings.jsx";
import QuoteForm from "./QuoteForm.jsx";
import { getCanonicalUrl, getServicePage, getStructuredData, servicePages, siteData } from "./data/siteData.js";

function ArrowIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" fill="none">
      <path d="M4.25 10h11.5m-4.5-4.5 4.5 4.5-4.5 4.5" />
    </svg>
  );
}

function PhoneIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" fill="none">
      <path d="M6.1 3.25h2.1l1.05 3.1-1.6 1.25a12.1 12.1 0 0 0 4.75 4.75l1.25-1.6 3.1 1.05v2.1a1.8 1.8 0 0 1-1.95 1.8A12.6 12.6 0 0 1 4.3 5.2a1.8 1.8 0 0 1 1.8-1.95Z" />
    </svg>
  );
}

function makeWhatsAppUrl(message) {
  return `${siteData.whatsappLink}?text=${encodeURIComponent(message)}`;
}

function Header({ isHome = true }) {
  return (
    <header className="site-header">
      <a className="brand" href={isHome ? "#home" : "/"} aria-label={`${siteData.businessName} ${siteData.homeLabel}`}>
        <img className="brand-logo" src={siteData.logoImage} alt="" />
        <span className="brand-name">{siteData.businessName}</span>
      </a>
      <nav className="desktop-nav" aria-label={siteData.navigationLabel}>
        {siteData.navigation.map((item) => (
          <a key={item.href} href={isHome ? item.href : `/${item.href}`}>{item.label}</a>
        ))}
      </nav>
      <a className="button button--small button--orange header-call" href={siteData.phoneLink}>
        <PhoneIcon />{siteData.callNowLabel}
      </a>
    </header>
  );
}

function Hero() {
  return (
    <section className="hero" id="home">
      <img className="hero-image" src={siteData.heroImage} alt={siteData.heroImageAlt} loading="eager" fetchpriority="high" />
      <div className="hero-shade" />
      <span className="hero-sample-label">{siteData.heroSampleLabel}</span>
      <div className="hero-content">
        <p className="eyebrow"><span />{siteData.eyebrow}</p>
        <h1>{siteData.headlineLines.map((line) => (
          <span key={`${line.before}${line.accent}${line.after}`}>
            {line.before}{line.accent && <span className="accent-text">{line.accent}</span>}{line.after}
          </span>
        ))}</h1>
        <p className="hero-description">{siteData.heroDescription}</p>
        <p className="hero-callout">{siteData.heroCallout}</p>
        <div className="hero-actions">
          <a className="button button--orange" href={siteData.phoneLink}>
            <PhoneIcon />{siteData.callLabel}
          </a>
          <a className="button button--outline" href={makeWhatsAppUrl(siteData.whatsappMessage)} target="_blank" rel="noreferrer">
            {siteData.whatsappLabel}<ArrowIcon />
          </a>
        </div>
        <div className="hero-location"><span className="location-dot" />{siteData.serviceArea}</div>
      </div>
      <div className="hero-caption"><span>01</span><span className="caption-line" />{siteData.welderName}</div>
    </section>
  );
}

function SectionHeading({ eyebrow, title, intro }) {
  return (
    <div className="section-heading">
      <div>
        <p className="eyebrow"><span />{eyebrow}</p>
        <h2>{title}</h2>
      </div>
      <p className="section-intro">{intro}</p>
    </div>
  );
}

function Services() {
  return (
    <section className="section services-section" id="services">
      <SectionHeading eyebrow={siteData.servicesEyebrow} title={siteData.servicesHeading} intro={siteData.servicesIntro} />
      <div className="services-grid">
        {siteData.services.map((service) => (
          <a
            className="service-card"
            href={service.href || "#contact"}
            key={service.number}
            aria-label={`${service.name}: ${service.detail}`}
          >
            <span className="service-number">{service.number}</span>
            <div className="service-card-bottom">
              <h3>{service.name}</h3>
              <p>{service.detail}</p>
            </div>
            <span className="service-arrow" aria-hidden="true"><ArrowIcon /></span>
          </a>
        ))}
      </div>
    </section>
  );
}

function DesignModal({ design, onClose }) {
  useEffect(() => {
    if (!design) return undefined;
    const oldOverflow = document.body.style.overflow;
    const handleKeyDown = (event) => {
      if (event.key === "Escape") onClose();
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = oldOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [design, onClose]);

  if (!design) return null;

  const message = `${siteData.designMessage}${design.title}. ${siteData.whatsappMessage}`;
  return (
    <div className="lightbox" role="dialog" aria-modal="true" aria-labelledby="lightbox-title" onClick={onClose}>
      <div className="lightbox-panel" onClick={(event) => event.stopPropagation()}>
        <button className="lightbox-close" type="button" aria-label={siteData.closePreviewLabel} onClick={onClose}>×</button>
        <div className="lightbox-image-wrap">
          <img src={design.image} alt={design.alt} />
          <span className="sample-badge">{design.badgeLabel || siteData.sampleLabel}</span>
        </div>
        <div className="lightbox-details">
          <div>
            <span className="design-category">{design.category}</span>
            <h2 id="lightbox-title">{design.title}</h2>
            <p>{design.detail}</p>
          </div>
          <a className="button button--orange lightbox-cta" href={makeWhatsAppUrl(message)} target="_blank" rel="noreferrer">
            {siteData.sendDesignLabel}<ArrowIcon />
          </a>
        </div>
      </div>
    </div>
  );
}

function DesignCard({ design, onSelect }) {
  return (
    <button className="design-card" type="button" onClick={() => onSelect(design)}>
      <span className="design-image-wrap">
        <img src={design.image} alt={design.alt} loading="lazy" decoding="async" />
        <span className="sample-badge">{design.badgeLabel || siteData.sampleLabel}</span>
        <span className="design-open" aria-hidden="true"><ArrowIcon /></span>
      </span>
      <span className="design-card-caption">
        <span><small>{design.category}</small><strong>{design.title}</strong></span>
        <ArrowIcon />
      </span>
    </button>
  );
}

function Gallery() {
  const [activeFilter, setActiveFilter] = useState("All");
  const [selectedDesign, setSelectedDesign] = useState(null);
  const visibleDesigns = activeFilter === "All"
    ? siteData.gallery
    : siteData.gallery.filter((design) => design.category === activeFilter);

  return (
    <section className="section gallery-section" id="gallery">
      <SectionHeading eyebrow={siteData.galleryEyebrow} title={siteData.galleryHeading} intro={siteData.galleryIntro} />
      <div className="filter-list" aria-label={siteData.filterLabel}>
        {siteData.galleryFilters.map((filter) => (
          <button
            className={`filter-button${activeFilter === filter ? " is-active" : ""}`}
            type="button"
            key={filter}
            aria-pressed={activeFilter === filter}
            onClick={() => setActiveFilter(filter)}
          >
            {filter}
          </button>
        ))}
      </div>
      <div className="design-grid">
        {visibleDesigns.map((design) => (
          <DesignCard key={design.id} design={design} onSelect={setSelectedDesign} />
        ))}
      </div>
      <section className="ai-illustrations" aria-label={siteData.aiIllustrationsHeading}>
        <SectionHeading
          eyebrow={siteData.aiIllustrationLabel}
          title={siteData.aiIllustrationsHeading}
          intro={siteData.aiIllustrationsIntro}
        />
        <div className="design-grid ai-illustration-grid">
          {siteData.aiIllustrations.map((design) => (
            <DesignCard key={design.id} design={design} onSelect={setSelectedDesign} />
          ))}
        </div>
      </section>
      <DesignModal design={selectedDesign} onClose={() => setSelectedDesign(null)} />
    </section>
  );
}

function HowWeWork() {
  return (
    <section className="section workflow-section" id="how-we-work">
      <SectionHeading
        eyebrow={siteData.howWeWorkEyebrow}
        title={siteData.howWeWorkHeading}
        intro={siteData.howWeWorkIntro}
      />
      <ol className="workflow-grid">
        {siteData.workSteps.map((step) => (
          <li className="workflow-card" key={step.number}>
            <span className="workflow-number">{step.number}</span>
            <h3>{step.title}</h3>
            <p>{step.detail}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

function About() {
  return (
    <section className="about-section" id="about">
      <div className="about-visual">
        <div className="about-visual-inner">
          <img className="about-logo" src={siteData.logoImage} alt={siteData.logoImageAlt} loading="lazy" />
          <span className="about-stamp">{siteData.aboutStamp.split("\n").map((line) => <span key={line}>{line}<br /></span>)}</span>
        </div>
        <span className="about-side-label">{siteData.aboutSideLabel}</span>
      </div>
      <div className="about-copy">
        <p className="eyebrow"><span />{siteData.aboutEyebrow}</p>
        <h2>{siteData.aboutHeading}</h2>
        <p>{siteData.aboutText}</p>
        <div className="welder-signature">{siteData.welderName}</div>
        <a className="text-link" href={siteData.phoneLink}>{siteData.callNowLabel}<ArrowIcon /></a>
      </div>
    </section>
  );
}

function Contact() {
  return (
    <section className="contact-section" id="contact">
      <div className="contact-copy">
        <p className="eyebrow"><span />{siteData.contactEyebrow}</p>
        <h2>{siteData.contactHeading}</h2>
        <p className="contact-intro">{siteData.contactIntro}</p>
        <a className="contact-row" href={siteData.phoneLink}>
          <span className="contact-icon"><PhoneIcon /></span>
          <span><small>{siteData.phoneLabel}</small><strong>{siteData.phoneDisplay}</strong></span>
          <ArrowIcon />
        </a>
        <a className="contact-row" href={makeWhatsAppUrl(siteData.whatsappMessage)} target="_blank" rel="noreferrer">
          <span className="contact-icon contact-icon--chat" aria-hidden="true">W</span>
          <span><small>{siteData.whatsappContactLabel}</small><strong>{siteData.whatsappContactDescription}</strong></span>
          <ArrowIcon />
        </a>
        <div className="contact-row contact-row--address">
          <span className="contact-icon contact-icon--pin" aria-hidden="true">⌖</span>
          <span><small>{siteData.addressLabel}</small><strong>{siteData.addressText}</strong></span>
        </div>
        <div className="contact-row">
          <span className="contact-icon" aria-hidden="true">12h</span>
          <span><small>{siteData.hoursLabel}</small><strong>{siteData.hoursText}</strong></span>
        </div>
      </div>
      <div className="map-wrap">
        <iframe title={siteData.mapTitle} src={siteData.mapEmbedUrl} loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen />
        <div className="map-label"><span className="location-dot" />{siteData.mapLabel}: {siteData.addressText}</div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="site-footer">
      <a className="brand" href="/" aria-label={`${siteData.businessName} ${siteData.homeLabel}`}>
        <img className="brand-logo" src={siteData.logoImage} alt="" />
        <span className="brand-name">{siteData.businessName}</span>
      </a>
      <p>{siteData.footerNote}</p>
      <a href={siteData.phoneLink}>{siteData.callNowLabel}<ArrowIcon /></a>
      <small>{siteData.copyrightSymbol} {new Date().getFullYear()} {siteData.businessName}. {siteData.copyrightLabel}</small>
    </footer>
  );
}

function MobileContactBar() {
  return (
    <div className="mobile-contact-bar">
      <a className="mobile-contact-button mobile-contact-button--call" href={siteData.phoneLink}><PhoneIcon />{siteData.callLabel}</a>
      <a className="mobile-contact-button mobile-contact-button--whatsapp" href={makeWhatsAppUrl(siteData.whatsappMessage)} target="_blank" rel="noreferrer">{siteData.whatsappLabel}<ArrowIcon /></a>
    </div>
  );
}

function ServicePage({ page }) {
  const relatedPages = page.related
    .map((slug) => servicePages.find((service) => service.path === `/${slug}`))
    .filter(Boolean);

  return (
    <>
      <Header isHome={false} />
      <main className="service-page">
        <nav className="breadcrumbs" aria-label="Breadcrumb">
          <a href="/">Home</a><span aria-hidden="true">/</span><a href="/#services">Services</a><span aria-hidden="true">/</span><span>{page.heading}</span>
        </nav>
        <section className="service-hero">
          <div className="service-hero-copy">
            <p className="eyebrow"><span />{siteData.serviceArea}</p>
            <h1>{page.heading}</h1>
            <p className="service-intro">{page.intro}</p>
            <div className="hero-actions">
              <a className="button button--orange" href={siteData.phoneLink}><PhoneIcon />{siteData.callLabel}</a>
              <a className="button button--outline" href={makeWhatsAppUrl(`Hello, I would like to enquire about ${page.serviceName} in Hassan.`)} target="_blank" rel="noreferrer">
                {siteData.whatsappLabel}<ArrowIcon />
              </a>
            </div>
          </div>
          <figure className="service-hero-visual">
            <img src={page.image} alt={page.imageAlt} fetchpriority="high" />
            <figcaption>{siteData.sampleLabel} — an illustration for discussion, not a completed-job photograph.</figcaption>
          </figure>
        </section>
        <section className="service-details" aria-label={`${page.serviceName} details`}>
          {page.details.map((detail) => (
            <article key={detail.heading}>
              <h2>{detail.heading}</h2>
              <p>{detail.text}</p>
            </article>
          ))}
        </section>
        <section className="service-related">
          <div>
            <p className="eyebrow"><span />MORE SERVICES</p>
            <h2>Other fabrication work in Hassan</h2>
          </div>
          <ul>
            {relatedPages.map((related) => (
              <li key={related.path}><a href={`${related.path}/`}>{related.serviceName}<ArrowIcon /></a></li>
            ))}
          </ul>
        </section>
        <section className="service-contact">
          <div>
            <p className="eyebrow"><span />HASSAN AND NEARBY PLACES</p>
            <h2>Discuss your measurements and requirements</h2>
            <p>Call or send a WhatsApp message to describe the work and arrange a suitable site visit.</p>
          </div>
          <div className="hero-actions">
            <a className="button button--orange" href={siteData.phoneLink}><PhoneIcon />{siteData.callNowLabel}</a>
            <a className="button button--outline" href={makeWhatsAppUrl(siteData.whatsappMessage)} target="_blank" rel="noreferrer">
              {siteData.whatsappLabel}<ArrowIcon />
            </a>
          </div>
        </section>
      </main>
      <Footer />
      <ChatWidget />
      <MobileContactBar />
    </>
  );
}

function updateSearchMetadata(page) {
  const title = page ? page.title : siteData.pageTitle;
  const description = page ? page.description : siteData.metaDescription;
  const canonicalUrl = getCanonicalUrl(page);
  document.title = title;
  const setMeta = (selector, content) => {
    const element = document.querySelector(selector);
    if (element) element.content = content;
  };
  setMeta('meta[name="description"]', description);
  setMeta('meta[property="og:title"]', title);
  setMeta('meta[property="og:description"]', description);
  setMeta('meta[property="og:url"]', canonicalUrl);
  setMeta('meta[name="twitter:title"]', title);
  setMeta('meta[name="twitter:description"]', description);
  const canonical = document.querySelector('link[rel="canonical"]');
  if (canonical) canonical.href = canonicalUrl;

  let schema = document.getElementById("local-business-schema");
  if (!schema) {
    schema = document.createElement("script");
    schema.id = "local-business-schema";
    schema.type = "application/ld+json";
    document.head.append(schema);
  }
  schema.textContent = JSON.stringify(getStructuredData(page));
}

function updateOwnerSettingsMetadata() {
  document.title = `Owner Settings | ${siteData.businessName}`;
  let robots = document.querySelector('meta[name="robots"]');
  if (!robots) {
    robots = document.createElement("meta");
    robots.name = "robots";
    document.head.append(robots);
  }
  robots.content = "noindex,nofollow";
  document.querySelector('link[rel="canonical"]')?.remove();
  document.getElementById("local-business-schema")?.remove();
}

export default function App({ pathname = "/" }) {
  const page = getServicePage(pathname);
  const isOwnerSettings = pathname.replace(/\/+$/, "") === "/owner-settings";

  useEffect(() => {
    if (isOwnerSettings) updateOwnerSettingsMetadata();
    else updateSearchMetadata(page);
  }, [page, isOwnerSettings]);

  if (isOwnerSettings) return <OwnerSettings />;
  if (page) return <ServicePage page={page} />;

  return (
    <>
      <Header isHome />
      <main>
        <Hero />
        <Services />
        <QuoteForm />
        <Gallery />
        <HowWeWork />
        <About />
        <Contact />
      </main>
      <Footer />
      <ChatWidget />
      <MobileContactBar />
    </>
  );
}
