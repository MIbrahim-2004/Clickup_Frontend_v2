const { chromium } = require('@playwright/test');
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const dist = path.join(root, 'dist');
const output = path.join(root, 'qa', process.env.QA_DIR || 'latest');
const base = process.env.QA_BASE_URL || 'http://127.0.0.1:4173';
const widths = [375, 768, 1024, 1440];
const aliases = new Set(['/enterprise/', '/contact-sales/', '/solutions/']);
fs.mkdirSync(output, { recursive: true });

function routesFromDist() {
  const routes = [];
  function walk(directory) {
    for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
      const file = path.join(directory, entry.name);
      if (entry.isDirectory()) walk(file);
      else if (entry.name === 'index.html') routes.push(`/${path.relative(dist, directory).split(path.sep).join('/')}/`.replace('//', '/'));
    }
  }
  walk(dist);
  return [...new Set(routes)].sort();
}

function internalLinks() {
  const links = new Set();
  function walk(directory) {
    for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
      const file = path.join(directory, entry.name);
      if (entry.isDirectory()) walk(file);
      else if (entry.name.endsWith('.html')) {
        const html = fs.readFileSync(file, 'utf8');
        for (const match of html.matchAll(/href="(\/[^"]*)"/g)) {
          const href = match[1].split(/[?#]/)[0];
          if (!href.startsWith('/assets/') && href !== '/404.html') links.add(href);
        }
      }
    }
  }
  walk(dist);
  return [...links];
}

async function checkRoutes(browser, routes) {
  const page = await browser.newPage();
  const results = [];
  let currentErrors = [];
  let currentFailures = [];
  page.on('pageerror', error => currentErrors.push(error.message));
  page.on('requestfailed', request => { if (!request.failure()?.errorText.includes('ERR_ABORTED')) currentFailures.push(`${request.url()}: ${request.failure()?.errorText}`); });
  for (const route of routes) {
    const result = { route, widths: {}, errors: [], failures: [] };
    for (const width of widths) {
      await page.setViewportSize({ width, height: 900 });
      currentErrors = []; currentFailures = [];
      const response = await page.goto(`${base}${route}`, { waitUntil: 'domcontentloaded', timeout: 30000 });
      await page.waitForTimeout(80);
      if (width === 1440) { await page.reload({ waitUntil: 'domcontentloaded' }); await page.waitForTimeout(50); }
      result.widths[width] = await page.evaluate(() => ({
        clientWidth: document.documentElement.clientWidth,
        scrollWidth: document.documentElement.scrollWidth,
        h1: document.querySelectorAll('h1').length,
        title: document.title,
        emptyLinks: [...document.querySelectorAll('a')].filter(link => !link.getAttribute('href') || link.getAttribute('href') === '#').length,
        invalidText: document.body.innerText.includes('[object Object]') || document.body.innerText.includes('undefined')
      }));
      result.widths[width].status = response.status();
      result.errors.push(...currentErrors); result.failures.push(...currentFailures);
      if (width === 375 || width === 1440) {
        const directory = path.join(output, width === 375 ? 'mobile' : 'desktop');
        fs.mkdirSync(directory, { recursive: true });
        await page.screenshot({ path: path.join(directory, `${route === '/' ? 'home' : route.replace(/^\//, '').replace(/\/$/, '').replaceAll('/', '-')}.png`) });
      }
    }
    result.errors = [...new Set(result.errors)]; result.failures = [...new Set(result.failures)];
    results.push(result);
    console.log(`${Object.values(result.widths).every(item => item.status === 200 && item.h1 === 1 && item.scrollWidth === item.clientWidth && item.emptyLinks === 0 && !item.invalidText) && !result.errors.length && !result.failures.length ? 'PASS' : 'FAIL'} ${route}`);
  }
  await page.close();
  return results;
}

