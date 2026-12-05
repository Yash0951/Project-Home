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
  title: 'Happy Seven, is finally here',
  intro:
    'Hamari Ohhh Sooo LAMBI BAATEIN - Twelve months (actually 15 months) of little moments, late night calls, and feeling no photograph could ever hold = kept safe in every corner of Heart.',
  ticketLeft: '07 Dec 2025 — Year 1',
  ticketRight: 'ADMIT TWO · NO EXPIRY',
  trailHint: 'Move cursor or tap anywhere to see the MAGIC',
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
    date: '8 SEP 2025',
    title: 'Jahan se sab shuru hua',
    story:
      'WhatsApp pr baat yhi se shuru hui thi, vaise ye meri trick hi thi to get started on whatapp as well ab video call toh whatapp pr hi hota naa!!! \n Obviously ye photo itni pyaari thi just like you, ki maine Insta story bhi lagaya tha...',
    photoUrl: '/images/Chaand.jpeg',
    polaroidCaption: 'Ye chaand kitna sundar hai',
    backNoteTitle: 'Margin Note — Page 01',
    backNote:
      'Bhai yhi se aage tumne apni itni pyaari pyaari photos videos bheje the, jinko dekh kr mai pagal sa ho jata tha, pta nhi kya kya krne lgta tha🫠',
    turnCue: 'Turn the Page — agle panne par ek aur sach hai',
    tilt: -2.2,
  },
  {
    id: 'chapter-2',
    chapterLabel: 'CHAPTER II',
    date: '21 SEP 2025',
    title: 'The day I\'ll never forget',
    story:
      'Keywords mein likhta hu....Chai-kaapi, first eye contact, you...& me..., kitni saari baatein, me getting shocked, the walk we had, ghar ka saaman on our first date - OMG, endless happiness, the flowers.....and a lot of yaadein heheheh',
    photoUrl: '/images/first.jpg',
    polaroidCaption: 'We look soo good together',
    backNoteTitle: 'Margin Note — Page 02',
    backNote:
      'Bhai mai jo soo gya tha, and jo aapne mujhe daat lagai thi bc, I was literally dead. But vo toh aacha hua ki mai thoda handsome hu wrna tum aaj mere saath hoti kya batao?? huhhh huhhh... Cutu putu kahi ki.',
    turnCue: 'Turn the Page — mere dil ka ek raaz hai',
    tilt: 1.8,
  },
  {
    id: 'chapter-3',
    chapterLabel: 'CHAPTER III',
    date: '7 DEC 2025',
    title: 'The day ❤️',
    story:
      `Cuckoo I love you, yahi bola tha..
      Bro but hmne toh ye decide hi nhi kiya tha, but aap, aapse koi bachke mai nikl skta hu kya. Baby I just can\'t resist. That was the day, I experienced the peak tension inside my body with you`,
    photoUrl: '/images/the-seven.jpeg',
    polaroidCaption: 'Dekha kitna khush rehte hai, saath',
    backNoteTitle: 'Margin Note — Page 03',
    backNote:
      'Haaaannn Mahak, vo black hoodie idk but it feels like kl ki hi baat hai. Hum vo chai ki tapri pr Maggie mere haath mein garam garam chai. Kutto ke beech, itni thand but we\'re into each other.',
    turnCue: 'Turn the Page — you know kya hai',
    tilt: -1.5,
  },
  {
    id: 'chapter-4',
    chapterLabel: 'CHAPTER IV',
    date: '20 DEC 2025',
    title: 'The day - You\'re the One',
    story:
      'Wahi din se I was like yesterday ldki ke saath reh skta hu, baatein aur lmbi chalegi, mera support karegi, mere saath hi rhegi. Khana banaya, ghume, naa jaane kya kya....wow',
    photoUrl: '/images/sukoon.jpeg',
    polaroidCaption: 'Craziest day of my life.',
    backNoteTitle: 'Margin Note — Page 04',
    backNote:
      `Mahaku we spent the whole night and day together, can you imagine? Kya poori picture aapko Aakhon ke saamne aa gyi?
Nhi aayi ho toh batao, mai yaad dila deta, deta hu......😶
`,
    turnCue: 'Scroll ahead — neeche purani film reel hai and...... ',
    tilt: 2.1,
  },
];

const FILMSTRIP_CAPTIONS = [
  'Meri bebo ke bohot saare phool',
  'Eeeeee, Kitni cute lgti ho tum',
  'Wowww, my sweet little baby',
  'Ab dekhna Pinky Ponky',
  'And ye Pinky Ponky x2...Hehehe',
  'Echoes, Bhai kitne lambe hai hum',
  'Looks so Aesthetic naa??',
  'Ummmm, my Beauty',
  'This was something new for me..',
  'The revisit, first Prayer with you',
  'Diwali toh ye hui thi, wow',
  'I still feel this moment, the best',
  'Happy Holi, Aunty se ladai krke🥹',
  'The first ever POUT',
  'Okkk Jaanuuu....',
  'My Crush, Please DP laga loo isse',
  'Chai date, and chik chak',
  'Beautiful Couple on a Date',
  'This frame, First time ever.',
  'Crazy Pagal log, Hehehe',
  '"Arre Yash kya kr rhe ho?" love it',
  'Cuties in Bhimbetka',
  'Zaakir - ye bhi one of the day',
  'Koi haqq nhi aapko cute lgne kaa',
  'Koi haqq nhi aapko cute lgne kaa x2',
  'Mein bhi thoda bohot cute hu...',
  'OMG, you remeber - kya tha vo din',
  'Again Cuties spotted',
  'Picture Perfect',
  'Proper Couple Vibes onlyyyy',
  'Tumhara "sunno naa" haaye!!',
  'Masti, haraya tha thike naa',
  'But always you WON - lovely',
  'MY MA',
  'These cute cute gifts',
  'Ye Aadhi raat mein Hyd wali chai',
  'You\re my Sunshine, life, everything.',
  'Mujhe cry aata hai, kitni cute ho',
  'And thanks to you, this screenshot',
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
  salutation: 'Meri pyaari Cuckoo, bebo, jaanu,....',
  paragraphs: [
    'Ek saal kab beet gaya pata hi nahi chala. Kabhi hum bas ghanton baat karte rahe, kabhi sirf ek chhota sa "Oyeee" everything is very very special. In sab ke beech tumne mujhe sikhaya ki sukoon kisi jagah ka naam nahi hota - kisi insaan ka naam hota hai, MAHAK kitna sundar hai.',
    'Baby hum dono apni apni race mein bhaad rhe hai, zindagi se ladai kr rhe hai.... Bebo jab bhi thak jao, bas yaad rakhna ki peeche mud kar dekhne par main hamesha wahin khada milunga bina kisi shart ke, bina kisi filter ke.',
    'Thank you for choosing me every single day this past year. Happy 1st Anniversary finally, Happy Seven my love.',
    'Jagah km padd gyi 😭',
  ],
  signature: 'Hamesha tumhara,',
  signedName: 'Yash',
  classicLinkLabel: 'Where it all began → Project Home',
};
