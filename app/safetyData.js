import { WELLBEING_ISLANDS, WELLBEING_ARCHIPELAGO, WELLBEING_GUIDE } from '../islands/digital-wellbeing/data.js';
import { RIGHTS_ISLANDS, RIGHTS_ARCHIPELAGO, RIGHTS_GUIDE } from '../islands/digital-rights/data.js';

// Safety Guide content: 15 Cyber Safety + 16 Social Media + 16 Digital Rights + 15 Digital Wellbeing rules.
// Keys match the stable `userData.id` values set by the /islands/ components.

export const ISLANDS = Object.freeze({
  'mist-island': Object.freeze({
    key: 'mist', short: 'Mask & Mist', name: 'Mask & Mist Isle',
    theme: 'Cyberbullying & Strangers', color: '#7fcfb4', group: 'cyber'
  }),
  'pirate-island': Object.freeze({
    key: 'pirate', short: 'Pirate Trap', name: 'Pirate Trap Isle',
    theme: 'Online Scams & Traps', color: '#f2ad4e', group: 'cyber'
  }),
  'fortress-island': Object.freeze({
    key: 'fortress', short: 'Iron Fortress', name: 'Iron Fortress Isle',
    theme: 'Privacy & Device Protection', color: '#78bde8', group: 'cyber'
  }),
  'social-island-1': Object.freeze({
    key: 'kindness', short: 'Kindness Plaza', name: 'Kindness Plaza Isle',
    theme: 'Digital Etiquette & Settings', color: '#f3cf6b', group: 'social'
  }),
  'social-island-2': Object.freeze({
    key: 'brand', short: 'Star Brand', name: 'Star Brand Isle',
    theme: 'Personal Brand & Posting', color: '#c9a3e0', group: 'social'
  }),
  'social-island-3': Object.freeze({
    key: 'factcheck', short: 'Fact-Check', name: 'Fact-Check Isle',
    theme: 'Online News & Media Literacy', color: '#d9826a', group: 'social'
  }),
  'social-island-4': Object.freeze({
    key: 'arcade', short: 'Arcade & Unity', name: 'Arcade & Unity Isle',
    theme: 'Gaming, Clubs & Inclusion', color: '#6fb6e8', group: 'social'
  }),
  ...RIGHTS_ISLANDS,
  ...WELLBEING_ISLANDS
});

export const ARCHIPELAGOS = Object.freeze({
  cyber: Object.freeze({ name: 'Cyber Safety', islands: ['mist-island', 'pirate-island', 'fortress-island'] }),
  social: Object.freeze({ name: 'Social Media', islands: ['social-island-1', 'social-island-2', 'social-island-3', 'social-island-4'] }),
  rights: RIGHTS_ARCHIPELAGO,
  wellbeing: WELLBEING_ARCHIPELAGO
});

export const TAGS = Object.freeze({
  hazard: Object.freeze({ label: 'Hazard', className: 'tag-hazard' }),
  defense: Object.freeze({ label: 'Defense', className: 'tag-defense' }),
  landmark: Object.freeze({ label: 'Landmark', className: 'tag-landmark' })
});

