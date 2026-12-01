import { buildModule } from './build.js';

// Question files live in js/questions/. index.json lists them in display order.
const QUESTIONS_DIR = new URL('../questions/', import.meta.url);

async function fetchJson(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${url.pathname.split('/').pop()}: HTTP ${res.status}`);
  return res.json();
}

/** Loads every module listed in index.json. Returns { modules, problems }. */
export async function loadQuizData() {
  const manifest = await fetchJson(new URL('index.json', QUESTIONS_DIR)); // throws if unreachable
  const files = manifest.modules || [];

  const settled = await Promise.allSettled(files.map((f) => fetchJson(new URL(f, QUESTIONS_DIR))));

  const modules = [];
  const problems = [];
  settled.forEach((result, i) => {
    if (result.status === 'rejected') {
      problems.push(`[${files[i]}] could not be loaded: ${result.reason.message}`);
      return;
    }
    const built = buildModule(result.value, files[i]);
    problems.push(...built.problems);
    if (built.module && built.module.questions.length) modules.push(built.module);
  });

  const seen = new Set();
  const unique = modules.filter((m) => {
    if (seen.has(m.id)) { problems.push(`[${m.id}] duplicate module id, second one ignored`); return false; }
    seen.add(m.id);
    return true;
  });
  return { modules: unique, problems };
}
