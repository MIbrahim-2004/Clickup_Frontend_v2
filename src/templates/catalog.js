const { hero, sectionGrid } = require('./components');
const { escapeHtml } = require('./utils');

function verifiedLink(url) {
  return `<p class="px-4 pb-8 text-center text-sm text-gray-500">Content checked against the <a class="font-semibold text-purple-700 underline" href="${url}">current public ClickUp page</a>. This is a static frontend replica.</p>`;
}

function capabilitySections(page) {
  const sections = page.sections.slice(0, 6).map((title, index) => ({ title, description: page.capabilities[index] ? `Explore ${page.capabilities[index]} and connected capabilities in this part of ClickUp.` : `Learn more about ${title.toLowerCase()} in ClickUp.`, icon: page.icon }));
  if (!sections.length) sections.push({ title: page.title, description: page.description, icon: page.icon });
  return sectionGrid(sections);
}

function relatedCards(items, current, base = '') {
  const related = items.filter(item => (item.route || `${base}${item.slug}/`) !== current).slice(0, 3);
  return `<section class="bg-gray-50 px-4 py-16"><div class="mx-auto max-w-7xl"><h2 class="text-3xl font-bold">Keep exploring</h2><div class="mt-8 grid gap-5 md:grid-cols-3">${related.map(item => { const route = item.route || `${base}${item.slug}/`; return `<a class="rounded-2xl border border-gray-200 bg-white p-6 hover:border-purple-500" href="${route}"><i class="fa-solid ${item.icon} text-2xl text-purple-700" aria-hidden="true"></i><h3 class="mt-4 text-xl font-bold">${item.title}</h3><p class="mt-2 line-clamp-3 text-sm leading-6 text-gray-600">${item.description}</p><span class="mt-4 inline-block font-bold text-purple-700">Learn more →</span></a>`; }).join('')}</div></div></section>`;
}

function featurePage(page, features) {
  let comparison = '';
  if (page.slug === 'tasks') comparison = `<section class="px-4 py-16"><div class="mx-auto grid max-w-6xl gap-6 md:grid-cols-2"><div class="rounded-3xl bg-gray-100 p-8"><h2 class="text-2xl font-bold">Without ClickUp Tasks</h2><ul class="mt-5 list-disc space-y-3 pl-5 text-gray-600"><li>Work lives in DMs, docs, meetings… and gets missed</li><li>Deadlines slip because nobody knows what’s next</li><li>Your brain becomes the project manager</li><li>Projects stall quietly until it’s too late</li></ul></div><div class="rounded-3xl bg-purple-50 p-8"><h2 class="text-2xl font-bold">With ClickUp Tasks</h2><ul class="mt-5 space-y-3 text-gray-700">${['Every request captured and assigned instantly', 'Everyone knows priorities, owners, and next steps', 'Progress stays visible without chasing updates', 'Work moves forward automatically'].map(item => `<li class="flex gap-3"><i class="fa-solid fa-check mt-1 text-purple-700" aria-hidden="true"></i>${item}</li>`).join('')}</ul></div></div></section>`;
  if (page.slug === 'docs') comparison = `<section class="px-4 py-16"><div class="mx-auto grid max-w-6xl gap-6 md:grid-cols-2"><div class="rounded-3xl bg-gray-100 p-8"><h2 class="text-2xl font-bold">Without ClickUp Docs</h2><ul class="mt-5 list-disc space-y-3 pl-5 text-gray-600"><li>Knowledge scattered across apps no one checks</li><li>Docs disconnected from the tasks they describe</li><li>Hunting through folders for decisions made weeks ago</li><li>Outdated files with no version history to trust</li></ul></div><div class="rounded-3xl bg-purple-50 p-8"><h2 class="text-2xl font-bold">With ClickUp Docs</h2><ul class="mt-5 space-y-3 text-gray-700">${['Every doc attached to the task it serves', 'Real-time collaboration', 'Find any decision in seconds', 'Full version history so nothing is ever truly lost'].map(item => `<li class="flex gap-3"><i class="fa-solid fa-check mt-1 text-purple-700" aria-hidden="true"></i>${item}</li>`).join('')}</ul></div></div></section>`;
  return `<main id="main-content">${hero({ eyebrow: `CLICKUP ${page.title.toUpperCase()}`, title: escapeHtml(page.headline), description: escapeHtml(page.description), image: page.image, imageAlt: `${page.title} in ClickUp` })}${comparison}${capabilitySections(page)}${relatedCards(features, `/features/${page.slug}/`, '/features/')}${verifiedLink(page.sourceUrl)}{{cta}}</main>`;
}

function aiPage(page, pages) {
  return `<main id="main-content">${hero({ eyebrow: `BRAIN² · ${page.title.toUpperCase()}`, title: escapeHtml(page.headline), description: escapeHtml(page.description), image: page.image, imageAlt: `${page.title} in ClickUp Brain`, dark: true })}${capabilitySections(page)}${relatedCards(pages, page.route)}${verifiedLink(page.sourceUrl)}{{cta}}</main>`;
}

function solutionPage(page, solutions) {
  return `<main id="main-content">${hero({ eyebrow: `CLICKUP FOR ${page.title.toUpperCase()}`, title: escapeHtml(page.headline), description: escapeHtml(page.description), image: page.image, imageAlt: `${page.title} workflow in ClickUp` })}${capabilitySections(page)}${relatedCards(solutions, page.route)}${verifiedLink(page.sourceUrl)}{{cta}}</main>`;
}

