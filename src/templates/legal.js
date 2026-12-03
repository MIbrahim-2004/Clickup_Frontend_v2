const { escapeHtml } = require('./utils');
const legalContent = require('../data/legal-content.json');

const legalPages = {
  '/terms': { title: 'Terms of Service', label: 'Terms' },
  '/terms/privacy': { title: 'Privacy Policy', label: 'Privacy' },
  '/terms/security-policy': { title: 'Security Policy', label: 'Security' },
  '/terms/cookies': { title: 'Cookies & Tracking', label: 'Cookies' },
  '/terms/dpa': { title: 'Data Protection Addendum', label: 'DPA' },
  '/terms/dpa/subprocessors': { title: 'Subprocessors', label: 'Subprocessors' },
  '/terms/ai': { title: 'ClickUp AI Additional Terms', label: 'AI Terms' },
  '/terms/developer-terms': { title: 'ClickUp Developer Terms', label: 'Developer Terms' },
  '/terms/integration-manager': { title: 'ClickUp Integration Manager Additional Terms', label: 'Integration Manager' }
};

function legalNavigation(current) {
  return `<nav class="mb-10 flex flex-wrap gap-2" aria-label="Legal policies">${Object.entries(legalPages).map(([route, page]) => `<a class="min-h-11 rounded-lg border border-gray-200 px-3 py-2 text-sm font-semibold ${route === current ? 'bg-black text-white' : 'bg-white text-gray-700 hover:bg-gray-100'}" href="${route}/" ${route === current ? 'aria-current="page"' : ''}>${page.label}</a>`).join('')}</nav>`;
}

function formatLegal(text) {
  const blocks = text.split(/\n{2,}/).map(block => block.trim()).filter(Boolean);
  const headings = [];
  const content = blocks.map((block, index) => {
    const id = `legal-section-${index}`;
    const singleLine = !block.includes('\n');
    if (singleLine && block.length < 180 && /^\d+\.\d+\.\s+/.test(block)) { headings.push({ id, text: block, level: 3 }); return `<h2 id="${id}">${escapeHtml(block)}</h2>`; }
    if (singleLine && block.length < 180 && (/^\d+\.\s+/.test(block) || /^[A-Z][A-Z &]+$/.test(block))) { headings.push({ id, text: block, level: 2 }); return `<h2 id="${id}">${escapeHtml(block)}</h2>`; }
    if (singleLine && block.length < 120 && /^(What|Why|Where|When|How|Who|Does|Do we|Is the|Can I|Could my)/.test(block) && block.endsWith('?')) { headings.push({ id, text: block, level: 2 }); return `<h2 id="${id}">${escapeHtml(block)}</h2>`; }
    return `<p>${escapeHtml(block).replace(/\n/g, '<br>')}</p>`;
  }).join('');
  return { content, headings };
}

function legalPage(route) {
  const page = legalPages[route];
  const source = legalContent[route];
  const formatted = formatLegal(source.text);
  return `<main id="main-content" class="bg-gray-50 px-4 py-12"><div class="mx-auto max-w-5xl">${legalNavigation(route)}<header class="rounded-3xl bg-white p-7 shadow-sm sm:p-10"><p class="font-hand text-xl font-semibold text-purple-700">CLICKUP LEGAL</p><h1 class="mt-2 text-4xl font-bold sm:text-5xl">${page.title}</h1><p class="mt-4 max-w-3xl text-gray-600">Captured from the current public ClickUp policy on 2026-11-26. This local copy is for the website replica; use the authoritative source for the latest legal terms.</p><a class="mt-5 inline-flex min-h-11 items-center font-bold text-purple-700 underline" href="https://clickup.com${route}" rel="noopener">View authoritative current policy →</a></header><div class="mt-8 rounded-3xl bg-white p-6 sm:p-10">${formatted.headings.length ? `<nav class="mb-8 rounded-2xl bg-purple-50 p-5" aria-label="On this page"><h2 class="text-lg font-bold">On this page</h2><ul class="mt-3 grid gap-2 md:grid-cols-2">${formatted.headings.slice(0, 20).map(heading => `<li><a class="text-purple-700 underline" href="#${heading.id}">${escapeHtml(heading.text)}</a></li>`).join('')}</ul></nav>` : ''}<article class="prose-legal">${formatted.content}</article></div>${route === '/terms/cookies' ? `<section class="mt-8 rounded-3xl bg-white p-7" aria-labelledby="cookie-preferences"><h2 id="cookie-preferences" class="text-2xl font-bold">Local demo cookie preferences</h2><p class="mt-3 text-gray-600">This static replica sets no tracking cookies. These buttons only save your selected preference in this browser.</p><div class="mt-5 flex flex-wrap gap-3"><button class="button-dark" type="button" data-cookie-choice="Necessary only">Necessary only</button><button class="button-secondary" type="button" data-cookie-choice="Allow demo analytics">Allow demo analytics</button></div><p class="mt-4 font-semibold text-gray-700" role="status" data-cookie-status aria-live="polite">No preference selected in this session.</p></section>` : ''}</div></main>`;
}

function accessibilityPage() {
  return `<main id="main-content" class="bg-gray-50 px-4 py-12"><div class="mx-auto max-w-4xl">${legalNavigation('/terms/accessibility')}<article class="rounded-3xl bg-white p-7 sm:p-10"><p class="font-hand text-xl font-semibold text-purple-700">PROJECT ACCESSIBILITY</p><h1 class="mt-2 text-4xl font-bold sm:text-5xl">Accessibility statement</h1><div class="prose-legal mt-8"><p><strong>Verification note:</strong> ClickUp’s <a href="https://clickup.com/terms/accessibility">/terms/accessibility</a> URL returned its reference 404 page during inspection on 2026-11-26. This is therefore an accessibility statement for this local replica, not reproduced ClickUp legal text.</p><h2>Our implementation commitments</h2><p>This project aims for semantic structure, keyboard-operable navigation and controls, visible focus indicators, meaningful headings, labeled forms, responsive layouts, reduced-motion support, and sufficient color contrast.</p><h2>Interaction behavior</h2><ul><li>Desktop dropdowns support click, keyboard entry, Escape, and outside-click dismissal.</li><li>The mobile menu and nested navigation expose expanded state and close with Escape or a visible close control.</li><li>Forms provide inline validation and explicit demo-only success feedback.</li><li>Dynamic content respects reduced-motion preferences and hidden content is removed from display.</li></ul><h2>Testing</h2><p>Routes are checked at 375, 768, 1024, and 1440 pixels for overflow, heading count, browser errors, missing responses, and direct-route loading. Automated checks complement screenshot and keyboard review; they are not a substitute for assistive-technology testing.</p><h2>Feedback</h2><p>This static demo has no support backend. For official ClickUp accessibility or support questions, use the <a href="https://help.clickup.com/hc/en-us">ClickUp Help Center</a>.</p></div></article></div></main>`;
}

module.exports = { legalPages, legalPage, accessibilityPage };
