export interface StoryChapter {
  id: string;
  chapterLabel: string;
  date: string;
  title: string;
  story: string;
  photoUrl: string;
  polaroidCaption: string;
  backNoteTitle: string;
  backNote: string;
  turnCue: string;
  tilt: number;
}

export interface FilmstripFrame {
  id: string;
  frameNumber: string;
  imageUrl: string;
  caption: string;
}

export interface ShayariLine {
  time: number; // seconds in audio.currentTime
  text: string;
}

export const ANNIVERSARY_AUDIO = {
  backgroundMusicUrl: '/Chahun Main Ya Naa (full).mp3',
  voiceNoteUrl: '/anniversary-shayari.wav',
  voiceNoteFallbackUrl: '/shayari.mp3',
};

export const CHAPTER_NAV_ITEMS = [
  { id: 'hero-sunset', label: 'Intro', sub: '07 Dec' },
  { id: 'story-chapters', label: 'Story', sub: 'Chapters' },
  { id: 'flashlight-game', label: 'Game', sub: 'Torch' },
  { id: 'closing-letter', label: 'Letter', sub: 'Year 1' },
];

// Automatically switches from private passkey (8821927909) to the special date gate on 7 Dec 2026 00:00 IST
export const PUBLIC_LAUNCH_TIME_MS = Date.parse('2026-12-07T00:00:00+05:30');

export function isPublicAnniversaryMode(nowMs = Date.now()): boolean {
  return nowMs >= PUBLIC_LAUNCH_TIME_MS;
}

export const ENTRY_GATE_LOCKED = {
  eyebrow: 'ENTRY NO. 01 · PRIVATE ARCHIVE',
  prompt: 'Enter private passkey',
  hint: 'Private archive — restricted access',
  placeholder: '••••••••••',
  submitLabel: 'Open the Envelope',
  errorLabel: 'Try again',
  footerStamp: 'LOCKED',
};

export const ENTRY_GATE_PUBLIC = {
  eyebrow: 'ENTRY NO. 01 · PRIVATE ARCHIVE',
  prompt: 'Enter our special date',
  hint: 'Hint: the day our first chapter began (e.g. 7 Dec 2025)',
  placeholder: '7 Dec 2025',
  submitLabel: 'Open the Envelope',
  errorLabel: 'Try again',
  footerStamp: '07 · 12 · 2025',
};

/**
 * Before 7 Dec 2026 00:00 IST: requires temporary private passkey (8821927909).
 * On & after 7 Dec 2026 00:00 IST: automatically switches to 7 Dec 2025 in common formats.
 */
export function isValidSpecialDate(raw: string, nowMs = Date.now()): boolean {
  if (!isPublicAnniversaryMode(nowMs)) {
    return raw.trim() === '8821927909';
  }

  const normalized = raw.trim().toLowerCase().replace(/\s+/g, ' ');
  if (!normalized) return false;

  const acceptedExact = new Set([
    '7 dec 2025',
    '07 dec 2025',
    '7 december 2025',
    '07 december 2025',
    'dec 7 2025',
    'dec 07 2025',
    'december 7 2025',
    'december 07 2025',
    '7 dec, 2025',
    '07 dec, 2025',
    'dec 7, 2025',
    'dec 07, 2025',
  ]);
  if (acceptedExact.has(normalized)) return true;

  if (/^0?7[\/\-.\s]12[\/\-.\s]2025$/.test(normalized)) return true;
  if (/^2025[\/\-.\s]12[\/\-.\s]0?7$/.test(normalized)) return true;

  return false;
}

export const HERO_CONTENT = {
  kicker: 'FIRST ANNIVERSARY · KEPT ON PAPER',
  title: 'Ek saal, bina kisi filter ke.',
  intro:
    'Barah mahine, hazaar chhoti baatein, late-night calls, aur woh saare pal jo kisi photo mein poori tarah fit nahi hote — par dil ke har kone mein likhe hain.',
  ticketLeft: '07 Dec 2025 — Year 1',
  ticketRight: 'ADMIT TWO · NO EXPIRY',
  trailHint: 'Move cursor or tap anywhere on the sky to drop Polaroids',
};

export const HERO_TRAIL_PHOTOS = [
  { imageUrl: '/images/first.jpg', caption: 'pehli photo' },
  { imageUrl: '/images/cuties.jpeg', caption: 'barish wala din' },
  { imageUrl: '/images/chai.jpeg', caption: 'chai & baatein' },
  { imageUrl: '/images/Chaand.jpeg', caption: 'chaand aur tum' },
  { imageUrl: '/images/laugh.jpeg', caption: 'bewajah hasi' },
  { imageUrl: '/images/flowers.jpeg', caption: 'phool aur gaana' },
  { imageUrl: '/images/sukoon.jpeg', caption: 'sukoon' },
  { imageUrl: '/images/couple.jpeg', caption: 'hum dono' },
];

