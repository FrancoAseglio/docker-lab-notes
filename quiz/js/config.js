// Quiz-wide constants. Edit the repo fields if the repo moves or is forked.
export const CONFIG = {
  repoOwner: 'FrancoAseglio',
  repoName: 'docker-lab-notes',
  branch: 'main',
  get repoUrl() { return `https://github.com/${this.repoOwner}/${this.repoName}`; },
  /** Turns a repo-relative path (a question's "source") into a GitHub link. */
  sourceUrl(path) { return `${this.repoUrl}/blob/${this.branch}/${path}`; }
};

export const QUESTION_TYPES = ['tf', 'mcq', 'match', 'command'];
export const DIFFICULTIES = ['Easy', 'Intermediate', 'Advanced'];
export const MAX_PAIRS = 6;

export const TYPE_LABELS = {
  tf: 'True / False',
  mcq: 'Multiple Choice',
  match: 'Match Concepts',
  command: 'CLI Command'
};
