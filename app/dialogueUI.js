// Cozy, rounded villager dialogue box with a typewriter effect.
export function createDialogueUI(root) {
  root.innerHTML = `
    <div class="dialogue-box" role="dialog" aria-modal="false" aria-labelledby="dialogue-name">
      <span class="dialogue-name" id="dialogue-name"></span>
      <p class="dialogue-text" aria-live="polite"></p>
      <div class="dialogue-footer">
        <span class="dialogue-step"></span>
        <div class="dialogue-actions">
          <button type="button" class="btn btn-soft" data-action="close">Close</button>
          <button type="button" class="btn btn-primary" data-action="next">Next <span aria-hidden="true">▸</span></button>
        </div>
      </div>
      <span class="dialogue-caret" aria-hidden="true">▼</span>
    </div>`;
  const box = root.querySelector('.dialogue-box');
  const nameEl = root.querySelector('.dialogue-name');
  const textEl = root.querySelector('.dialogue-text');
  const stepEl = root.querySelector('.dialogue-step');
  const nextBtn = root.querySelector('[data-action="next"]');
  const closeBtn = root.querySelector('[data-action="close"]');

  let lines = [], index = 0, shown = 0, timer = 0, onClose = null, open = false;
  const CHARS_PER_SECOND = 45;

  function typeLine() {
    cancelAnimationFrame(timer);
    const full = lines[index]; shown = 0; textEl.textContent = '';
    box.classList.remove('done');
    const isLast = index === lines.length - 1;
    nextBtn.innerHTML = isLast ? 'Bye!' : 'Next <span aria-hidden="true">▸</span>';
    stepEl.textContent = `${index + 1} / ${lines.length}`;
    let start = performance.now();
    const tick = now => {
      shown = Math.min(full.length, Math.floor((now - start) / 1000 * CHARS_PER_SECOND));
      textEl.textContent = full.slice(0, shown);
      if (shown < full.length) timer = requestAnimationFrame(tick);
      else box.classList.add('done');
    };
    timer = requestAnimationFrame(tick);
  }

  function finishTyping() {
    cancelAnimationFrame(timer);
    shown = lines[index].length; textEl.textContent = lines[index]; box.classList.add('done');
  }

  function next() {
    if (!open) return;
    if (shown < lines[index].length) { finishTyping(); return; }
    if (index < lines.length - 1) { index++; typeLine(); }
    else close();
  }

  function close() {
    if (!open) return;
    open = false; cancelAnimationFrame(timer);
    root.classList.remove('open'); root.setAttribute('aria-hidden', 'true');
    const callback = onClose; onClose = null; callback?.();
  }

  nextBtn.addEventListener('click', next);
  closeBtn.addEventListener('click', close);
  textEl.addEventListener('click', next);

  return {
    get isOpen() { return open; },
    open({ name, color, lines: newLines, onClose: callback }) {
      if (open) { const prev = onClose; onClose = null; prev?.(); }
      lines = newLines; index = 0; onClose = callback; open = true;
      nameEl.textContent = name;
      box.style.setProperty('--npc-color', color);
      root.classList.add('open'); root.removeAttribute('aria-hidden');
      typeLine();
      nextBtn.focus({ preventScroll: true });
    },
    next, close
  };
}
