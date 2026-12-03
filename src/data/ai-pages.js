const reference = require('./reference-pages.json');

const definitions = [
  ['agents', 'Super Agents', 'fa-robot'], ['artifacts', 'Artifacts²', 'fa-shapes'], ['skills', 'Skills', 'fa-bolt'],
  ['cloud-agents', 'Cloud Agents', 'fa-cloud'], ['ambient-agents', 'Ambient Agents', 'fa-wand-magic-sparkles'],
  ['subagents', 'Subagents', 'fa-people-arrows'], ['workflows', 'Agent Workflows', 'fa-diagram-project'],
  ['browser-automation', 'Browser Automation', 'fa-globe'], ['custom-apps', 'Custom Apps', 'fa-cubes'],
  ['max', 'Brain MAX', 'fa-brain'], ['ai-notetaker', 'AI Notetaker', 'fa-note-sticky'], ['voice', 'Talk to Brain', 'fa-microphone'],
  ['context-engine', 'Context Engine', 'fa-circle-nodes'], ['enterprise-search', 'Enterprise Search', 'fa-magnifying-glass'],
  ['projects', 'AI Projects', 'fa-list-check'], ['creative-studio', 'Creative Studio', 'fa-clapperboard']
];

module.exports = definitions.map(([slug, title, icon], index) => {
  const source = reference.find(page => page.route === `/brain/${slug}`);
  return {
    slug, title, icon, route: `/brain/${slug}/`,
    headline: source.headings.find(heading => heading.level === 'h1')?.text || title,
    description: source.description,
    sections: source.headings.filter(heading => heading.level === 'h2').slice(0, 9).map(heading => heading.text),
    capabilities: source.headings.filter(heading => heading.level === 'h3').slice(0, 9).map(heading => heading.text),
    image: `/assets/images/clickup-brain-${index % 2 + 1}.png`,
    sourceUrl: `https://clickup.com/brain/${slug}`
  };
});
