const sources = require('./comparisons.json');
const links = [
  ['/compare/monday-vs-clickup', 'Monday vs ClickUp'], ['/compare/notion-vs-clickup', 'Notion vs ClickUp'],
  ['/compare/asana-vs-clickup', 'Asana vs ClickUp'], ['/compare/jira-vs-clickup', 'Jira vs ClickUp'],
  ['/compare/microsoft-teams-vs-clickup', 'Microsoft Teams vs ClickUp'], ['/compare/slack-vs-clickup', 'Slack vs ClickUp'],
  ['/compare/trello-vs-clickup', 'Trello vs ClickUp'], ['/compare/airtable-vs-clickup', 'Airtable vs ClickUp'],
  ['/compare/todoist-vs-clickup', 'Todoist vs ClickUp'], ['/compare/smartsheet-vs-clickup', 'Smartsheet vs ClickUp'],
  ['/compare/google-workspace-vs-clickup', 'Google Workspace vs ClickUp'], ['/compare/basecamp-vs-clickup', 'Basecamp vs ClickUp'],
  ['/compare/wrike-vs-clickup', 'Wrike vs ClickUp'], ['/compare/motion-vs-clickup', 'Motion vs ClickUp'],
  ['/compare/sunsama-vs-clickup', 'Sunsama vs ClickUp'], ['/compare/akiflow-vs-clickup', 'Akiflow vs ClickUp'],
  ['/compare/coda-alternative', 'Coda alternative'], ['/compare/lark-vs-clickup', 'Lark vs ClickUp'],
  ['/compare/glean-vs-clickup', 'Glean vs ClickUp'], ['/compare/microsoft-project-vs-clickup', 'MS Project vs ClickUp'],
  ['/compare/teamwork-vs-clickup', 'Teamwork vs ClickUp'], ['/compare/asana-vs-trello', 'Asana vs Trello vs ClickUp'],
  ['/compare/asana-vs-jira', 'Asana vs Jira vs ClickUp'], ['/compare/asana-vs-todoist', 'Asana vs Todoist vs ClickUp'],
  ['/compare/vs/microsoft-teams', 'Microsoft Teams vs ClickUp'], ['/compare/vs/servicenow-customer-service-management', 'ServiceNow vs ClickUp'],
  ['/compare/vs/salesforce-sales-cloud', 'Salesforce vs ClickUp']
];

module.exports = links.map(([path, title]) => {
  const source = sources.find(item => new URL(item.url).pathname === path);
  return {
    path, title, route: `${path}/`, sourceUrl: source.url, headline: source.headline,
    description: source.description, sourceTitle: source.title, sections: source.sections.filter(text => text !== 'Privacy Preference Center'),
    rows: source.rows || [], category: title.includes(' vs ') && title.split(' vs ').length > 2 ? 'Multi-tool comparisons' : 'Two-tool comparisons'
  };
});
