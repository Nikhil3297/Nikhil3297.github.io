import type { Metadata } from "next";

import Footer from "@/components/Footer";
import About from "@/components/sections/About";
import Contact from "@/components/sections/Contact";
import Experience from "@/components/sections/Experience";
import Hero from "@/components/sections/Hero";
import Services from "@/components/sections/Services";
import Work from "@/components/sections/Work";
import { seo, site, socials } from "@/lib/data";

// Set here rather than in the layout, so the 404 page doesn't claim to be the home page.
export const metadata: Metadata = { alternates: { canonical: "/" } };

// Structured data that tells search engines who the site is about.
const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "ProfilePage",
      "@id": `${seo.url}/#page`,
      url: `${seo.url}/`,
      name: seo.title,
      description: seo.description,
      inLanguage: "en",
      isPartOf: { "@id": `${seo.url}/#website` },
      mainEntity: { "@id": `${seo.url}/#person` },
    },
    { "@type": "WebSite", "@id": `${seo.url}/#website`, url: `${seo.url}/`, name: site.name },
    {
      "@type": "Person",
      "@id": `${seo.url}/#person`,
      name: site.name,
      url: `${seo.url}/`,
      image: `${seo.url}/avatar-800.webp`,
      jobTitle: "WordPress Developer",
      description: seo.description,
      address: {
        "@type": "PostalAddress",
        addressLocality: "Navi Mumbai",
        addressRegion: "Maharashtra",
        addressCountry: "IN",
      },
      knowsAbout: ["WordPress", "WooCommerce", "Shopify", "Elementor", "PHP", "Page speed optimisation", "Technical SEO"],
      sameAs: socials.filter(({ href }) => href.startsWith("http")).map(({ href }) => href),
    },
  ],
};

// One scrolling page; each section's id matches a nav link.
export default function Home() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }}
      />
      <main>
        <Hero />
        <About />
        <Services />
        <Work />
        <Experience />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
