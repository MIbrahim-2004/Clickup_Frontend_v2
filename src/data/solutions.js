const reference = require('./reference-pages.json');

const definitions = [
  ['/teams/project-management', 'Project management', 'Teams', 'fa-list-check'],
  ['/teams/software', 'Product development', 'Teams', 'fa-code'],
  ['/teams/operations', 'Operations', 'Teams', 'fa-gears'],
  ['/teams/it-pmo', 'IT & PMO', 'Teams', 'fa-server'],
  ['/teams/marketing', 'Marketing', 'Teams', 'fa-bullhorn'],
  ['/teams/human-resources', 'Human Resources', 'Teams', 'fa-users'],
  ['/teams/sales', 'Sales', 'Teams', 'fa-handshake'],
  ['/teams/design', 'Design', 'Teams', 'fa-pen-ruler'],
  ['/teams/startup', 'Startup', 'Companies', 'fa-rocket'],
  ['/companies/small-business-suite', 'Small Business Suite', 'Companies', 'fa-briefcase'],
  ['/teams/non-profit', 'Non-profit', 'Companies', 'fa-heart'],
  ['/plans/enterprise', 'Enterprise', 'Companies', 'fa-building'],
  ['/teams/health', 'Healthcare', 'Industries', 'fa-heart-pulse'],
  ['/teams/education', 'Education', 'Industries', 'fa-graduation-cap'],
  ['/teams/creative-agencies', 'Agency & Services', 'Industries', 'fa-palette'],
  ['/p/task-management-software/retail-chains', 'Consumer & Retail', 'Industries', 'fa-store'],
  ['/teams/construction', 'Construction', 'Industries', 'fa-helmet-safety'],
  ['/p/task-management-software/government', 'Government', 'Industries', 'fa-landmark'],
  ['/teams/personal', 'Personal productivity', 'Use Cases', 'fa-user'],
  ['/teams/remote-work', 'Remote Work', 'Use Cases', 'fa-house-laptop'],
  ['/ai-solutions/certified-agents', 'Custom agent solutions', 'Featured', 'fa-robot'],
  ['/ai-solutions/project-execution', 'Project Execution Agent Suite', 'AI Solutions', 'fa-list-check'],
  ['/ai-solutions/campaign-execution', 'Campaign Execution Agent Suite', 'AI Solutions', 'fa-bullhorn'],
  ['/ai-solutions/agile-execution', 'Agile Execution Agent Suite', 'AI Solutions', 'fa-arrows-rotate'],
  ['/ai-solutions/strategic-initiatives-execution', 'Strategic Initiatives Agent Suite', 'AI Solutions', 'fa-bullseye'],
  ['/solutions/process-miner', 'Process Miner', 'Featured', 'fa-magnifying-glass-chart']
];

module.exports = definitions.map(([path, title, category, icon], index) => {
  const source = reference.find(page => page.route === path);
  return {
    path, title, category, icon, route: `${path}/`,
    headline: source.headings.find(heading => heading.level === 'h1')?.text || title,
    description: source.description,
    sections: source.headings.filter(heading => heading.level === 'h2').slice(0, 9).map(heading => heading.text),
    capabilities: source.headings.filter(heading => heading.level === 'h3').slice(0, 9).map(heading => heading.text),
    image: `/assets/images/${['launch-cover.png', 'Projects.png', 'Screenshot-3.png'][index % 3]}`,
    sourceUrl: `https://clickup.com${path}`
  };
});
