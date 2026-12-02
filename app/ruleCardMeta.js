// Rule Card meta: the big icon, 2–3 keyword pills and one short takeaway (CEFR A1–A2, 5–10 words)
// for each of the 62 landmarks. Keys match the `userData.id` values from /islands/ (same keys as SAFETY_GUIDE).
// The full original rule text is NOT stored here: the card always reads it from safetyData.js.

export const DEFAULT_RULE_META = Object.freeze({ icon: '📜', keywords: [], summary: '' });

// Pill colours follow each archipelago: Cyber = green, Social = yellow, Rights = purple, Wellbeing = coral pink.
export const GROUP_THEME = Object.freeze({
  cyber: Object.freeze({ key: 'cyber', label: 'Cyber Safety' }),
  social: Object.freeze({ key: 'social', label: 'Social Media' }),
  rights: Object.freeze({ key: 'rights', label: 'Digital Rights' }),
  wellbeing: Object.freeze({ key: 'wellbeing', label: 'Digital Wellbeing' })
});

const m = (icon, keywords, summary) => Object.freeze({ icon, keywords: Object.freeze(keywords), summary });

export const RULE_CARD_META = Object.freeze({
  // ---------- Cyber Safety (15) ----------
  'mask-tree': m('🎭', ['#FakeProfiles', '#StrangerDanger'], 'Online friends may not be who they say!'),
  'alert-radar': m('📡', ['#5DangerSigns', '#StopTheChat', '#TellAnAdult'], 'See a danger sign? Stop and tell an adult.'),
  'shadow-bully': m('👤', ['#Cyberbullying', '#NotYourFault', '#SaveProof'], 'Bullying is never your fault. Tell someone!'),
  'swamp-troll': m('👹', ['#Trolls', '#ReportAndBlock', '#DontFeed'], 'Do not answer trolls. Report and block them.'),
  'help-tower': m('🗼', ['#TrustedAdult', '#AskForHelp', '#Report'], 'You are not alone. Ask for help!'),
  'scam-poster': m('🪧', ['#JobScams', '#NeverPayFirst'], 'Never pay money to get a job.'),
  'phishing-lighthouse': m('🎣', ['#Phishing', '#FakeLinks', '#DontClick'], 'Never click strange links in emails.'),
  'gacha-trap': m('🎰', ['#FakePrizes', '#PopUpTricks', '#CloseIt'], 'You won a prize? It is a trick!'),
  'twin-portals': m('🌀', ['#SafeDownloads', '#Viruses'], 'Only download from websites you trust.'),
  'fee-booths': m('💸', ['#HiddenFees', '#InGamePurchases', '#AskFirst'], 'Ask an adult before you pay anything.'),
  'privacy-vault': m('🔒', ['#PersonalInfo', '#KeepItSecret'], 'Keep your personal information secret.'),
  'campfire-plaza': m('🔥', ['#SafeToShare', '#Hobbies'], 'Share your hobbies, not your address.'),
  'firewall-defense': m('🛡️', ['#Antivirus', '#Firewall', '#UpdateApps'], 'Update your apps and keep your firewall on.'),
  'malware-squad': m('🦠', ['#Malware', '#Spyware', '#Trojans'], 'Bad software can hurt your devices.'),
  'typo-mailbox': m('📬', ['#StrangeFiles', '#SpellingMistakes', '#HackedEmail'], 'Do not open strange email files.'),

  // ---------- Social Media (16) ----------
  'social-trustedBench': m('🪑', ['#AskFirst', '#Ages13Plus', '#TrustedAdult'], 'Ask an adult before you join social media.'),
  'social-privacyBooth': m('🎛️', ['#PrivacySettings', '#FriendsOnly'], 'Set your account to Friends Only.'),
  'social-politeCafe': m('☕', ['#BePolite', '#NoFlameWars', '#Netiquette'], 'Be kind and polite online.'),
  'social-emojiPostbox': m('😊', ['#UseEmoji', '#ClearMessages'], 'Add an emoji to show you are joking.'),
  'social-footprintMuseum': m('👣', ['#DigitalFootprint', '#PersonalBrand'], 'Posts stay online, so post with pride.'),
  'social-pauseGate': m('⏸️', ['#ThinkBeforePosting', '#PauseFirst'], 'Stop and think before you post.'),
  'social-avatarStudio': m('🧑‍🎨', ['#Nickname', '#Avatar', '#StayPrivate'], 'Use a nickname, not your real name.'),
  'social-kindnessMirror': m('🪞', ['#BeKind', '#WordsHurt'], 'Do not post words that hurt others.'),
  'social-newsTower': m('📺', ['#OnlineNews', '#TakeABreak'], 'Do not believe all news right away.'),
  'social-sourceLab': m('🔬', ['#CheckTheSource', '#WhoWroteIt'], 'Check who wrote it before you share.'),
  'social-truthBoard': m('🔍', ['#FakeNews', '#CheckTwice'], 'Check other websites to find the truth.'),
  'social-adNewsKiosk': m('📰', ['#AdOrNews', '#Sponsored'], 'Look for the Ad label!'),
  'social-gameArena': m('🎮', ['#MeanPlayers', '#BlockThem', '#GameSettings'], 'Block mean players in games.'),
  'social-avatarTent': m('⛺', ['#GameSafety', '#Nickname', '#BlockStrangers'], 'Too nice stranger in a game? Block them!'),
  'social-hobbyClub': m('🏠', ['#OnlineClubs', '#AskBeforeYouPay', '#Spam'], 'Ask an adult before you join or pay.'),
  'social-unityBridge': m('🌈', ['#Inclusion', '#Together', '#SupportEachOther'], 'The internet can bring people together.'),

  // ---------- Digital Rights (16) ----------
  'rights-citizen-plaza': m('🏛️', ['#DigitalRights', '#Respect'], 'You have rights online. So do others.'),
  'rights-balance-scale': m('⚖️', ['#OnlineRules', '#BeFair'], 'The internet has rules, just like school.'),
  'rights-filter-dome': m('🫧', ['#WebFilter', '#AskForHelp'], 'Web filters help, but ask for help too.'),
  'rights-exit-beacon': m('🚨', ['#UnsafeSites', '#LeaveNow', '#TellAnAdult'], 'Feel unsafe? Leave the site and tell someone.'),
  'rights-open-mic': m('🎤', ['#FreeSpeech', '#Listen'], 'Share your ideas and listen to others.'),
  'rights-debate-bench': m('💬', ['#Disagree', '#NoAttacks', '#Respect'], 'It is OK to disagree. Be kind.'),
  'rights-no-hate-shield': m('🛡️', ['#NoHate', '#ReportHate'], 'No hate online. Everyone is welcome.'),
  'rights-no-spread-shredder': m('✂️', ['#StopTheSpread', '#SaveProof', '#Report'], 'Do not share mean posts. Report them.'),
  'rights-global-court': m('🌐', ['#OnlineLaws', '#DifferentCountries'], 'Every country has different online laws.'),
  'rights-help-desk': m('👮', ['#Cyberbullying', '#GetHelp', '#SaveProof'], 'Schools and police can help you.'),
  'rights-watchtower': m('🗼', ['#Cybercrime', '#NoHacking'], 'Never break into other people\'s accounts.'),
  'rights-truth-bell': m('🔔', ['#NoLies', '#GoodName', '#CheckFacts'], 'Do not spread lies about people.'),
  'rights-creator-studio': m('🎨', ['#Copyright', '#RespectCreators'], 'Do not say other people\'s work is yours.'),
  'rights-citation-library': m('📚', ['#Citation', '#GiveCredit', '#AskPermission'], 'Always show where the words came from.'),
  'rights-originality-desk': m('✍️', ['#OwnWords', '#NoCopying'], 'Write in your own words.'),
  'rights-legal-kiosk': m('🎵', ['#LegalDownloads', '#SafeSites'], 'Download from safe, legal sites only.'),

  // ---------- Digital Wellbeing (15) ----------
  'wellbeing-posture-chair': m('💺', ['#GoodPosture', '#SitUpStraight', '#EyeLevel'], 'Sit up straight and keep your feet flat.'),
  'wellbeing-lookout': m('🔭', ['#EyeCare', '#20-20Rule', '#BlinkMore'], 'Look far away every 20 minutes!'),
  'wellbeing-bike-rack': m('🚲', ['#MoveMore', '#StandUp'], 'Get up and move your body every day.'),
  'wellbeing-moon-hammock': m('🌙', ['#SleepWell', '#ScreensOff'], 'Screens off one hour before bed.'),
  'wellbeing-alarm-clock': m('⏰', ['#ScreenTime', '#SetAnAlarm'], 'Set an alarm for your screen time.'),
  'wellbeing-phone-booth': m('☎️', ['#FeelingsMatter', '#HelpLine', '#TalkToSomeone'], 'Feeling sad online? Talk to someone.'),
  'wellbeing-balance-seesaw': m('⚖️', ['#ScreenBalance', '#WarningSigns'], 'Too much screen time? Ask for help.'),
  'wellbeing-true-mirror': m('🪞', ['#BeYourself', '#EditedPhotos'], 'Photos are often changed. Be yourself!'),
  'wellbeing-prism-fountain': m('🌈', ['#Respect', '#Inclusion', '#BeKind'], 'Everyone is welcome. Be kind to all.'),
  'wellbeing-lotus-pond': m('🪷', ['#OneThingAtATime', '#QuietBreak'], 'Do one thing at a time.'),
  'wellbeing-picnic-sketch': m('🎨', ['#OfflineFun', '#DrawAndWrite'], 'Draw or write a letter on paper.'),
  'wellbeing-radio-gazebo': m('📻', ['#RestYourEyes', '#ListenUp'], 'Rest your eyes and listen to the radio.'),
  'wellbeing-treehouse-books': m('📖', ['#ReadABook', '#Relax'], 'Read a paper book and relax.'),
  'wellbeing-friends-campfire': m('🏕️', ['#RealFriends', '#PhonesAway'], 'Put your phone away and meet friends.'),
  'wellbeing-world-globe': m('🌍', ['#RealWorld', '#GameBalance'], 'Play games, then enjoy the real world.')
});

// Safe lookup: unknown ids get the default icon and no pills/takeaway instead of throwing.
export function getRuleCardMeta(id) {
  return RULE_CARD_META[id] ?? DEFAULT_RULE_META;
}
