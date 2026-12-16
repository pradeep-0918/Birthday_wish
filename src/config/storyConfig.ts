import type { FaceFocalSpec } from '../utils/faceFraming';
import { PHOTO_FACE_FRAMING } from '../data/photoFaceFraming';

export interface ChapterMeta {
  id: number;
  num: string;
  word: string;
  title: string;
  short: string;
  theme: 'light' | 'dark' | 'twilight';
}

export type MemoryMotif =
  | 'coffee'
  | 'picnic'
  | 'walk'
  | 'roadtrip'
  | 'tickets'
  | 'rain'
  | 'lantern'
  | 'sunset'
  | 'keepsake'
  | 'bloom';

export interface MemoryCategory {
  id: string;
  label: string;
  subtitle: string;
}

export interface MemoryPhoto {
  id: string;
  categoryId: string;
  caption: string;
  date: string;
  note: string;
  motif: MemoryMotif;
  palette: [string, string];
  customSrc?: string;
  focal?: FaceFocalSpec;
}

export interface CinemaClip {
  id: string;
  label: string;
  duration: string;
  durationSeconds: number;
  motif?: MemoryMotif;
  description?: string;
  customSrc?: string;
}

export interface LetterPage {
  title: string;
  paragraphs: string[];
  highlightIndex: number;
}