export const STORY_CHAPTERS: StoryChapter[] = [
  {
    id: 'chapter-1',
    chapterLabel: 'CHAPTER I',
    date: '07 DEC 2025',
    title: 'Jahan se sab shuru hua',
    story:
      'Tab bilkul andaza nahi tha ki ek aam si mulaqaat itni khaas ban jayegi. Thodi si hichkichahat, bahut saari baatein, aur pehli baar laga ki kisi ke saath waqt sach mein ruk sakta hai.',
    photoUrl: '/images/first.jpg',
    polaroidCaption: 'Our very first frame together',
    backNoteTitle: 'Margin Note — Page 01',
    backNote:
      'Sach bataun toh us din ghar jaake maine yeh photo kam se kam bees baar dekhi thi. Aur har baar bas ek hi khayal aaya — kaash yeh shaam thodi aur lambi hoti.',
    turnCue: 'Turn the Page — agle panne par ek aur shaam hai',
    tilt: -2.2,
  },
  {
    id: 'chapter-2',
    chapterLabel: 'CHAPTER II',
    date: 'WINTER EVENINGS',
    title: 'Chai, baarish, aur be-matlab ki hasi',
    story:
      'Humne koi bade plans nahi banaye — bas ek cup chai, lambi walk, aur itni bekaar jokes jinpe sirf hum dono has sakte hain. Unhi chhoti cheezon ne saal bhar mujhe ghar jaisa mehsoos karaya.',
    photoUrl: '/images/chai.jpeg',
    polaroidCaption: 'Two cups, zero filter, endless talks',
    backNoteTitle: 'Margin Note — Page 02',
    backNote:
      'Tumhari hasi ke aage duniya ki saari thakaan haar jaati hai. Chahe din kitna bhi bhaari ho, tumhare saath ek chai sab theek kar deti hai.',
    turnCue: 'Turn the Page — raat ke aasmaan mein ek raaz hai',
    tilt: 1.8,
  },
  {
    id: 'chapter-3',
    chapterLabel: 'CHAPTER III',
    date: 'LATE NIGHTS',
    title: 'Chaand, calls, aur dooriyon ke beech ka sukoon',
    story:
      'Jab sheher alag huye aur syllabus bhaari pada, tab bhi har raat ka aakhri call humara tha. Screen ke us paar tumhari awaaz sunke lagta tha jaise sab kuch paas hi hai.',
    photoUrl: '/images/Chaand.jpeg',
    polaroidCaption: 'Under the same sky, always',
    backNoteTitle: 'Margin Note — Page 03',
    backNote:
      'Jab tum kehti ho "thak gayi hoon", dil karta hai saari kitaabein band karke tumhe bas ek lamba hug de doon. Par tab tak — har raat main yahin hoon.',
    turnCue: 'Turn the Page — ek saal poora hone ko hai',
    tilt: -1.5,
  },
  {
    id: 'chapter-4',
    chapterLabel: 'CHAPTER IV',
    date: 'ONE YEAR LATER',
    title: 'Ek saal, aur wahi pehla ehsaas',
    story:
      'Aaj ek saal baad bhi kuch nahi badla — na tumhe dekh kar muskurana, na tumhari har chhoti baat yaad rakhna. Agar dobara shuru karna pade, main phir se 7 Dec chunta.',
    photoUrl: '/images/sukoon.jpeg',
    polaroidCaption: '365 days & still my favorite person',
    backNoteTitle: 'Margin Note — Page 04',
    backNote:
      'Yeh pehla saal bas shuruat hai, Cuckoo. Abhi bahut si chai, bahut se safar, aur bahut saare sapne saath poore karne baaki hain.',
    turnCue: 'Scroll ahead — neeche purani film reel aur ek chhota sa khel hai',
    tilt: 2.1,
  },
];

const FILMSTRIP_CAPTIONS = [
  'Subah ki pehli good morning',
  'Chai ke bina din adhoora',
  'Woh bina wajah wali hasi',
  'Shaam ki lambi walk',
  'Late-night call ka sukoon',
  'Tumhari favourite playlist',
  'Chhoti si nok-jhok, phir pyaar',
  'Har mushkil din ke baad ek smile',
  'Woh achanak wala surprise',
  'Window seat aur headphones',
  'Sardi ki shaam aur garam chai',
  'Tumhara "sunno naa" bolna',
  'First Polaroid we kept safe',
  'Chaand ko dekh ke tumhe yaad karna',
  'Messy hair, genuine smiles',
  'Har mock test ke baad pep talk',
  'Quiet 10 minutes on call',
  'Tumhare haath ki chai ka intezaar',
  'Ek aur stupid inside joke',
  'Door rehke bhi sabse paas',
  'Phool jo aaj bhi kitab mein hain',
  'Tumhari aankhon ki chamak',
  'Ek chhota sa candid pal',
  'Bina kisi filter ke hum',
  'Hawaon mein woh shaam',
  'Tumhari aawaz aur mera sukoon',
  'Saath bitaye kuch khamosh pal',
  'Har photo mein wahi noor',
  'Chalte chalte thodi masti',
  'Woh befikri wali muskaan',
  'Aankhon se baatein karna',
  'Har frame mein ek kahaani',
  'Tum aur mera favourite time',
  'Kuch pal jo kabhi purane nahi hote',
  'Dil ke sabse kareeb yaadein',
  'Ek saal ka khoobsurat safar',
  'Har din thoda aur pyaar',
  'Bas yunhi saath chalte rehna',
  'Aur agle saal ke liye aur yaadein',
];

