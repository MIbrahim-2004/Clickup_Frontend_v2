# ClickUp public website replica

A static, multi-page replica of ClickUp’s public marketing website, built with HTML, Tailwind CSS, and vanilla JavaScript. The original repository homepage remains the visual baseline; shared navigation and footer destinations follow the current public reference checked on 2026-11-26.

This is a public website demonstration, not the authenticated ClickUp application. It has no backend and does not create accounts, send forms or email, process payments, run AI, import data, or connect integrations.

## Requirements and installation

- Node.js 22 or a compatible current Node.js release
- npm

Install exactly the locked dependencies:

```sh
npm ci
```

For browser QA, install Playwright’s Chromium browser once:

```sh
npx playwright install chromium
```

## Development

```sh
npm run dev
```

Open `http://127.0.0.1:3000`. This command builds the site, serves `dist/`, watches `src/`, the build scripts, Tailwind config, and `_redirects`, and rebuilds on changes. It is a real website server, not only a CSS watcher.

Set `PORT` to use a different development port.

## Production build

```sh
npm run build
```

The build cleans and generates `dist/`, copies local assets and JavaScript, renders every static route, and compiles minified Tailwind CSS used by all sources. No network request is needed during the build.

## Preview the built website

```sh
npm run build
npm run preview
```

Open `http://127.0.0.1:4173`. The preview server supports directory routes, direct navigation, refreshes, and a real HTTP 404 response with the custom 404 page.

## Browser QA

With the production preview running in another terminal:

```sh
npm run qa
```

The QA script:

- Opens and refreshes every generated route
- Checks 375, 768, 1024, and 1440 pixel widths for horizontal overflow
- Checks HTTP status, one `h1` per page, empty links, invalid rendered text, browser errors, and failed requests
- Captures desktop and mobile screenshots for every route
- Exercises dropdown keyboard behavior and dismissal, nested mobile navigation, tabs, pricing values, FAQs, carousel controls, filters, local detail links, demo forms, cookie preferences, visible focus, reduced motion, and the 404 route
- Crawls local `href` values and reports unresolved internal destinations

Set `QA_BASE_URL` to test another preview origin or `QA_DIR` to name the output under `qa/`. QA output and screenshots are intentionally ignored by Git.

## Source structure

- `src/layouts/base.html` — document shell, metadata, local fonts/CSS/JS, skip link
- `src/partials/header.html` — shared desktop and mobile navigation
- `src/partials/footer.html` — shared service bar and footer
- `src/partials/cta.html` — shared call-to-action block
- `src/pages/home.html` — baseline homepage composition
- `src/pages/404.html` — custom not-found content
- `src/js/main.js` — all client-side interactions
- `src/input.css` — fonts, Tailwind layers, shared controls, focus and reduced-motion behavior
- `src/data/navigation.js` — desktop dropdown, mobile menu, and footer destinations
- `src/data/features.js` — product page definitions
- `src/data/ai-pages.js` — Brain and agent page definitions
- `src/data/solutions.js` — team, industry, and AI solution definitions
- `src/data/collections.js` — resource indexes and collection relationships
- `src/data/details.json` — verified resource detail summaries and headings
- `src/data/comparisons.js` and `comparisons.json` — comparison routes and structured source tables
- `src/data/reference-pages.json` — local snapshot of checked public reference content
- `src/data/legal-content.json` — captured public legal text with authoritative source links
- `src/templates/` — reusable landing, collection, detail, comparison, company, and legal layouts
- `scripts/build.js` — static generation and route manifest
- `scripts/serve.js` — clean-route production preview and 404 handling
- `scripts/dev.js` — development build/watch/server
- `scripts/qa.js` — browser and route verification
- `src/assets/` — local fonts, logos, screenshots, integration icons, videos, and vendor assets

## Routing

Pages use clean directory routes such as `/pricing/`, `/brain/`, `/features/tasks/`, `/teams/marketing/`, `/resources/`, and `/compare/monday-vs-clickup/`.

Current reference paths are retained where practical, including:

- `/plans/enterprise/`
- `/contact/contact-sales/`
- `/features/project-time-tracking/`
- `/compare/vs/microsoft-teams/`

The preview and `_redirects` support aliases for `/enterprise/`, `/contact-sales/`, and `/solutions/`. The final `_redirects` rule sends unmatched routes to `/404.html` with a 404 status instead of silently showing the homepage.

To add or change a route, update the appropriate structured data and `scripts/build.js`. Rebuild and run QA; do not manually edit generated files in `dist/`.

## Updating content and collections

Edit the relevant data module rather than duplicating HTML. Feature, Brain, solution, article, template, integration, customer, comparison, company, and legal pages all use shared templates.

The local JSON snapshots make the build reproducible and document what was checked. They are not a live content feed. Recheck the official source before updating prices, customer claims, feature claims, legal terms, role availability, or event information.