export const storyConfig = {
  recipientName: 'Kavi Sri',
  journeyBrand: 'For Kavi Sri',

  sceneAssets: {
    ch01Composite: '/assets/aistudio/Gemini_Generated_Image_73tvg773tvg773tv__1__910af25e.png',
    ch01PortraitFallback: '/assets/aistudio/WhatsApp_Image_2026-12-07_at_4.38.54_AM_7fe5a4d1.jpeg',
    ch01JarScene: '/src/assets/images/ch01_memory_jar_1797158740297.jpg',
    ch02Desk: '/src/assets/images/ch02_editorial_sanctuary_1797425836803.jpg',
    ch02LetterCover: '/src/assets/images/ch02_stationery_letter_1797428653044.jpg',
    ch03Desk: '/src/assets/images/ch03_scrapbook_desk_1797158739399.jpg',
    ch04Cinema: '/src/assets/images/ch04_memory_cinema_1797158741396.jpg',
  },

  audio: {
    ambientTitle: 'Birthday Melody',
    customAmbientSrc: '',
    finaleTitle: 'Birthday Celebration',
    customFinaleSrc: '',
    defaultVolume: 0.65,
    duckedVolume: 0.12,
  },

  chapters: [
    { id: 1, num: '01', word: 'Chapter I', title: 'Special Welcome', short: 'Welcome', theme: 'light' },
    { id: 2, num: '02', word: 'Chapter II', title: 'A Beautiful Message', short: 'Letter', theme: 'light' },
    { id: 3, num: '03', word: 'Chapter III', title: 'Our Little Memories', short: 'Memories', theme: 'light' },
    { id: 4, num: '04', word: 'Chapter IV', title: 'Moments in Motion', short: 'Videos', theme: 'light' },
    { id: 5, num: '05', word: 'Chapter V', title: 'A Little Something Extra', short: 'Surprise', theme: 'light' },
    { id: 6, num: '06', word: 'Chapter VI', title: 'The Grand Finale', short: 'Finale', theme: 'twilight' },
  ] as ChapterMeta[],

  chapter01: {
    eyebrow: 'Namma Friendship-kaga Oru Chinna Tribute',
    headlineLine1: 'EN FOREVER',
    headlineLine2: 'BEST FRIEND, KAVI SRI',
    cursiveLine: 'Sila per namma life-la vandha odane, ella naalum azhagana memory-aa maaridum.',
    body: 'Sollaadha paarvai, niruthave mudiyadha sirippu, endha neramum en pakkathulaye nikkira nambikkai—ellathukkum romba thanks Kavi. Unakkaga manasula irundhu senja oru chinna birthday surprise ulla wait pannuthu.',
    ctaLabel: 'Open Your Surprise',
    noteText: 'Un sirippu eppavum ipdiye irukkanum ♡',
    nextLabel: 'Next · The Letter',
  },

  chapter02: {
    eyebrow: 'Chapter 02',
    titleLine1: 'A Letter',
    titleLine2: 'From a Friend',
    envelopeTag: 'For Kavi Sri ♡',
    ctaLabel: 'Open the Letter',
    letter: {
      salutation: 'Dear Kavi Sri,',
      pages: [
        {
          title: 'Page I',
          highlightIndex: 1,
          paragraphs: [
            'Unakkaga naan oru chinna surprise kudukkunum nu aasapadren. Idhu enakkum special plus unakkum special Kavi. Sathiyama solren, en life-la nee kedaicha diamond—God gifted person-na nee dhaan.',
            'Some friendships become extraordinary without even trying. The unplanned conversations, endless inside jokes, and random laughter make every ordinary day worth keeping close.',
            'Thank you for bringing warmth, honesty, and effortless joy into every single week. Life genuinely feels brighter, lighter, and funnier with you in my corner.',
          ],
        },
        {
          title: 'Page II',
          highlightIndex: 1,
          paragraphs: [
            'Indha website naan paathu paathu panniruken, nammaloada memories-ah vechu panniruken. Ulla poi paaru, unakku surprise-ah irukkum nu naan namburen.',
            'Enakku eppavum happy-ah en koodaye iru Kavi. Nee eppayume happy-ah irukkanum, endha vishayathukkum azha koodadhu. Jolly-ah iru, happy-ah iru, sirichute iru okva?',
            'Today is all about celebrating the wonderful friend you are and every big dream waiting for you this year. Happy Birthday, Kavi Sri!',
          ],
        },
      ] as LetterPage[],
      signOff: 'With all my warmth,',
      sender: 'Your Best Friend ♡',
    },
  },

  chapter03: {
    title: 'Our Little Memories',
    subtitle: 'Photo Gallery',
    description:
      'Treasured moments together—captured simply as pure photographs.',
    categories: [
      { id: 'gallery', label: 'Gallery', subtitle: 'All treasured photos' },
      { id: 'happy-moments', label: 'Happy Moments', subtitle: 'Everyday joy & bright smiles' },
      { id: 'fun-times', label: 'Fun Times', subtitle: 'Spontaneous adventures' },
      { id: 'special-days', label: 'Special Times', subtitle: 'Milestones worth keeping' },
    ] as MemoryCategory[],
    photos: [
      {
        id: 'mem-kavi-portrait',
        categoryId: 'happy-moments',
        caption: '',
        date: '',
        note: '',
        motif: 'bloom',
        palette: ['#E9B9B7', '#C39A56'],
        customSrc: '/assets/aistudio/WhatsApp_Image_2026-12-07_at_4.38.54_AM_7fe5a4d1.jpeg',
      },
    ] as MemoryPhoto[],
  },

  chapter04: {
    title: 'Moments in Motion',
    subtitle: 'Video Gallery',
    description: 'Cherished clips saved in order—ready to relive with every smile.',
    reels: [
      { id: 'reel-1', label: 'Video 01', duration: '00:00', durationSeconds: 24, motif: 'sunset' },
      { id: 'reel-2', label: 'Video 02', duration: '00:00', durationSeconds: 24, motif: 'coffee' },
      { id: 'reel-3', label: 'Video 03', duration: '00:00', durationSeconds: 24, motif: 'walk' },
      { id: 'reel-4', label: 'Video 04', duration: '00:00', durationSeconds: 24, motif: 'bloom' },
    ] as CinemaClip[],
    recapClips: [] as CinemaClip[],
  },

  chapter05: {
    eyebrow: 'CHAPTER FIVE · ORU REAL SURPRISE',
    title: 'Un Gift-ah Open Pannu, Kavi!',
    subtitle:
      'Naan unakaga nerla kudutha andha gift-ah ippo kaiyila eduthu open panni paaru Kavi! Adhukkulla enna irukkunnu paaru—unakku nichayama romba surprise-aa irukkum.',
    ctaLabel: 'Gift Paathacha? Finale-kku Po',
  },

  chapter06: {
    eyebrow: 'CHAPTER SIX · THE GRAND FINALE',
    titleLead: 'Happy Birthday,',
    titleName: 'Kavi Sri!',
    message1:
      'Eppavume ipdiye sandhosham-aa sirichute iru Kavi. May this new year bring you endless laughter, bright mornings, and every dream your heart has been quietly wishing for.',
    message2:
      'En life-la nee kedaichadhu oru periya blessing—thank you for staying my constant, my safe space, and my forever best friend through every season.',
    italicWish:
      '“True friendship is knowing someone has your back in every chapter—and celebrating your light the loudest today and always.”',
    signature: 'Endrum un best friend-oda anbudan — With endless love ♡',
    replayCta: 'Replay the story',
    skyHint: 'psst — vaanam mela tap panni fireworks paaru · tap anywhere for fireworks ✨',
  },
};