export const FILMSTRIP_FRAMES: FilmstripFrame[] = FILMSTRIP_CAPTIONS.map((caption, index) => {
  const num = String(index + 1).padStart(2, '0');
  return {
    id: `frame-${num}`,
    frameNumber: `${num}A`,
    imageUrl: `/images/filmstrip/reel-${num}.webp`,
    caption,
  };
});

export const FLASHLIGHT_GAME = {
  eyebrow: 'MIDNIGHT INTERLUDE · TORCH REQUIRED',
  question: 'Do you love me?',
  subNote: 'Andhera thoda zyada hai... torch ghumao aur sahi jawab dhoondho.',
  noButtonText: 'No',
  yesButtonText: 'Yes',
  maxDodges: 12,
  noToasts: [
    'Arre? "No" pe click kar diya? Galti se hua hoga, dubara socho!',
    'Itni aasani se "No" nahi chalega, Cuckoo. Torch theek se chalao.',
    'System error: "No" option sirf decoration ke liye rakha gaya hai.',
    'Nice try! Par dil ka verdict already "Yes" par locked hai.',
  ],
  // Shown ONLY on the final 3 dodges (tries 10, 11, 12)
  finalThreeDodgeMessages: {
    10: 'Bas 3 kadam aur... haan pakadne wali ho!',
    11: 'Itni mehnat? Lagta hai sach mein pyaar karti ho!',
    12: 'Aakhri baar bhaag raha hoon... ab pakad lo!',
  } as Record<number, string>,
  unlockedBadge: 'UNLOCKED · VOICE NOTE READY',
  unlockedMessage: 'Mil hi gaya na "Yes"? Ab headphones lagao aur neeche cassette chalao.',
  playVoiceNoteLabel: 'PLAY VOICE NOTE',
};

export const VOICE_SHAYARI = {
  title: 'Ek Chhota Sa Paighaam',
  subtitle: 'Recorded just for our first year · synced line by line',
  lines: [
    { time: 0, text: 'Ek saal pehle shuru hui thi ek kahaani,' },
    { time: 4, text: 'Na jaane kab tum ban gayi meri zindagaani.' },
    { time: 9, text: 'Tumhari hasi mein apni khushi dhoondh leta hoon,' },
    { time: 12, text: 'Tumhari aankhon mein apni poori duniya dekh leta hoon.' },
    { time: 16, text: 'Kabhi nok-jhok, kabhi hasi, kabhi chhoti si takraar,' },
    { time: 21, text: 'Phir bhi har baar tumse hi hota hai mujhe pyaar.' },
    { time: 27, text: 'Na har din perfect tha, na har pal aasaan raha,' },
    { time: 32, text: 'Par tumhara saath har mushkil mein meri muskaan raha.' },
    { time: 38, text: 'Bas itni si khwahish hai, ye saath yunhi bana rahe,' },
    { time: 44, text: 'Aur aane wale saal humare liye isi tarah khushhaal rahe. ❤️' },
  ] as ShayariLine[],
};

export const CLOSING_LETTER = {
  stamp: 'DEC 07 · YEAR 01',
  salutation: 'Meri pyaari Cuckoo,',
  paragraphs: [
    'Ek saal kab beet gaya pata hi nahi chala. Kabhi hum bas ghanton baat karte rahe, kabhi sirf ek chhota sa "pahunch gaye?" hi kaafi tha. In sab ke beech tumne mujhe sikhaya ki sukoon kisi jagah ka naam nahi hota — kisi insaan ka naam hota hai.',
    'Tum apne sapnon ke peeche bhaag rahi ho, aur mujhe us par sabse zyada fakhr hai. Jab bhi thak jao, bas yaad rakhna ki peeche mud kar dekhne par main hamesha wahin khada milunga — bina kisi shart ke, bina kisi filter ke.',
    'Thank you for choosing me every single day this past year. Happy 1st Anniversary, my love.',
  ],
  signature: 'Hamesha tumhara,',
  signedName: 'Yash',
  classicLinkLabel: 'Where it all began → Visit Original Project Home',
};
