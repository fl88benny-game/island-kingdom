// "Post It or Pause It?" traffic-light game (CEFR A1–A2 English).
// Entry point: the Pause-Before-Post Gate guide card on Star Brand Isle.
import { createChoiceGame } from './choiceGame.js';

export const POSTCHECK_TITLE = 'Post It or Pause It?';
export const POSTCHECK_LANDMARK_ID = 'social-pauseGate';
export const POSTCHECK_PASS_SCORE = 6;

// answer: 'post' | 'pause'
export const POST_DRAFTS = Object.freeze([
  { answer: 'pause', text: 'Look at this funny photo of my friend falling down! 😂 Everyone will laugh!',
    feedback: 'Stop! Never post photos that might embarrass your friends.' },
  { answer: 'post', text: 'I tried making homemade pizza today! It was yummy! 🍕😊',
    feedback: 'Great! Sharing your favorite food is safe and positive.' },
  { answer: 'pause', text: 'My name is Alex Chen, I go to Sunny Middle School, and I live on Park Road!',
    feedback: 'Careful! Keep your real name, school, and home address secret.' },
  { answer: 'pause', text: 'You are so bad at this game. Just quit already.',
    feedback: 'Think before you criticize! Would you want someone to say this to you?' },
  { answer: 'post', text: 'You beat my high score again! I am totally jealous haha 😂👍',
    feedback: 'Nice! Adding a smiley face makes it clear you are just joking.' },
  { answer: 'pause', text: 'Wow, nice drawing. My 3-year-old brother could do better.',
    feedback: 'Mean comments hurt people. Pause and do not post rude words!' },
  { answer: 'post', text: 'I joined the school art club! Here is my painting of a sunset. 🎨',
    feedback: 'Awesome! Positive posts help build a great personal brand.' },
  { answer: 'pause', text: 'I am so mad at my teacher today! I hate this class!',
    feedback: 'Pause! Angry posts stay online forever and can hurt your personal brand.' }
]);

export function createPostCheckGame(root, { onBadge, onClose } = {}) {
  return createChoiceGame(root, {
    key: 'post', icon: '🚦', kicker: 'Pause Gate', title: POSTCHECK_TITLE, subtitle: 'Think before you post',
    unit: 'Post', ask: 'Should you post this, or pause and stop?',
    passScore: POSTCHECK_PASS_SCORE,
    badge: { icon: '⭐', title: 'Smart Poster Badge' },
    winText: 'You think before you post. Your online brand shines!',
    retryHint: 'Ask yourself: Is it kind? Is it safe? Then play again!',
    choices: [
      { id: 'post', icon: '🟢', label: 'Post It!', className: 'post' },
      { id: 'pause', icon: '🔴', label: 'Pause & Stop!', className: 'pause' }
    ],
    items: POST_DRAFTS,
    renderItem: (p, esc) => `
      <article class="post-card">
        <header class="post-head"><span class="post-avatar" aria-hidden="true">🙂</span><span><strong>You</strong><small>Draft · not posted yet</small></span></header>
        <p class="post-text">${esc(p.text)}</p>
        <footer class="post-foot" aria-hidden="true"><span>♡ Like</span><span>💬 Comment</span><span>↗ Share</span></footer>
      </article>`
  }, { onBadge, onClose });
}
