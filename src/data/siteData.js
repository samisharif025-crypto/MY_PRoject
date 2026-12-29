const whatsappNumber = "9148229764";
const whatsappDigits = `91${whatsappNumber}`;
const siteUrl = "https://hassan-engineering-works.samisharif025.workers.dev";
const experienceYears = 22;

export const siteData = {
  siteUrl,
  businessName: "Hassan Engineering Works",
  monogram: "Engineering Works",
  logoImage: "/images/hassan-engineering-works-logo.jpg",
  logoImageAlt: "Hassan Engineering Works logo",
  welderName: "SamiUlla Shariff",
  experienceYears,
  phone: "9972587697",
  phoneDisplay: "+91 9972587697",
  phoneLink: "tel:+919972587697",
  whatsappNumber,
  whatsappLink: `https://wa.me/${whatsappDigits}`,
  whatsappMessage: "Hello, I would like to enquire about welding work.",
  designMessage: "Hello, I am interested in this design: ",
  serviceArea: "Hassan, Karnataka and nearby places",
  businessAddress: {
    addressLocality: "Hassan",
    addressRegion: "Karnataka",
    addressCountry: "IN",
  },
  addressText: "Hassan, Karnataka",
  hoursText: "12 hours daily; call for exact hours.",
  heroImage: "/images/hero-workshop.svg",
  heroImageAlt: "Sample illustration of welding work",
  heroSampleLabel: "Sample design",
  pageTitle: "Hassan Engineering Works | Mobile Service in Hassan",
  metaDescription:
    `Hassan Engineering Works provides mobile welding and fabrication in Hassan, Karnataka, with ${experienceYears} years of experience. Steel gates, grills, railings, sheds and repairs.`,
  schemaType: "LocalBusiness",
  eyebrow: "MOBILE WELDING & FABRICATION",
  headlineLines: [
    { before: "Mobile welding and ", accent: "", after: "" },
    { before: "fabrication in ", accent: "", after: "" },
    { before: "", accent: "Hassan", after: "" },
  ],
  heroDescription:
    `Hassan Engineering Works offers mobile welding and fabrication in Hassan, Karnataka. With ${experienceYears} years of experience, we work on steel gates, window grills, staircase and balcony railings, roofing sheds, and repairs.`,
  heroCallout: "Call to discuss your work and arrange a visit to your location.",
  callLabel: "Call Now",
  whatsappLabel: "WhatsApp",
  callNowLabel: "Call Now",
  navigationLabel: "Main navigation",
  homeLabel: "home",
  navigation: [
    { label: "Services", href: "#services" },
    { label: "About", href: "#about" },
    { label: "Designs", href: "#gallery" },
    { label: "How we work", href: "#how-we-work" },
    { label: "Contact", href: "#contact" },
  ],
  servicesHeading: "Welding and fabrication services in Hassan",
  servicesIntro:
    "Mobile service for steel gates, window grills, staircase and balcony railings, roofing sheds, and repairs. With 22 years of experience, we can discuss measurements and fitting in Hassan.",
  servicesEyebrow: "WHAT WE DO",
  services: [
    { number: "01", name: "Steel gates", detail: "Steel gates measured for your entrance.", href: "/gate-fabrication-hassan/" },
    { number: "02", name: "Window grills", detail: "Window grills made to suit your opening.", href: "/grill-and-railing-works-hassan/" },
    { number: "03", name: "Staircase and balcony railings", detail: "Railings planned for stairs and balconies.", href: "/grill-and-railing-works-hassan/" },
    { number: "04", name: "Roofing sheds", detail: "Welded frames for roofing sheds.", href: "/roofing-shed-works-hassan/" },
    { number: "05", name: "Welding repairs", detail: "Mobile welding repairs for metal items.", href: "/welding-works-hassan/" },
  ],
  galleryHeading: "Explore design ideas",
  galleryIntro:
    "These are sample designs, not photos of completed jobs. Send us your favourite design on WhatsApp.",
  galleryEyebrow: "DESIGN GALLERY",
  filterLabel: "Filter designs",
  sendDesignLabel: "Send this design on WhatsApp",
  galleryFilters: ["All", "Gates", "Grills", "Railings", "Sheds"],
  sampleLabel: "Sample design",
  aiIllustrationLabel: "AI-generated illustration",
  aiIllustrationsHeading: "AI-generated illustrations",
  aiIllustrationsIntro:
    "These AI-generated images are illustrations for ideas, not photographs of completed work.",
  gallery: [
    {
      id: "modern-main-gate",
      title: "Modern main gate",
      category: "Gates",
      image: "/images/gate-modern.svg",
      alt: "Sample design illustration of a modern metal main gate",
      detail: "A clean-lined metal gate design idea.",
    },
    {
      id: "classic-main-gate",
      title: "Classic main gate",
      category: "Gates",
      image: "/images/gate-classic.svg",
      alt: "Sample design illustration of a classic metal main gate",
      detail: "A decorative metal gate design idea.",
    },
    {
      id: "simple-window-grill",
      title: "Simple window grill",
      category: "Grills",
      image: "/images/window-grill.svg",
      alt: "Sample design illustration of a simple metal window grill",
      detail: "A simple pattern idea for window grills.",
    },
    {
      id: "steel-glass-railing",
      title: "Steel & glass railing",
      category: "Railings",
      image: "/images/railing-glass.svg",
      alt: "Sample design illustration of a steel and glass railing",
      detail: "A contemporary steel and glass railing idea.",
    },
    {
      id: "steel-railing",
      title: "Steel railing",
      category: "Railings",
      image: "/images/railing-steel.svg",
      alt: "Sample design illustration of a steel railing",
      detail: "A simple steel railing design idea.",
    },
    {
      id: "roofing-shed",
      title: "Roofing shed frame",
      category: "Sheds",
      image: "/images/roofing-shed.svg",
      alt: "Sample design illustration of a welded roofing shed frame",
      detail: "A welded-frame roofing shed design idea.",
    },
  ],
  aiIllustrations: Array.from({ length: 26 }, (_, index) => {
    const number = String(index + 1).padStart(2, "0");
    return {
      id: `ai-workshop-${number}`,
      title: `Metal fabrication illustration ${number}`,
      category: "AI illustration",
      image: `/images/ai-illustrations/ai-workshop-${number}.jpeg`,
      alt: `AI-generated illustration of welding and metal fabrication work, image ${number}.`,
      detail: "AI-generated illustration, not a photograph of completed work.",
      badgeLabel: "AI-generated illustration",
    };
  }),
  howWeWorkHeading: "A straightforward process",
  howWeWorkIntro: "From your first call through fitting at your location.",
  howWeWorkEyebrow: "HOW WE WORK",
  workSteps: [
    { number: "01", title: "Call", detail: "Tell us what welding or fabrication work you need." },
    { number: "02", title: "Site visit & measurement", detail: "We come to your place for measurement." },
    { number: "03", title: "Design & quote", detail: "Discuss the design and get a quote for the work." },
    { number: "04", title: "Fabrication & fitting", detail: "We fabricate and fit the work at your location." },
  ],
  aboutHeading: "Mobile welding and fabrication in Hassan",
  aboutEyebrow: "ABOUT THE WELDER",
  aboutText:
    `Hassan Engineering Works is a mobile welding service in Hassan, Karnataka, with ${experienceYears} years of experience. We work on steel gates, window grills, staircase and balcony railings, roofing sheds, and repairs. Call to discuss the work and arrange a visit to your location.`,
  aboutStamp: "MOBILE SERVICE\nHASSAN",
  aboutSideLabel: "WE COME TO YOUR LOCATION",
  contactHeading: "Contact Hassan Engineering Works",
  contactIntro:
    "Mobile service in Hassan for steel gates, window grills, staircase and balcony railings, roofing sheds, and repairs. Call or WhatsApp to arrange a visit. Open 12 hours daily; call for exact hours.",
  contactEyebrow: "GET IN TOUCH",
  addressLabel: "ADDRESS",
  hoursLabel: "WORKING HOURS",
  phoneLabel: "PHONE",
  whatsappContactLabel: "WHATSAPP",
  whatsappContactDescription: "Message us on WhatsApp",
  mapTitle: "Map to Hassan Engineering Works in Hassan, Karnataka",
  mapLabel: "Address",
  closePreviewLabel: "Close design preview",
  footerNote: `Mobile welding and fabrication in Hassan, Karnataka. ${experienceYears} years of experience.`,
  copyrightSymbol: "©",
  copyrightLabel: "All rights reserved.",
  mapEmbedUrl:
    "https://maps.google.com/maps?q=Hassan%2C%20Karnataka&t=&z=12&ie=UTF8&iwloc=&output=embed",
};