`PAGE_INVENTORY.md` records page types, original URLs, local routes, priorities, required assets/interactions, implementation status, and batch QA results.

## Known limitations

- The existing homepage is intentionally preserved rather than replaced with the newer live homepage design.
- Login, signup, Contact Sales, demo, and newsletter forms provide validation and clearly labeled local demo feedback only.
- Large catalogs are representative local collections, not an exhaustive copy of every ClickUp article, template, integration, customer, event, or partner. Exact source links are provided.
- Article, template, integration, and customer detail pages are concise reusable previews, not complete copies of every article or gated/external experience.
- Comparison tables are captured from current public pages; icon-only empty cells are marked for source review instead of being inferred. Competitor details can change.
- Legal pages contain captured text for reference, with authoritative links. They are not legal advice and may become outdated.
- `/resources/` is a local aggregate; no current live ClickUp `/resources` page was verified.
- ClickUp’s `/terms/accessibility` returned its reference 404 page during inspection. The local accessibility statement is explicitly project-specific and is not presented as ClickUp legal text.
- Help Center, University, developer documentation, status, social sites, app stores, and other third-party services remain real external destinations.
- ClickUp branding and assets are used for the requested replica. No commercially reusable rights or trademark permissions are implied.
- Automated browser checks and screenshot review do not replace a full manual audit with screen readers and other assistive technologies.

## Final QA summary

Final clean-install acceptance run completed on 2026-11-26.

- `npm ci` and the production build passed.
- All **185 generated routes** loaded directly and refreshed successfully at 375, 768, 1024, and 1440 pixels.
- All **32 interaction checks** passed, including navigation, forms, pricing, filters, FAQs, carousel, local details, cookie preferences, focus, reduced motion, aliases, and 404 behavior.
- Zero missing internal links, browser console errors, failed asset responses, horizontal page overflow, empty links, or invalid rendered text remained.
- Desktop and mobile screenshots were captured for every route; representative screenshots for every template and the baseline homepage were visually inspected.
- The real development server returned 200 for homepage/direct routes and 404 for an unknown route. Alias redirects also passed.
- `npm audit --omit=dev` reported zero production vulnerabilities. The full audit reports nine development-tooling advisories.

### Tested routes

Every route below was included in the final passing run:

