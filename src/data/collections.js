const details = require('./details.json');

const slugify = value => value.toLowerCase().replace(/clickup|™|²/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const templateMeta = [
  ['agile-scrum-management-t-48349780', 'Agile Scrum Management Template by ClickUp™', 'Engineering'],
  ['executive-meeting-template-t-900902792580', 'Executive Meeting Template', 'PMO'],
  ['integrated-campaigns-t-901104575506', 'Integrated Campaigns', 'Marketing'],
  ['agency-management-t-90100000747', 'Agency Management', 'Agencies']
];
const templates = templateMeta.map(([slug, title, category]) => {
  const detail = details.templates.find(item => item.slug === slug);
  return { title, category, slug, description: detail.description, href: `/templates/${slug}/`, image: '/assets/images/Screenshot-3.png', detail };
});

const integrationCategories = {
  Development: ['GitHub', 'GitLab', 'Webhooks', 'Bitbucket', 'Sentry'],
  Storage: ['Google Drive', 'OneDrive', 'Dropbox', 'Box'],
  Communication: ['Slack', 'Outlook', 'Zoom', 'Microsoft Teams', 'Google Hangouts Chat', 'Intercom', 'Zendesk', 'Front'],
  'Time Tracking': ['Everhour', 'Toggl', 'Harvest', 'Time Doctor'],
  Automation: ['Zapier', 'Unito', 'Make']
};
const integrations = details.integrations.map(detail => {
  const title = detail.name;
  const category = Object.entries(integrationCategories).find(([, names]) => names.includes(title))?.[0] || 'Productivity';
  return { title, slug: detail.slug, category, description: detail.summary || detail.description, href: `/integrations/${detail.slug}/`, image: detail.image, detail };
});

const articleMeta = [
  ['brain-2-launch', 'Brain²: The Coming Wave', 'Announcements'],
  ['automation-examples', '20 Automation Examples in ClickUp Worth Stealing', 'Using ClickUp'],
  ['roi-consolidating-apps-clickup-accelerator', 'The ROI of Consolidating 20+ Apps into One Platform', 'Using ClickUp'],
  ['ai-team-morale-monitoring', 'AI Team Morale Monitoring: A Guide for Leaders', 'People Management'],
  ['how-clickup-marketing-team-uses-clickup', 'How ClickUp’s Marketing Team Uses ClickUp', 'Using ClickUp'],
  ['ai-maturity-from-pilots-to-scale', 'Why Most Companies Get AI Maturity Wrong', 'AI & Automation'],
  ['why-smart-teams-make-worse-decisions-as-they-scale', 'Why Smart Teams Make Worse Decisions As They Scale', 'AI & Automation'],
  ['ai-powered-project-execution', 'From Chaos to Clarity: A Project Manager’s Guide to AI-Powered Execution', 'Project Management'],
  ['project-management-vs-task-management-difference', 'Project Management vs Task Management: What’s the Difference?', 'Project Management'],
  ['ai-super-agents-improve-project-management', 'How AI Super Agents Improve Project Management Execution', 'AI & Automation'],
  ['project-management-spreadsheet', 'Spreadsheet Project Management: How to Run Projects in a Spreadsheet', 'Project Management'],
  ['context-switching', 'How Context Switching Kills Productivity', 'Productivity']
];
const articles = articleMeta.map(([slug, title, category]) => {
  const detail = details.articles.find(item => item.slug === slug);
  return { title, category, slug, description: detail.description, href: `/blog/${slug}/`, detail };
});

const customerMeta = [
  ['cartoon-network', 'Cartoon Network', 'Media'], ['miami-university', 'Miami University', 'Education'],
  ['lids', 'Lids', 'Retail'], ['finastra', 'Finastra', 'Technology'], ['seismic', 'Seismic', 'Technology'],
  ['bell-direct', 'Bell Direct', 'Finance'], ['ovative-group', 'Ovative Group', 'Marketing'], ['vaynerx', 'VaynerX', 'Marketing']
];
const customers = customerMeta.map(([slug, title, category]) => {
  const detail = details.customers.find(item => item.slug === slug);
  return { title, category, description: detail.description, slug, href: `/customers/${slug}/`, detail };
});

const videos = ['ClickUp’s Hierarchy', 'Home, Inbox, Notifications', 'Tasks and Views', 'Advanced Onboarding', 'A message from our CEO', 'Beginner Onboarding', 'Chat View', 'Board View', 'Form View', 'Calendar View', 'Timeline View', 'Doc View'].map(title => ({ title, slug: slugify(title), category: title.includes('Onboarding') || title.includes('CEO') ? 'Getting Started' : 'Features', description: `Watch the ${title} lesson in ClickUp's video library.` }));
const webinars = ['Beyond Tasks: 5 ClickUp Features for a More Connected Workspace', 'Manage Your Projects Like a Pro', 'From First Conversation to Delivery: Managing Client Relationships in ClickUp', 'August Super Agents Live Workshop', '5 ClickUp Features Replacing Your Entire Tech Stack', 'Community Webinar: From Power User to Product Builder with Christopher Day', 'June ClickUp Labs Webinar – Brain² Launch'].map(title => ({ title, slug: slugify(title), category: title.includes('Workshop') || title.includes('Launch') ? 'Replays' : 'Live sessions', description: 'A practical ClickUp session with real workflows and expert guidance.' }));
const guides = ['Project Execution in the Age of AI', 'Campaign Execution in the Age of AI', 'Content Production in the Age of AI', 'The PMO’s Guide to Building Operational Excellence', 'Strategic Initiative Execution in the Age of AI', 'The AI-Powered Small Business Playbook for 2026', 'The Hidden Costs of Work Sprawl', 'The Buyer’s Guide to Work Management Platforms', 'Solving AI Sprawl: How Contextual AI Transforms Workplace Productivity', 'Forrester Study: The Total Economic Impact™ of ClickUp'].map(title => ({ title, slug: slugify(title), category: title.includes('Survey') || title.includes('Forrester') || title.includes('State of') ? 'Research' : title.includes('Guide') || title.includes('Buyer') ? 'Guides' : 'Playbooks', description: 'Actionable guidance and productivity insights from ClickUp.' }));
const partners = ['Sharpflow Consulting', 'ZenPilot', 'L5.ai', '360VIER GmbH', 'Aurevo Solutions', 'Dtech Systems', 'EKFORCE LLC', 'Right Decisions'].map(title => ({ title, slug: slugify(title), category: 'Solution Partner', description: `View ${title} in the verified ClickUp partner directory.` }));

const resources = [
  ...articles.slice(0, 4).map(item => ({ ...item, category: 'Articles' })),
  ...templates.slice(0, 4).map(item => ({ ...item, category: 'Templates' })),
  ...videos.slice(0, 4).map(item => ({ ...item, category: 'Videos', href: 'https://clickup.com/videos' })),
  ...guides.slice(0, 4).map(item => ({ ...item, category: 'Guides', href: 'https://clickup.com/general-resources/guides-and-reports' }))
];

module.exports = { templates, integrations, articles, customers, videos, webinars, guides, partners, resources, slugify };
