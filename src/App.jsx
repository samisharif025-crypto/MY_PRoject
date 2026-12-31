import { getLanguage, languages, setLanguage } from "./i18n/index.js";
import React, { useCallback, useEffect, useRef, useState } from "react";
import ChatWidget from "./ChatWidget.jsx";
import OwnerSettings from "./OwnerSettings.jsx";
import QuoteForm from "./QuoteForm.jsx";
import { featuredDesignIdeas, galleryCategories, getDesignByAssetId } from "./data/gallery.js";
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
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = () => setMenuOpen(false);

  return (
    <header className="site-header">
      <a className="brand" href={isHome ? "#home" : "/"} aria-label={`${siteData.businessName} ${siteData.homeLabel}`}>
        <img className="brand-logo" src={siteData.logoImage} alt="" />
        <span className="brand-name">{siteData.businessName}</span>
      </a>
      <nav id="primary-navigation" className={`primary-nav${menuOpen ? " is-open" : ""}`} aria-label={siteData.navigationLabel}>
        {siteData.navigation.map((item) => (
          <a key={item.href} href={isHome ? item.href : `/${item.href}`} onClick={closeMenu}>{item.label}</a>
        ))}
      </nav>
      <div className="header-actions">
        <select className="language-select" aria-label="Language / ಭಾಷೆ / भाषा" defaultValue={getLanguage()} onChange={(event) => setLanguage(event.target.value)}>
          {languages.map(([code, name]) => <option key={code} value={code}>{name}</option>)}
        </select>
        <a className="button button--small button--orange header-call" href={siteData.phoneLink} aria-label={`${siteData.callNowLabel} ${siteData.phoneDisplay}`}>
          <PhoneIcon /><span>{siteData.callNowLabel}</span>
        </a>
        <button
          className="mobile-menu-toggle"
          type="button"
          aria-label={menuOpen ? siteData.menuCloseLabel : siteData.menuLabel}
          aria-controls="primary-navigation"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((open) => !open)}
        >
          <span aria-hidden="true">{menuOpen ? "×" : "☰"}</span>
        </button>
      </div>
    </header>
  );
}

function Hero() {
  return (
    <section className="hero" id="home">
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
      <figure className="hero-visual">
        <img className="hero-image" src={siteData.heroImage} alt={siteData.heroImageAlt} loading="eager" fetchpriority="high" />
        <figcaption className="hero-sample-label">{siteData.heroSampleLabel}</figcaption>
      </figure>
    </section>
  );
}

function SectionHeading({ eyebrow, title, intro, titleId }) {
  return (
    <div className="section-heading">
      <div>
        <p className="eyebrow"><span />{eyebrow}</p>
        <h2 id={titleId}>{title}</h2>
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
        {siteData.services.map((service) => {
          const design = getDesignByAssetId(service.designAssetId);
          return (
            <a
              className="service-card"
              href={service.href || "#contact"}
              key={service.number}
              aria-label={`${service.name}: ${service.detail}`}
            >
              <div className="service-card-visual">
                {design && <img src={design.thumbnail} alt={design.alt} loading="lazy" decoding="async" />}
                <span className="service-card-kind">{siteData.designIdeaLabel}</span>
              </div>
              <span className="service-number">{service.number}</span>
              <div className="service-card-bottom">
                <h3>{service.name}</h3>
                <p>{service.detail}</p>
              </div>
              <span className="service-arrow" aria-hidden="true"><ArrowIcon /></span>
            </a>
          );
        })}
      </div>
    </section>
  );
}

