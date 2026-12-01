import { state, getMissedQuestions } from '../state.js';
import { els } from '../dom.js';
import { el, escapeHtml, sourceLinkHtml } from '../utils.js';
import { formatCorrectAnswer, formatUserAnswer } from '../answers/format.js';

const RANKS = [
  { min: 85, cls: 'green',  label: '★ RANK: DOCKER ARCHITECT',  text: 'Outstanding command of the labs: commands, Dockerfiles, registries, Compose, and security hardening!' },
  { min: 60, cls: 'docker', label: '◆ RANK: CONTAINER ENGINEER', text: 'Solid practical foundation! Review the missed lab notes below to sharpen your CLI and networking muscle memory.' },
  { min: 0,  cls: 'amber',  label: '▲ RANK: LAB APPRENTICE',    text: 'Great warm-up! Read through the explanations below and hit "Retry Missed Only" to lock in the concepts.' }
];

export function showResults() {
  els.quizScreen.classList.add('hidden');
  els.resultsScreen.classList.remove('hidden');

  const total = state.activeQuestions.length;
  const correct = total - getMissedQuestions().length;
  const pct = Math.round((correct / total) * 100);

  els.finalPercent.textContent = `${pct}%`;
  els.finalFraction.textContent = `${correct}/${total}`;

  const rank = RANKS.find((r) => pct >= r.min);
  els.rankBadge.className = `rank-badge rank-badge--${rank.cls}`;
  els.rankBadge.textContent = rank.label;
  els.resultSummaryText.textContent = rank.text;

  renderBreakdown();

  const missed = getMissedQuestions();
  els.retryMissedBtn.classList.toggle('hidden', missed.length === 0);
  els.missedCountBadge.textContent = missed.length;
  state.showAllInReview = missed.length === 0;
  renderReviewList();
}

function renderBreakdown() {
  const stats = {};
  state.activeQuestions.forEach((q) => {
    const s = (stats[q.category] ||= { total: 0, correct: 0 });
    s.total += 1;
    if (state.userAnswers[q.id]?.isCorrect) s.correct += 1;
  });

  els.categoryBreakdownGrid.replaceChildren(
    ...Object.entries(stats).map(([category, s]) => {
      const pct = Math.round((s.correct / s.total) * 100);
      const fill = pct === 100 ? ' bar__fill--green' : pct >= 50 ? '' : ' bar__fill--amber';
      return el('div', 'breakdown-card', `
        <div class="breakdown-card__row">
          <span class="breakdown-card__name">${escapeHtml(category)}</span>
          <span>${s.correct}/${s.total} (${pct}%)</span>
        </div>
        <div class="bar"><div class="bar__fill${fill}" style="width: ${pct}%"></div></div>`);
    })
  );
}

export function renderReviewList() {
  const missed = getMissedQuestions();
  const all = state.activeQuestions;
  const list = state.showAllInReview || missed.length === 0 ? all : missed;

  if (missed.length === 0) {
    els.reviewSectionTitle.textContent = `Perfect Score — All ${all.length} Questions Passed`;
    els.toggleReviewFilterBtn.classList.add('hidden');
  } else {
    els.toggleReviewFilterBtn.classList.remove('hidden');
    els.reviewSectionTitle.textContent = state.showAllInReview
      ? `All Questions (${all.length})`
      : `Missed Questions to Review (${missed.length})`;
    els.toggleReviewFilterBtn.textContent = state.showAllInReview
      ? `Show Missed Only (${missed.length})`
      : `Show All Questions (${all.length})`;
  }

  els.reviewList.replaceChildren(...list.map(reviewItem));
}

function reviewItem(q) {
  const saved = state.userAnswers[q.id];
  const pass = Boolean(saved?.isCorrect);
  return el('div', `review-item${pass ? ' is-pass' : ''}`, `
    <div class="review-item__top">
      <div class="review-item__tags">
        <span class="review-item__status">${pass ? 'PASS' : 'MISS'}</span>
        <span class="review-item__category">${escapeHtml(q.category)}</span>
      </div>
      ${sourceLinkHtml(q)}
    </div>
    <div class="review-item__prompt">${escapeHtml(q.prompt)}</div>
    <div class="review-item__answers">
      ${pass ? '' : `<div class="answer--yours"><span>Your answer:</span> ${escapeHtml(formatUserAnswer(q, saved))}</div>`}
      <div class="answer--correct"><span>Correct answer:</span> ${escapeHtml(formatCorrectAnswer(q))}</div>
    </div>
    <p class="review-item__explanation">${escapeHtml(q.explanation)}</p>`);
}

export function toggleReviewFilter() {
  state.showAllInReview = !state.showAllInReview;
  renderReviewList();
}