function solutionsIndex(solutions, industries = false) {
  const source = require('../data/reference-pages.json').find(page => page.route === (industries ? '/industries' : '/teams'));
  const shown = solutions.filter(page => industries ? page.category === 'Industries' : page.path !== '/solutions/process-miner');
  const title = industries ? 'The everything app, for every industry' : source.headings.find(heading => heading.level === 'h1')?.text;
  const description = industries ? 'Explore customizable ClickUp workflows for healthcare, education, agencies, retail, construction, and government.' : source.description;
  return `<main id="main-content"><section class="bg-gradient-to-b from-white to-blue-50 px-4 py-16 text-center"><p class="font-hand text-xl font-semibold text-purple-700">${industries ? 'INDUSTRIES' : 'SOLUTIONS FOR EVERY TEAM'}</p><h1 class="mt-3 text-4xl font-bold sm:text-6xl">${title}</h1><p class="mx-auto mt-5 max-w-3xl text-xl text-gray-600">${description}</p></section><section class="px-4 py-16" data-collection><div class="mx-auto max-w-7xl"><div class="mb-8 grid gap-4 rounded-2xl bg-gray-50 p-5 md:grid-cols-[1fr_16rem]"><div><label class="form-label" for="solution-search">Search solutions</label><input class="form-input" id="solution-search" type="search" placeholder="Search teams and workflows" data-search-input></div><div><label class="form-label" for="solution-category">Solution type</label><select class="form-input" id="solution-category" data-filter="category"><option value="all">All types</option>${[...new Set(shown.map(item => item.category))].map(category => `<option value="${category}">${category}</option>`).join('')}</select></div></div><p class="mb-4 font-semibold text-gray-600" data-result-count aria-live="polite"></p><div class="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">${shown.map(page => `<article class="rounded-3xl border border-gray-200 p-6 hover:border-purple-500" data-collection-item data-category="${page.category}" data-search="${page.title} ${page.description}"><a href="${page.route}"><i class="fa-solid ${page.icon} text-2xl text-purple-700" aria-hidden="true"></i><h2 class="mt-4 text-2xl font-bold">${page.title}</h2><p class="mt-3 line-clamp-3 text-gray-600">${page.description}</p><span class="mt-5 inline-block font-bold text-purple-700">Explore solution →</span></a></article>`).join('')}</div><div class="rounded-2xl bg-gray-50 p-10 text-center" data-empty-state hidden><h2 class="text-2xl font-bold">No matching solutions</h2><p class="mt-2 text-gray-600">Try another search or type.</p></div></div></section>{{cta}}</main>`;
}

function referenceLanding(route, custom = {}) {
  const source = require('../data/reference-pages.json').find(page => page.route === route);
  const headline = custom.title || source.headings.find(heading => heading.level === 'h1')?.text || source.title;
  const sections = source.headings.filter(heading => heading.level === 'h2').slice(0, 6).map(heading => ({ title: heading.text, description: custom.description || source.description, icon: custom.icon || 'fa-layer-group' }));
  return `<main id="main-content">${hero({ eyebrow: custom.eyebrow || 'CLICKUP RESOURCES', title: escapeHtml(headline), description: escapeHtml(custom.description || source.description), image: custom.image || '/assets/images/Screenshot-3.png', imageAlt: headline })}${sections.length ? sectionGrid(sections) : ''}${verifiedLink(`https://clickup.com${route}`)}{{cta}}</main>`;
}

function downloadPage() {
  return `<main id="main-content">${hero({ eyebrow: 'DOWNLOAD CLICKUP', title: 'The everything app for work, on every device', description: 'Download ClickUp on any device and access your work from anywhere. Use ClickUp on mobile, desktop, or add it as a browser extension.', image: '/assets/images/screenshoot.png', imageAlt: 'ClickUp connected apps and devices' })}<section class="px-4 py-16"><div class="mx-auto max-w-7xl"><h2 class="text-3xl font-bold">Choose your platform</h2><div class="mt-8 grid gap-5 md:grid-cols-3">${[
    ['ClickUp for iOS', 'fa-brands fa-apple', 'https://apps.apple.com/us/app/clickup-manage-teams-tasks/id1535098836'],
    ['ClickUp for Android', 'fa-brands fa-android', 'https://play.google.com/store/apps/details?id=co.mangotechnologies.clickup'],
    ['ClickUp for Windows', 'fa-brands fa-windows', 'https://apps.microsoft.com/detail/xpfmmjnl4wbkmp'],
    ['Brain MAX for iOS', 'fa-brands fa-apple', 'https://apps.apple.com/us/app/brain-max-ai-by-clickup/id6741688163'],
    ['Brain MAX for Android', 'fa-brands fa-android', 'https://play.google.com/store/apps/details?id=com.clickup.max'],
    ['Brain MAX Desktop', 'fa-solid fa-desktop', 'https://brain-distribution.clickup.com/download.html']
  ].map(item => `<a class="rounded-3xl border border-gray-200 p-7 hover:border-purple-500" href="${item[2]}" rel="noopener"><i class="${item[1]} text-3xl text-purple-700" aria-hidden="true"></i><h3 class="mt-5 text-2xl font-bold">${item[0]}</h3><p class="mt-3 text-gray-600">Open the official ClickUp download destination.</p><span class="mt-5 inline-block font-bold text-purple-700">Download →</span></a>`).join('')}</div><p class="mt-5 text-sm text-gray-600">External links open official ClickUp or app-store destinations. No download is hosted by this replica.</p></div></section>{{cta}}</main>`;
}

module.exports = { featurePage, aiPage, solutionPage, solutionsIndex, referenceLanding, downloadPage, verifiedLink };
