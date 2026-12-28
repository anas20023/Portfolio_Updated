const topics = {
  profile: /\b(who|about|background|introduce|overview|profile|based|location)\b/i,
  contact: /\b(available|availability|opportunities|hire|contact|email|linkedin|github|reach)\b/i,
  experience: /\b(work|jobs?|positions?|experience|teach|career|employment)\b/i,
  education: /\b(academic|education|school|study|studied|university|degree|cgpa)\b/i,
  skills: /\b(skills?|stack|languages?|technologies|tools?)\b/i,
  projects: /\b(projects?|apps?|applications?|built|build|portfolio)\b/i,
  leadership: /\b(leadership|led|clubs?|volunteering|volunteer)\b/i,
  achievements: /\b(achievements?|competitive|problems?|contests?|awards?|codeforces|rankings?)\b/i,
};

export type Evidence = {
  kind: keyof typeof topics;
  title: string;
  text: string;
  href: string;
  stack?: string[];
};

const normalize = (text: string) => text.toLowerCase()
  .replace(/\b(react|node|next|express)\.?js\b/g, '$1')
  .replace(/\brest(?:ful)?\s*apis?\b/g, 'rest api')
  .replace(/\btailwind\s*css\b/g, 'tailwind')
  .replace(/\b(front|back|full)[- ](end|stack)\b/g, '$1$2')
  .replace(/[^a-z0-9+#]+/g, ' ').trim();

function contains(text: string, term: string) {
  return !!term && (' ' + text + ' ').includes(' ' + term + ' ');
}

const ignore = new Set('a an the what where when why how is was does he have has did do that tell you your about more which can i me his her give show any and or in for of on are there it this use uses used with to these they them their those its one first second last'.split(' '));

export function retrieve(facts: Evidence[], question: string, previous = ''): Evidence[] {
  const followUp = /\b(it|that|those|these|its|them|their|more|first|second|last)\b/i.test(question);
  const context = followUp && previous ? retrieve(facts, previous).slice(0, 3) : [];
  const reference = /\bsecond\b/i.test(question) ? context[1] : /\blast\b/i.test(question) ? context.at(-1) : context[0];
  const tokens = new Set(normalize(question).split(' ').filter(word => word && !ignore.has(word)));
  const hits = facts.map(fact => {
    let score = topics[fact.kind].test(question) ? 4 : 0;
    const title = normalize(fact.title);
    const body = normalize(fact.text);
    for (const word of tokens) {
      if (contains(title, word)) score += 6;
      else if (contains(body, word)) score += 2;
    }
    if (!score && !followUp) return { fact, score };
    if (reference === fact) score += 7;
    return { fact, score };
  });
  return hits.filter(hit => hit.score > 0).sort((a,b) => b.score - a.score).map(hit => hit.fact);
}

const vocabulary = [
  'React', 'Next.js', 'Node.js', 'Express', 'JavaScript', 'TypeScript', 'SQL', 'Python', 'Go', 'Java', 'C', 'C++', 'C#', 'Rust',
  'Vue', 'Angular', 'PHP', 'Ruby', 'Swift', 'Kotlin', 'Spring Boot', 'Django', 'GraphQL', 'REST API', 'Docker', 'Kubernetes',
  'CI/CD', 'Git', 'Linux', 'AWS', 'GCP', 'Azure', 'PostgreSQL', 'MySQL', 'Redis', 'Kafka', 'MongoDB', 'Terraform', 'Jest',
  'Microservices', 'Machine learning', 'System design', 'Mentoring', 'Testing', 'HTML', 'CSS', 'Figma',
];

export function compareRole(facts: Evidence[], job: string, extracted: string[] = []) {
  const description = normalize(job);
  const catalog = new Map([...vocabulary, ...facts.flatMap(item => item.stack ?? [])].map(term => [normalize(term), term]));
  for (const term of extracted) {
    if (job.includes(term) && !catalog.has(normalize(term))) catalog.set(normalize(term), term);
  }
  const requirements = [...catalog].filter(([key]) => contains(description, key));
  const evidence = facts.filter(fact => ['projects','skills','experience','leadership'].includes(fact.kind))
    .map(fact => {
      // For projects, only explicitly declared technologies count as demonstrated.
      const declared = fact.stack?.map(normalize);
      const role = normalize(fact.title + ' ' + fact.text);
      const matched = requirements.filter(([key]) => declared ? declared.includes(key) : contains(role, key)).map(([,term]) => term);
      return { fact, matched };
    }).filter(row => row.matched.length).sort((a,b) => b.matched.length - a.matched.length);
  const matched = [...new Set(evidence.flatMap(row => row.matched))];
  const gaps = requirements.map(([,term]) => term).filter(term => !matched.includes(term));
  const years = job.match(/\b\d+\+?\s*(?:years?|yrs?)\b/gi) ?? [];
  return { evidence, matched, gaps: [...new Set([...gaps, ...years])] };
}
