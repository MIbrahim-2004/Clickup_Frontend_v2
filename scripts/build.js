const fs = require('fs');
const path = require('path');
const navigation = require('../src/data/navigation');
const features = require('../src/data/features');
const featurePages22 = require('../src/data/feature-pages-22.json');
const featureSubpages = require('../src/data/feature-subpages');
const aiPages = require('../src/data/ai-pages');
const solutions = require('../src/data/solutions');
const collections = require('../src/data/collections');
const core = require('../src/templates/core');
const catalog = require('../src/templates/catalog');
const { collectionPage } = require('../src/templates/collections');
const comparisons = require('../src/data/comparisons');
const { detailPage, comparisonPage } = require('../src/templates/details');
const companyData = require('../src/data/company');
const company = require('../src/templates/company');
const { legalPages, legalPage, accessibilityPage } = require('../src/templates/legal');

const root = path.resolve(__dirname, '..');
const dist = path.join(root, 'dist');

function escapeHtml(value = '') {
  return String(value).replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);
}

function linkAttributes(href) {
  return /^https?:/.test(href) ? ` href="${escapeHtml(href)}" rel="noopener"` : ` href="${escapeHtml(href)}"`;
}

function desktopDropdown(dropdown) {
  return `<button class="dropdown-toggle" type="button" aria-expanded="false" aria-controls="dropdown-${dropdown.id}" data-dropdown-toggle="${dropdown.id}">${dropdown.label}<i class="fa-solid fa-angle-down text-xs" aria-hidden="true"></i></button>`;
}

function dropdownPanel(dropdown) {
  const columns = dropdown.columns.map(column => `<div><h2 class="mb-3 px-2 text-xs font-semibold uppercase tracking-widest text-gray-500">${column.title}</h2><ul>${column.items.map(item => {
    const [label, href, description, icon] = item;
    return `<li><a class="dropdown-link"${linkAttributes(href)}>${icon ? `<span class="dropdown-icon"><i class="fa-solid ${icon}" aria-hidden="true"></i></span>` : ''}<span><span class="block">${label}</span>${description ? `<span class="mt-0.5 block text-xs font-normal text-gray-500">${description}</span>` : ''}</span></a></li>`;
  }).join('')}</ul></div>`).join('');
  const grid = { intelligence: 'grid-cols-6', product: 'grid-cols-5', solutions: 'grid-cols-4', learn: 'grid-cols-4' }[dropdown.id];
  return `<div id="dropdown-${dropdown.id}" class="dropdown-panel" data-dropdown="${dropdown.id}"><div class="mx-auto grid max-w-[1400px] ${grid} gap-6 px-8 py-7">${columns}</div></div>`;
}

function mobileGroup(dropdown) {
  return `<div class="py-1"><button class="flex min-h-14 w-full items-center justify-between text-left text-2xl font-semibold" type="button" aria-expanded="false" aria-controls="mobile-${dropdown.id}" data-mobile-submenu>${dropdown.label}<i class="fa-solid fa-angle-right text-base" aria-hidden="true"></i></button><div id="mobile-${dropdown.id}" class="hidden pb-4" data-mobile-panel>${dropdown.columns.map(column => `<div class="mb-4"><h2 class="mb-1 text-xs font-bold uppercase tracking-wider text-gray-500">${column.title}</h2>${column.items.map(item => `<a class="flex min-h-11 items-center py-2 text-base font-medium text-gray-700"${linkAttributes(item[1])}>${item[0]}</a>`).join('')}</div>`).join('')}</div></div>`;
}

function footerColumn(column) {
  return `<div><h2 class="mb-2 px-1 font-semibold text-black">${column.title}</h2><ul>${column.items.map(item => `<li><a class="flex min-h-8 items-center rounded-lg px-1 py-1 text-sm font-medium text-gray-600 hover:bg-white hover:text-black"${linkAttributes(item[1])}>${item[0]}</a></li>`).join('')}</ul></div>`;
}

function copyDirectory(source, destination) {
  if (!fs.existsSync(source)) return;
  fs.cpSync(source, destination, { recursive: true });
}

function renderClickUpPage(page) {
  const layout = fs.readFileSync(path.join(root, 'src/layouts/clickup.html'), 'utf8');
  const header = fs.readFileSync(path.join(root, 'src/partials/cu-header.html'), 'utf8');
  const footer = page.footer === false ? '' : fs.readFileSync(path.join(root, 'src/partials/cu-footer.html'), 'utf8');
  const ctasFile = page.navCtas === 'enterprise' ? 'src/partials/cu-nav-ctas-enterprise.html' : 'src/partials/cu-nav-ctas-default.html';
  const navCtas = fs.readFileSync(path.join(root, ctasFile), 'utf8');
  const cssLinks = [
    ...(page.cssFiles || []).map(f => `  <link rel="stylesheet" href="/assets/cu-css/${f}">`),
    ...(page.outputCss ? ['  <link rel="stylesheet" href="/assets/css/output.css">'] : [])
  ].join('\n');
  const rawCta = fs.readFileSync(path.join(root, 'src/partials/cta.html'), 'utf8');
  const resolvedContent = String(page.content || '').replace(/{{cta}}/g, rawCta);
  const values = {
    title: page.title,
    description: page.description,
    cssLinks,
    wrapperOpen: page.wrapperOpen || '<div data-testid="default-layout" data-content-source="next-static">',
    wrapperClose: page.wrapperClose || '</div>',
    header: header.replace('{{navCtas}}', navCtas),
    content: resolvedContent,
    footer
  };
  let html = layout;
  for (const [key, value] of Object.entries(values)) html = html.replaceAll(`{{${key}}}`, value);
  const destination = path.join(dist, page.route, 'index.html');
  fs.mkdirSync(path.dirname(destination), { recursive: true });
  fs.writeFileSync(destination, html);
}

