const { escapeHtml } = require('./utils');

function hero({ eyebrow = 'CLICKUP', title, description, image = '/assets/images/Projects.png', imageAlt = 'ClickUp workspace preview', dark = false, badge = '' }) {
  return `<section class="overflow-hidden ${dark ? 'bg-[#101014] text-white' : 'bg-gradient-to-b from-white via-blue-50 to-purple-50'} px-4 py-16 sm:py-20">
    <div class="mx-auto grid max-w-7xl items-center gap-10 md:grid-cols-2">
      <div class="space-y-6">
        <p class="font-hand text-xl font-semibold tracking-wider ${dark ? 'text-purple-300' : 'text-purple-700'}">${eyebrow}</p>
        ${badge ? `<span class="inline-flex rounded-full border border-purple-300 px-3 py-1 text-sm font-semibold">${badge}</span>` : ''}
        <h1 class="max-w-3xl text-4xl font-bold leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl">${title}</h1>
        <p class="max-w-xl text-lg font-medium ${dark ? 'text-gray-300' : 'text-gray-600'} sm:text-xl">${description}</p>
        <div class="flex flex-wrap gap-3"><a class="button-primary" href="/signup/">Get started. It's free</a><a class="${dark ? 'button-secondary border-white/30 bg-transparent text-white hover:bg-white/10' : 'button-secondary'}" href="/on-demand-demo/">Get a demo</a></div>
        <p class="text-sm ${dark ? 'text-gray-400' : 'text-gray-600'}">Free forever. No credit card. Local demo signup; no account is created.</p>
      </div>
      <div class="overflow-hidden rounded-3xl border ${dark ? 'border-white/15 bg-white/5' : 'border-black/10 bg-white'} p-2 shadow-2xl"><img class="max-h-[30rem] w-full rounded-2xl object-cover object-left" src="${image}" alt="${escapeHtml(imageAlt)}" width="1280" height="810"></div>
    </div>
  </section>`;
}

function sectionGrid(sections, dark = false) {
  return `<section class="px-4 py-16 ${dark ? 'bg-[#101014] text-white' : 'bg-white'}"><div class="mx-auto grid max-w-7xl gap-5 md:grid-cols-3">${sections.map((section, index) => `<article class="rounded-3xl border ${dark ? 'border-white/15 bg-white/5' : 'border-gray-200 bg-gray-50'} p-7"><span class="mb-5 flex h-11 w-11 items-center justify-center rounded-xl ${dark ? 'bg-purple-500/20 text-purple-300' : 'bg-purple-100 text-purple-700'}"><i class="fa-solid ${section.icon || ['fa-layer-group', 'fa-bolt', 'fa-link'][index % 3]}" aria-hidden="true"></i></span><h2 class="text-2xl font-bold">${section.title}</h2><p class="mt-3 leading-7 ${dark ? 'text-gray-300' : 'text-gray-600'}">${section.description}</p></article>`).join('')}</div></section>`;
}

function faq(items, prefix = 'faq') {
  return `<section class="bg-gray-50 px-4 py-16"><div class="mx-auto max-w-3xl"><p class="text-center font-hand text-xl font-semibold text-purple-700">FAQs</p><h2 class="mb-8 text-center text-3xl font-bold md:text-4xl">Have a question? We've got answers.</h2><div class="divide-y divide-gray-200 rounded-2xl border border-gray-200 bg-white px-5">${items.map((item, index) => `<div><h3><button class="flex min-h-16 w-full items-center justify-between gap-4 py-4 text-left font-bold" type="button" aria-expanded="false" aria-controls="${prefix}-${index}" data-accordion-button>${item[0]}<i class="fa-solid fa-plus" aria-hidden="true"></i></button></h3><div id="${prefix}-${index}" class="pb-5 leading-7 text-gray-600" hidden>${item[1]}</div></div>`).join('')}</div></div></section>`;
}

function field({ id, label, type = 'text', autocomplete = '', required = true, minLength = 0, options = [], placeholder = '', match = '' }) {
  const described = `${id}-error`;
  const common = `id="${id}" name="${id}" class="form-input" ${required ? 'required' : ''} aria-describedby="${described}" ${autocomplete ? `autocomplete="${autocomplete}"` : ''} ${minLength ? `minlength="${minLength}"` : ''} ${match ? `data-match="${match}"` : ''}`;
  let control;
  if (type === 'textarea') control = `<textarea ${common} rows="5" placeholder="${placeholder}"></textarea>`;
  else if (type === 'select') control = `<select ${common}><option value="">Select an option</option>${options.map(option => `<option value="${escapeHtml(option)}">${escapeHtml(option)}</option>`).join('')}</select>`;
  else control = `<input ${common} type="${type}" placeholder="${placeholder}">`;
  return `<div><label class="form-label" for="${id}">${label}${required ? ' <span aria-hidden="true">*</span>' : ''}</label>${control}<p id="${described}" class="form-error" data-error-for="${id}" aria-live="polite"></p></div>`;
}

