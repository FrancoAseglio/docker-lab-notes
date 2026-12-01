import { state, getPool } from '../state.js';
import { els } from '../dom.js';
import { el, escapeHtml } from '../utils.js';
import { showScoreBadge } from './header.js';

/** Fills the header badge, the data-error banner and the topic picker. */
export function renderStartScreen(problems = []) {
  const total = state.modules.reduce((sum, m) => sum + m.questions.length, 0);
  els.repoBadge.textContent = `${total} questions • ${state.modules.length} modules`;

  if (problems.length) console.warn('Quiz data problems:\n' + problems.join('\n'));
  els.problemsBanner.classList.toggle('hidden', problems.length === 0);
  els.problemsList.innerHTML = problems.map((p) => `<li>${escapeHtml(p)}</li>`).join('');

  els.moduleList.replaceChildren(...state.modules.map(moduleChip));
  refreshModuleChips();
}

function moduleChip(mod) {
  const chip = el('button', 'module-chip');
  chip.type = 'button';
  chip.dataset.moduleId = mod.id;
  chip.innerHTML = `
    <span class="module-chip__check">✓</span>
    <span>
      <span class="module-chip__head">
        <span class="module-chip__title">${escapeHtml(mod.title)}</span>
        <span class="module-chip__count">${mod.questions.length} q</span>
      </span>
      ${mod.description ? `<span class="module-chip__desc">${escapeHtml(mod.description)}</span>` : ''}
    </span>`;
  chip.addEventListener('click', () => {
    if (state.selectedModuleIds.has(mod.id)) state.selectedModuleIds.delete(mod.id);
    else state.selectedModuleIds.add(mod.id);
    refreshModuleChips();
  });
  return chip;
}

/** Re-applies selected styling and updates the count + Start button. */
export function refreshModuleChips() {
  els.moduleList.querySelectorAll('.module-chip').forEach((chip) => {
    const on = state.selectedModuleIds.has(chip.dataset.moduleId);
    chip.classList.toggle('is-on', on);
    chip.setAttribute('aria-pressed', String(on));
  });

  const count = getPool().length;
  els.syllabusTitle.textContent = `Syllabus Coverage (${count} question${count === 1 ? '' : 's'} selected)`;
  els.startQuizBtn.disabled = count === 0;
  els.startQuizBtnLabel.textContent = count === 0 ? 'Select at least one topic' : `Start Lab Assessment (${count})`;
}

export function setAllModules(on) {
  state.selectedModuleIds = new Set(on ? state.modules.map((m) => m.id) : []);
  refreshModuleChips();
}

/** Shown instead of the picker when question data could not be loaded at all. */
export function showLoadError(error) {
  els.repoBadge.textContent = 'no data';
  els.loadError.classList.remove('hidden');
  els.loadError.innerHTML = `
    <strong>Couldn't load the questions.</strong>
    Browsers block <code>fetch()</code> on pages opened straight from disk (<code>file://</code>).
    Serve the folder instead, for example <code>python3 -m http.server</code> inside it, then open
    <code>http://localhost:8000</code>. (GitHub Pages and VS Code Live Server work too.)
    <br>Details: ${escapeHtml(error.message)}`;
  els.startQuizBtn.disabled = true;
  els.startQuizBtnLabel.textContent = 'Questions unavailable';
  els.syllabusTitle.textContent = 'Syllabus Coverage';
}

/** Back to the topic picker (from the results screen). */
export function showStartScreen() {
  els.resultsScreen.classList.add('hidden');
  els.quizScreen.classList.add('hidden');
  els.startScreen.classList.remove('hidden');
  showScoreBadge(false);
  refreshModuleChips();
}