// Text level: CEFR A1–A2 (short, simple sentences for young readers).
export const SAFETY_GUIDE = Object.freeze({
  "mask-tree": {
    islandId: "mist-island", title: "Mask Tree",
    points: [
      "People in online chats use fake pictures and names.",
      "An '8-year-old girl' could really be a 43-year-old man.",
      "Never tell strangers about yourself!"
    ],
    remember: "A cute picture does not show the real person."
  },
  "alert-radar": {
    islandId: "mist-island", title: "5-Sign Alert Radar",
    points: [
      "Watch out for 5 danger signs from online strangers: asking about your school or home, offering gifts, asking for your phone number or address, asking for your photo, or asking to meet you.",
      "Tell an adult you trust right away!"
    ],
    remember: "See one sign? Stop the chat. Get help."
  },
  "shadow-bully": {
    islandId: "mist-island", title: "Shadow Bully",
    points: [
      "Online bullies are often people you know.",
      "They send mean words or photos.",
      "Tell an adult you trust right away.",
      "Remember: it is NEVER your fault!"
    ],
    remember: "Do not answer the bully. Save the messages."
  },
  "swamp-troll": {
    islandId: "mist-island", title: "Swamp Troll",
    points: [
      "Trolls are mean strangers who post bad comments online.",
      "Do not just laugh it off.",
      "Report them, then Ignore, Block, and Unfollow.",
      "When nobody looks at them, they go away."
    ],
    remember: "Do not answer a troll. Report and block."
  },
  "help-tower": {
    islandId: "mist-island", title: "Trusted Adult Signal Tower",
    points: [
      "You are not alone!",
      "Talk to a parent, teacher, or an adult you trust.",
      "Use the Report button, and remember the 3 steps: Ignore, Block, and Unfollow."
    ],
    remember: "Asking for help is brave."
  },
  "scam-poster": {
    islandId: "pirate-island", title: "Fake Talent Poster Wall",
    points: [
      "Some ads say, 'Make easy money!' or 'Be a TV star!'",
      "Then they ask you to pay money first.",
      "These ads are fake.",
      "Never answer them."
    ],
    remember: "A real job pays you. You do not pay first."
  },
  "phishing-lighthouse": {
    islandId: "pirate-island", title: "Phishing Lighthouse",
    points: [
      "Phishing means fake emails with bad links.",
      "They take you to fake websites to steal your personal info or credit card.",
      "Never click strange links!"
    ],
    remember: "Type the real website name yourself."
  },
  "gacha-trap": {
    islandId: "pirate-island", title: "Fake Prize Gacha Machine",
    points: [
      "A pop-up says, 'You won a new phone!'",
      "Then it asks for your email, address, or credit card.",
      "It is a trick!",
      "Close the window right away."
    ],
    remember: "No contest? Then no prize."
  },
  "twin-portals": {
    islandId: "pirate-island", title: "Twin Download Portals",
    points: [
      "The first download link in a search is not always safe.",
      "Fake links can put a virus on your phone or computer.",
      "Only download from websites you know and trust."
    ],
    remember: "Not sure? Ask an adult first."
  },
  "fee-booths": {
    islandId: "pirate-island", title: "Hidden Fee Booths",
    points: [
      "Some fun pop-ups (like a quiz) ask for your phone number and then charge you money.",
      "Just close them!",
      "Also, be careful in 'free' games—some levels cost money, and do not click your family's saved credit card by mistake."
    ],
    remember: "Ask an adult before you pay."
  },
  "privacy-vault": {
    islandId: "fortress-island", title: "Privacy Vault",
    points: [
      "Keep these things secret: your ID number, full name, birthday, home address, email, phone number, school name, and your family's or friends' names and addresses."
    ],
    remember: "Once it is online, it is hard to take back."
  },
  "campfire-plaza": {
    islandId: "fortress-island", title: "Campfire Share Plaza",
    points: [
      "These things are safe to talk about: your ideas, favorite food, favorite singer or sports team, how many brothers or sisters you have, dream trip, and dream job."
    ],
    remember: "Share what you like, not where you live."
  },
  "firewall-defense": {
    islandId: "fortress-island", title: "Firewall & Antivirus Tower",
    points: [
      "Keep your phone and computer safe!",
      "Do not click strange links or files.",
      "Always update your antivirus app and keep your firewall turned on."
    ],
    remember: "Updates keep your phone strong."
  },
  "malware-squad": {
    islandId: "fortress-island", title: "Malware Squad",
    points: [
      "Bad software can hurt your computer or phone.",
      "Watch out for 4 bad types: Malware, Viruses, Spyware, and Trojan Horses."
    ],
    remember: "Phone very slow or strange? Tell an adult."
  },
  "typo-mailbox": {
    islandId: "fortress-island", title: "Suspicious Attachment Mailbox",
    points: [
      "Sometimes a friend's email gets stolen by a hacker.",
      "It may send you a fake e-card with a virus inside.",
      "Check for spelling mistakes and never open strange files!"
    ],
    remember: "Not sure? Ask your friend in another way."
  },
  "social-trustedBench": {
    islandId: "social-island-1", title: "Trusted Adult Bench",
    points: [
      "Talk to an adult you trust before joining a social media site.",
      "Some sites are for ages 13+.",
      "Add your trusted adult as a friend so they can help keep you safe."
    ],
    remember: "Ask first, then join."
  },
  "social-privacyBooth": {
    islandId: "social-island-1", title: "Privacy Control Booth",
    points: [
      "Set your privacy to 'Friends Only' with an adult you trust.",
      "Check your settings often, because websites sometimes change their rules."
    ],
    remember: "Check your settings again and again."
  },
  "social-politeCafe": {
    islandId: "social-island-1", title: "Polite Cafe",
    points: [
      "Be kind, polite, and respectful online.",
      "Do not use angry words or start online fights.",
      "Help new users, and block anyone who is mean to you."
    ],
    remember: "Be nice online, just like at school."
  },
  "social-emojiPostbox": {
    islandId: "social-island-1", title: "Emoji Postbox",
    points: [
      "Online messages have no voice or face.",
      "People might not know you are joking.",
      "Add a smiley face or emoji to make your meaning clear!"
    ],
    remember: "A small emoji can stop a big mistake."
  },
  "social-footprintMuseum": {
    islandId: "social-island-2", title: "Digital Footprint Museum",
    points: [
      "Everything about you online is your personal brand.",
      "Once you post something, it is almost impossible to delete.",
      "Only share things you are proud of!"
    ],
    remember: "Your posts stay online for a long time."
  },
  "social-pauseGate": {
    islandId: "social-island-2", title: "Pause-Before-Post Gate",
    points: [
      "Even with 'Friends Only' settings, others might still see your posts.",
      "Stop and think before you post.",
      "Never share photos or words that hurt or embarrass someone."
    ],
    remember: "Stop. Think. Then post."
  },
  "social-avatarStudio": {
    islandId: "social-island-2", title: "Avatar Studio",
    points: [
      "Never post your real name, home address, or phone number.",
      "Use a fun nickname and a cartoon avatar to keep your real identity safe."
    ],
    remember: "A fun nickname keeps you safe."
  },
  "social-kindnessMirror": {
    islandId: "social-island-2", title: "Kindness Mirror",
    points: [
      "It is easy to post mean comments online, but ask yourself: would I want someone to say this to me?",
      "Think before you criticize others."
    ],
    remember: "Be kind. Words can hurt."
  },
  "social-newsTower": {
    islandId: "social-island-3", title: "24/7 News Tower",
    points: [
      "Online news is fast and everywhere, which can feel scary.",
      "Remember: social media posts are not always written by real reporters, so do not believe everything right away."
    ],
    remember: "Feeling worried? Take a break and talk to an adult."
  },
  "social-sourceLab": {
    islandId: "social-island-3", title: "Headline & Source Lab",
    points: [
      "Do not just read loud headlines with '!!!'.",
      "Check the website's 'About Us' page, look closely at the web address, and search the author's name to see if they are a real reporter."
    ],
    remember: "Who wrote it? Check before you share."
  },
  "social-truthBoard": {
    islandId: "social-island-3", title: "Truth Magnifier Board",
    points: [
      "Spelling mistakes and messy pages are big signs of fake news.",
      "Always search other news websites to see if they report the same story."
    ],
    remember: "Check two or more websites."
  },
  "social-adNewsKiosk": {
    islandId: "social-island-3", title: "Ad-or-News Kiosk",
    points: [
      "Some ads look just like real news stories!",
      "Look for labels like 'Ad' or 'Sponsored Content' so you do not get tricked."
    ],
    remember: "See 'Ad'? Someone wants to sell you something."
  },
  "social-gameArena": {
    islandId: "social-island-4", title: "Game Arena",
    points: [
      "Some mean players send threats or destroy what you build in games.",
      "Block them right away, or change your game settings to play only with people you know."
    ],
    remember: "Block mean players. Tell an adult."
  },
  "social-avatarTent": {
    islandId: "social-island-4", title: "Game Avatar Tent",
    points: [
      "Use a nickname and avatar in games.",
      "Never share your location or personal info.",
      "If a stranger is too nice, asks many questions, or offers free gifts, block them!"
    ],
    remember: "Too nice and too many questions? Block!"
  },
  "social-hobbyClub": {
    islandId: "social-island-4", title: "Hobby Club House",
    points: [
      "Ask a trusted adult before joining online hobby clubs or buying anything.",
      "Be careful with your email to avoid spam, and never type payment info without permission."
    ],
    remember: "Ask before you join or pay."
  },
  "social-unityBridge": {
    islandId: "social-island-4", title: "Unity Rainbow Bridge",
    points: [
      "The internet helps people unite!",
      "Chat apps help deaf people talk easily without waiting, and social media helps minority and LGBTQ+ groups support each other and speak up."
    ],
    remember: "The internet can bring us together."
  },
  ...RIGHTS_GUIDE,
  ...WELLBEING_GUIDE
});

export const TOTAL_RULES = Object.keys(SAFETY_GUIDE).length;
