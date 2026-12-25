// Adds a Content Security Policy to every exported page. Runs after `next build`.
// GitHub Pages can't send custom headers, so the policy goes in a <meta> tag.
// Next.js writes inline scripts that change on every build, so each one is allowed by its hash
// instead of allowing all inline scripts.
import { createHash } from "node:crypto";
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const OUT = "out";
const HCAPTCHA = "https://hcaptcha.com https://*.hcaptcha.com";
const CHARSET = /<meta charSet="utf-8"\s*\/?>/i;

// Google's site verification file must stay exactly as it is.
const pages = readdirSync(OUT, { recursive: true }).filter(
  (file) => file.endsWith(".html") && !/^google[0-9a-f]+\.html$/.test(file),
);
if (pages.length === 0) throw new Error(`No HTML pages found in ${OUT}/`);

for (const page of pages) {
  const path = join(OUT, page);
  const html = readFileSync(path, "utf8");

  if (html.includes('http-equiv="Content-Security-Policy"')) continue;
  if (!CHARSET.test(html)) throw new Error(`No charset tag in ${page}, so the policy can't be added`);

  const hashes = new Set();
  for (const [, attributes, code] of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
    if (/\ssrc=/i.test(attributes) || !code) continue;
    hashes.add(`'sha256-${createHash("sha256").update(code, "utf8").digest("base64")}'`);
  }

  const policy = [
    "default-src 'self'",
    `script-src 'self' ${[...hashes].join(" ")} ${HCAPTCHA}`,
    // Framer Motion and Swiper set inline styles.
    `style-src 'self' 'unsafe-inline' ${HCAPTCHA}`,
    "img-src 'self' data:",
    "font-src 'self' data:",
    `connect-src 'self' https://api.web3forms.com ${HCAPTCHA}`,
    `frame-src ${HCAPTCHA}`,
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
  ].join("; ");

  // The policy only covers what comes after it, so it goes right after the charset tag.
  writeFileSync(
    path,
    html.replace(CHARSET, (tag) => `${tag}<meta http-equiv="Content-Security-Policy" content="${policy}"/>`),
  );
  console.log(`CSP added to ${page} (${hashes.size} inline scripts)`);
}
