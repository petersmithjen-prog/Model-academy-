import type { HeroSlide, SiteContent } from './types';

/**
 * HERO SLIDESHOW IMAGES
 * ---------------------------------------------------------------------------
 * Used by the Hero slideshow (5s fade intervals). Keep paths centralized here.
 */
export const heroImages: HeroSlide[] = [
  {
    id: 'hero-1',
    src: '/assets/aistudio/hero-1_075c880d.jpg',
    alt: {
      en: 'Exterior view of the multi-story Model Academy academic building framed by campus trees in Mirpur, Dhaka',
      bn: 'মিরপুর, ঢাকায় গাছপালা ঘেরা মডেল একাডেমীর বহুতল একাডেমিক ভবনের বহির্দৃশ্য',
    },
    caption: {
      en: 'Photo 01 · Main Academic Building',
      bn: 'ছবি ০১ · মূল একাডেমিক ভবন',
    },
    objectPosition: 'center 35%',
    placeholderGradient:
      'radial-gradient(circle at 75% 28%, rgba(212, 245, 60, 0.12) 0%, rgba(28, 30, 24, 0.72) 38%, #0B0B0C 82%)',
  },
  {
    id: 'hero-2',
    src: '/assets/aistudio/hero-2_12464515.jpg',
    alt: {
      en: 'Model Academy teachers and students gathered on the steps of the Academic Building main entrance',
      bn: 'মডেল একাডেমীর একাডেমিক ভবনের মূল প্রবেশপথের সিঁড়িতে শিক্ষক ও শিক্ষার্থীরা',
    },
    caption: {
      en: 'Photo 02 · Academic Building Entrance',
      bn: 'ছবি ০২ · একাডেমিক ভবনের মূল প্রবেশপথ',
    },
    objectPosition: 'center 25%',
    placeholderGradient:
      'radial-gradient(circle at 22% 68%, rgba(212, 245, 60, 0.10) 0%, rgba(24, 24, 27, 0.85) 45%, #070708 90%)',
  },
  {
    id: 'hero-3',
    src: '/assets/aistudio/hero-3_f26f8b60.jpg',
    alt: {
      en: 'Elevated panoramic view of the Model Academy campus grounds, playground, and school buildings in Mirpur',
      bn: 'মিরপুরে মডেল একাডেমী ক্যাম্পাস প্রাঙ্গণ, খেলার মাঠ এবং বিদ্যালয় ভবনের বিস্তৃত দৃশ্য',
    },
    caption: {
      en: 'Photo 03 · Campus & Playground',
      bn: 'ছবি ০৩ · ক্যাম্পাস ও খেলার মাঠ',
    },
    objectPosition: 'center 40%',
    placeholderGradient:
      'linear-gradient(135deg, #141612 0%, #0B0B0C 55%, rgba(212, 245, 60, 0.08) 100%)',
  },
];

/**
 * SINGLE SOURCE OF TRUTH FOR ALL EDITABLE CONTENT
 * ---------------------------------------------------------------------------
 * Replace any "[Placeholder: ...]" strings, numbers, and empty image paths ("")
 * with verified school details and real photo paths (e.g. "/images/hero-1.jpg").
 * No fabricated school statistics or facts are hardcoded outside this file.
 */
