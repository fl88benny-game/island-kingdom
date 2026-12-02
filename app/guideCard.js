import { SAFETY_GUIDE, ISLANDS, TAGS } from './safetyData.js';
import { getRuleCardMeta } from './ruleCardMeta.js';

const escapeHTML = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// Splits "Mask Tree (Fake Online Identities)" into title and subtitle.
function splitName(name) {
  const match = /^(.*?)\s*\((.*)\)\s*$/.exec(name);
  return match ? { title: match[1], subtitle: match[2] } : { title: name, subtitle: '' };
}

export function createGuideCard(root, { onClose, onNext, onQuiz, onSorter, onNews, onPost, onFilter, onCopycat, onPosture, onDetox } = {}) {
  let open = false;

  root.addEventListener('click', event => {
    const action = event.target.closest('[data-action]')?.dataset.action;
    if (action === 'close') close();
    if (action === 'next') onNext?.();
    if (action === 'quiz') onQuiz?.();
    if (action === 'sorter') onSorter?.();
    if (action === 'news') onNews?.();
    if (action === 'post') onPost?.();
    if (action === 'filter') onFilter?.();
    if (action === 'copycat') onCopycat?.();
    if (action === 'posture') onPosture?.();
    if (action === 'detox') onDetox?.();
  });

  function close() {
    if (!open) return;
    open = false; root.classList.remove('open'); root.setAttribute('aria-hidden', 'true');
    onClose?.();
  }

  return {
    get isOpen() { return open; },
    show(landmark, { isNew = false, remaining = 0, quiz = false, sorter = false, news = false, post = false, filter = false, copycat = false, posture = false, detox = false } = {}) {
      const data = landmark.userData;
      const guide = SAFETY_GUIDE[data.id];
      const island = ISLANDS[guide?.islandId] ?? null;
      const tag = TAGS[data.type] ?? TAGS.landmark;
      const { title, subtitle } = splitName(data.name);
      const meta = getRuleCardMeta(data.id);
      const group = island?.group ?? 'none';
      root.innerHTML = `
        <article class="guide-card rule-card rule-${group}${isNew ? ' is-new' : ''}" role="dialog" aria-labelledby="guide-title">
          <button type="button" class="icon-btn guide-close" data-action="close" aria-label="Close Safety Guide">×</button>
          <div class="guide-tags">
            <span class="tag ${tag.className}">${tag.label}</span>
            ${isNew ? '<span class="tag tag-new">New rule!</span>' : ''}
          </div>
          <!-- Layer 1: big icon + landmark name -->
          <header class="rule-head">
            <span class="rule-icon" aria-hidden="true">${escapeHTML(meta.icon)}</span>
            <div class="rule-head-text">
              <p class="guide-kicker">Safety Guide</p>
              <h2 id="guide-title">${escapeHTML(title)}</h2>
              ${subtitle ? `<p class="guide-subtitle">${escapeHTML(subtitle)}</p>` : ''}
            </div>
          </header>
          <p class="guide-island"><i style="background:${island?.color ?? '#b9c7c5'}"></i>${escapeHTML(data.island)}</p>
          <!-- Layer 2: keyword pills -->
          ${meta.keywords.length ? `<ul class="rule-keywords" aria-label="Keywords">${meta.keywords.map(k => `<li>${escapeHTML(k)}</li>`).join('')}</ul>` : ''}
          <!-- Layer 3: one short takeaway -->
          ${meta.summary ? `<p class="rule-takeaway"><span aria-hidden="true">💡</span><strong>${escapeHTML(meta.summary)}</strong></p>` : ''}
          <!-- Layer 4: the full original rule text, unchanged -->
          ${guide ? `
          <section class="rule-full" aria-label="Full rule">
            <p class="rule-full-label">Full Rule</p>
            ${guide.headline ? `<h3 class="guide-headline">${escapeHTML(guide.headline)}</h3>` : ''}
            <ul class="guide-points">${guide.points.map(p => `<li>${escapeHTML(p)}</li>`).join('')}</ul>
            <p class="guide-remember"><strong>Remember:</strong> ${escapeHTML(guide.remember)}</p>
          </section>` : ''}
          <div class="rule-footer">
          <div class="guide-actions">
            <button type="button" class="btn btn-soft" data-action="close">Got it!</button>
            ${remaining > 0 ? `<button type="button" class="btn btn-primary" data-action="next">Next rule <span aria-hidden="true">▸</span></button>` : ''}
          </div>
          ${quiz ? `<button type="button" class="btn btn-quiz" data-action="quiz"><span aria-hidden="true">🎮</span> Play "Trap or Safe?" Quiz</button>` : ''}
          ${sorter ? `<button type="button" class="btn btn-quiz btn-sorter" data-action="sorter"><span aria-hidden="true">🎮</span> Play "Vault or Campfire?"</button>` : ''}
          ${news ? `<button type="button" class="btn btn-quiz btn-news" data-action="news"><span aria-hidden="true">🎮</span> Play "Real, Fake, or Ad?"</button>` : ''}
          ${post ? `<button type="button" class="btn btn-quiz btn-post" data-action="post"><span aria-hidden="true">🎮</span> Play "Post It or Pause It?"</button>` : ''}
          ${filter ? `<button type="button" class="btn btn-quiz btn-filter" data-action="filter"><span aria-hidden="true">🛡️</span> Play "Web Filter Defender"</button>` : ''}
          ${copycat ? `<button type="button" class="btn btn-quiz btn-copycat" data-action="copycat"><span aria-hidden="true">©️</span> Play "Spot the Copycat!"</button>` : ''}
          ${posture ? `<button type="button" class="btn btn-quiz btn-posture" data-action="posture"><span aria-hidden="true">🪑</span> Play "Desk &amp; Posture Fixer"</button>` : ''}
          ${detox ? `<button type="button" class="btn btn-quiz btn-detox" data-action="detox"><span aria-hidden="true">🌿</span> Play "Detox Match!"</button>` : ''}
          </div>
        </article>`;
      open = true; root.classList.add('open'); root.removeAttribute('aria-hidden');
      root.scrollTop = 0;
    },
    close
  };
}
