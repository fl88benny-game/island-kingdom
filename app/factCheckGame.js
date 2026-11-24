// "Real, Fake, or Ad?" News Detective game (CEFR A1–A2 English).
// Entry point: the Headline & Source Lab guide card on Fact-Check Isle.
import { createChoiceGame } from './choiceGame.js';

export const FACTCHECK_TITLE = 'Real, Fake, or Ad?';
export const FACTCHECK_LANDMARK_ID = 'social-sourceLab';
export const FACTCHECK_PASS_SCORE = 4;

// answer: 'real' | 'fake' | 'ad'
export const NEWS_STORIES = Object.freeze([
  { answer: 'fake',
    headline: 'SHOCKING!!! CATS CAN FLY NOW!!!',
    source: 'www.super-crazy-news99.xyz',
    text: 'A cat flewed to the moon yesterdy! Click here fast!',
    feedback: "Watch out for loud '!!!', strange websites, and spelling mistakes!" },
  { answer: 'real',
    headline: 'Local Park Opens New Bike Path',
    source: 'City Daily News (By Reporter Anna Lin)',
    text: 'The city opened a safe new bike path for students today. Other news sites also shared this story.',
    feedback: 'Yes! A real reporter, a trusted website, and other news sites report it too.' },
  { answer: 'ad',
    headline: 'Top 5 Reasons Why TurboShoes Make You Run Faster',
    source: 'Sports Today [Sponsored Content]',
    text: 'Buy TurboShoes today and get 20% off! Click the link to shop now!',
    feedback: "Good eye! Look for labels like 'Sponsored Content' or 'Ad'." },
  { answer: 'fake',
    headline: 'FREE GOLD FOR ALL STUDENTS TOMORROW!!!',
    source: "www.real-news-100.net (No 'About Us' page)",
    text: 'Every kid gets free gold at skool! Share this with 10 friends!',
    feedback: "No 'About Us' page, spelling mistakes, and a crazy headline mean it is fake!" },
  { answer: 'ad',
    headline: 'This New Drink Gives You Super Brain Power!',
    source: 'Teen Mag [Ad]',
    text: 'Try MegaFizz Drink! Only $2 at stores near you.',
    feedback: "Nice! Some ads look like real news, so always check for the 'Ad' tag." },
  { answer: 'real',
    headline: 'Rainy Weather Expected This Weekend',
    source: 'National Weather News (By Reporter Mark Chen)',
    text: 'Please bring an umbrella on Saturday. TV and radio news also share this report.',
    feedback: 'Correct! Checking other trusted news sources helps you know it is true.' }
]);

export function createFactCheckGame(root, { onBadge, onClose } = {}) {
  return createChoiceGame(root, {
    key: 'news', icon: '🔍', kicker: 'News Lab', title: FACTCHECK_TITLE, subtitle: 'News Detective',
    unit: 'Story', ask: 'Is this story real news, fake news, or an ad?',
    passScore: FACTCHECK_PASS_SCORE,
    badge: { icon: '🔍', title: 'Fact-Checker Badge' },
    winText: 'You can check headlines and sources like a real news detective!',
    retryHint: 'Look at the headline, the source, and the spelling. Then play again!',
    choices: [
      { id: 'real', icon: '✅', label: 'Real News', className: 'real' },
      { id: 'fake', icon: '❌', label: 'Fake News', className: 'fake' },
      { id: 'ad', icon: '📢', label: 'Ad', className: 'ad' }
    ],
    items: NEWS_STORIES,
    renderItem: (s, esc) => `
      <article class="news-card">
        <p class="news-label">Headline</p>
        <h3 class="news-headline">${esc(s.headline)}</h3>
        <p class="news-source"><span class="news-label">Source</span> ${esc(s.source)}</p>
        <p class="news-text">${esc(s.text)}</p>
      </article>`
  }, { onBadge, onClose });
}