async function checkInteractions(browser) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const checks = {};
  await page.goto(`${base}/`, { waitUntil: 'networkidle' });
  const product = page.locator('[data-dropdown-toggle="product"]');
  await product.focus();
  checks.visibleFocus = await product.evaluate(element => getComputedStyle(element).outlineStyle !== 'none' && getComputedStyle(element).outlineWidth !== '0px');
  await page.keyboard.press('ArrowDown');
  checks.dropdownKeyboard = await product.getAttribute('aria-expanded') === 'true' && await page.locator('#dropdown-product a').first().evaluate(element => element === document.activeElement);
  await page.keyboard.press('Escape'); checks.dropdownEscape = await product.getAttribute('aria-expanded') === 'false';
  await product.click(); await page.mouse.click(1400, 800); checks.dropdownOutsideClick = await product.getAttribute('aria-expanded') === 'false';
  await page.locator('#tab-issues').click(); checks.homeTabs = await page.locator('#panel-issues').isVisible() && !(await page.locator('#panel-campaign').isVisible());

  await page.setViewportSize({ width: 375, height: 812 }); await page.goto(`${base}/`, { waitUntil: 'domcontentloaded' });
  const mobile = page.locator('[data-mobile-toggle]'); await mobile.click();
  const nested = page.locator('[data-mobile-submenu]').first(); await nested.click();
  checks.mobileNested = await nested.getAttribute('aria-expanded') === 'true' && await page.locator('#mobile-intelligence').isVisible();
  await page.keyboard.press('Escape'); checks.mobileEscape = await mobile.getAttribute('aria-expanded') === 'false' && !(await page.locator('#mobile-menu').isVisible());
  await mobile.click(); await page.locator('[data-mobile-close]').click(); checks.mobileCloseButton = await mobile.getAttribute('aria-expanded') === 'false';

  await page.setViewportSize({ width: 1440, height: 900 }); await page.goto(`${base}/pricing/`, { waitUntil: 'domcontentloaded' });
  await page.locator('[data-billing="monthly"]').click();
  checks.pricingMonthly = JSON.stringify(await page.locator('[data-price]').allTextContents()) === JSON.stringify(['$0', '$12', '$25', 'Custom', '$120']);
  await page.locator('[data-billing="yearly"]').click();
  checks.pricingYearly = JSON.stringify(await page.locator('[data-price]').allTextContents()) === JSON.stringify(['$0', '$9', '$17', 'Custom', '$100']);
  const faq = page.locator('[data-accordion-button]').first(); await faq.click(); checks.faq = await faq.getAttribute('aria-expanded') === 'true' && await page.locator('#pricing-faq-0').isVisible();

  await page.goto(`${base}/plans/enterprise/`, { waitUntil: 'domcontentloaded' });
  await page.locator('[data-carousel-next]').click(); checks.carousel = (await page.locator('[data-carousel-status]').textContent()) === '2 of 3';

  for (const kind of ['login', 'signup']) {
    await page.goto(`${base}/${kind}/`, { waitUntil: 'domcontentloaded' });
    await page.locator('button[type="submit"]').click(); checks[`${kind}Required`] = await page.locator('[aria-invalid="true"]').count() > 0;
    const password = page.locator(`#${kind}-password`);
    await page.locator('[data-password-toggle]').click(); checks[`${kind}PasswordVisibility`] = await password.getAttribute('type') === 'text';
    if (kind === 'login') {
      await page.locator('#login-email').fill('person@example.com'); await password.fill('password123');
    } else {
      await page.locator('#signup-name').fill('Demo Person'); await page.locator('#signup-email').fill('person@example.com'); await password.fill('password123'); await page.locator('#signup-terms').check();
    }
    await page.locator('button[type="submit"]').click(); checks[`${kind}Success`] = await page.locator('[data-form-success]').isVisible();
  }
  await page.goto(`${base}/contact/contact-sales/`, { waitUntil: 'domcontentloaded' });
  await page.locator('button[type="submit"]').click(); checks.contactRequired = await page.locator('[aria-invalid="true"]').count() === 5;
  await page.locator('#contact-name').fill('Demo Person'); await page.locator('#contact-email').fill('person@example.com'); await page.locator('#contact-company').fill('Example Inc'); await page.locator('#contact-size').selectOption('11–50'); await page.locator('#contact-message').fill('A frontend demo request.');
  await page.locator('button[type="submit"]').click(); checks.contactSuccess = await page.locator('[data-form-success]').isVisible();
  await page.goto(`${base}/on-demand-demo/`, { waitUntil: 'domcontentloaded' });
  await page.locator('#demo-name').fill('Demo Person'); await page.locator('#demo-email').fill('person@example.com'); await page.locator('#demo-company').fill('Example Inc'); await page.locator('button[type="submit"]').click(); checks.demoSuccess = await page.locator('[data-form-success]').isVisible();

  await page.goto(`${base}/templates/?team=Marketing`, { waitUntil: 'domcontentloaded' });
  checks.templateQueryFilter = (await page.locator('[data-collection-item]:visible').count()) === 1;
  await page.locator('[data-collection-item]:visible a').click();
  checks.templateDetailLink = page.url().includes('/templates/integrated-campaigns-t-901104575506/') && (await page.locator('h1').count()) === 1;
  await page.goto(`${base}/templates/`, { waitUntil: 'domcontentloaded' });
  await page.locator('[data-search-input]').fill('no-such-template'); checks.collectionEmpty = await page.locator('[data-empty-state]').isVisible();
  await page.goto(`${base}/blog/`, { waitUntil: 'domcontentloaded' });
  await page.locator('[data-collection-item] a').first().click(); checks.articleDetailLink = page.url().includes('/blog/brain-2-launch/');
  await page.goto(`${base}/blog/`, { waitUntil: 'domcontentloaded' });
  await page.locator('#newsletter-email').fill('invalid'); await page.locator('button[type="submit"]').click(); checks.newsletterValidation = await page.locator('#newsletter-email').getAttribute('aria-invalid') === 'true';
  await page.locator('#newsletter-email').fill('person@example.com'); await page.locator('button[type="submit"]').click(); checks.newsletterSuccess = await page.locator('[data-form-success]').isVisible();
  await page.goto(`${base}/compare/monday-vs-clickup/`, { waitUntil: 'domcontentloaded' });
  const comparisonFaq = page.locator('[data-accordion-button]').first(); await comparisonFaq.click(); checks.comparisonFaq = await comparisonFaq.getAttribute('aria-expanded') === 'true';

  await page.goto(`${base}/terms/cookies/`, { waitUntil: 'domcontentloaded' }); await page.locator('[data-cookie-choice="Necessary only"]').click();
  checks.cookiePreferences = await page.evaluate(() => localStorage.getItem('clickup-demo-cookie-choice') === 'Necessary only') && (await page.locator('[data-cookie-status]').textContent()).includes('Necessary only');
  const response = await page.goto(`${base}/route-that-does-not-exist/`, { waitUntil: 'domcontentloaded' }); checks.notFound = response.status() === 404 && (await page.locator('h1').count()) === 1;
  checks.routeAliases = true;
  for (const [alias, target] of Object.entries({ '/enterprise/': '/plans/enterprise/', '/contact-sales/': '/contact/contact-sales/', '/solutions/': '/teams/' })) {
    await page.goto(`${base}${alias}`, { waitUntil: 'domcontentloaded' });
    if (new URL(page.url()).pathname !== target) checks.routeAliases = false;
  }
  await page.emulateMedia({ reducedMotion: 'reduce' }); await page.goto(`${base}/`, { waitUntil: 'domcontentloaded' });
  checks.reducedMotion = (await page.locator('video').count()) > 0 && await page.locator('video').evaluateAll(videos => videos.every(video => video.paused));
  await page.close();
  return checks;
}