export const servicePages = [
  {
    path: "/gate-fabrication-hassan",
    title: "Gate Fabrication in Hassan | Hassan Engineering Works",
    description:
      "Discuss a made-to-measure metal entrance gate with Hassan Engineering Works. Mobile measurement and fitting are available in Hassan and nearby places.",
    heading: "Custom gate fabrication in Hassan",
    image: "/images/gate-modern.svg",
    imageAlt: "Sample design illustration of a modern metal entrance gate",
    intro:
      "Hassan Engineering Works fabricates metal gates for homes and other properties in Hassan and nearby places. Share the opening size, preferred design and how the entrance needs to work, and we can discuss a site visit for measurement.",
    details: [
      {
        heading: "Plan the gate for your entrance",
        text: "A useful gate starts with the opening and the way people or vehicles will pass through it. We discuss the required size, operation and design before preparing a fabrication plan.",
      },
      {
        heading: "Measurement, fabrication and fitting",
        text: "Our mobile service can visit your location in the Hassan area to take measurements. The design and estimate are discussed with you before fabrication and fitting are arranged.",
      },
    ],
    serviceName: "Metal gate fabrication",
    related: ["welding-works-hassan", "steel-fabrication-hassan", "grill-and-railing-works-hassan"],
  },
  {
    path: "/welding-works-hassan",
    title: "Welding Works in Hassan | Mobile Welding Service",
    description:
      "Contact Hassan Engineering Works for mobile welding, metalwork and welding repairs in Hassan, Karnataka and nearby places.",
    heading: "Mobile welding works in Hassan",
    image: "/images/hero-workshop.svg",
    imageAlt: "Illustration representing welding and metal fabrication work",
    intro:
      "Need welding work at your location? Hassan Engineering Works offers mobile welding and fabrication in Hassan and nearby places. Tell us what needs to be made, fitted or repaired so we can discuss the work and whether a site visit is suitable.",
    details: [
      {
        heading: "Welding repairs and fabrication",
        text: "The service includes welding repairs for metal items and welding as part of gates, grills, railings, sheds and other fabrication work listed on this site.",
      },
      {
        heading: "Discuss the job before a visit",
        text: "Call or message a description and, if useful, a photo of the item or location. We can then discuss the requirement and arrange measurement or a visit where appropriate.",
      },
    ],
    serviceName: "Mobile welding and welding repairs",
    related: ["gate-fabrication-hassan", "steel-fabrication-hassan", "roofing-shed-works-hassan"],
  },
  {
    path: "/steel-fabrication-hassan",
    title: "Steel and Metal Fabrication in Hassan | Hassan Engineering Works",
    description:
      "Custom metal fabrication and steel railing work in Hassan, Karnataka, including gates, grills and welded shed frames. Contact us to discuss your requirements.",
    heading: "Metal fabrication services in Hassan",
    image: "/images/railing-steel.svg",
    imageAlt: "Sample design illustration of a steel railing",
    intro:
      "Hassan Engineering Works takes on custom metal fabrication and welding work in Hassan and nearby places. The work described here includes steel gates, window grills, staircase and balcony railings, roofing shed frames, and welding repairs.",
    details: [
      {
        heading: "Start with the item and its measurements",
        text: "Describe what you need, where it will be fitted and any size or design requirements. We can discuss a site measurement and the fabrication approach before work is agreed.",
      },
      {
        heading: "Made-to-measure metalwork",
        text: "Fabrication is planned around the specific location and use. Contact us to confirm whether your particular metalwork requirement is within the services offered.",
      },
    ],
    serviceName: "Custom metal fabrication",
    related: ["gate-fabrication-hassan", "grill-and-railing-works-hassan", "roofing-shed-works-hassan"],
  },
  {
    path: "/grill-and-railing-works-hassan",
    title: "Grill and Railing Works in Hassan | Metal Fabrication",
    description:
      "Ask Hassan Engineering Works about made-to-measure window grills and steel railings for stairs and balconies in Hassan and nearby places.",
    heading: "Window grills and steel railings in Hassan",
    image: "/images/window-grill.svg",
    imageAlt: "Sample design illustration of a metal window grill",
    intro:
      "Hassan Engineering Works fabricates metal window grills and steel railings for stairs and balconies. We serve Hassan and nearby places, with mobile measurement and fitting discussed for your location.",
    details: [
      {
        heading: "Window grills to suit the opening",
        text: "Share the window opening size and the kind of pattern you prefer. We can discuss measurement at the property and the fabrication details before proceeding.",
      },
      {
        heading: "Railings for stairs and balconies",
        text: "Steel railing work can be planned for the space where it will be installed. Discuss the layout, measurements and fitting requirements with us before confirming the job.",
      },
    ],
    serviceName: "Metal window grills and steel railings",
    related: ["gate-fabrication-hassan", "steel-fabrication-hassan", "roofing-shed-works-hassan"],
  },
  {
    path: "/roofing-shed-works-hassan",
    title: "Roofing Shed Works in Hassan | Hassan Engineering Works",
    description:
      "Discuss welded roofing shed frames with Hassan Engineering Works. Mobile measurement and fitting in Hassan and nearby places.",
    heading: "Roofing shed works in Hassan",
    image: "/images/roofing-shed.svg",
    imageAlt: "Sample design illustration of a welded roofing shed frame",
    intro:
      "Hassan Engineering Works fabricates welded frames for roofing sheds in Hassan and nearby places. Each site has different dimensions and fitting needs, so contact us to discuss the location and intended use.",
    details: [
      {
        heading: "Discuss the site and intended use",
        text: "Tell us where the shed is needed, the approximate area and what the cover is intended to do. We can discuss a visit to measure the site and review the fabrication requirement.",
      },
      {
        heading: "Frame fabrication and fitting",
        text: "The frame and fitting plan can be discussed after the site dimensions and requirements are understood. Any material or roofing details should be confirmed directly before work is agreed.",
      },
    ],
    serviceName: "Welded roofing shed frames",
    related: ["steel-fabrication-hassan", "welding-works-hassan", "grill-and-railing-works-hassan"],
  },
];