function renderDocsPage(page) {
  const layout = fs.readFileSync(path.join(root, 'src/layouts/docs.html'), 'utf8');
  const inlineStyles = fs.readFileSync(path.join(root, 'src/partials/docs-inline-styles.html'), 'utf8');
  const cssLinks = (page.cssFiles || []).map(f => `  <link rel="stylesheet" href="/assets/cu-css/${f}">`).join('\n');
  let html = layout;
  const values = {
    title: page.title,
    description: page.description || '',
    cssLinks,
    inlineStyles,
    bodyClass: page.bodyClass || '',
    content: page.content
  };
  for (const [key, value] of Object.entries(values)) {
    html = html.replaceAll(`{{${key}}}`, value);
  }
  const destination = path.join(dist, page.route, 'index.html');
  fs.mkdirSync(path.dirname(destination), { recursive: true });
  fs.writeFileSync(destination, html);
}

function renderSprawlPage(page) {
  const layout = fs.readFileSync(path.join(root, 'src/layouts/sprawl.html'), 'utf8');
  const inlineStyles = fs.readFileSync(path.join(root, 'src/partials/sprawl-inline-styles.html'), 'utf8');
  const cssLinks = (page.cssFiles || []).map(f => `  <link rel="stylesheet" href="/assets/cu-css/${f}">`).join('\n');
  let html = layout;
  const values = {
    title: page.title,
    description: page.description || '',
    cssLinks,
    inlineStyles,
    content: page.content
  };
  for (const [key, value] of Object.entries(values)) {
    html = html.replaceAll(`{{${key}}}`, value);
  }
  const destination = path.join(dist, page.route, 'index.html');
  fs.mkdirSync(path.dirname(destination), { recursive: true });
  fs.writeFileSync(destination, html);
}

function renderPage(page) {
  if (page.layout === 'clickup') return renderClickUpPage(page);
  if (page.layout === 'docs') return renderDocsPage(page);
  if (page.layout === 'sprawl') return renderSprawlPage(page);
  const base = fs.readFileSync(path.join(root, 'src/layouts/base.html'), 'utf8');
  const header = fs.readFileSync(path.join(root, 'src/partials/header.html'), 'utf8');
  const footer = fs.readFileSync(path.join(root, 'src/partials/footer.html'), 'utf8');
  const values = {
    title: page.title,
    description: page.description,
    header: page.chrome === false ? '' : header,
    content: page.content,
    footer: page.chrome === false ? '' : footer,
    desktopDropdowns: navigation.dropdowns.map(desktopDropdown).join('\n'),
    desktopPanels: navigation.dropdowns.map(dropdownPanel).join('\n'),
    mobileNavigation: navigation.dropdowns.map(mobileGroup).join('\n'),
    footerColumns: navigation.footer.map(footerColumn).join('\n'),
    year: new Date().getFullYear()
  };
  let html = base;
  for (const [key, value] of Object.entries(values)) html = html.replaceAll(`{{${key}}}`, value);
  html = html.replace(/{{cta}}/g, fs.readFileSync(path.join(root, 'src/partials/cta.html'), 'utf8'));
  const destination = page.route === '/404.html' ? path.join(dist, '404.html') : path.join(dist, page.route, 'index.html');
  fs.mkdirSync(path.dirname(destination), { recursive: true });
  fs.writeFileSync(destination, html);
}