export const siteContent: SiteContent = {
  school: {
    chipLetters: 'MA',
    logoSrc: '/assets/aistudio/logo_048ce03b.jpg',
    logoAlt: {
      en: 'Official crest of Model Academy, Mirpur, Dhaka, established 1978',
      bn: 'মডেল একাডেমী, মিরপুর, ঢাকা (স্থাপিত ১৯৭৮)-এর অফিশিয়াল লোগো',
    },
    shortName: {
      en: 'Model Academy',
      bn: 'মডেল একাডেমী',
    },
    fullName: {
      en: 'Model Academy, Mirpur, Dhaka',
      bn: 'মডেল একাডেমী, মিরপুর, ঢাকা',
    },
    location: {
      en: 'Mirpur, Dhaka',
      bn: 'মিরপুর, ঢাকা',
    },
    estdYear: 1978,
    estdLabel: {
      en: 'ESTD 1978',
      bn: 'স্থাপিত ১৯৭৮',
    },
  },

  navigation: [
    { id: 'about', href: '#about', label: { en: 'About', bn: 'পরিচিতি' } },
    { id: 'explore', href: '#explore', label: { en: 'Academics', bn: 'একাডেমিক' } },
    { id: 'campus', href: '#campus', label: { en: 'Campus', bn: 'ক্যাম্পাস' } },
    { id: 'teachers', href: '#teachers', label: { en: 'Teachers', bn: 'শিক্ষকমণ্ডলী' } },
    { id: 'contact', href: '#contact', label: { en: 'Contact', bn: 'যোগাযোগ' } },
  ],

  actions: {
    login: { en: 'Login', bn: 'লগইন' },
    signup: { en: 'Sign up', bn: 'সাইন আপ' },
    portalTab: { en: 'Portal', bn: 'পোর্টাল' },
    languageLabel: { en: 'Switch language', bn: 'ভাষা পরিবর্তন করুন' },
    menuOpen: { en: 'Open navigation menu', bn: 'মেনু খুলুন' },
    menuClose: { en: 'Close navigation menu', bn: 'মেনু বন্ধ করুন' },
  },

  portalModal: {
    title: {
      en: 'School Portal',
      bn: 'স্কুল পোর্টাল',
    },
    heading: {
      en: 'Portal coming soon',
      bn: 'পোর্টাল শীঘ্রই আসছে',
    },
    message: {
      en: 'Student, guardian, and teacher portal access for Model Academy is currently in preparation. Please check back soon or contact the school office for assistance.',
      bn: 'মডেল একাডেমীর শিক্ষার্থী, অভিভাবক এবং শিক্ষক পোর্টাল শীঘ্রই চালু করা হবে। অনুগ্রহ করে পরে আবার চেষ্টা করুন অথবা স্কুল অফিসে যোগাযোগ করুন।',
    },
    note: {
      en: 'Public notices and admission information remain available on this page.',
      bn: 'ভর্তি সংক্রান্ত তথ্য ও সাধারণ নোটিশ এই ওয়েবসাইটেই পাওয়া যাবে।',
    },
    close: {
      en: 'Close',
      bn: 'বন্ধ করুন',
    },
  },

  hero: {
    headlinePrefix: {
      en: 'MODEL ACADEMY',
      bn: 'মডেল একাডেমী',
    },
    headlineDot: '.',
    subtitle: {
      en: 'Learning with discipline since 1978.',
      bn: '১৯৭৮ সাল থেকে শৃঙ্খলার সাথে শিক্ষা।',
    },
    establishedTag: {
      en: 'Mirpur, Dhaka · ESTD 1978',
      bn: 'মিরপুর, ঢাকা · স্থাপিত ১৯৭৮',
    },
    slideDurationMs: 5000,
    slides: heroImages,
  },

  about: {
    sectionLabel: {
      en: 'About the School',
      bn: 'প্রতিষ্ঠান পরিচিতি',
    },
    headline: {
      en: 'steady foundations for thoughtful young minds.',
      bn: 'চিন্তাশীল নতুন প্রজন্মের জন্য সুদৃঢ় ভিত্তি।',
    },
    paragraph: {
      en: '[Placeholder: Replace this paragraph with Model Academy’s official history and mission statement. Founded in 1978 in Mirpur, Dhaka, the school brings together structured classroom learning, moral discipline, and community trust across generations.]',
      bn: '[প্লেসহোল্ডার: এখানে মডেল একাডেমীর প্রকৃত ইতিহাস ও লক্ষ্য যুক্ত করুন। ১৯৭৮ সালে মিরপুর, ঢাকায় প্রতিষ্ঠিত এই বিদ্যালয়টি নিয়মানুবর্তিতা, মানসম্মত পাঠদান এবং নৈতিক শিক্ষার মাধ্যমে প্রজন্মের পর প্রজন্ম ধরে শিক্ষার আলো ছড়িয়ে দিচ্ছে।]',
    },
    secondaryParagraph: {
      en: '[Placeholder: Add a short note on shifts, medium of instruction, or co-curricular focus when ready.]',
      bn: '[প্লেসহোল্ডার: এখানে শিফট, শিক্ষার মাধ্যম এবং সহশিক্ষা কার্যক্রম সংক্রান্ত সংক্ষিপ্ত তথ্য যুক্ত করুন।]',
    },
    welcomeBubble: {
      badgeLabel: {
        en: 'Welcome video',
        bn: 'স্বাগত ভিডিও',
      },
      title: {
        en: 'Head Teacher’s Welcome',
        bn: 'প্রধান শিক্ষকের স্বাগত বার্তা',
      },
      duration: {
        en: 'Placeholder',
        bn: 'প্লেসহোল্ডার',
      },
      dismissLabel: {
        en: 'Dismiss welcome video bubble',
        bn: 'স্বাগত ভিডিও বার্তাটি সরিয়ে ফেলুন',
      },
      modalTitle: {
        en: 'Head Teacher’s Welcome Video',
        bn: 'প্রধান শিক্ষকের স্বাগত ভিডিও',
      },
      modalDescription: {
        en: '[Placeholder: Embed or link the Head Teacher’s welcome video message here in src/content.ts.]',
        bn: '[প্লেসহোল্ডার: এখানে প্রধান শিক্ষকের স্বাগত ভিডিও বার্তা যুক্ত করা হবে।]',
      },
      videoSrc: '',
    },
  },

  stats: {
    sectionLabel: {
      en: 'At a Glance',
      bn: 'এক নজরে',
    },
    headline: {
      en: 'decades of quiet continuity in mirpur.',
      bn: 'মিরপুরে কয়েক দশকের ধারাবাহিক শিক্ষা।',
    },
    items: [
      {
        id: 'years',
        numericValue: 48,
        suffix: '+',
        label: {
          en: 'Years of excellence',
          bn: 'বছরের শিক্ষা ঐতিহ্য',
        },
        note: {
          en: 'Since ESTD 1978',
          bn: 'প্রতিষ্ঠাকাল ১৯৭৮ থেকে',
        },
      },
      {
        id: 'students',
        numericValue: 2400,
        suffix: '+',
        label: {
          en: 'Students',
          bn: 'শিক্ষার্থী',
        },
        note: {
          en: '[Placeholder count]',
          bn: '[প্লেসহোল্ডার সংখ্যা]',
        },
      },
      {
        id: 'teachers',
        numericValue: 65,
        suffix: '+',
        label: {
          en: 'Teachers',
          bn: 'শিক্ষক',
        },
        note: {
          en: '[Placeholder count]',
          bn: '[প্লেসহোল্ডার সংখ্যা]',
        },
      },
      {
        id: 'classes',
        numericValue: 10,
        suffix: '',
        displayText: {
          en: 'Play – X',
          bn: 'প্লে – দশম',
        },
        label: {
          en: 'Classes',
          bn: 'শ্রেণি',
        },
        note: {
          en: '[Placeholder grade range]',
          bn: '[প্লেসহোল্ডার শ্রেণি পরিসর]',
        },
      },
    ],
  },

  explore: {
    sectionLabel: {
      en: 'School Information',
      bn: 'বিদ্যালয়ের তথ্যাবলি',
    },
    headline: {
      en: 'essential pathways for students and families.',
      bn: 'শিক্ষার্থী ও অভিভাবকদের জন্য প্রয়োজনীয় তথ্য।',
    },
    expandLabel: {
      en: 'Expand details',
      bn: 'বিস্তারিত দেখুন',
    },
    collapseLabel: {
      en: 'Collapse details',
      bn: 'সংক্ষিপ্ত করুন',
    },
    rows: [
      {
        id: 'admissions',
        title: { en: 'Admissions', bn: 'ভর্তি তথ্য' },
        subtitle: {
          en: 'Eligibility, forms, and annual intake schedule',
          bn: 'ভর্তির যোগ্যতা, ফরম এবং বার্ষিক সময়সূচি',
        },
        thumbnailSrc: '',
        thumbnailAlt: {
          en: 'Admissions thumbnail placeholder',
          bn: 'ভর্তি তথ্য থাম্বনেইল প্লেসহোল্ডার',
        },
        placeholderTone: 'linear-gradient(135deg, #1A1C16 0%, #2F3326 100%)',
        details: [
          {
            title: {
              en: 'Admission Window',
              bn: 'ভর্তি আবেদনের সময়কাল',
            },
            summary: {
              en: '[Placeholder: Insert official admission circular dates, required documents, and age criteria.]',
              bn: '[প্লেসহোল্ডার: এখানে বার্ষিক ভর্তি বিজ্ঞপ্তির তারিখ, প্রয়োজনীয় কাগজপত্র এবং বয়সসীমা যুক্ত করুন।]',
            },
            meta: {
              en: 'Placeholder · Office Desk',
              bn: 'প্লেসহোল্ডার · অফিস ডেস্ক',
            },
          },
          {
            title: {
              en: 'Assessment & Orientation',
              bn: 'মূল্যায়ন ও পরিচিতি',
            },
            summary: {
              en: '[Placeholder: Insert details on admission interaction or lottery process as per school policy.]',
              bn: '[প্লেসহোল্ডার: বিদ্যালয়ের নীতিমালা অনুযায়ী ভর্তি প্রক্রিয়ার বিবরণ এখানে যুক্ত করুন।]',
            },
            meta: {
              en: 'Placeholder · Updated Annually',
              bn: 'প্লেসহোল্ডার · বার্ষিক হালনাগাদ',
            },
          },
        ],
        emptyMessage: {
          en: 'Admission updates will be posted here soon.',
          bn: 'ভর্তি সংক্রান্ত তথ্য শীঘ্রই প্রকাশ করা হবে।',
        },
      },
      {
        id: 'academics',
        title: { en: 'Academics', bn: 'একাডেমিক কার্যক্রম' },
        subtitle: {
          en: 'Curriculum structure, shifts, and classroom standards',
          bn: 'পাঠ্যক্রম কাঠামো, শিফট এবং শ্রেণিকক্ষের মান',
        },
        thumbnailSrc: '',
        thumbnailAlt: {
          en: 'Academics thumbnail placeholder',
          bn: 'একাডেমিক থাম্বনেইল প্লেসহোল্ডার',
        },
        placeholderTone: 'linear-gradient(135deg, #18181B 0%, #3F3F46 100%)',
        details: [
          {
            title: {
              en: 'Curriculum & Board Affiliation',
              bn: 'পাঠ্যক্রম ও বোর্ড অনুমোদন',
            },
            summary: {
              en: '[Placeholder: Describe national curriculum (NCTB), medium/versions offered, and science/commerce/humanities groups if applicable.]',
              bn: '[প্লেসহোল্ডার: এখানে জাতীয় শিক্ষাক্রম (এনসিটিবি), মাধ্যম/ভার্সন এবং বিভাগ সংক্রান্ত তথ্য যুক্ত করুন।]',
            },
            meta: {
              en: 'Placeholder · Curriculum',
              bn: 'প্লেসহোল্ডার · পাঠ্যক্রম',
            },
          },
          {
            title: {
              en: 'School Timings & Shifts',
              bn: 'স্কুলের সময়সূচি ও শিফট',
            },
            summary: {
              en: '[Placeholder: Add morning and day shift hours and weekly schedule.]',
              bn: '[প্লেসহোল্ডার: প্রভাতি ও দিবা শিফটের সময়সূচি এবং সাপ্তাহিক রুটিন তথ্য যোগ করুন।]',
            },
            meta: {
              en: 'Placeholder · Schedule',
              bn: 'প্লেসহোল্ডার · সময়সূচি',
            },
          },
        ],
        emptyMessage: {
          en: 'Academic details are currently being updated.',
          bn: 'একাডেমিক তথ্য হালনাগাদ করা হচ্ছে।',
        },
      },
      {
        id: 'results',
        title: { en: 'Results', bn: 'ফলাফল' },
        subtitle: {
          en: 'Internal examinations and board result archives',
          bn: 'বার্ষিক পরীক্ষা ও বোর্ড ফলাফল আর্কাইভ',
        },
        thumbnailSrc: '',
        thumbnailAlt: {
          en: 'Results thumbnail placeholder',
          bn: 'ফলাফল থাম্বনেইল প্লেসহোল্ডার',
        },
        placeholderTone: 'linear-gradient(135deg, #27272A 0%, #18181B 100%)',
        details: [
          {
            title: {
              en: 'Board Examination Summary',
              bn: 'বোর্ড পরীক্ষার ফলাফল সারসংক্ষেপ',
            },
            summary: {
              en: '[Placeholder: Add verified SSC or board examination highlights and year-by-year records here.]',
              bn: '[প্লেসহোল্ডার: এখানে যাচাইকৃত এসএসসি ও অন্যান্য পরীক্ষার ফলাফল তথ্য যুক্ত করুন।]',
            },
            meta: {
              en: 'Placeholder · Archive',
              bn: 'প্লেসহোল্ডার · আর্কাইভ',
            },
          },
          {
            title: {
              en: 'Term Report Distribution',
              bn: 'সাময়িক ফলাফল প্রকাশ',
            },
            summary: {
              en: '[Placeholder: Explain how parents receive term results and progress cards.]',
              bn: '[প্লেসহোল্ডার: অভিভাবকদের কাছে সাময়িক পরীক্ষার ফলাফল ও প্রগ্রেস কার্ড প্রদানের নিয়ম যুক্ত করুন।]',
            },
            meta: {
              en: 'Placeholder · Examinations',
              bn: 'প্লেসহোল্ডার · পরীক্ষা',
            },
          },
        ],
        emptyMessage: {
          en: 'Published examination results will appear here.',
          bn: 'প্রকাশিত পরীক্ষার ফলাফল এখানে প্রদর্শিত হবে।',
        },
      },
      {
        id: 'notices',
        title: { en: 'Notices', bn: 'নোটিশ বোর্ড' },
        subtitle: {
          en: 'Official announcements, holidays, and circulars',
          bn: 'অফিসিয়াল ঘোষণা, ছুটি ও বিজ্ঞপ্তি',
        },
        thumbnailSrc: '',
        thumbnailAlt: {
          en: 'Notices thumbnail placeholder',
          bn: 'নোটিশ বোর্ড থাম্বনেইল প্লেসহোল্ডার',
        },
        placeholderTone: 'linear-gradient(135deg, #202418 0%, #141416 100%)',
        details: [
          {
            title: {
              en: '[Placeholder Notice: Academic Calendar Update]',
              bn: '[প্লেসহোল্ডার নোটিশ: বার্ষিক শিক্ষাপঞ্জি হালনাগাদ]',
            },
            summary: {
              en: '[Placeholder: Replace with current school circular, holiday schedule, or parent-teacher meeting announcement.]',
              bn: '[প্লেসহোল্ডার: এখানে বিদ্যালয়ের সাম্প্রতিক বিজ্ঞপ্তি, ছুটির তালিকা বা অভিভাবক সভার ঘোষণা যুক্ত করুন।]',
            },
            meta: {
              en: 'Placeholder · Date TBD',
              bn: 'প্লেসহোল্ডার · তারিখ নির্ধারিত নয়',
            },
          },
          {
            title: {
              en: '[Placeholder Notice: Annual Sports & Cultural Week]',
              bn: '[প্লেসহোল্ডার নোটিশ: বার্ষিক ক্রীড়া ও সাংস্কৃতিক সপ্তাহ]',
            },
            summary: {
              en: '[Placeholder: Add upcoming school event dates and participation guidelines.]',
              bn: '[প্লেসহোল্ডার: আসন্ন বিদ্যালয় অনুষ্ঠানের তারিখ ও অংশগ্রহণ নির্দেশিকা যুক্ত করুন।]',
            },
            meta: {
              en: 'Placeholder · Notice Board',
              bn: 'প্লেসহোল্ডার · নোটিশ বোর্ড',
            },
          },
        ],
        emptyMessage: {
          en: 'No active notices at this moment.',
          bn: 'এই মুহূর্তে কোনো নতুন নোটিশ নেই।',
        },
      },
    ],
  },

  campus: {
    sectionLabel: {
      en: 'The Campus',
      bn: 'আমাদের ক্যাম্পাস',
    },
    headline: {
      en: 'spaces built for study, play, and assembly.',
      bn: 'অধ্যয়ন, খেলাধুলা ও সমাবেশের জন্য গড়া প্রাঙ্গণ।',
    },
    prevLabel: {
      en: 'Previous campus photo',
      bn: 'পূর্ববর্তী ক্যাম্পাস ছবি',
    },
    nextLabel: {
      en: 'Next campus photo',
      bn: 'পরবর্তী ক্যাম্পাস ছবি',
    },
    slides: [
      {
        id: 'academic-building',
        label: {
          en: 'Academic Building',
          bn: 'একাডেমিক ভবন',
        },
        caption: {
          en: '[Placeholder: Add photo and short note about classrooms, library, and laboratories.]',
          bn: '[প্লেসহোল্ডার: শ্রেণিকক্ষ, গ্রন্থাগার ও পরীক্ষাগারসহ একাডেমিক ভবনের ছবি এবং সংক্ষিপ্ত বিবরণ যুক্ত করুন।]',
        },
        src: '/assets/aistudio/hero-1_075c880d.jpg',
        alt: {
          en: 'Multi-story red and grey Academic Building of Model Academy surrounded by green trees',
          bn: 'সবুজ গাছপালা ঘেরা মডেল একাডেমীর বহুতল একাডেমিক ভবন',
        },
        objectPosition: 'center 35%',
        placeholderGradient:
          'linear-gradient(145deg, #1E2019 0%, #121314 60%, rgba(212, 245, 60, 0.14) 100%)',
      },
      {
        id: 'playground',
        label: {
          en: 'Playground',
          bn: 'খেলার মাঠ',
        },
        caption: {
          en: '[Placeholder: Add photo of the school playground used for physical education and morning assembly.]',
          bn: '[প্লেসহোল্ডার: প্রাত্যহিক সমাবেশ ও খেলাধুলার জন্য ব্যবহৃত খেলার মাঠের ছবি যুক্ত করুন।]',
        },
        src: '/assets/aistudio/hero-3_f26f8b60.jpg',
        alt: {
          en: 'Open school playground and arched courtyard view across the Model Academy campus',
          bn: 'মডেল একাডেমী ক্যাম্পাসের বিস্তৃত খেলার মাঠ ও প্রাঙ্গণের দৃশ্য',
        },
        objectPosition: 'center 55%',
        placeholderGradient:
          'linear-gradient(145deg, #16181D 0%, #0E0F12 65%, rgba(212, 245, 60, 0.12) 100%)',
      },
      {
        id: 'entrance',
        label: {
          en: 'Entrance',
          bn: 'মূল ফটক',
        },
        caption: {
          en: '[Placeholder: Add photo of the Model Academy main entrance gate in Mirpur, Dhaka.]',
          bn: '[প্লেসহোল্ডার: মিরপুর, ঢাকায় অবস্থিত মডেল একাডেমীর মূল প্রবেশপথের ছবি যুক্ত করুন।]',
        },
        src: '/assets/aistudio/hero-2_12464515.jpg',
        alt: {
          en: 'Main entrance of the Model Academy Academic Building with teachers and students gathered out front',
          bn: 'মডেল একাডেমীর একাডেমিক ভবনের মূল ফটক ও সম্মুখ প্রাঙ্গণে শিক্ষক-শিক্ষার্থীরা',
        },
        objectPosition: 'center 25%',
        placeholderGradient:
          'linear-gradient(145deg, #18181B 0%, #10110E 55%, rgba(212, 245, 60, 0.16) 100%)',
      },
    ],
  },

  teachers: {
    sectionLabel: {
      en: 'Leadership & Faculty',
      bn: 'নেতৃত্ব ও শিক্ষকমণ্ডলী',
    },
    headline: {
      en: 'guided by dedicated educators.',
      bn: 'নিবেদিতপ্রাণ শিক্ষকদের তত্ত্বাবধানে।',
    },
    subtitle: {
      en: '[Placeholder profiles: Replace names, roles, and black-and-white portrait paths in src/content.ts.]',
      bn: '[প্লেসহোল্ডার তালিকা: src/content.ts ফাইলে শিক্ষকদের প্রকৃত নাম, পদবি ও ছবি যুক্ত করুন।]',
    },
    items: [
      {
        id: 'head-teacher',
        name: {
          en: '[Placeholder: Head Teacher Name]',
          bn: '[প্লেসহোল্ডার: প্রধান শিক্ষকের নাম]',
        },
        role: {
          en: 'Head Teacher',
          bn: 'প্রধান শিক্ষক',
        },
        department: {
          en: 'School Administration · ESTD 1978',
          bn: 'বিদ্যালয় প্রশাসন · স্থাপিত ১৯৭৮',
        },
        portraitSrc: '',
        portraitAlt: {
          en: 'Head Teacher black and white portrait placeholder',
          bn: 'প্রধান শিক্ষকের সাদা-কালো ছবির প্লেসহোল্ডার',
        },
        isHeadTeacher: true,
      },
      {
        id: 'teacher-1',
        name: {
          en: '[Placeholder: Assistant Head Teacher]',
          bn: '[প্লেসহোল্ডার: সহকারী প্রধান শিক্ষকের নাম]',
        },
        role: {
          en: 'Assistant Head Teacher',
          bn: 'সহকারী প্রধান শিক্ষক',
        },
        department: {
          en: '[Placeholder: Academic Wing]',
          bn: '[প্লেসহোল্ডার: একাডেমিক বিভাগ]',
        },
        portraitSrc: '',
        portraitAlt: {
          en: 'Assistant Head Teacher black and white portrait placeholder',
          bn: 'সহকারী প্রধান শিক্ষকের সাদা-কালো ছবির প্লেসহোল্ডার',
        },
      },
      {
        id: 'teacher-2',
        name: {
          en: '[Placeholder: Senior Teacher Name]',
          bn: '[প্লেসহোল্ডার: জ্যেষ্ঠ শিক্ষকের নাম]',
        },
        role: {
          en: 'Senior Teacher',
          bn: 'জ্যেষ্ঠ শিক্ষক',
        },
        department: {
          en: '[Placeholder: Science / Mathematics]',
          bn: '[প্লেসহোল্ডার: বিজ্ঞান ও গণিত]',
        },
        portraitSrc: '',
        portraitAlt: {
          en: 'Senior Teacher black and white portrait placeholder',
          bn: 'জ্যেষ্ঠ শিক্ষকের সাদা-কালো ছবির প্লেসহোল্ডার',
        },
      },
      {
        id: 'teacher-3',
        name: {
          en: '[Placeholder: Senior Teacher Name]',
          bn: '[প্লেসহোল্ডার: জ্যেষ্ঠ শিক্ষকের নাম]',
        },
        role: {
          en: 'Senior Teacher',
          bn: 'জ্যেষ্ঠ শিক্ষক',
        },
        department: {
          en: '[Placeholder: Bangla & Humanities]',
          bn: '[প্লেসহোল্ডার: বাংলা ও মানবিক]',
        },
        portraitSrc: '',
        portraitAlt: {
          en: 'Senior Teacher black and white portrait placeholder',
          bn: 'জ্যেষ্ঠ শিক্ষকের সাদা-কালো ছবির প্লেসহোল্ডার',
        },
      },
    ],
  },

  contact: {
    sectionLabel: {
      en: 'Contact & Location',
      bn: 'যোগাযোগ ও অবস্থান',
    },
    headline: {
      en: 'visit the school office in mirpur.',
      bn: 'মিরপুর বিদ্যালয় প্রাঙ্গণে যোগাযোগ করুন।',
    },
    addressLabel: {
      en: 'Address',
      bn: 'ঠিকানা',
    },
    addressValue: {
      en: '[Placeholder: House / Road / Section], Mirpur, Dhaka, Bangladesh',
      bn: '[প্লেসহোল্ডার: বাড়ি / সড়ক / সেকশন], মিরপুর, ঢাকা, বাংলাদেশ',
    },
    phoneLabel: {
      en: 'Phone',
      bn: 'ফোন',
    },
    phoneValue: {
      en: '[Placeholder: +880 2-XXXXXXXX]',
      bn: '[প্লেসহোল্ডার: +৮৮০ ২-XXXXXXXX]',
    },
    emailLabel: {
      en: 'Email',
      bn: 'ইমেইল',
    },
    emailValue: {
      en: '[Placeholder: info@modelacademy-mirpur.edu.bd]',
      bn: '[প্লেসহোল্ডার: info@modelacademy-mirpur.edu.bd]',
    },
    officeHoursLabel: {
      en: 'Office Hours',
      bn: 'অফিস সময়',
    },
    officeHoursValue: {
      en: '[Placeholder: Sunday – Thursday, 8:00 AM – 2:00 PM]',
      bn: '[প্লেসহোল্ডার: রবিবার – বৃহস্পতিবার, সকাল ৮:০০ – দুপুর ২:০০]',
    },
    map: {
      latitude: 23.7866103,
      longitude: 90.3543235,
      zoom: 17,
      embedSrc:
        'https://www.google.com/maps?q=23.7866103,90.3543235&z=17&output=embed',
      googleMapsUrl: 'https://maps.app.goo.gl/NCb9jc5R9Jp8SjGi9',
      directionsUrl:
        'https://www.google.com/maps/dir/?api=1&destination=23.7866103,90.3543235',
      iframeTitle: {
        en: 'Model Academy location map',
        bn: 'মডেল একাডেমী অবস্থানের মানচিত্র',
      },
      cardTitle: {
        en: 'Model Academy',
        bn: 'মডেল একাডেমী',
      },
      cardAddress: {
        en: '[Placeholder: House / Road / Section], Mirpur, Dhaka',
        bn: '[প্লেসহোল্ডার: বাড়ি / সড়ক / সেকশন], মিরপুর, ঢাকা',
      },
      getDirectionsLabel: {
        en: 'Get directions',
        bn: 'দিকনির্দেশনা পান',
      },
      openInMapsLabel: {
        en: 'Open in Google Maps',
        bn: 'গুগল ম্যাপে খুলুন',
      },
      fallbackTitle: {
        en: 'Map unavailable right now',
        bn: 'এই মুহূর্তে মানচিত্র লোড করা যাচ্ছে না',
      },
      fallbackMessage: {
        en: 'Please check your internet connection or open the school location directly in Google Maps.',
        bn: 'অনুগ্রহ করে আপনার ইন্টারনেট সংযোগ পরীক্ষা করুন অথবা সরাসরি গুগল ম্যাপে অবস্থানটি দেখুন।',
      },
      loadingLabel: {
        en: 'Loading map…',
        bn: 'মানচিত্র লোড হচ্ছে…',
      },
    },
  },

  footer: {
    tagline: {
      en: 'Model Academy, Mirpur, Dhaka · Established 1978',
      bn: 'মডেল একাডেমী, মিরপুর, ঢাকা · স্থাপিত ১৯৭৮',
    },
    copyright: {
      en: '© Model Academy, Mirpur, Dhaka. Public information portal.',
      bn: '© মডেল একাডেমী, মিরপুর, ঢাকা। সর্বজনীন তথ্য পোর্টাল।',
    },
    wordmark: 'MODEL ACADEMY',
  },

  auth: {
    /**
     * EDITABLE PLACEHOLDER CLASS & SECTION OPTIONS
     * Replace or expand these lists to match Model Academy's current classes & sections.
     */
    classOptions: [
      { value: 'Play', label: { en: 'Play (Placeholder)', bn: 'প্লে (প্লেসহোল্ডার)' } },
      { value: 'Nursery', label: { en: 'Nursery (Placeholder)', bn: 'নার্সারি (প্লেসহোল্ডার)' } },
      { value: 'KG', label: { en: 'KG (Placeholder)', bn: 'কেজি (প্লেসহোল্ডার)' } },
      { value: 'Class 1', label: { en: 'Class 1 (Placeholder)', bn: '১ম শ্রেণি (প্লেসহোল্ডার)' } },
      { value: 'Class 2', label: { en: 'Class 2 (Placeholder)', bn: '২য় শ্রেণি (প্লেসহোল্ডার)' } },
      { value: 'Class 3', label: { en: 'Class 3 (Placeholder)', bn: '৩য় শ্রেণি (প্লেসহোল্ডার)' } },
      { value: 'Class 4', label: { en: 'Class 4 (Placeholder)', bn: '৪র্থ শ্রেণি (প্লেসহোল্ডার)' } },
      { value: 'Class 5', label: { en: 'Class 5 (Placeholder)', bn: '৫ম শ্রেণি (প্লেসহোল্ডার)' } },
      { value: 'Class 6', label: { en: 'Class 6 (Placeholder)', bn: '৬ষ্ঠ শ্রেণি (প্লেসহোল্ডার)' } },
      { value: 'Class 7', label: { en: 'Class 7 (Placeholder)', bn: '৭ম শ্রেণি (প্লেসহোল্ডার)' } },
      { value: 'Class 8', label: { en: 'Class 8 (Placeholder)', bn: '৮ম শ্রেণি (প্লেসহোল্ডার)' } },
      { value: 'Class 9', label: { en: 'Class 9 (Placeholder)', bn: '৯ম শ্রেণি (প্লেসহোল্ডার)' } },
      { value: 'Class 10', label: { en: 'Class 10 (Placeholder)', bn: '১০ম শ্রেণি (প্লেসহোল্ডার)' } },
    ],
    sectionOptions: [
      { value: 'A', label: { en: 'Section A (Placeholder)', bn: 'শাখা ক (প্লেসহোল্ডার)' } },
      { value: 'B', label: { en: 'Section B (Placeholder)', bn: 'শাখা খ (প্লেসহোল্ডার)' } },
      { value: 'C', label: { en: 'Section C (Placeholder)', bn: 'শাখা গ (প্লেসহোল্ডার)' } },
      { value: 'Morning', label: { en: 'Morning Shift (Placeholder)', bn: 'প্রভাতি শিফট (প্লেসহোল্ডার)' } },
      { value: 'Day', label: { en: 'Day Shift (Placeholder)', bn: 'দিবা শিফট (প্লেসহোল্ডার)' } },
    ],
    /**
     * EDITABLE PLACEHOLDER TEACHER DESIGNATION OPTIONS
     * Replace or expand these options to match Model Academy's staff designations.
     */
    designationOptions: [
      { value: 'Head Teacher', label: { en: 'Head Teacher (Placeholder)', bn: 'প্রধান শিক্ষক (প্লেসহোল্ডার)' } },
      { value: 'Assistant Head Teacher', label: { en: 'Assistant Head Teacher (Placeholder)', bn: 'সহকারী প্রধান শিক্ষক (প্লেসহোল্ডার)' } },
      { value: 'Senior Teacher', label: { en: 'Senior Teacher (Placeholder)', bn: 'সিনিয়র শিক্ষক (প্লেসহোল্ডার)' } },
      { value: 'Assistant Teacher', label: { en: 'Assistant Teacher (Placeholder)', bn: 'সহকারী শিক্ষক (প্লেসহোল্ডার)' } },
      { value: 'Subject Teacher', label: { en: 'Subject Teacher (Placeholder)', bn: 'বিষয়ভিত্তিক শিক্ষক (প্লেসহোল্ডার)' } },
    ],
    /**
     * EDITABLE EXAM NAMES FOR TEACHER RESULTS ENTRY
     * Add, rename, or remove exams to match Model Academy's academic calendar.
     */
    examOptions: [
      { value: 'Half-yearly', label: { en: 'Half-yearly', bn: 'অর্ধবার্ষিক' } },
      { value: 'Final', label: { en: 'Final', bn: 'বার্ষিক' } },
      { value: 'Class Test 1', label: { en: 'Class Test 1', bn: 'শ্রেণি পরীক্ষা ১' } },
      { value: 'Class Test 2', label: { en: 'Class Test 2', bn: 'শ্রেণি পরীক্ষা ২' } },
      { value: 'Model Test', label: { en: 'Model Test', bn: 'মডেল টেস্ট' } },
    ],
    /**
     * EDITABLE CATEGORIES FOR TEACHER NOTES
     */
    noteCategoryOptions: [
      { value: 'Behavior', label: { en: 'Behavior', bn: 'আচরণ' } },
      { value: 'Study', label: { en: 'Study', bn: 'পড়াশোনা' } },
      { value: 'Praise', label: { en: 'Praise', bn: 'প্রশংসা' } },
      { value: 'General', label: { en: 'General', bn: 'সাধারণ' } },
    ],
    /**
     * EDITABLE GRADING TABLE (Bangladesh NCTB standard scale — highest minPercentage first)
     * Grade is calculated automatically from (marks / fullMarks) * 100.
     */
    gradingTable: [
      { minPercentage: 80, grade: 'A+', gpa: '5.00', label: { en: 'A+ (5.00)', bn: 'A+ (৫.০০)' } },
      { minPercentage: 70, grade: 'A', gpa: '4.00', label: { en: 'A (4.00)', bn: 'A (৪.০০)' } },
      { minPercentage: 60, grade: 'A-', gpa: '3.50', label: { en: 'A- (3.50)', bn: 'A- (৩.৫০)' } },
      { minPercentage: 50, grade: 'B', gpa: '3.00', label: { en: 'B (3.00)', bn: 'B (৩.০০)' } },
      { minPercentage: 40, grade: 'C', gpa: '2.00', label: { en: 'C (2.00)', bn: 'C (২.০০)' } },
      { minPercentage: 33, grade: 'D', gpa: '1.00', label: { en: 'D (1.00)', bn: 'D (১.০০)' } },
      { minPercentage: 0, grade: 'F', gpa: '0.00', label: { en: 'F (0.00)', bn: 'F (০.০০)' } },
    ],
    roles: {
      student: {
        title: { en: 'Student', bn: 'শিক্ষার্থী' },
        description: {
          en: 'Register with your class, roll number, and school ID.',
          bn: 'আপনার শ্রেণি, রোল নম্বর এবং স্কুল আইডি দিয়ে নিবন্ধন করুন।',
        },
      },
      teacher: {
        title: { en: 'Teacher', bn: 'শিক্ষক' },
        description: {
          en: 'Register with your designation, subjects, and classes taught.',
          bn: 'আপনার পদবি, বিষয় এবং পাঠদানের শ্রেণি দিয়ে নিবন্ধন করুন।',
        },
      },
      guardian: {
        title: { en: 'Guardian', bn: 'অভিভাবক' },
        description: {
          en: 'Register and list your children studying at Model Academy.',
          bn: 'নিবন্ধন করুন এবং মডেল একাডেমীতে অধ্যয়নরত সন্তানের তথ্য যুক্ত করুন।',
        },
      },
      admin: {
        title: { en: 'School Admin', bn: 'স্কুল অ্যাডমিন' },
      },
    },
    login: {
      title: { en: 'Log in to Model Academy', bn: 'মডেল একাডেমীতে লগইন করুন' },
      subtitle: {
        en: 'Use your registered email or Google account.',
        bn: 'আপনার নিবন্ধিত ইমেইল অথবা গুগল অ্যাকাউন্ট ব্যবহার করুন।',
      },
      emailLabel: { en: 'Email', bn: 'ইমেইল' },
      emailPlaceholder: { en: 'student@example.com', bn: 'student@example.com' },
      passwordLabel: { en: 'Password', bn: 'পাসওয়ার্ড' },
      passwordPlaceholder: { en: 'Enter your password', bn: 'আপনার পাসওয়ার্ড লিখুন' },
      submit: { en: 'Login', bn: 'লগইন' },
      submitting: { en: 'Signing in…', bn: 'লগইন হচ্ছে…' },
      continueWithGoogle: { en: 'Continue with Google', bn: 'গুগল দিয়ে চালিয়ে যান' },
      googleLoading: { en: 'Connecting with Google…', bn: 'গুগলের সাথে সংযোগ হচ্ছে…' },
      orDivider: { en: 'or', bn: 'অথবা' },
      forgotPassword: { en: 'Forgot password?', bn: 'পাসওয়ার্ড ভুলে গেছেন?' },
      newHere: { en: 'New here?', bn: 'নতুন ব্যবহারকারী?' },
      signupLink: { en: 'Sign up', bn: 'সাইন আপ করুন' },
      resetTitle: { en: 'Reset your password', bn: 'পাসওয়ার্ড রিসেট করুন' },
      resetSubtitle: {
        en: 'Enter your account email and we will send a password reset link.',
        bn: 'আপনার অ্যাকাউন্টের ইমেইল লিখুন, আমরা রিসেট লিংক পাঠিয়ে দেব।',
      },
      resetSubmit: { en: 'Send reset link', bn: 'রিসেট লিংক পাঠান' },
      resetSuccess: {
        en: 'Password reset link sent. Please check your email inbox.',
        bn: 'পাসওয়ার্ড রিসেট লিংক পাঠানো হয়েছে। আপনার ইমেইল ইনবক্স দেখুন।',
      },
      backToLogin: { en: 'Back to login', bn: 'লগইনে ফিরে যান' },
      showPassword: { en: 'Show password', bn: 'পাসওয়ার্ড দেখুন' },
      hidePassword: { en: 'Hide password', bn: 'পাসওয়ার্ড লুকান' },
    },
    signupChoice: {
      title: { en: 'Create an account', bn: 'নতুন অ্যাকাউন্ট তৈরি করুন' },
      subtitle: {
        en: 'Choose your role at Model Academy to continue.',
        bn: 'এগিয়ে যেতে মডেল একাডেমীতে আপনার ভূমিকা নির্বাচন করুন।',
      },
      alreadyHaveAccount: { en: 'Already have an account?', bn: 'ইতিমধ্যে অ্যাকাউন্ট আছে?' },
      loginLink: { en: 'Login', bn: 'লগইন করুন' },
      backToChoices: { en: 'Back to role selection', bn: 'ভূমিকা নির্বাচনে ফিরে যান' },
    },
    studentSignup: {
      title: { en: 'Student sign up', bn: 'শিক্ষার্থী নিবন্ধন' },
      subtitle: {
        en: 'Fill in your student details to create your portal account.',
        bn: 'আপনার পোর্টাল অ্যাকাউন্ট তৈরি করতে নিচের তথ্যগুলো পূরণ করুন।',
      },
      backLabel: { en: 'Back', bn: 'ফিরে যান' },
      nameLabel: { en: 'Full Name', bn: 'পূর্ণ নাম' },
      namePlaceholder: { en: 'Enter full name', bn: 'পূর্ণ নাম লিখুন' },
      rollLabel: { en: 'Roll', bn: 'রোল' },
      rollPlaceholder: { en: 'e.g. 12', bn: 'যেমন: 12' },
      studentIdLabel: { en: 'ID', bn: 'আইডি' },
      studentIdPlaceholder: { en: 'e.g. MA-2026-01', bn: 'যেমন: MA-2026-01' },
      classLabel: { en: 'Class', bn: 'শ্রেণি' },
      classPlaceholder: { en: 'Select class', bn: 'শ্রেণি নির্বাচন করুন' },
      sectionLabel: { en: 'Section', bn: 'শাখা' },
      sectionPlaceholder: { en: 'Select section', bn: 'শাখা নির্বাচন করুন' },
      phoneLabel: { en: 'Phone Number', bn: 'মোবাইল নম্বর' },
      phonePlaceholder: { en: '01XXXXXXXXX', bn: '01XXXXXXXXX' },
      phoneHint: {
        en: '11-digit Bangladesh mobile number starting with 01',
        bn: '০১ দিয়ে শুরু হওয়া ১১ সংখ্যার মোবাইল নম্বর',
      },
      emailLabel: { en: 'Email', bn: 'ইমেইল' },
      emailPlaceholder: { en: 'student@example.com', bn: 'student@example.com' },
      passwordLabel: { en: 'Password', bn: 'পাসওয়ার্ড' },
      passwordPlaceholder: { en: 'At least 8 characters', bn: 'কমপক্ষে ৮ অক্ষরের পাসওয়ার্ড' },
      confirmPasswordLabel: { en: 'Confirm Password', bn: 'পাসওয়ার্ড নিশ্চিত করুন' },
      confirmPasswordPlaceholder: { en: 'Re-enter password', bn: 'পাসওয়ার্ড পুনরায় লিখুন' },
      submit: { en: 'Create student account', bn: 'শিক্ষার্থী অ্যাকাউন্ট তৈরি করুন' },
      submitting: { en: 'Creating account…', bn: 'অ্যাকাউন্ট তৈরি হচ্ছে…' },
      success: { en: 'Account created! Signing you in…', bn: 'অ্যাকাউন্ট তৈরি হয়েছে!' },
      alreadyHaveAccount: { en: 'Already registered?', bn: 'ইতিমধ্যে নিবন্ধিত?' },
      loginLink: { en: 'Login', bn: 'লগইন করুন' },
    },
    guardianSignup: {
      title: { en: 'Guardian sign up', bn: 'অভিভাবক নিবন্ধন' },
      subtitle: {
        en: 'Create a guardian account and enter your children’s school details.',
        bn: 'অভিভাবক অ্যাকাউন্ট তৈরি করুন এবং আপনার সন্তানদের স্কুলের তথ্য লিখুন।',
      },
      backLabel: { en: 'Back', bn: 'ফিরে যান' },
      nameLabel: { en: 'Guardian Name', bn: 'অভিভাবকের নাম' },
      namePlaceholder: { en: 'Enter guardian full name', bn: 'অভিভাবকের পূর্ণ নাম লিখুন' },
      phoneLabel: { en: 'Phone Number', bn: 'মোবাইল নম্বর' },
      phonePlaceholder: { en: '01XXXXXXXXX', bn: '01XXXXXXXXX' },
      emailLabel: { en: 'Email', bn: 'ইমেইল' },
      emailPlaceholder: { en: 'guardian@example.com', bn: 'guardian@example.com' },
      passwordLabel: { en: 'Password', bn: 'পাসওয়ার্ড' },
      passwordPlaceholder: { en: 'At least 8 characters', bn: 'কমপক্ষে ৮ অক্ষরের পাসওয়ার্ড' },
      confirmPasswordLabel: { en: 'Confirm Password', bn: 'পাসওয়ার্ড নিশ্চিত করুন' },
      confirmPasswordPlaceholder: { en: 'Re-enter password', bn: 'পাসওয়ার্ড পুনরায় লিখুন' },
      childrenCountLabel: {
        en: 'How many children study here?',
        bn: 'এখানে আপনার কতজন সন্তান পড়াশোনা করে?',
      },
      childHeadingPrefix: { en: 'Child', bn: 'সন্তান' },
      singleStudentLabel: { en: 'Student Name', bn: 'শিক্ষার্থীর নাম' },
      childNameLabel: { en: "Child's Name", bn: 'সন্তানের নাম' },
      childNamePlaceholder: { en: "Enter student's full name", bn: 'শিক্ষার্থীর পূর্ণ নাম লিখুন' },
      submit: { en: 'Create guardian account', bn: 'অভিভাবক অ্যাকাউন্ট তৈরি করুন' },
      submitting: { en: 'Creating account…', bn: 'অ্যাকাউন্ট তৈরি হচ্ছে…' },
      success: { en: 'Account created! Signing you in…', bn: 'অ্যাকাউন্ট তৈরি হয়েছে!' },
      alreadyHaveAccount: { en: 'Already registered?', bn: 'ইতিমধ্যে নিবন্ধিত?' },
      loginLink: { en: 'Login', bn: 'লগইন করুন' },
    },
    teacherSignup: {
      title: { en: 'Teacher sign up', bn: 'শিক্ষক নিবন্ধন' },
      subtitle: {
        en: 'Register your faculty account. Office approval is required before full access.',
        bn: 'আপনার শিক্ষক অ্যাকাউন্ট নিবন্ধন করুন। পূর্ণ অ্যাক্সেসের জন্য অফিস অনুমোদন প্রয়োজন।',
      },
      backLabel: { en: 'Back', bn: 'ফিরে যান' },
      nameLabel: { en: 'Full Name', bn: 'পূর্ণ নাম' },
      namePlaceholder: { en: 'Enter full name', bn: 'পূর্ণ নাম লিখুন' },
      phoneLabel: { en: 'Phone Number', bn: 'মোবাইল নম্বর' },
      phonePlaceholder: { en: '01XXXXXXXXX', bn: '01XXXXXXXXX' },
      emailLabel: { en: 'Email', bn: 'ইমেইল' },
      emailPlaceholder: { en: 'teacher@example.com', bn: 'teacher@example.com' },
      passwordLabel: { en: 'Password', bn: 'পাসওয়ার্ড' },
      passwordPlaceholder: { en: 'At least 8 characters', bn: 'কমপক্ষে ৮ অক্ষরের পাসওয়ার্ড' },
      confirmPasswordLabel: { en: 'Confirm Password', bn: 'পাসওয়ার্ড নিশ্চিত করুন' },
      confirmPasswordPlaceholder: { en: 'Re-enter password', bn: 'পাসওয়ার্ড পুনরায় লিখুন' },
      designationLabel: { en: 'Designation', bn: 'পদবি' },
      designationPlaceholder: { en: 'Select designation', bn: 'পদবি নির্বাচন করুন' },
      subjectsLabel: { en: 'Subject(s) taught', bn: 'পাঠদানের বিষয়(সমূহ)' },
      subjectsPlaceholder: { en: 'e.g. Mathematics, Physics', bn: 'যেমন: গণিত, পদার্থবিজ্ঞান' },
      classesLabel: { en: 'Classes taught', bn: 'পাঠদানের শ্রেণি(সমূহ)' },
      classesHint: {
        en: 'Select one or more classes you teach.',
        bn: 'আপনি যে শ্রেণিগুলোতে পড়ান তা নির্বাচন করুন।',
      },
      employeeIdLabel: {
        en: 'Teacher / Employee ID (optional)',
        bn: 'শিক্ষক / এমপ্লয়ি আইডি (ঐচ্ছিক)',
      },
      employeeIdPlaceholder: { en: 'e.g. MA-T-104', bn: 'যেমন: MA-T-104' },
      submit: { en: 'Create teacher account', bn: 'শিক্ষক অ্যাকাউন্ট তৈরি করুন' },
      submitting: { en: 'Creating account…', bn: 'অ্যাকাউন্ট তৈরি হচ্ছে…' },
      success: { en: 'Account created! Signing you in…', bn: 'অ্যাকাউন্ট তৈরি হয়েছে!' },
      alreadyHaveAccount: { en: 'Already registered?', bn: 'ইতিমধ্যে নিবন্ধিত?' },
      loginLink: { en: 'Login', bn: 'লগইন করুন' },
    },
    completeProfile: {
      title: { en: 'Complete your profile', bn: 'আপনার প্রোফাইল সম্পূর্ণ করুন' },
      subtitle: {
        en: 'Your Google account is connected. Choose your role and fill in your school details.',
        bn: 'আপনার গুগল অ্যাকাউন্ট যুক্ত হয়েছে। এখন আপনার ভূমিকা নির্বাচন করুন ও তথ্য দিন।',
      },
      chooseRoleLabel: { en: 'Select your role', bn: 'আপনার ভূমিকা নির্বাচন করুন' },
      submit: { en: 'Save & continue', bn: 'সংরক্ষণ করে এগিয়ে যান' },
      submitting: { en: 'Saving profile…', bn: 'প্রোফাইল সংরক্ষণ হচ্ছে…' },
      cancelSignOut: { en: 'Sign out & switch account', bn: 'সাইন আউট ও অ্যাকাউন্ট পরিবর্তন' },
      signedInAs: { en: 'Signed in as', bn: 'লগইন করা অ্যাকাউন্ট' },
    },
    welcome: {
      greetingPrefix: { en: 'Welcome,', bn: 'স্বাগতম,' },
      roleLabel: { en: 'Role', bn: 'ভূমিকা' },
      comingSoonNote: {
        en: 'Your account is active. Full student, teacher, and guardian dashboards are coming soon.',
        bn: 'আপনার অ্যাকাউন্টটি সক্রিয় হয়েছে। পূর্ণাঙ্গ শিক্ষার্থী, শিক্ষক ও অভিভাবক ড্যাশবোর্ড শীঘ্রই আসছে।',
      },
      pendingApprovalTitle: {
        en: 'Approval pending',
        bn: 'অনুমোদন অপেক্ষমাণ',
      },
      pendingApprovalMessage: {
        en: 'Your account is waiting for approval by the school office.',
        bn: 'আপনার অ্যাকাউন্টটি স্কুল অফিসের অনুমোদনের অপেক্ষায় রয়েছে।',
      },
      classLabel: { en: 'Class', bn: 'শ্রেণি' },
      sectionLabel: { en: 'Section', bn: 'শাখা' },
      rollLabel: { en: 'Roll', bn: 'রোল' },
      studentIdLabel: { en: 'Student ID', bn: 'শিক্ষার্থী আইডি' },
      phoneLabel: { en: 'Phone', bn: 'মোবাইল' },
      emailLabel: { en: 'Email', bn: 'ইমেইল' },
      designationLabel: { en: 'Designation', bn: 'পদবি' },
      subjectsLabel: { en: 'Subject(s) taught', bn: 'পাঠদানের বিষয়' },
      classesLabel: { en: 'Classes taught', bn: 'পাঠদানের শ্রেণি' },
      employeeIdLabel: { en: 'Teacher / Employee ID', bn: 'শিক্ষক / এমপ্লয়ি আইডি' },
      childrenLabel: { en: 'Children', bn: 'সন্তানদের তথ্য' },
      linkStatusPending: { en: 'Link pending', bn: 'সংযোগ অপেক্ষমাণ' },
      overviewTab: { en: 'Overview', bn: 'সারসংক্ষেপ' },
      profileTab: { en: 'Profile', bn: 'প্রোফাইল' },
      logout: { en: 'Logout', bn: 'লগআউট' },
      loggingOut: { en: 'Logging out…', bn: 'লগআউট হচ্ছে…' },
      backToSite: { en: 'Back to website', bn: 'মূল ওয়েবসাইটে যান' },
      portalButtonLabel: { en: 'My Account', bn: 'আমার অ্যাকাউন্ট' },
    },
    profile: {
      title: { en: 'Edit profile', bn: 'প্রোফাইল সম্পাদনা' },
      subtitle: {
        en: 'Update your details below. Your email address cannot be changed.',
        bn: 'নিচে আপনার তথ্য আপডেট করুন। আপনার ইমেইল ঠিকানা পরিবর্তনযোগ্য নয়।',
      },
      emailReadOnlyNote: {
        en: 'Email cannot be changed',
        bn: 'ইমেইল পরিবর্তন করা যাবে না',
      },
      addChild: { en: 'Add another child', bn: 'আরও সন্তান যোগ করুন' },
      removeChild: { en: 'Remove', bn: 'মুছুন' },
      maxChildrenNote: {
        en: 'Up to 6 children can be listed per guardian account.',
        bn: 'প্রতি অভিভাবক অ্যাকাউন্টে সর্বোচ্চ ৬ জন সন্তান যুক্ত করা যাবে।',
      },
      saveButton: { en: 'Save changes', bn: 'পরিবর্তন সংরক্ষণ করুন' },
      savingButton: { en: 'Saving…', bn: 'সংরক্ষণ হচ্ছে…' },
      savedMessage: { en: 'Saved', bn: 'সংরক্ষিত হয়েছে' },
    },
    linkFlow: {
      myChildrenTitle: { en: 'My Children', bn: 'আমার সন্তানেরা' },
      myChildrenSubtitle: {
        en: 'Send a link request to connect your account with your child’s student profile.',
        bn: 'আপনার সন্তানের শিক্ষার্থী প্রোফাইলের সাথে যুক্ত হতে সংযোগের অনুরোধ পাঠান।',
      },
      statusNotSent: { en: 'Request not sent', bn: 'অনুরোধ পাঠানো হয়নি' },
      statusPending: {
        en: 'Waiting for student approval',
        bn: 'শিক্ষার্থীর অনুমোদনের অপেক্ষায়',
      },
      statusApproved: { en: 'Approved', bn: 'অনুমোদিত' },
      statusRejected: { en: 'Rejected', bn: 'প্রত্যাখ্যাত' },
      statusRevoked: { en: 'Access removed', bn: 'অ্যাক্সেস সরানো হয়েছে' },
      sendRequestButton: { en: 'Send request', bn: 'অনুরোধ পাঠান' },
      resendRequestButton: { en: 'Re-send request', bn: 'পুনরায় অনুরোধ পাঠান' },
      sendingRequest: { en: 'Sending…', bn: 'পাঠানো হচ্ছে…' },
      requestSentMessage: {
        en: 'Request sent. If these details match a student, they will be notified and must approve.',
        bn: 'অনুরোধ পাঠানো হয়েছে। এই তথ্যগুলো কোনো শিক্ষার্থীর সাথে মিললে, তাকে জানানো হবে এবং তার অনুমোদন প্রয়োজন হবে।',
      },
      rejectedCooldownNote: {
        en: 'Rejected requests can be re-sent after 24 hours.',
        bn: 'প্রত্যাখ্যাত অনুরোধ ২৪ ঘণ্টা পর পুনরায় পাঠানো যাবে।',
      },
      dailyLimitReached: {
        en: 'You have reached the limit of 5 requests per day. Please try again later.',
        bn: 'আপনি প্রতিদিন সর্বোচ্চ ৫টি অনুরোধ পাঠানোর সীমায় পৌঁছেছেন। অনুগ্রহ করে পরে আবার চেষ্টা করুন।',
      },
      alreadyOpenRequest: {
        en: 'An open or approved request already exists for this child.',
        bn: 'এই সন্তানের জন্য ইতিমধ্যে একটি চলমান বা অনুমোদিত অনুরোধ রয়েছে।',
      },
      dailyQuotaLabel: { en: 'Requests sent today', bn: 'আজ পাঠানো অনুরোধ' },
      requestsTab: { en: 'Requests', bn: 'অনুরোধসমূহ' },
      bellAriaLabel: { en: 'Guardian link notifications', bn: 'অভিভাবক সংযোগের বিজ্ঞপ্তি' },
      requestsTitle: { en: 'Requests', bn: 'অনুরোধসমূহ' },
      requestsSubtitle: {
        en: 'Review guardians asking to link with your student account.',
        bn: 'আপনার শিক্ষার্থী অ্যাকাউন্টের সাথে যুক্ত হতে চাওয়া অভিভাবকদের অনুরোধ দেখুন।',
      },
      noRequestsMessage: {
        en: 'No pending guardian requests right now.',
        bn: 'এই মুহূর্তে কোনো অপেক্ষমাণ অভিভাবক অনুরোধ নেই।',
      },
      requestConsentTemplate: {
        en: '{name} says they are your guardian and wants to see your results, attendance and teacher notes. Accept only if you know them.',
        bn: '{name} বলেছেন তিনি আপনার অভিভাবক এবং আপনার ফলাফল, উপস্থিতি ও শিক্ষকের মন্তব্য দেখতে চান। শুধুমাত্র আপনি তাকে চিনলে গ্রহণ করুন।',
      },
      phoneLabel: { en: 'Phone', bn: 'মোবাইল' },
      dateLabel: { en: 'Date', bn: 'তারিখ' },
      acceptButton: { en: 'Accept', bn: 'গ্রহণ করুন' },
      rejectButton: { en: 'Reject', bn: 'প্রত্যাখ্যান করুন' },
      processingButton: { en: 'Updating…', bn: 'আপডেট হচ্ছে…' },
      myGuardiansTitle: { en: 'My Guardians', bn: 'আমার অভিভাবকবৃন্দ' },
      myGuardiansSubtitle: {
        en: 'Guardians approved to link with your student account.',
        bn: 'আপনার শিক্ষার্থী অ্যাকাউন্টের সাথে অনুমোদিত অভিভাবকবৃন্দ।',
      },
      noGuardiansMessage: {
        en: 'No approved guardians linked yet.',
        bn: 'এখনো কোনো অনুমোদিত অভিভাবক যুক্ত নেই।',
      },
      removeAccessButton: { en: 'Remove access', bn: 'অ্যাক্সেস সরান' },
      removingAccessButton: { en: 'Removing…', bn: 'সরানো হচ্ছে…' },
      approvedSinceLabel: { en: 'Approved on', bn: 'অনুমোদনের তারিখ' },
    },
    adminPanel: {
      title: { en: 'Admin Panel', bn: 'অ্যাডমিন প্যানেল' },
      subtitle: {
        en: 'Approve teachers, manage guardian link requests, and post school notices.',
        bn: 'শিক্ষকদের অনুমোদন দিন, অভিভাবক সংযোগের অনুরোধ পরিচালনা করুন এবং স্কুলের নোটিশ প্রকাশ করুন।',
      },
      openButton: { en: 'Open Admin Panel', bn: 'অ্যাডমিন প্যানেল খুলুন' },
      teachersTab: { en: 'Teachers', bn: 'শিক্ষকবৃন্দ' },
      linkRequestsTab: { en: 'Link Requests', bn: 'সংযোগ অনুরোধ' },
      noticesTab: { en: 'Notices', bn: 'নোটিশসমূহ' },
      pendingHeading: { en: 'Pending approval', bn: 'অনুমোদনের অপেক্ষায়' },
      approvedHeading: { en: 'Approved teachers', bn: 'অনুমোদিত শিক্ষকবৃন্দ' },
      noPendingTeachers: {
        en: 'No teachers waiting for approval.',
        bn: 'অনুমোদনের অপেক্ষায় কোনো শিক্ষক নেই।',
      },
      noApprovedTeachers: {
        en: 'No approved teachers yet.',
        bn: 'এখনো কোনো অনুমোদিত শিক্ষক নেই।',
      },
      approveButton: { en: 'Approve', bn: 'অনুমোদন দিন' },
      rejectButton: { en: 'Reject', bn: 'প্রত্যাখ্যান করুন' },
      approvedBadge: { en: 'Approved', bn: 'অনুমোদিত' },
      pendingBadge: { en: 'Pending / Rejected', bn: 'অপেক্ষমাণ / প্রত্যাখ্যাত' },
      linksHeading: { en: 'All guardian link requests', bn: 'সকল অভিভাবক সংযোগ অনুরোধ' },
      noLinkRequests: {
        en: 'No guardian link requests found.',
        bn: 'কোনো অভিভাবক সংযোগ অনুরোধ পাওয়া যায়নি।',
      },
      studentKeyLabel: { en: 'Student record', bn: 'শিক্ষার্থীর তথ্য' },
      overrideApprove: { en: 'Approve', bn: 'অনুমোদন' },
      overrideReject: { en: 'Reject', bn: 'প্রত্যাখ্যান' },
      noticesHeading: { en: 'Post a school-wide notice', bn: 'স্কুল-ব্যাপী নোটিশ প্রকাশ করুন' },
      noticeTitleLabel: { en: 'Notice title', bn: 'নোটিশের শিরোনাম' },
      noticeTitlePlaceholder: {
        en: 'e.g. Half-yearly exam schedule',
        bn: 'যেমন: অর্ধবার্ষিক পরীক্ষার সময়সূচি',
      },
      noticeTextLabel: { en: 'Notice details', bn: 'নোটিশের বিবরণ' },
      noticeTextPlaceholder: {
        en: 'Write the announcement for students, teachers, and guardians…',
        bn: 'শিক্ষার্থী, শিক্ষক ও অভিভাবকদের জন্য বিজ্ঞপ্তিটি লিখুন…',
      },
      noticeDateLabel: { en: 'Notice date', bn: 'নোটিশের তারিখ' },
      postNoticeButton: { en: 'Post notice', bn: 'নোটিশ প্রকাশ করুন' },
      postingNotice: { en: 'Posting…', bn: 'প্রকাশ হচ্ছে…' },
      deleteNoticeButton: { en: 'Delete', bn: 'মুছুন' },
      noNotices: { en: 'No notices posted yet.', bn: 'এখনো কোনো নোটিশ প্রকাশ করা হয়নি।' },
      savedMessage: { en: 'Saved', bn: 'সংরক্ষিত হয়েছে' },
      loadingMessage: { en: 'Loading records…', bn: 'তথ্য লোড হচ্ছে…' },
    },
    teacherPanel: {
      title: { en: 'Teacher Panel', bn: 'শিক্ষক প্যানেল' },
      subtitle: {
        en: 'Record daily attendance, exam results, student notes, and class homework.',
        bn: 'দৈনিক উপস্থিতি, পরীক্ষার ফলাফল, শিক্ষার্থীর মন্তব্য এবং বাড়ির কাজ সংরক্ষণ করুন।',
      },
      openButton: { en: 'Open Teacher Panel', bn: 'শিক্ষক প্যানেল খুলুন' },
      selectClassLabel: { en: 'Class', bn: 'শ্রেণি' },
      selectSectionLabel: { en: 'Section', bn: 'শাখা' },
      studentsCountLabel: { en: 'Registered students', bn: 'নিবন্ধিত শিক্ষার্থী' },
      noClassesAssigned: {
        en: 'No classes are assigned to your profile yet. Please update your profile.',
        bn: 'আপনার প্রোফাইলে কোনো শ্রেণি যুক্ত নেই। অনুগ্রহ করে প্রোফাইল আপডেট করুন।',
      },
      noStudentsInSection: {
        en: 'No registered students found in this Class and Section yet.',
        bn: 'এই শ্রেণি ও শাখায় এখনো কোনো নিবন্ধিত শিক্ষার্থী পাওয়া যায়নি।',
      },
      attendanceTab: { en: 'Attendance', bn: 'উপস্থিতি' },
      resultsTab: { en: 'Results', bn: 'ফলাফল' },
      notesTab: { en: 'Teacher Notes', bn: 'শিক্ষকের মন্তব্য' },
      homeworkTab: { en: 'Homework', bn: 'বাড়ির কাজ' },
      dateLabel: { en: 'Date', bn: 'তারিখ' },
      markAllPresent: { en: 'Mark all present', bn: 'সবাইকে উপস্থিত চিহ্নিত করুন' },
      presentLabel: { en: 'Present', bn: 'উপস্থিত' },
      absentLabel: { en: 'Absent', bn: 'অনুপস্থিত' },
      lateLabel: { en: 'Late', bn: 'বিলম্বিত' },
      saveAttendance: { en: 'Save attendance', bn: 'উপস্থিতি সংরক্ষণ করুন' },
      examLabel: { en: 'Exam name', bn: 'পরীক্ষার নাম' },
      subjectLabel: { en: 'Subject', bn: 'বিষয়' },
      subjectPlaceholder: { en: 'e.g. Mathematics', bn: 'যেমন: গণিত' },
      defaultFullMarksLabel: { en: 'Default full marks', bn: 'পূর্ণমান (সবার জন্য)' },
      marksLabel: { en: 'Marks', bn: 'প্রাপ্ত নম্বর' },
      fullMarksLabel: { en: 'Full marks', bn: 'পূর্ণমান' },
      gradeLabel: { en: 'Grade', bn: 'গ্রেড' },
      saveResults: { en: 'Save results', bn: 'ফলাফল সংরক্ষণ করুন' },
      invalidMarksError: {
        en: 'Marks must be between 0 and Full marks, and Full marks must be greater than 0.',
        bn: 'প্রাপ্ত নম্বর ০ থেকে পূর্ণমানের মধ্যে হতে হবে এবং পূর্ণমান ০-এর বেশি হতে হবে।',
      },
      selectStudentLabel: { en: 'Select student', bn: 'শিক্ষার্থী নির্বাচন করুন' },
      noteCategoryLabel: { en: 'Category (optional)', bn: 'বিভাগ (ঐচ্ছিক)' },
      noteTextLabel: { en: 'Teacher note', bn: 'মন্তব্য' },
      noteTextPlaceholder: {
        en: 'Write an observation or feedback visible only to this student and their approved guardians…',
        bn: 'শুধুমাত্র এই শিক্ষার্থী ও তার অনুমোদিত অভিভাবকদের জন্য মন্তব্য লিখুন…',
      },
      saveNote: { en: 'Save note', bn: 'মন্তব্য সংরক্ষণ করুন' },
      recentNotesHeading: { en: 'Saved notes for this student', bn: 'এই শিক্ষার্থীর পূর্ববর্তী মন্তব্য' },
      noNotesYet: { en: 'No notes recorded for this student yet.', bn: 'এই শিক্ষার্থীর জন্য এখনো কোনো মন্তব্য নেই।' },
      homeworkSubjectLabel: { en: 'Subject', bn: 'বিষয়' },
      homeworkTextLabel: { en: 'Homework details', bn: 'বাড়ির কাজের বিবরণ' },
      homeworkTextPlaceholder: {
        en: 'Enter chapter, exercises, or instructions for the class…',
        bn: 'অধ্যায়, অনুশীলনী বা নির্দেশাবলি লিখুন…',
      },
      dueDateLabel: { en: 'Due date', bn: 'জমা দেওয়ার তারিখ' },
      postHomework: { en: 'Save homework', bn: 'বাড়ির কাজ সংরক্ষণ করুন' },
      recentHomeworkHeading: { en: 'Recent homework for this section', bn: 'এই শাখার সাম্প্রতিক বাড়ির কাজ' },
      noHomeworkYet: { en: 'No homework posted for this section yet.', bn: 'এই শাখায় এখনো কোনো বাড়ির কাজ দেওয়া হয়নি।' },
      savingButton: { en: 'Saving…', bn: 'সংরক্ষণ হচ্ছে…' },
      savedMessage: { en: 'Saved', bn: 'সংরক্ষিত হয়েছে' },
      loadingStudents: { en: 'Loading students…', bn: 'শিক্ষার্থীদের তালিকা লোড হচ্ছে…' },
    },
    portalNotices: {
      heading: { en: 'School Notices', bn: 'স্কুল নোটিশ' },
      empty: { en: 'No school notices posted yet.', bn: 'এখনো কোনো স্কুল নোটিশ নেই।' },
      accessDeniedTitle: { en: 'Access restricted', bn: 'প্রবেশাধিকার সংরক্ষিত' },
      accessDeniedMessage: {
        en: 'You do not have permission to open this page with your current account.',
        bn: 'আপনার বর্তমান অ্যাকাউন্ট দিয়ে এই পৃষ্ঠাটি দেখার অনুমতি নেই।',
      },
    },
    dashboard: {
      backToChildren: { en: 'Back to My Children', bn: 'আমার সন্তানদের তালিকায় ফিরুন' },
      viewChildDashboard: { en: 'Open dashboard', bn: 'ড্যাশবোর্ড দেখুন' },
      accessRemovedTitle: { en: 'Access removed', bn: 'অ্যাক্সেস সরানো হয়েছে' },
      accessRemovedMessage: {
        en: 'The student has removed guardian access for this account, so their records are hidden.',
        bn: 'শিক্ষার্থী এই অ্যাকাউন্টের অভিভাবক অ্যাক্সেস সরিয়ে দিয়েছেন, তাই তার সকল তথ্য লুকানো হয়েছে।',
      },
      tabs: {
        overview: { en: 'Overview', bn: 'সারসংক্ষেপ' },
        results: { en: 'Results', bn: 'ফলাফল' },
        attendance: { en: 'Attendance', bn: 'উপস্থিতি' },
        notes: { en: 'Teacher Notes', bn: 'শিক্ষকের মন্তব্য' },
        homework: { en: 'Homework', bn: 'বাড়ির কাজ' },
        notices: { en: 'Notices', bn: 'নোটিশ' },
      },
      overview: {
        todayAttendanceLabel: { en: "Today's attendance", bn: 'আজকের উপস্থিতি' },
        notMarkedToday: { en: 'Not marked yet', bn: 'আজ এখনো চিহ্নিত হয়নি' },
        monthAttendanceLabel: { en: "This month's attendance", bn: 'এই মাসের উপস্থিতির হার' },
        monthAttendanceEmpty: {
          en: 'No attendance recorded this month yet.',
          bn: 'এই মাসে এখনো কোনো উপস্থিতি নথিভুক্ত হয়নি।',
        },
        attendedSummary: { en: 'present / marked days', bn: 'দিন উপস্থিত / মোট কার্যদিবস' },
        latestResultLabel: { en: 'Latest result summary', bn: 'সর্বশেষ ফলাফল সারসংক্ষেপ' },
        latestNoteLabel: { en: 'Latest teacher note', bn: 'সর্বশেষ শিক্ষকের মন্তব্য' },
        viewAllResults: { en: 'View full results', bn: 'সম্পূর্ণ ফলাফল দেখুন' },
      },
      results: {
        selectExamLabel: { en: 'Exam', bn: 'পরীক্ষা' },
        subjectHeader: { en: 'Subject', bn: 'বিষয়' },
        marksHeader: { en: 'Marks', bn: 'প্রাপ্ত নম্বর' },
        fullMarksHeader: { en: 'Full Marks', bn: 'পূর্ণমান' },
        gradeHeader: { en: 'Grade', bn: 'গ্রেড' },
        totalLabel: { en: 'Total', bn: 'মোট' },
        overallGradeLabel: { en: 'Overall Grade', bn: 'সার্বিক গ্রেড' },
        empty: { en: 'No results published yet.', bn: 'এখনো কোনো ফলাফল প্রকাশিত হয়নি।' },
      },
      attendance: {
        selectMonthLabel: { en: 'Month', bn: 'মাস' },
        prevMonth: { en: 'Previous month', bn: 'পূর্ববর্তী মাস' },
        nextMonth: { en: 'Next month', bn: 'পরবর্তী মাস' },
        presentCountLabel: { en: 'Present', bn: 'উপস্থিত' },
        absentCountLabel: { en: 'Absent', bn: 'অনুপস্থিত' },
        lateCountLabel: { en: 'Late', bn: 'বিলম্বিত' },
        totalDaysLabel: { en: 'Marked days', bn: 'মোট চিহ্নিত দিন' },
        rateLabel: { en: 'Attendance', bn: 'উপস্থিতির হার' },
        emptyMonth: {
          en: 'No attendance recorded for this month.',
          bn: 'এই মাসের জন্য কোনো উপস্থিতি পাওয়া যায়নি।',
        },
        weekdaysShort: {
          en: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
          bn: ['রবি', 'সোম', 'মঙ্গল', 'বুধ', 'বৃহঃ', 'শুক্র', 'শনি'],
        },
      },
      notes: {
        empty: { en: 'No teacher notes yet.', bn: 'এখনো কোনো শিক্ষকের মন্তব্য নেই।' },
        byTeacherPrefix: { en: 'By', bn: 'শিক্ষক:' },
      },
      homework: {
        duePrefix: { en: 'Due', bn: 'জমা:' },
        empty: { en: 'No homework posted yet.', bn: 'এখনো কোনো বাড়ির কাজ দেওয়া হয়নি।' },
      },
      notices: {
        empty: { en: 'No school notices published yet.', bn: 'এখনো কোনো স্কুল নোটিশ প্রকাশিত হয়নি।' },
      },
      loading: { en: 'Loading dashboard data…', bn: 'ড্যাশবোর্ডের তথ্য লোড হচ্ছে…' },
    },
    errors: {
      required: { en: 'This field is required.', bn: 'এই ঘরটি পূরণ করা আবশ্যক।' },
      invalidEmail: {
        en: 'Please enter a valid email address.',
        bn: 'অনুগ্রহ করে একটি সঠিক ইমেইল ঠিকানা লিখুন।',
      },
      passwordMin: {
        en: 'Password must be at least 8 characters.',
        bn: 'পাসওয়ার্ড কমপক্ষে ৮ অক্ষরের হতে হবে।',
      },
      passwordsMismatch: {
        en: 'Passwords do not match.',
        bn: 'পাসওয়ার্ড দুটি মিলছে না।',
      },
      invalidBdPhone: {
        en: 'Enter a valid 11-digit Bangladesh mobile number starting with 01.',
        bn: '০১ দিয়ে শুরু হওয়া ১১ সংখ্যার সঠিক বাংলাদেশি মোবাইল নম্বর লিখুন।',
      },
      nameTooShort: {
        en: 'Please enter at least 2 characters for your full name.',
        bn: 'অনুগ্রহ করে কমপক্ষে ২ অক্ষরের পূর্ণ নাম লিখুন।',
      },
      selectAtLeastOneClass: {
        en: 'Please select at least one class.',
        bn: 'অনুগ্রহ করে কমপক্ষে একটি শ্রেণি নির্বাচন করুন।',
      },
      duplicateStudent: {
        en: 'A student account already exists for this Class, Roll and ID. Log in, or contact the school office.',
        bn: 'এই শ্রেণি, রোল এবং আইডির জন্য ইতিমধ্যেই একটি শিক্ষার্থী অ্যাকাউন্ট রয়েছে। লগইন করুন, অথবা স্কুল অফিসে যোগাযোগ করুন।',
      },
      emailInUse: {
        en: 'An account with this email already exists. Try logging in instead.',
        bn: 'এই ইমেইল দিয়ে ইতিমধ্যেই একটি অ্যাকাউন্ট রয়েছে। অনুগ্রহ করে লগইন করুন।',
      },
      wrongPassword: {
        en: 'Incorrect email or password. Please try again.',
        bn: 'ইমেইল বা পাসওয়ার্ড সঠিক নয়। অনুগ্রহ করে আবার চেষ্টা করুন।',
      },
      userNotFound: {
        en: 'No account found with this email address.',
        bn: 'এই ইমেইল ঠিকানায় কোনো অ্যাকাউন্ট পাওয়া যায়নি।',
      },
      popupClosed: {
        en: 'Google sign-in popup was closed before completing.',
        bn: 'গুগল সাইন-ইন সম্পন্ন হওয়ার আগেই পপ-আপ বন্ধ করা হয়েছে।',
      },
      popupBlocked: {
        en: 'Browser blocked the sign-in popup. Please allow popups and try again.',
        bn: 'ব্রাউজার পপ-আপ ব্লক করেছে। পপ-আপ অনুমতি দিয়ে আবার চেষ্টা করুন।',
      },
      tooManyRequests: {
        en: 'Too many attempts. Please wait a moment and try again.',
        bn: 'অতিরিক্ত চেষ্টা করা হয়েছে। কিছুক্ষণ পর আবার চেষ্টা করুন।',
      },
      networkError: {
        en: 'Network error. Please check your internet connection.',
        bn: 'নেটওয়ার্ক ত্রুটি। অনুগ্রহ করে ইন্টারনেট সংযোগ পরীক্ষা করুন।',
      },
      emailPasswordDisabled: {
        en: 'Email/Password sign-in is not yet enabled in Firebase Console Authentication settings.',
        bn: 'ফায়ারবেস কনসোলে Email/Password লগইন এখনো চালু করা হয়নি।',
      },
      generic: {
        en: 'Something went wrong. Please try again.',
        bn: 'কিছু একটা সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।',
      },
    },
  },
};
