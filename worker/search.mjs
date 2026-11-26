// Pick the passages of knowledge.json most relevant to a question: BM25 keyword ranking,
// combined with the meaning-based ranking from semantic.mjs.

const MAX_CONTEXT_CHARS = 10000; // what each question costs is mostly this
const MAX_PER_DOCUMENT = 3; // so one long article cannot crowd out everything else
// The front-page summary and the current role go with every question
// the front page (including About me, once written) and the current job
const ALWAYS = ['site:top:1', 'site:top:2', 'site:about:1', 'site:job-staff-consultant:1'];
// Claims about Saksham live on the site; posts and READMEs are supporting material
const SOURCE_WEIGHT = { approved: 1.6, site: 1.5, medium: 1, github: 0.8 };
// Words visitors use that the section text itself may not
const ALIASES = {
  job: 'work job employer company career experience history role position',
  project: 'project side open source github tool built build',
  volunteering: 'volunteer volunteering mentor community hobby outside',
  edu: 'study studied education degree university college',
  skills: 'skill tool technology stack language expertise',
  contact: 'contact email hire reach touch relocate relocation location',
  'kind-words': 'recommendation reference testimonial feedback colleague say',
  bylines: 'blog article post write writing medium',
  'off-cv': 'project volunteer hobby side open source github',
};

const STOP = new Set(('a an and any are as at be been but by can could did do does for from had has have he her him his how i in '
  + 'is it me my of on or saksham she tell that the their them there they this to was what when where which who why will with '
  + 'would you your about get now').split(' '));

export function words(text) {
  return String(text).toLowerCase().split(/[^a-z0-9]+/)
    .filter((w) => w.length > 1 && !STOP.has(w))
    .map((w) => (w.length > 3 ? w.replace(/(ing|ed|es|s)$/, '') : w));
}

export function createSearch(passages) {
  const docs = passages.map((passage) => {
    // work and education entries share their words through the id prefix (job-…, edu-…)
    const alias = passage.source === 'site' ? ALIASES[passage.section] || ALIASES[passage.section.split('-')[0]] || '' : '';
    // the title counts twice
    const terms = words(`${passage.title} ${passage.title} ${alias} ${passage.text}`);
    const counts = new Map();
    for (const t of terms) counts.set(t, (counts.get(t) || 0) + 1);
    return { passage, counts, length: terms.length };
  });
  const average = docs.reduce((n, d) => n + d.length, 0) / (docs.length || 1);
  const frequency = new Map();
  for (const d of docs) for (const t of d.counts.keys()) frequency.set(t, (frequency.get(t) || 0) + 1);

  function score(doc, query) {
    let total = 0;
    for (const term of query) {
      const count = doc.counts.get(term);
      if (!count) continue;
      const rarity = Math.log(1 + (docs.length - frequency.get(term) + 0.5) / (frequency.get(term) + 0.5));
      total += rarity * (count * 2.2) / (count + 1.2 * (0.25 + 0.75 * (doc.length / average)));
    }
    return total * (SOURCE_WEIGHT[doc.passage.source] || 1);
  }

  // Every matching passage, best first
  return function rank(question) {
    const query = [...new Set(words(question))];
    return docs.map((d) => ({ passage: d.passage, score: score(d, query) }))
      .filter((r) => r.score > 0)
      .sort((a, b) => b.score - a.score)
      .map((r) => r.passage);
  };
}

const normalise = (text) => String(text).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

// The written answer to exactly this question (a chip, or the same words typed)
export function approvedFor(passages, question) {
  return passages.find((p) => p.source === 'approved' && normalise(p.question) === normalise(question));
}

// Combine two rankings: a passage scores by its position in each (reciprocal rank fusion)
export function fuse(...rankings) {
  const scores = new Map();
  for (const ranking of rankings) ranking.forEach((p, i) => scores.set(p, (scores.get(p) || 0) + 1 / (10 + i)));
  return [...scores].sort((a, b) => b[1] - a[1]).map(([p]) => p);
}

// Fit the best matches into the budget, after `first` and the passages that always go
export function choose(passages, ranked, { first = [], limit = MAX_CONTEXT_CHARS } = {}) {
  const chosen = [];
  const perDocument = new Map();
  let size = 0;
  const add = (p) => {
    const key = `${p.source}:${p.section}`;
    if (chosen.includes(p) || size + p.text.length > limit || (perDocument.get(key) || 0) >= MAX_PER_DOCUMENT) return;
    chosen.push(p);
    perDocument.set(key, (perDocument.get(key) || 0) + 1);
    size += p.text.length;
  };
  first.forEach(add);
  passages.filter((p) => ALWAYS.includes(p.id)).forEach(add);
  ranked.forEach(add);
  return chosen;
}