(async () => {
  const browser = await chromium.launch({ headless: true });
  const routes = routesFromDist();
  const results = await checkRoutes(browser, routes);
  const interactions = await checkInteractions(browser);
  await browser.close();
  const missingLinks = internalLinks().filter(route => !aliases.has(route) && !fs.existsSync(path.join(dist, route, 'index.html')));
  const routeFailures = results.flatMap(result => {
    const failures = [];
    for (const [width, item] of Object.entries(result.widths)) {
      if (item.status !== 200) failures.push(`${result.route} ${width}: HTTP ${item.status}`);
      if (item.h1 !== 1) failures.push(`${result.route} ${width}: ${item.h1} h1 elements`);
      if (item.scrollWidth !== item.clientWidth) failures.push(`${result.route} ${width}: overflow ${item.scrollWidth}/${item.clientWidth}`);
      if (item.emptyLinks) failures.push(`${result.route} ${width}: ${item.emptyLinks} empty links`);
      if (item.invalidText) failures.push(`${result.route} ${width}: invalid rendered text`);
    }
    result.errors.forEach(error => failures.push(`${result.route}: ${error}`));
    result.failures.forEach(failure => failures.push(`${result.route}: ${failure}`));
    return failures;
  });
  const interactionFailures = Object.entries(interactions).filter(([, passed]) => !passed).map(([name]) => name);
  const report = { routes: results, interactions, missingLinks, routeFailures, interactionFailures };
  fs.writeFileSync(path.join(output, 'report.json'), JSON.stringify(report, null, 2));
  console.log(`\nRoutes: ${results.length}; route failures: ${routeFailures.length}; interaction failures: ${interactionFailures.length}; pending links: ${missingLinks.length}`);
  if (routeFailures.length || interactionFailures.length) { console.log(routeFailures.concat(interactionFailures).join('\n')); process.exitCode = 1; }
})().catch(error => { console.error(error); process.exit(1); });