function Highlights() {
  return (
    <section className="highlights-section" aria-label={siteData.highlightsHeading}>
      <h2 className="highlights-heading">{siteData.highlightsHeading}</h2>
      <div className="highlights-grid">
        {siteData.highlights.map((highlight) => (
          <article className="highlight-card" key={highlight.title}>
            <p className="highlight-value">{highlight.value}</p>
            <h3>{highlight.title}</h3>
            <p className="highlight-detail">{highlight.detail}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

function ProjectLightbox({ items, currentIndex, onNavigate, onClose }) {
  const lightboxRef = useRef(null);
  const closeButtonRef = useRef(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [fullscreenError, setFullscreenError] = useState("");
  const project = items[currentIndex];

  useEffect(() => {
    if (!project) return undefined;
    const oldOverflow = document.body.style.overflow;
    const previousFocus = document.activeElement;
    const handleKeyDown = (event) => {
      if (event.key === "Escape") onClose();
      if (event.key === "ArrowLeft" && items.length > 1) onNavigate(-1);
      if (event.key === "ArrowRight" && items.length > 1) onNavigate(1);
      if (event.key === "Tab") {
        const focusable = lightboxRef.current?.querySelectorAll("button:not(:disabled), a[href], input, select, textarea, [tabindex]:not([tabindex='-1'])");
        if (!focusable?.length) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };
    const handleFullscreenChange = () => {
      setIsFullscreen(document.fullscreenElement === lightboxRef.current);
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);
    document.addEventListener("fullscreenchange", handleFullscreenChange);
    closeButtonRef.current?.focus();
    return () => {
      document.body.style.overflow = oldOverflow;
      window.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
      previousFocus?.focus?.();
    };
  }, [Boolean(project), items.length, onClose, onNavigate]);

  if (!project) return null;

  const toggleFullscreen = async () => {
    setFullscreenError("");
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else if (lightboxRef.current?.requestFullscreen) {
        await lightboxRef.current.requestFullscreen();
      } else {
        setFullscreenError("Full-screen viewing is not supported by this browser.");
      }
    } catch {
      setFullscreenError("Full-screen viewing could not be opened on this device.");
    }
  };
  const projectAlt = project.alt
    || `${project.title}, ${project.category.toLowerCase()} project by Hassan Engineering Works${project.location ? ` in ${project.location}` : " in Hassan, Karnataka"}`;

  return (
    <div className="project-lightbox-backdrop" onClick={(event) => {
      if (event.target === event.currentTarget) onClose();
    }}>
      <div className="project-lightbox" ref={lightboxRef} role="dialog" aria-modal="true" aria-labelledby="project-lightbox-title">
        <div className="project-lightbox-toolbar">
          <button className="project-lightbox-action" type="button" onClick={toggleFullscreen} aria-pressed={isFullscreen}>
            {isFullscreen ? "Exit full screen" : "View full screen"}
          </button>
          <button className="project-lightbox-close" ref={closeButtonRef} type="button"           aria-label="Close gallery item" onClick={onClose}>×</button>
        </div>
        <div className="project-lightbox-image-row">
          <button
            className="project-lightbox-nav"
            type="button"
            aria-label="Previous gallery item"
            disabled={items.length < 2}
            onClick={() => onNavigate(-1)}
          >
            <span aria-hidden="true">‹</span><span>Previous</span>
          </button>
          <img className="project-lightbox-image" src={project.fullImage || project.image} alt={projectAlt} decoding="async" />
          <button
            className="project-lightbox-nav"
            type="button"
            aria-label="Next gallery item"
            disabled={items.length < 2}
            onClick={() => onNavigate(1)}
          >
            <span>Next</span><span aria-hidden="true">›</span>
          </button>
        </div>
        <div className="project-lightbox-details">
          <div>
            <span className="project-category">{project.category}</span>
            <h2 id="project-lightbox-title">{project.title}</h2>
            {project.isConceptIllustration && (
              <p className="project-concept-note">{siteData.designIdeaLabel} · {siteData.galleryIntro}</p>
            )}
            {project.description && <p>{project.description}</p>}
            {project.location && <p className="project-location">{project.location}</p>}
            {project.completionDate && <p><time dateTime={project.completionDate}>{project.completionDate}</time></p>}
          </div>
          <p className="project-lightbox-count" aria-live="polite">{currentIndex + 1} of {items.length}</p>
          {fullscreenError && <p className="project-fullscreen-error" role="status">{fullscreenError}</p>}
        </div>
      </div>
    </div>
  );
}

function ProjectCard({ project, onOpen }) {
  const imageAlt = project.alt
    || `${project.title}, ${project.category.toLowerCase()} project by Hassan Engineering Works${project.location ? ` in ${project.location}` : " in Hassan, Karnataka"}`;
  const viewLabel = project.isConceptIllustration
    ? `View AI concept illustration: ${project.title}`
    : `View project photo: ${project.title}`;
  const openLabel = project.isConceptIllustration ? "View illustration" : "View photo";

  return (
    <article className="project-card">
      <button className="project-card-image-button" type="button" onClick={onOpen} aria-label={viewLabel}>
        <img className="project-card-image" src={project.thumbnail || project.image} alt={imageAlt} loading="lazy" decoding="async" />
        {project.isConceptIllustration && <span className="project-card-kind">{siteData.designIdeaLabel}</span>}
        <span className="project-card-open">{openLabel}</span>
      </button>
      <div className="project-card-copy">
        <span className="project-category">{project.category}</span>
        <h3>{project.title}</h3>
        {project.description && <p>{project.description}</p>}
        {(project.location || project.completionDate) && (
          <div className="project-card-meta">
            {project.location && <span>{project.location}</span>}
            {project.completionDate && <time dateTime={project.completionDate}>{project.completionDate}</time>}
          </div>
        )}
      </div>
    </article>
  );
}

function ProjectGrid({ items, onOpen }) {
  return (
    <div className="project-grid">
      {items.map((project, index) => (
        <ProjectCard key={project.id} project={project} onOpen={() => onOpen(index)} />
      ))}
    </div>
  );
}

function GalleryCategoryCard({ category, onOpen }) {
  const designCount = category.designs.length;

  return (
    <article className="project-card gallery-category-card">
      <button
        className="project-card-image-button"
        type="button"
        onClick={onOpen}
        aria-label={`View ${category.name}, ${designCount} ${designCount === 1 ? "design" : "designs"}`}
      >
        {category.coverImage ? (
          <img
            className="project-card-image"
            src={category.coverImage}
            alt={`${category.name} AI concept cover; not completed work.`}
            loading="lazy"
            decoding="async"
          />
        ) : (
          <span className="gallery-category-placeholder">Designs coming soon</span>
        )}
        {category.coverImage && <span className="project-card-kind">{siteData.designIdeaLabel}</span>}
        <span className="project-card-open">Browse category</span>
      </button>
      <div className="project-card-copy gallery-category-copy">
        <span className="project-category">Category</span>
        <h3>{category.name}</h3>
        <p className="gallery-category-count">
          {designCount} {designCount === 1 ? "design" : "designs"}
        </p>
        <button className="button button--orange gallery-category-action" type="button" onClick={onOpen}>
          View all designs
        </button>
      </div>
    </article>
  );
}

function Gallery() {
  const [activeCategoryId, setActiveCategoryId] = useState(null);
  const [visibleCount, setVisibleCount] = useState(9);
  const [selectedIndex, setSelectedIndex] = useState(null);
  const activeCategory = galleryCategories.find((category) => category.id === activeCategoryId);
  const visibleDesigns = activeCategory?.designs.slice(0, visibleCount) || [];
  const selectCategory = useCallback((categoryId) => {
    setActiveCategoryId(categoryId);
    setVisibleCount(9);
    setSelectedIndex(null);
  }, []);
  const closeLightbox = useCallback(() => setSelectedIndex(null), []);
  const navigateLightbox = useCallback((offset) => {
    setSelectedIndex((current) => {
      if (current === null || !activeCategory?.designs.length) return null;
      const count = activeCategory.designs.length;
      return (current + offset + count) % count;
    });
  }, [activeCategory]);

  return (
    <section className="section gallery-section" id="gallery">
      <SectionHeading eyebrow={siteData.designIdeasEyebrow} title={siteData.designIdeasHeading} intro={siteData.designIdeasIntro} />
      <p className="design-disclaimer">{siteData.galleryIntro}</p>
      <div className="featured-ideas-grid">
        {featuredDesignIdeas.map(({ design, serviceIndex }) => {
          const service = siteData.services[serviceIndex];
          const message = `${siteData.designWhatsAppMessagePrefix} ${service.name}.`;
          return (
            <article className="design-idea-card" key={design.id}>
              <div className="design-idea-image-wrap">
                <img src={design.thumbnail} alt={design.alt} loading="lazy" decoding="async" />
                <span className="project-card-kind">{siteData.designIdeaLabel}</span>
              </div>
              <div className="design-idea-copy">
                <h3>{service.name}</h3>
                <a
                  className="button button--orange"
                  href={makeWhatsAppUrl(message)}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {siteData.askAboutDesignLabel}<ArrowIcon />
                </a>
              </div>
            </article>
          );
        })}
      </div>
      <div className="gallery-library-heading">
        <h3>{siteData.galleryHeading}</h3>
        <a className="text-link" href="#gallery-filters">{siteData.browseAllDesignIdeasLabel}<ArrowIcon /></a>
      </div>
      <div className="filter-list" id="gallery-filters" role="group" aria-label={siteData.galleryFilterLabel}>
        <button
          className={`filter-button${activeCategoryId === null ? " is-active" : ""}`}
          type="button"
          aria-pressed={activeCategoryId === null}
          onClick={() => selectCategory(null)}
        >
          {siteData.galleryHeading}
        </button>
        {galleryCategories.map((category) => (
          <button
            className={`filter-button${activeCategoryId === category.id ? " is-active" : ""}`}
            type="button"
            key={category.id}
            aria-pressed={activeCategoryId === category.id}
            onClick={() => selectCategory(category.id)}
          >
            {category.name}
          </button>
        ))}
      </div>
      {activeCategory ? (
        <>
          <div className="gallery-category-heading">
            <div>
              <p className="eyebrow"><span />SELECTED CATEGORY</p>
              <h3>{activeCategory.name}</h3>
              <p>{activeCategory.designs.length} {activeCategory.designs.length === 1 ? "design" : "designs"}</p>
            </div>
            <button className="filter-button" type="button" onClick={() => selectCategory(null)}>
              {siteData.galleryHeading}
            </button>
          </div>
          {activeCategory.designs.length ? (
            <>
              <ProjectGrid items={visibleDesigns} onOpen={setSelectedIndex} />
              {visibleCount < activeCategory.designs.length && (
                <div className="gallery-load-more-wrap">
                  <button
                    className="button button--outline gallery-load-more"
                    type="button"
                    onClick={() => setVisibleCount((count) => Math.min(count + 9, activeCategory.designs.length))}
                  >
                    Load more
                  </button>
                </div>
              )}
            </>
          ) : (
            <div className="project-empty" role="status">
              <p>Designs coming soon</p>
            </div>
          )}
        </>
      ) : (
        <div className="project-grid gallery-category-grid">
          {galleryCategories.map((category) => (
            <GalleryCategoryCard
              key={category.id}
              category={category}
              onOpen={() => selectCategory(category.id)}
            />
          ))}
        </div>
      )}
      {selectedIndex !== null && activeCategory && (
        <ProjectLightbox
          items={activeCategory.designs}
          currentIndex={selectedIndex}
          onNavigate={navigateLightbox}
          onClose={closeLightbox}
        />
      )}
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
        <div className="owner-photo-placeholder" role="img" aria-label={siteData.ownerPhotoPlaceholderLabel}>
          <span className="owner-photo-mark" aria-hidden="true">HEW</span>
          <span>{siteData.ownerPhotoPlaceholderLabel}</span>
        </div>
        <span className="about-stamp">{siteData.aboutStamp.split("\n").map((line) => <span key={line}>{line}<br /></span>)}</span>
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
    <div className="contact-section">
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
    </div>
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
            <figcaption>{siteData.heroSampleLabel} — an illustration for discussion, not a completed-job photograph.</figcaption>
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
        <Highlights />
        <Services />
        <Gallery />
        <HowWeWork />
        <section className="about-contact-section" id="contact">
          <div className="about-contact-main">
            <About />
            <QuoteForm />
          </div>
          <Contact />
        </section>
      </main>
      <Footer />
      <ChatWidget />
      <MobileContactBar />
    </>
  );
}