- **Home (1):** `/`
- **about (1):** `/about/`
- **ai-solutions (5):** `/ai-solutions/agile-execution/`, `/ai-solutions/campaign-execution/`, `/ai-solutions/certified-agents/`, `/ai-solutions/project-execution/`, `/ai-solutions/strategic-initiatives-execution/`
- **blog (13):** `/blog/`, `/blog/ai-maturity-from-pilots-to-scale/`, `/blog/ai-powered-project-execution/`, `/blog/ai-super-agents-improve-project-management/`, `/blog/ai-team-morale-monitoring/`, `/blog/automation-examples/`, `/blog/brain-2-launch/`, `/blog/context-switching/`, `/blog/how-clickup-marketing-team-uses-clickup/`, `/blog/project-management-spreadsheet/`, `/blog/project-management-vs-task-management-difference/`, `/blog/roi-consolidating-apps-clickup-accelerator/`, `/blog/why-smart-teams-make-worse-decisions-as-they-scale/`
- **brain (18):** `/brain/`, `/brain/agents/`, `/brain/ai-notetaker/`, `/brain/ambient-agents/`, `/brain/artifacts/`, `/brain/browser-automation/`, `/brain/cloud-agents/`, `/brain/compare/`, `/brain/context-engine/`, `/brain/creative-studio/`, `/brain/custom-apps/`, `/brain/enterprise-search/`, `/brain/max/`, `/brain/projects/`, `/brain/skills/`, `/brain/subagents/`, `/brain/voice/`, `/brain/workflows/`
- **brand (1):** `/brand/`
- **careers (1):** `/careers/`
- **community (1):** `/community/`
- **companies (1):** `/companies/small-business-suite/`
- **compare (28):** `/compare/`, `/compare/airtable-vs-clickup/`, `/compare/akiflow-vs-clickup/`, `/compare/asana-vs-clickup/`, `/compare/asana-vs-jira/`, `/compare/asana-vs-todoist/`, `/compare/asana-vs-trello/`, `/compare/basecamp-vs-clickup/`, `/compare/coda-alternative/`, `/compare/glean-vs-clickup/`, `/compare/google-workspace-vs-clickup/`, `/compare/jira-vs-clickup/`, `/compare/lark-vs-clickup/`, `/compare/microsoft-project-vs-clickup/`, `/compare/microsoft-teams-vs-clickup/`, `/compare/monday-vs-clickup/`, `/compare/motion-vs-clickup/`, `/compare/notion-vs-clickup/`, `/compare/slack-vs-clickup/`, `/compare/smartsheet-vs-clickup/`, `/compare/sunsama-vs-clickup/`, `/compare/teamwork-vs-clickup/`, `/compare/todoist-vs-clickup/`, `/compare/trello-vs-clickup/`, `/compare/vs/microsoft-teams/`, `/compare/vs/salesforce-sales-cloud/`, `/compare/vs/servicenow-customer-service-management/`, `/compare/wrike-vs-clickup/`
- **contact (1):** `/contact/contact-sales/`
- **customers (9):** `/customers/`, `/customers/bell-direct/`, `/customers/cartoon-network/`, `/customers/finastra/`, `/customers/lids/`, `/customers/miami-university/`, `/customers/ovative-group/`, `/customers/seismic/`, `/customers/vaynerx/`
- **download (1):** `/download/`
- **events (1):** `/events/`
- **features (23):** `/features/`, `/features/automations/`, `/features/calendar/`, `/features/chat/`, `/features/clips/`, `/features/dashboards/`, `/features/docs/`, `/features/forms/`, `/features/gantt-chart-view/`, `/features/goals/`, `/features/inbox/`, `/features/kanban-board/`, `/features/knowledge-management/`, `/features/mind-maps/`, `/features/notepad/`, `/features/project-time-tracking/`, `/features/scheduling/`, `/features/sheets/`, `/features/sprints/`, `/features/sync-up/`, `/features/tasks/`, `/features/views/`, `/features/whiteboards/`
- **general-resources (1):** `/general-resources/guides-and-reports/`
- **import (1):** `/import/`
- **industries (1):** `/industries/`
- **integrations (26):** `/integrations/`, `/integrations/bitbucket/`, `/integrations/box-cloud-storage/`, `/integrations/cloud-storage-google-drive/`, `/integrations/dropbox-cloud-storage/`, `/integrations/everhour/`, `/integrations/front/`, `/integrations/github/`, `/integrations/gitlab/`, `/integrations/google-calendar-task-sync/`, `/integrations/hangouts-chat/`, `/integrations/harvest/`, `/integrations/hubspot/`, `/integrations/intercom/`, `/integrations/make/`, `/integrations/microsoft-teams/`, `/integrations/onedrive-cloud-storage/`, `/integrations/outlook/`, `/integrations/sentry/`, `/integrations/slack/`, `/integrations/timedoctor/`, `/integrations/toggl/`, `/integrations/unito/`, `/integrations/webhooks/`, `/integrations/zendesk/`, `/integrations/zoom/`
- **login (1):** `/login/`
- **on-demand-demo (1):** `/on-demand-demo/`
- **p (2):** `/p/task-management-software/government/`, `/p/task-management-software/retail-chains/`
- **partners (2):** `/partners/`, `/partners/affiliates/`
- **plans (1):** `/plans/enterprise/`
- **press (1):** `/press/`
- **pricing (1):** `/pricing/`
- **professional-services (1):** `/professional-services/`
- **research (1):** `/research/`
- **resources (1):** `/resources/`
- **reviews (1):** `/reviews/`
- **signup (1):** `/signup/`
- **solutions (1):** `/solutions/process-miner/`
- **support-services (1):** `/support-services/`
- **teams (17):** `/teams/`, `/teams/construction/`, `/teams/creative-agencies/`, `/teams/design/`, `/teams/education/`, `/teams/health/`, `/teams/human-resources/`, `/teams/it-pmo/`, `/teams/marketing/`, `/teams/non-profit/`, `/teams/operations/`, `/teams/personal/`, `/teams/project-management/`, `/teams/remote-work/`, `/teams/sales/`, `/teams/software/`, `/teams/startup/`
- **templates (5):** `/templates/`, `/templates/agency-management-t-90100000747/`, `/templates/agile-scrum-management-t-48349780/`, `/templates/executive-meeting-template-t-900902792580/`, `/templates/integrated-campaigns-t-901104575506/`
- **terms (10):** `/terms/`, `/terms/accessibility/`, `/terms/ai/`, `/terms/cookies/`, `/terms/developer-terms/`, `/terms/dpa/`, `/terms/dpa/subprocessors/`, `/terms/integration-manager/`, `/terms/privacy/`, `/terms/security-policy/`
- **v4 (1):** `/v4/`
- **videos (1):** `/videos/`
- **webinars (1):** `/webinars/`

Also verified: `/enterprise/`, `/contact-sales/`, and `/solutions/` aliases; unmatched URLs return the custom 404 page with HTTP 404.

### Blocked items

No inventoried local implementation route is blocked. Reference and scope limitations are listed above, including the representative collection previews, external services, the local-only Resources aggregate, and the reference 404 for ClickUp’s accessibility URL.