export function getServicePage(pathname) {
  const normalizedPath = pathname.replace(/\/+$/, "") || "/";
  return servicePages.find((page) => page.path === normalizedPath) || null;
}

export function getCanonicalUrl(page) {
  const path = page ? `${page.path}/` : "/";
  return `${siteUrl}${path}`;
}

export function getStructuredData(page) {
  const businessId = `${siteUrl}/#business`;
  const business = {
    "@type": siteData.schemaType,
    "@id": businessId,
    name: siteData.businessName,
    url: `${siteUrl}/`,
    description: siteData.metaDescription,
    telephone: siteData.phoneDisplay,
    address: {
      "@type": "PostalAddress",
      addressLocality: siteData.businessAddress.addressLocality,
      addressRegion: siteData.businessAddress.addressRegion,
      addressCountry: siteData.businessAddress.addressCountry,
    },
    logo: `${siteUrl}${siteData.logoImage}`,
    image: `${siteUrl}${siteData.logoImage}`,
    areaServed: {
      "@type": "Place",
      name: siteData.serviceArea,
    },
    knowsAbout: siteData.services.map((service) => service.name),
  };
  const pageEntity = page
    ? {
        "@type": "Service",
        name: page.serviceName,
        serviceType: page.serviceName,
        description: page.description,
        areaServed: {
          "@type": "Place",
          name: siteData.serviceArea,
        },
        provider: { "@id": businessId },
      }
    : {
        "@type": "WebSite",
        name: siteData.businessName,
        url: `${siteUrl}/`,
        publisher: { "@id": businessId },
      };

  return {
    "@context": "https://schema.org",
    "@graph": [
      business,
      {
        "@type": "WebPage",
        name: page ? page.title : siteData.pageTitle,
        url: getCanonicalUrl(page),
        description: page ? page.description : siteData.metaDescription,
        mainEntity: pageEntity,
      },
    ],
  };
}