function demoForm(kind) {
  const configs = {
    login: { title: 'Welcome back', intro: 'Log in to your ClickUp Workspace.', submit: 'Log in', success: 'Demo validation complete. No login was attempted and no account was accessed.', fields: [
      { id: 'login-email', label: 'Work email', type: 'email', autocomplete: 'email', placeholder: 'you@company.com' },
      { id: 'login-password', label: 'Password', type: 'password', autocomplete: 'current-password', minLength: 8 }
    ]},
    signup: { title: 'Get more done, faster', intro: 'Create your free ClickUp account.', submit: 'Sign up for free', success: 'Demo validation complete. No account was created and no email was sent.', fields: [
      { id: 'signup-name', label: 'Full name', autocomplete: 'name', placeholder: 'Your name' },
      { id: 'signup-email', label: 'Work email', type: 'email', autocomplete: 'email', placeholder: 'you@company.com' },
      { id: 'signup-password', label: 'Password', type: 'password', autocomplete: 'new-password', minLength: 8 }
    ]},
    contact: { title: 'Talk to our team', intro: 'Tell us how your teams work and what you want to achieve.', submit: 'Request a demo', success: 'Demo submission validated. Nothing was sent to ClickUp or a sales team.', fields: [
      { id: 'contact-name', label: 'Full name', autocomplete: 'name' }, { id: 'contact-email', label: 'Work email', type: 'email', autocomplete: 'email' },
      { id: 'contact-company', label: 'Company', autocomplete: 'organization' },
      { id: 'contact-size', label: 'Company size', type: 'select', options: ['1–10', '11–50', '51–200', '201–1,000', '1,001+'] },
      { id: 'contact-message', label: 'How can we help?', type: 'textarea' }
    ]},
    demo: { title: 'See ClickUp in action', intro: 'Explore a tailored walkthrough of the converged AI workspace.', submit: 'Request demo', success: 'Demo request validated locally. No registration or email was submitted.', fields: [
      { id: 'demo-name', label: 'Full name', autocomplete: 'name' }, { id: 'demo-email', label: 'Work email', type: 'email', autocomplete: 'email' },
      { id: 'demo-company', label: 'Company', autocomplete: 'organization' }
    ]}
  };
  const config = configs[kind];
  const password = config.fields.find(item => item.type === 'password');
  return `<form class="space-y-5" data-demo-form>${config.fields.map(item => field(item)).join('')}
    ${password ? `<div><button class="min-h-11 text-sm font-semibold text-purple-700 underline" type="button" aria-pressed="false" data-password-toggle="${password.id}">Show password</button></div>` : ''}
    ${kind === 'signup' ? `<div><label class="flex items-start gap-3 text-sm text-gray-600"><input id="signup-terms" name="signup-terms" type="checkbox" class="mt-1 h-5 w-5" required aria-describedby="signup-terms-error"><span>I agree to the <a class="text-purple-700 underline" href="/terms/">Terms</a> and <a class="text-purple-700 underline" href="/terms/privacy/">Privacy Policy</a>.</span></label><p id="signup-terms-error" class="form-error" data-error-for="signup-terms" aria-live="polite"></p></div>` : ''}
    <button class="button-primary w-full" type="submit">${config.submit}</button>
    <div class="rounded-xl bg-green-50 p-4 text-sm font-semibold text-green-800" role="status" tabindex="-1" data-form-success hidden>${config.success}</div>
  </form>`;
}

function formPage(kind) {
  const isContact = kind === 'contact' || kind === 'demo';
  const title = { login: 'Welcome back', signup: 'Get more done, faster', contact: 'Let’s build a better way to work', demo: 'See the System of Action in action' }[kind];
  const intro = { login: 'Use this interactive frontend demo to explore the login experience.', signup: 'One workspace for projects, knowledge, conversations, and AI.', contact: 'Connect with a team that understands enterprise work, security, and scale.', demo: 'Get a tailored walkthrough of ClickUp, built around how your teams actually work.' }[kind];
  return `<main id="main-content" class="bg-gradient-to-br from-white via-blue-50 to-purple-100 px-4 py-12 sm:py-16"><div class="mx-auto grid max-w-6xl overflow-hidden rounded-3xl border border-black/10 bg-white shadow-2xl md:grid-cols-2">
    <section class="flex flex-col justify-between bg-[#111116] p-8 text-white sm:p-10"><div><a href="/" aria-label="ClickUp home"><img src="/assets/images/logo-v3-clickup-white.svg" alt="ClickUp" width="110" height="32"></a><p class="mt-16 font-hand text-xl text-purple-300">THE EVERYTHING APP, FOR WORK</p><h1 class="mt-3 text-4xl font-bold leading-tight sm:text-5xl">${title}</h1><p class="mt-5 text-lg text-gray-300">${intro}</p></div><div class="mt-12 rounded-2xl border border-white/15 bg-white/5 p-5 text-sm text-gray-300"><strong class="mb-1 block text-white">Frontend demonstration only</strong>No authentication, account creation, email, payment, subscription, or CRM submission is performed.</div></section>
    <section class="p-6 sm:p-10" aria-label="${title} form"><h2 class="mb-6 text-2xl font-bold">${isContact ? 'Tell us about your team' : kind === 'login' ? 'Log in to ClickUp' : 'Sign up for ClickUp'}</h2>${demoForm(kind)}<p class="mt-5 text-center text-sm text-gray-600">${kind === 'login' ? `New to ClickUp? <a class="font-semibold text-purple-700 underline" href="/signup/">Sign up demo</a>` : kind === 'signup' ? `Already have an account? <a class="font-semibold text-purple-700 underline" href="/login/">Login demo</a>` : `Looking for support? <a class="font-semibold text-purple-700 underline" href="https://help.clickup.com/hc/en-us">Visit the Help Center</a>`}</p></section>
  </div></main>`;
}

module.exports = { hero, sectionGrid, faq, demoForm, formPage, field };