function build() {
  fs.rmSync(dist, { recursive: true, force: true });
  fs.mkdirSync(path.join(dist, 'assets/css'), { recursive: true });
  copyDirectory(path.join(root, 'src/assets'), path.join(dist, 'assets'));
  copyDirectory(path.join(root, 'src/js'), path.join(dist, 'assets/js'));
  fs.copyFileSync(path.join(root, '_redirects'), path.join(dist, '_redirects'));
  renderPage({
    layout: 'clickup',
    route: '/',
    title: 'ClickUp™ | Maximize productivity • Software, AI, and humans converge',
    description: 'One Workspace built to think and work. ClickUp connects your work, knowledge, and conversations to AI that can find answers, take action, and build alongside you.',
    wrapperOpen: '<div class="isHomePage isStaticHomePage v4-homepage" id="gb-wrapper-home"><div data-testid="default-layout" data-content-source="next-static">',
    wrapperClose: '</div></div>',
    cssFiles: [
      'a38250de86c615bd.css', 'c77bd1c0c2769aa1.css', 'fefff07900ed2c11.css',
      'd7c986e28084d1dc.css', '6fc5f6528cac94ba.css', '1100dc73fc7cd898.css',
      '73c7b3a45b5eff95.css', 'b21d2547e2b04f63.css'
    ],
    content: fs.readFileSync(path.join(root, 'src/pages/home.html'), 'utf8')
  });
  renderPage({
    route: '/404.html', title: 'Page not found | ClickUp', description: 'The requested page could not be found.',
    content: fs.readFileSync(path.join(root, 'src/pages/404.html'), 'utf8')
  });

  renderPage({
    layout: 'clickup',
    route: '/brain/',
    title: 'ClickUp Brain² | One AI to Replace them All',
    description: 'The best AI is your AI. Meet your company’s Brain²: multiplayer AI with your context, every model in one subscription, and a self-updating company brain.',
    wrapperOpen: '<div data-testid="default-layout" data-content-source="next-static"><div class="Brain2_wrapper__ENQ1_ v5" data-testid="brain-2">',
    wrapperClose: '</div></div>',
    cssFiles: ['a38250de86c615bd.css', 'ebdaba14e6755841.css', 'fefff07900ed2c11.css', '43572a7098d879d0.css'],
    content: fs.readFileSync(path.join(root, 'src/pages/brain.html'), 'utf8')
  });
  renderPage({
    layout: 'clickup',
    route: '/brain/agents/',
    title: 'ClickUp Super Agents | AI Agents That Work Like Human Teammates',
    description: 'Meet ClickUp Super Agents: AI teammates with infinite memory and knowledge that assign, message, mention, and work 24/7 alongside your team.',
    wrapperOpen: '<div data-testid="default-layout" data-content-source="next-static"><div class="SuperAgentsV2_navShell__YLU3p">',
    wrapperClose: '</div></div>',
    cssFiles: ['a38250de86c615bd.css', 'ebdaba14e6755841.css', '2335dcdf8cdbe0a0.css'],
    content: fs.readFileSync(path.join(root, 'src/pages/brain-agents.html'), 'utf8')
  });
  renderPage({
    layout: 'clickup',
    route: '/brain/artifacts/',
    title: 'ClickUp Brain Artifacts | Create Anything with AI',
    description: 'Your work of art. The world’s first personal software. Build beautiful views, dashboards, apps, decks, and web pages in minutes.',
    wrapperOpen: '<div data-testid="default-layout" data-content-source="next-static"><div class="BrainArtifacts_wrapper__NHLgU v5" data-testid="brain-artifacts">',
    wrapperClose: '</div></div>',
    cssFiles: ['a38250de86c615bd.css', 'ebdaba14e6755841.css', '426d2adf529a954f.css', 'ae76918da7e1b289.css'],
    content: fs.readFileSync(path.join(root, 'src/pages/brain-artifacts.html'), 'utf8')
  });
  renderPage({
    layout: 'clickup',
    footer: false,
    route: '/brain/skills/',
    title: 'ClickUp Skills | Teach Brain² how your team works',
    description: 'Skills are instructions for Brain² that tell it how to handle a specific kind of work. Save one, and Brain² does that task your way every time.',
    wrapperOpen: '<div data-testid="default-layout" data-content-source="next-static"><div class="BrainSkills_root__lppg_ __variable_431c15 __variable_214d7e __variable_d8ebd1" data-loading="false">',
    wrapperClose: '</div></div>',
    cssFiles: ['a38250de86c615bd.css', 'ebdaba14e6755841.css', 'a930f9e6add06a30.css'],
    content: fs.readFileSync(path.join(root, 'src/pages/brain-skills.html'), 'utf8')
  });
  renderPage({ route: '/features/', title: 'ClickUp™ Product Features', description: 'Explore connected ClickUp products and features.', content: core.featuresPage(features) });
  renderPage({
    layout: 'clickup',
    route: '/pricing/',
    title: 'ClickUp Pricing and Plans',
    description: 'The best work solution, for the best price. Compare ClickUp Free Forever, Core, Business, Enterprise, and MAX plans.',
    wrapperOpen: '<div data-testid="default-layout" data-content-source="next-static"><div class="PricingV4_wrapper__wZjcU v4" data-testid="pricing">',
    wrapperClose: '</div></div>',
    cssFiles: [
      'a38250de86c615bd.css', '817a9a59c424a340.css', '593fce3a827708ee.css',
      '8c6a277905e3468a.css', '438936d28d1f3704.css', 'bdbe3f03b62a6f28.css',
      '54812e20f0e8ddab.css', 'c4a488f70eb5d9c9.css', 'ebdaba14e6755841.css'
    ],
    content: fs.readFileSync(path.join(root, 'src/pages/pricing.html'), 'utf8')
  });
  const enterpriseConfig = {
    layout: 'clickup',
    navCtas: 'enterprise',
    title: 'ClickUp Enterprise: AI That Works Across Your Enterprise | ClickUp',
    description: 'The AI infrastructure to power all your teams, systems, and business-critical workflows.',
    wrapperOpen: '<div data-testid="default-layout" data-content-source="next-static">',
    wrapperClose: '</div>',
    cssFiles: ['a38250de86c615bd.css', 'ebdaba14e6755841.css', 'c8572a266d9eb70a.css'],
    content: fs.readFileSync(path.join(root, 'src/pages/enterprise.html'), 'utf8')
  };
  renderPage({ ...enterpriseConfig, route: '/plans/enterprise/' });
  renderPage({ ...enterpriseConfig, route: '/enterprise/' });
  const contactSalesConfig = {
    layout: 'clickup',
    footer: false,
    title: 'Contact our sales team | ClickUp™',
    description: 'Request a free 1:1 tailored consultation and demo with ClickUp sales.',
    wrapperOpen: '<div data-testid="default-layout" data-content-source="next-static"><div class="ContactSales_wrapper__s5O0o" data-testid="contact-sales">',
    wrapperClose: '</div></div>',
    cssFiles: ['a38250de86c615bd.css', 'ebdaba14e6755841.css', '607a364fc4a571e1.css', 'forms2.css', 'forms2-theme-simple.css'],
    content: fs.readFileSync(path.join(root, 'src/pages/contact-sales.html'), 'utf8')
  };
  renderPage({ ...contactSalesConfig, route: '/contact/contact-sales/' });
  renderPage({ ...contactSalesConfig, route: '/contact-sales/' });
  renderPage({ route: '/login/', title: 'Login demo | ClickUp', description: 'Frontend-only ClickUp login demonstration.', content: core.formPage('login') });
  renderPage({ route: '/signup/', title: 'Signup demo | ClickUp', description: 'Frontend-only ClickUp signup demonstration.', content: core.formPage('signup') });
  renderPage({ route: '/on-demand-demo/', title: 'Get a ClickUp demo', description: 'Request a tailored ClickUp walkthrough in this frontend demonstration.', content: core.formPage('demo') });
  renderPage({
    layout: 'clickup',
    route: '/download/',
    title: 'Download ClickUp™ for Mac, Windows, iOS & Android',
    description: 'Download ClickUp on any device: Windows, Mac, Linux, iOS, Android, Brain MAX, and browser extensions.',
    wrapperOpen: '<div data-testid="default-layout" data-content-source="next-static"><div class="v3" data-testid="download">',
    wrapperClose: '</div></div>',
    cssFiles: ['a38250de86c615bd.css', 'ebdaba14e6755841.css', 'b80190b31ca7e88d.css'],
    content: fs.readFileSync(path.join(root, 'src/pages/download.html'), 'utf8')
  });

  renderPage({
    layout: 'clickup',
    route: '/brain/cloud-agents/',
    title: 'Cloud Agents | ClickUp',
    description: 'Assign work in ClickUp. Cloud Agents read the task, run in the cloud, and return a pull request in-thread.',
    wrapperOpen: '<div data-testid="default-layout" data-content-source="next-static"><div data-theme="dark" class="cu-dark-chrome brain-cloud-agents-page miner-page grid min-h-screen grid-rows-[auto_1fr_auto] bg-core-background-main text-core-text-main">',
    wrapperClose: '</div></div>',
    cssFiles: ['a38250de86c615bd.css', 'ef46db3751d8e999.css', '9a7d2d3a548f9577.css', 'cu-pages-8.css'],
    content: fs.readFileSync(path.join(root, 'src/pages/brain-cloud-agents.html'), 'utf8')
  });
  renderPage({
    layout: 'clickup',
    route: '/brain/ambient-agents/',
    title: 'ClickUp Ambient Agents: AI That Works While You Work',
    description: 'ClickUp Ambient Agents are AI agents that work while you work. They can help you with your work, and they can help you with your life.',
    wrapperOpen: '<div data-testid="default-layout" data-content-source="next-static"><div data-theme="dark" class="cu-dark-chrome BrainAutopilotAgents_wrapper__GEIFm v4" data-testid="brain-autopilot-agents">',
    wrapperClose: '</div></div>',
    cssFiles: ['a38250de86c615bd.css', 'ef46db3751d8e999.css', 'ebdaba14e6755841.css', 'f8b819cc43b7e01b.css', 'cu-pages-8.css'],
    content: fs.readFileSync(path.join(root, 'src/pages/brain-ambient-agents.html'), 'utf8')
  });
  renderPage({
    layout: 'clickup',
    route: '/brain/subagents/',
    title: 'Brain subagents | AI Agents That Work in Parallel',
    description: 'Ask Brain² for something big. It starts helper agents that explore, research or write in parallel and report back to the main chat.',
    wrapperOpen: '<div data-testid="default-layout" data-content-source="next-static"><div class="BrainVoice_page__lvuxI BrainSubagents_page__hLgY1"><div id="gb-wrapper"><div class="V3Layout_wrapper__NS50P v3Layout v3Layout v5">',
    wrapperClose: '</div></div></div></div>',
    cssFiles: ['a38250de86c615bd.css', 'ef46db3751d8e999.css', 'ebdaba14e6755841.css', 'c77bd1c0c2769aa1.css', 'bbae0c08cb55f127.css', '804d5b9c28786b7d.css', 'cu-pages-8.css'],
    content: fs.readFileSync(path.join(root, 'src/pages/brain-subagents.html'), 'utf8')
  });
  renderPage({
    layout: 'clickup',
    route: '/brain/workflows/',
    title: 'Agent Workflows: Map the Job Steps for AI to Handle | ClickUp',
    description: 'Map a job once on one canvas. Brain² and Super Agents run the steps, you approve the result, and every run builds on the last.',
    wrapperOpen: '<div data-testid="default-layout" data-content-source="next-static"><div class="cu-dark-chrome BrainWorkflows_landingApp__2vAEq awf-page BrainWorkflows_withBrainNav__kArCz" data-theme="dark" data-testid="brain-workflows">',
    wrapperClose: '</div></div>',
    cssFiles: ['a38250de86c615bd.css', 'ef46db3751d8e999.css', '8585c885a74f3100.css', 'cu-pages-8.css'],
    content: fs.readFileSync(path.join(root, 'src/pages/brain-workflows.html'), 'utf8')
  });
  renderPage({
    layout: 'clickup',
    route: '/brain/browser-automation/',
    title: 'Browser automation in ClickUp Brain² | AI That Uses the Web',
    description: 'Ask Brain² to get something done on a website. It works in a live browser, shows each step and saves every session with a recording.',
    wrapperOpen: '<div data-testid="default-layout" data-content-source="next-static"><div class="BrainVoice_page__lvuxI BrainBrowserAutomation_page__ShfPP"><div id="gb-wrapper"><div class="V3Layout_wrapper__NS50P v3Layout v3Layout v5">',
    wrapperClose: '</div></div></div></div>',
    cssFiles: ['a38250de86c615bd.css', 'ef46db3751d8e999.css', 'ebdaba14e6755841.css', 'c77bd1c0c2769aa1.css', 'bbae0c08cb55f127.css', '2244e51050027946.css', 'cu-pages-8.css'],
    content: fs.readFileSync(path.join(root, 'src/pages/brain-browser-automation.html'), 'utf8')
  });
  renderPage({
    layout: 'clickup',
    route: '/solutions/process-miner/',
    title: 'Process Miner | ClickUp',
    description: 'Automatically uncover and map every process happening within your company — even the ones nobody wrote down — and turn the confirmed ones into agents.',
    wrapperOpen: '<div data-testid="default-layout" data-content-source="next-static"><div class="cu-dark-chrome solutions-process-miner"><div class="ProcessMiner_root__XAeJ5 pm-root" data-theme="dark" data-testid="process-miner">',
    wrapperClose: '</div></div></div>',
    cssFiles: ['cu-process-miner.css', 'a38250de86c615bd.css', 'ef46db3751d8e999.css', 'ebdaba14e6755841.css', '1fee2947ea84a300.css', 'cu-pages-8.css'],
    content: fs.readFileSync(path.join(root, 'src/pages/solutions-process-miner.html'), 'utf8')
  });
  renderPage({
    layout: 'clickup',
    route: '/brain/custom-apps/',
    title: 'Custom Apps: Build the Tool Your Team Keeps Waiting For | ClickUp',
    description: 'Build the tool your team keeps waiting for. Describe it to Brain². Get a working Custom App built from the tasks, Docs, and people already in ClickUp.',
    wrapperOpen: '<div data-testid="default-layout" data-content-source="next-static"><div id="custom-apps-port" class="cu-dark-chrome fp-root hairline-page" data-accent="purple" data-theme="dark">',
    wrapperClose: '</div></div>',
    cssFiles: ['a38250de86c615bd.css', 'ef46db3751d8e999.css', 'bb1123c19d6126a4.css', 'cu-pages-8.css'],
    content: fs.readFileSync(path.join(root, 'src/pages/brain-custom-apps.html'), 'utf8')
  });
  renderPage({
    layout: 'docs',
    route: '/docs/connect-an-ai-assistant-to-clickups-mcp-server/',
    title: "ClickUp's MCP Server",
    description: "Learn about ClickUp's MCP Server so you can use your AI assistant with ClickUp!",
    bodyClass: 'body-none theme-line header-line header-bg-size-auto header-bg-pos-tl header-overlay-triangles reference-layout-row lumosity-dark is-hub-themed',
    cssFiles: [
      'ext-main.09457934d5ae1b569c63.css',
      'ext-Containers-EndUserContainer.b8f67d8827e404afc81d.css',
      'ext-ui-styles.396b4a675803f8aa9335.css',
      'ext-Header.615650407ea451b7a8e0.css',
      'ext-Doc.252ef00140ea8bb83a0b.css',
      'ext-3047.024d26b55621f9668b88.css',
      'ext-components-AIDropdown.99bc192bac06a6bceec5.css',
      'ext-Footer.769aa3e9fc194cc963d9.css',
      'ext-theme.43ca3ed1a70bdf4506d74e10db217a291bf8f3de.css',
      'ext-brand.600c5828cd5da9120ac95ad9a36b4be2063cfbe8.css',
      'ext-all.min.css',
      'cu-pages-8.css'
    ],
    content: fs.readFileSync(path.join(root, 'src/pages/docs-mcp-server.html'), 'utf8')
  });

  renderPage({
    layout: 'clickup',
    route: '/brain/max/',
    title: 'ClickUp Brain MAX | One AI to Replace them All',
    description: "The world's first neural network connecting projects, docs, people, and all of your company's knowledge with AI through ClickUp Brain MAX.",
    wrapperOpen: '<div data-testid="default-layout" data-content-source="next-static"><div class="cu-dark-chrome brain-max-control" data-testid="brain-max-control" data-theme="dark"><div class="BrainMax_wrapper__NGeYR v4" data-testid="brain-max">',
    wrapperClose: '</div></div></div>',
    cssFiles: ['a38250de86c615bd.css', 'ef46db3751d8e999.css', '59cb75ae76155827.css', 'daadc6d1d8b70777.css', 'cu-pages-8.css'],
    content: fs.readFileSync(path.join(root, 'src/pages/brain-max.html'), 'utf8')
  });
  renderPage({
    layout: 'clickup',
    route: '/brain/ai-notetaker/',
    title: 'AI Meeting Notetaker: Automate Meeting Notes with ClickUp™',
    description: "Automate meeting notes with ClickUp AI Notetaker. It's a meeting notetaker that records your meetings, resulting in searchable transcripts, smart summaries, and action items that can be converted to tasks.",
    wrapperOpen: '<div data-testid="default-layout" data-content-source="next-static"><div class="cu-dark-chrome BrainAiNotetaker_wrapper__zJDWj v4" data-testid="brain-ai-notetaker" data-theme="dark">',
    wrapperClose: '</div></div>',
    cssFiles: ['a38250de86c615bd.css', 'ef46db3751d8e999.css', 'ebdaba14e6755841.css', '3992e0e46e0153b9.css', '61b875d252f048e6.css', 'cu-pages-8.css'],
    content: fs.readFileSync(path.join(root, 'src/pages/brain-ai-notetaker.html'), 'utf8')
  });
  renderPage({
    layout: 'clickup',
    route: '/brain/voice/',
    title: 'Talk to Brain² in ClickUp | Dictate or ask out loud',
    description: 'Speak to type in any app, polished as you talk. Or start a voice call with Brain² and hear answers built from your tasks.',
    wrapperOpen: '<div data-testid="default-layout" data-content-source="next-static"><div class="BrainVoice_page__lvuxI BrainVoiceScenes_scenes__rpJ_W"><div id="gb-wrapper"><div class="V3Layout_wrapper__NS50P v3Layout v3Layout v5">',
    wrapperClose: '</div></div></div></div>',
    cssFiles: ['a38250de86c615bd.css', 'ef46db3751d8e999.css', 'ebdaba14e6755841.css', 'c77bd1c0c2769aa1.css', 'bbae0c08cb55f127.css', 'f2d90b63a2362661.css', 'cu-pages-8.css'],
    content: fs.readFileSync(path.join(root, 'src/pages/brain-voice.html'), 'utf8')
  });
  renderPage({
    layout: 'clickup',
    route: '/features/brain-in-slack/',
    title: 'Brain² in Slack: Work with ClickUp Brain without leaving Slack | ClickUp',
    description: '@mention Brain² in a Slack channel to get answers and move projects forward with your team, or DM it for help with your own work.',
    wrapperOpen: '<div data-testid="default-layout" data-content-source="next-static"><div id="bis-port" class="fp-root" data-accent="purple">',
    wrapperClose: '</div></div>',
    cssFiles: ['a38250de86c615bd.css', 'ef46db3751d8e999.css', '3c139803b5269dcc.css', 'cu-pages-8.css'],
    content: fs.readFileSync(path.join(root, 'src/pages/features-brain-in-slack.html'), 'utf8')
  });
  renderPage({
    layout: 'clickup',
    route: '/brain/context-engine/',
    title: 'Context Engine — AI Answers from Your Work — ClickUp',
    description: 'Brain² answers from your actual tasks, docs, and conversations. The Context Engine indexes continuously and cites every source.',
    wrapperOpen: '<div id="root"><div class="cu-dark-chrome landing-app miner-page v5" data-theme="dark">',
    wrapperClose: '</div></div>',
    cssFiles: ['a38250de86c615bd.css', 'ce-index-Dfdj16yN.css', 'cu-pages-8.css'],
    content: fs.readFileSync(path.join(root, 'src/pages/brain-context-engine.html'), 'utf8')
  });
  renderPage({
    layout: 'clickup',
    route: '/brain/enterprise-search/',
    title: 'Enterprise AI Search Software: All Your Work, One Search Away',
    description: 'Bring your teams, tools, and knowledge into one place, so that everyone can move faster together to get work done.',
    wrapperOpen: '<div data-testid="default-layout" data-content-source="next-static"><div class="cu-dark-chrome BrainSearch_wrapper__mp0av v4" data-testid="brain-search" data-theme="dark">',
    wrapperClose: '</div></div>',
    cssFiles: ['a38250de86c615bd.css', 'ef46db3751d8e999.css', 'ebdaba14e6755841.css', '3992e0e46e0153b9.css', '8cdc5e3d737f13c3.css', 'cu-pages-8.css'],
    content: fs.readFileSync(path.join(root, 'src/pages/brain-enterprise-search.html'), 'utf8')
  });
  renderPage({
    layout: 'clickup',
    route: '/brain/projects/',
    title: 'AI Project Planner: Turn a chat into a project | ClickUp',
    description: "Ask Brain² to plan a launch, webinar, or offsite and it builds the project for you: goal, owners, due date, and tasks on one page your whole team can chat in.",
    wrapperOpen: '<div data-testid="default-layout" data-content-source="next-static"><div class="BrainProjects_page__aKY8b"><div id="gb-wrapper"><div class="V3Layout_wrapper__NS50P v3Layout v3Layout v5">',
    wrapperClose: '</div></div></div></div>',
    cssFiles: ['a38250de86c615bd.css', 'ef46db3751d8e999.css', 'ebdaba14e6755841.css', 'c77bd1c0c2769aa1.css', 'bbae0c08cb55f127.css', 'a67a02ed18c18b4b.css', 'cu-pages-8.css'],
    content: fs.readFileSync(path.join(root, 'src/pages/brain-projects.html'), 'utf8')
  });
  renderPage({
    layout: 'clickup',
    route: '/brain/creative-studio/',
    title: 'Creative Studio: create and edit videos in ClickUp | ClickUp',
    description: 'Create and edit videos right in ClickUp. Ask Brain² for clips, images, and sound, then put it all together on a timeline. In beta through ClickUp Labs.',
    wrapperOpen: '<div data-testid="default-layout" data-content-source="next-static"><div class="cu-dark-chrome CreativeStudio_page__uxP_Z CreativeStudio_fullNav___7C_1 grid min-h-screen grid-rows-[auto_1fr_auto] bg-core-background-main" data-theme="dark">',
    wrapperClose: '</div></div>',
    cssFiles: ['a38250de86c615bd.css', 'ef46db3751d8e999.css', '2c5f871e8d89b27f.css', 'cu-pages-8.css'],
    content: fs.readFileSync(path.join(root, 'src/pages/brain-creative-studio.html'), 'utf8')
  });
  renderPage({
    layout: 'clickup',
    route: '/labs/',
    title: 'ClickUp Labs | Try new features first | ClickUp',
    description: "Opt in to new ClickUp features from your profile settings and switch off any single Labs experiment you don't want.",
    wrapperOpen: '<div data-testid="default-layout" data-content-source="next-static"><div class="cu-labs-page">',
    wrapperClose: '</div></div>',
    cssFiles: ['a38250de86c615bd.css', 'ef46db3751d8e999.css', 'labs-web-ui-eea3183a.css', 'labs-index-d2f9f017.css', 'cu-pages-8.css'],
    content: fs.readFileSync(path.join(root, 'src/pages/labs.html'), 'utf8')
  });
  renderPage({
    layout: 'sprawl',
    route: '/research/ai-workforce/',
    title: 'The AI Workforce | sprawl.work',
    description: "A white paper exploring AI's impact on the nature of work and companies and why ChatGPT has created a false sense of security",
    cssFiles: ['sprawl-ffa49949186b276d.css', 'cu-pages-8.css'],
    content: fs.readFileSync(path.join(root, 'src/pages/research-ai-workforce.html'), 'utf8')
  });

  const featureSlugs22 = new Set(featurePages22.map(p => p.slug));
  for (const fp of featurePages22) {
    renderPage({
      layout: 'clickup',
      route: fp.route,
      title: fp.title,
      description: fp.description,
      wrapperOpen: fp.wrapperOpen,
      wrapperClose: fp.wrapperClose,
      cssFiles: fp.cssFiles,
      content: fs.readFileSync(path.join(root, fp.contentFile), 'utf8')
    });
  }
  const subLayout = {
    layout: 'clickup',
    outputCss: true,
    cssFiles: ['a38250de86c615bd.css', 'ebdaba14e6755841.css']
  };
  for (const extraF of featureSubpages.extraFeatures) {
    renderPage({
      ...subLayout,
      route: `/features/${extraF.slug}/`,
      title: extraF.sourceTitle,
      description: extraF.description,
      content: catalog.featurePage(extraF, features)
    });
  }
  for (const art of featureSubpages.detailItems.articles) {
    renderPage({
      ...subLayout,
      route: art.href,
      title: `${art.title} | ClickUp`,
      description: art.detail.description,
      content: detailPage(art, 'articles', collections.articles)
    });
  }
  for (const tpl of featureSubpages.detailItems.templates) {
    renderPage({
      ...subLayout,
      route: tpl.href,
      title: `${tpl.title} | ClickUp Templates`,
      description: tpl.detail.description,
      content: detailPage(tpl, 'templates', collections.templates)
    });
  }
  renderPage({
    ...subLayout,
    route: '/free-tools/online-notepad/',
    title: 'Free Online Notepad | ClickUp',
    description: 'Write notes, build checklists, and organize your thoughts directly in your browser.',
    content: featureSubpages.onlineNotepadPage()
  });

  for (const feature of features) {
    if (featureSlugs22.has(feature.slug)) continue;
    renderPage({ route: `/features/${feature.slug}/`, title: feature.sourceTitle, description: feature.description, content: catalog.featurePage(feature, features) });
  }
  for (const page of aiPages) {
    if (['agents', 'artifacts', 'skills', 'cloud-agents', 'ambient-agents', 'subagents', 'workflows', 'browser-automation', 'custom-apps', 'max', 'ai-notetaker', 'voice', 'context-engine', 'enterprise-search', 'projects', 'creative-studio'].includes(page.slug)) continue;
    renderPage({ route: page.route, title: `${page.title} | ClickUp Brain²`, description: page.description, content: catalog.aiPage(page, aiPages) });
  }
  for (const page of solutions) {
    if (['/plans/enterprise', '/solutions/process-miner'].includes(page.path)) continue;
    renderPage({ route: page.route, title: `${page.title} | ClickUp`, description: page.description || `ClickUp for ${page.title}`, content: catalog.solutionPage(page, solutions) });
  }
  renderPage({ route: '/teams/', title: 'Project Management Solutions for Every Team | ClickUp™', description: 'The everything app, for every team.', content: catalog.solutionsIndex(solutions) });
  renderPage({ route: '/industries/', title: 'ClickUp Solutions by Industry', description: 'Explore ClickUp solutions by industry.', content: catalog.solutionsIndex(solutions, true) });

  const collectionConfigs = [
    { route: '/templates/', type: 'templates', title: 'Jumpstart productivity with ready-made templates', eyebrow: '1,000+ TEMPLATES', description: 'Start off on the right foot with ClickUp project templates for any kind of team.', items: collections.templates, sourceUrl: 'https://clickup.com/templates' },
    { route: '/integrations/', type: 'integrations', title: 'Connect over 1,000+ tools to ClickUp for free', eyebrow: 'INTEGRATIONS', description: 'Connect your tools, break down silos, and move work forward—all inside ClickUp.', items: collections.integrations, sourceUrl: 'https://clickup.com/integrations' },
    { route: '/blog/', type: 'blog', title: 'Project management tips & trends, delivered.', eyebrow: 'THE CLICKUP BLOG', description: 'Original content from the creators of ClickUp.', items: collections.articles, sourceUrl: 'https://clickup.com/blog', newsletter: true },
    { route: '/customers/', type: 'customers', title: 'Software replaced. Results delivered.', eyebrow: 'CUSTOMER STORIES', description: 'Discover how businesses use ClickUp to streamline workflows and achieve results.', items: collections.customers, sourceUrl: 'https://clickup.com/customers' },
    { route: '/videos/', type: 'videos', title: 'ClickUp’s Video Library', eyebrow: 'LEARN CLICKUP', description: 'A collection of videos to help you get started and customize your setup.', items: collections.videos, sourceUrl: 'https://clickup.com/videos' },
    { route: '/webinars/', type: 'webinars', title: 'Watch us build it, then go build yours.', eyebrow: 'CLICKUP WEBINARS', description: 'Live sessions and on-demand replays with ClickUp experts.', items: collections.webinars, sourceUrl: 'https://clickup.com/webinars' },
    { route: '/general-resources/guides-and-reports/', type: 'guides', title: 'ClickUp Guides & Playbooks', eyebrow: 'GUIDES & REPORTS', description: 'Actionable guides, playbooks, and productivity insights.', items: collections.guides, sourceUrl: 'https://clickup.com/general-resources/guides-and-reports' },
    { route: '/partners/', type: 'partners', title: 'Connect with verified ClickUp partners', eyebrow: 'PARTNER DIRECTORY', description: 'Find consultants and solution partners who can help you unlock more value with ClickUp.', items: collections.partners, sourceUrl: 'https://clickup.com/partners' },
    { route: '/resources/', type: 'resources', title: 'Learn, build, and get more done', eyebrow: 'CLICKUP RESOURCES', description: 'Explore articles, templates, videos, guides, and customer stories in one local resource library.', items: collections.resources, sourceUrl: 'https://clickup.com/blog' },
    { route: '/compare/', type: 'comparisons', title: 'Why teams are switching to ClickUp', eyebrow: 'COMPARE CLICKUP', description: 'One converged platform for all your work, powered by context-aware AI across projects, knowledge, and communication.', items: comparisons, sourceUrl: 'https://clickup.com/compare' }
  ];
  collectionConfigs.push(
    { route: '/events/', type: 'events', title: 'ClickUp Events', eyebrow: 'CLICKUP COMMUNITY EVENTS', description: 'Sharper conversations on productivity, collaboration, AI, and the future of work.', items: companyData.events, sourceUrl: 'https://clickup.com/events' },
    { route: '/press/', type: 'press', title: 'ClickUp in the press', eyebrow: 'PRESS & NEWS', description: 'Stories, shoutouts, and spotlights on ClickUp.', items: companyData.press, sourceUrl: 'https://clickup.com/press' },
    { route: '/research/', type: 'research', title: 'Workplace Productivity Research', eyebrow: 'ORIGINAL RESEARCH', description: 'Original workplace research on AI, meetings, communication, apps, and productivity.', items: companyData.research, sourceUrl: 'https://clickup.com/research' }
  );
  for (const config of collectionConfigs) renderPage({ route: config.route, title: `${config.title} | ClickUp`, description: config.description, content: collectionPage(config) });
  for (const [type, items] of Object.entries({ articles: collections.articles, templates: collections.templates, integrations: collections.integrations, customers: collections.customers })) {
    for (const item of items) renderPage({ route: item.href, title: `${item.detail.sourceTitle || item.title}`, description: item.detail.description || item.description, content: detailPage(item, type, items) });
  }
  for (const page of comparisons) renderPage({ route: page.route, title: page.sourceTitle, description: page.description, content: comparisonPage(page, comparisons) });
  renderPage({ route: '/professional-services/', title: 'Professional Services | ClickUp', description: 'Hands-on onboarding, integration, consulting, and training help.', content: catalog.referenceLanding('/professional-services', { eyebrow: 'PROFESSIONAL SERVICES', icon: 'fa-graduation-cap' }) });
  renderPage({ route: '/support-services/', title: 'Support Services | ClickUp', description: 'Explore ClickUp support services.', content: catalog.referenceLanding('/support-services', { eyebrow: 'PREMIUM SUPPORT', icon: 'fa-headset' }) });
  renderPage({ route: '/v4/', title: 'ClickUp 4.0 | The Future of Work', description: 'Explore the next era of convergence in ClickUp 4.0.', content: catalog.referenceLanding('/v4', { eyebrow: 'NEW · CLICKUP 4.0', image: '/assets/images/Projects.png', icon: 'fa-wand-magic-sparkles' }) });
  renderPage({ route: '/brain/compare/', title: 'Brain² vs. ChatGPT, Claude & Gemini | ClickUp', description: 'Compare Brain² with general-purpose AI tools using verified current content.', content: catalog.referenceLanding('/brain/compare', { eyebrow: 'BRAIN² COMPARISON', image: '/assets/images/clickup-brain-2.png', icon: 'fa-brain' }) });
  renderPage({ route: '/about/', title: 'About ClickUp', description: 'The convergence of software, AI, and humans.', content: company.aboutPage() });
  renderPage({ route: '/careers/', title: 'Careers | ClickUp', description: 'Change your life with ClickUp.', content: company.careersPage() });
  renderPage({ route: '/partners/affiliates/', title: 'ClickUp Affiliate Program', description: 'Join the ClickUp affiliate and referral program.', content: catalog.referenceLanding('/partners/affiliates', { eyebrow: 'AFFILIATES & REFERRALS', icon: 'fa-handshake' }) });
  renderPage({ route: '/reviews/', title: 'ClickUp Reviews', description: 'People love ClickUp, based on 10,000+ reviews.', content: company.reviewsPage() });
  renderPage({ route: '/brand/', title: 'ClickUp Brand Assets & Guidelines', description: 'ClickUp brand principles, assets, and references.', content: company.brandPage() });
  renderPage({ route: '/community/', title: 'ClickUp Community', description: 'Join the global ClickUp community.', content: company.communityPage() });
  renderPage({ route: '/import/', title: 'Import any tool into ClickUp', description: 'Explore current ClickUp import destinations.', content: company.importPage() });
  for (const route of Object.keys(legalPages)) renderPage({ route: `${route}/`, title: `${legalPages[route].title} | ClickUp`, description: `Captured public ClickUp ${legalPages[route].title} with an authoritative source link.`, content: legalPage(route) });
  renderPage({ route: '/terms/accessibility/', title: 'Accessibility statement | Website replica', description: 'Accessibility commitments and verification notes for this static website replica.', content: accessibilityPage() });
  console.log('Static pages generated in dist/.');
}

module.exports = { build, renderPage, escapeHtml, linkAttributes, copyDirectory, root, dist };

if (require.main === module) build();
