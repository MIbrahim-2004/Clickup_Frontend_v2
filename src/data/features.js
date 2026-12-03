const reference = require('./reference-pages.json');

const definitions = [
  ['tasks', 'Tasks', 'Projects', 'fa-list-check', 'feature-projects.png'],
  ['dashboards', 'Dashboards', 'Projects', 'fa-chart-simple', 'screenshoot.png'],
  ['kanban-board', 'Board', 'Projects', 'fa-table-columns', 'Projects.png'],
  ['gantt-chart-view', 'Gantt', 'Projects', 'fa-chart-gantt', 'launch-cover.png'],
  ['views', 'Views', 'Projects', 'fa-eye', 'Projects.png'],
  ['goals', 'Goals', 'Projects', 'fa-bullseye', 'Screenshot-3.png'],
  ['sprints', 'Sprints', 'Projects', 'fa-arrows-rotate', 'launch-cover.png'],
  ['chat', 'Chat', 'Communication', 'fa-hashtag', 'feature-chat.png'],
  ['sync-up', 'SyncUp', 'Communication', 'fa-phone', 'feature-chat.png'],
  ['inbox', 'Inbox', 'Communication', 'fa-inbox', 'feature-projects.png'],
  ['clips', 'Clips', 'Communication', 'fa-video', 'feature-chat.png'],
  ['docs', 'Docs', 'Knowledge', 'fa-file-lines', 'feature-docs.png'],
  ['sheets', 'Sheets', 'Knowledge', 'fa-table', 'Screenshot-3.png'],
  ['notepad', 'Notepad', 'Knowledge', 'fa-pen-to-square', 'feature-docs.png'],
  ['whiteboards', 'Whiteboards', 'Knowledge', 'fa-pen-ruler', 'feature-whiteboards.png'],
  ['mind-maps', 'Mind Maps', 'Knowledge', 'fa-diagram-project', 'feature-whiteboards.png'],
  ['knowledge-management', 'Wiki', 'Knowledge', 'fa-book', 'feature-docs.png'],
  ['forms', 'Forms', 'Knowledge', 'fa-rectangle-list', 'Screenshot-3.png'],
  ['calendar', 'Calendar', 'Time', 'fa-calendar-days', 'launch-cover.png'],
  ['scheduling', 'Scheduling', 'Time', 'fa-clock', 'launch-cover.png'],
  ['automations', 'Automations', 'Time', 'fa-bolt', 'screenshoot.png'],
  ['project-time-tracking', 'Time tracking', 'Time', 'fa-stopwatch', 'Projects.png']
];

module.exports = definitions.map(([slug, title, category, icon, image]) => {
  const source = reference.find(page => page.route === `/features/${slug}`);
  return {
    slug, title, category, icon, image: `/assets/images/${image}`,
    headline: source.headings.find(heading => heading.level === 'h1')?.text || title,
    description: source.description,
    sourceTitle: source.title,
    sections: source.headings.filter(heading => heading.level === 'h2').slice(0, 9).map(heading => heading.text),
    capabilities: source.headings.filter(heading => heading.level === 'h3').slice(0, 9).map(heading => heading.text),
    sourceUrl: `https://clickup.com/features/${slug}`
  };
});
