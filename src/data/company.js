const reference = require('./reference-pages.json');
const headings = route => reference.find(page => page.route === route).headings;

const events = headings('/events').filter(item => item.level === 'h3' && item.text !== 'Filter by').map(item => ({
  title: item.text, slug: item.text.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
  category: /Brain Food/.test(item.text) ? 'Brain Food' : /The Table/.test(item.text) ? 'The Table' : 'Virtual learning',
  description: 'A ClickUp community event focused on productivity, collaboration, AI, and the future of work.'
}));

const press = headings('/press').filter(item => item.level === 'h3').map(item => ({
  title: item.text, slug: item.text.toLowerCase().replace(/[^a-z0-9]+/g, '-'), category: 'Coverage',
  description: 'Read this story in the current ClickUp press library.'
}));

const research = headings('/research').filter(item => item.level === 'h2' && !/Forrester/.test(item.text)).map(item => ({
  title: item.text, slug: item.text.toLowerCase().replace(/[^a-z0-9]+/g, '-'), category: /AI|Voice/.test(item.text) ? 'AI research' : 'Workplace research',
  description: 'Original workplace research and data from ClickUp.'
}));

module.exports = { events, press, research };
