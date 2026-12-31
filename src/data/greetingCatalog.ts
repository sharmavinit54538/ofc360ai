import type { GreetingLanguage, GreetingTone, OfficeOccasion } from '../types/hrms'

export type TimeBucket = 'early' | 'morning' | 'afternoon' | 'evening' | 'night'

export const GREETING_TEMPLATES: Record<
  GreetingLanguage,
  Record<GreetingTone, Record<TimeBucket, string[]>>
> = {
  'en-IN': {
    calm: {
      early: [
        'Good morning, {name}.',
        'Early start, {name}. What’s on your mind?',
      ],
      morning: [
        'Good morning, {name}. Ready when you are.',
        'Good morning, {name}. What should we tackle first?',
      ],
      afternoon: [
        'Good afternoon, {name}.',
        'Good afternoon, {name}. What’s next on your list?',
      ],
      evening: [
        'Good evening, {name}.',
        'Good evening, {name}. Let’s wrap up smoothly.',
      ],
      night: [
        'Still up, {name}? Let’s keep it quick.',
        'Working late, {name}. How can I help?',
      ],
    },
    warm: {
      early: [
        'Hey {name}, bright and early today.',
        'Morning {name} — hope today starts gently.',
      ],
      morning: [
        'Hey {name}, happy {weekday}. Hope your morning started well.',
        'Good morning, {name}. Let’s make today smooth.',
      ],
      afternoon: [
        'Hey {name}, hope your day is going well.',
        'Good afternoon, {name}. Need a hand with anything?',
      ],
      evening: [
        'Good evening, {name}. Nice work getting through {weekday}.',
        'Hey {name}, almost time to unwind.',
      ],
      night: [
        'Hey {name}, late-night check-in. Let’s close this fast.',
        'Quiet hours, {name}. Happy to help you wrap up.',
      ],
    },
    direct: {
      early: ['Morning, {name}. Ready for today’s queue.'],
      morning: ['Morning, {name}. Here’s where things stand.'],
      afternoon: ['Afternoon, {name}. What do you want to open?'],
      evening: ['Evening, {name}. Quick wrap-up?'],
      night: ['{name} — ready for a quick action.'],
    },
  },
  hinglish: {
    calm: {
      early: [
        'Good morning, {name}.',
        'Early start hai {name}, aaj kya plan hai?',
      ],
      morning: [
        'Good morning {name}, aaj office mein sabse pehle kya karein?',
        'Hello {name}, shuru karein aaj ka kaam?',
      ],
      afternoon: [
        'Shubh dopahar {name} — kaam aasan karte hain.',
        'Good afternoon {name}, abhi kya check karna hai?',
      ],
      evening: [
        'Good evening {name}, aaj ka wrap-up kar lein?',
        'Shaam ho gayi {name}, kuch pending hai to batao.',
      ],
      night: [
        'Late evening kaam chal raha hai {name} — jaldi close karte hain.',
        'Abhi tak online ho {name}? Batao kya chahiye.',
      ],
    },
    warm: {
      early: ['Hey {name}, subah-subah fresh start!'],
      morning: [
        'Good morning {name}, happy {weekday}. Aaj ka din smooth banate hain.',
        'Hey {name}, chai ho gayi? Batao kis cheez se shuru karein.',
      ],
      afternoon: ['Hey {name}, din kaisa chal raha hai?'],
      evening: ['Shaam ki namaste {name}, aaj kaafi kaam ho gaya.'],
      night: ['Thak gaye hoge {name}, jaldi se ye complete karte hain.'],
    },
    direct: {
      early: ['Morning {name} — aaj ka focus set karein.'],
      morning: ['Morning {name} — seedha kaam par aate hain.'],
      afternoon: ['Afternoon {name} — next action batao.'],
      evening: ['Evening {name} — quick close karein?'],
      night: ['{name} — quick action mode ready hai.'],
    },
  },
  'hi-IN': {
    calm: {
      early: ['सुप्रभात {name}। आज की शुरुआत शांत रखें।'],
      morning: [
        'सुप्रभात {name}। आज क्या करना है?',
        'नमस्ते {name}। आज ऑफिस में किस चीज़ से शुरुआत करें?',
      ],
      afternoon: ['शुभ दोपहर {name}। बताइए क्या देखें?'],
      evening: ['शुभ संध्या {name}। आज के काम समेटें?'],
      night: ['देर रात काम चल रहा है {name} — जल्दी पूरा करते हैं।'],
    },
    warm: {
      early: ['नमस्ते {name}, आपका दिन शुभ हो।'],
      morning: ['सुप्रभात {name}! आज आपका दिन अच्छा बीते।'],
      afternoon: ['नमस्ते {name}, उम्मीद है दिन अच्छा चल रहा होगा।'],
      evening: ['शुभ संध्या {name}, अब आराम का समय करीब है।'],
      night: ['नमस्ते {name}, चलिए यह काम जल्दी पूरा करते हैं।'],
    },
    direct: {
      early: ['सुप्रभात {name} — आज के काम तैयार हैं।'],
      morning: ['सुप्रभात {name} — प्राथमिकता चुनें।'],
      afternoon: ['दोपहर {name} — अगला कार्य बताएं।'],
      evening: ['संध्या {name} — आज का सारांश देखें।'],
      night: ['{name} — त्वरित सहायता तैयार है।'],
    },
  },
}

export const INITIAL_OFFICE_OCCASIONS: OfficeOccasion[] = [
  {
    id: 'occ-nye',
    title: "New Year's Eve",
    monthDay: '12-31',
    greetings: {
      enIN: 'Happy New Year’s Eve, {name}. Here’s to wrapping up 2026 cleanly.',
      hinglish: 'Happy New Year’s Eve {name}! 2026 ka clean wrap-up karte hain.',
      hiIN: 'नव वर्ष की पूर्व संध्या की शुभकामनाएँ, {name}।',
    },
    active: true,
    isCompanyCustom: false,
  },
  {
    id: 'occ-nyd',
    title: "New Year's Day",
    monthDay: '01-01',
    greetings: {
      enIN: 'Happy New Year, {name}. Wishing you a calm and rewarding 2027.',
      hinglish: 'Happy New Year {name}! 2027 shandar rahe.',
      hiIN: 'नव वर्ष की हार्दिक शुभकामनाएँ, {name}।',
    },
    active: true,
    isCompanyCustom: false,
  },
  {
    id: 'occ-republic',
    title: 'Republic Day',
    monthDay: '01-26',
    greetings: {
      enIN: 'Happy Republic Day, {name}.',
      hinglish: 'Happy Republic Day, {name}.',
      hiIN: 'गणतंत्र दिवस की शुभकामनाएँ, {name}।',
    },
    active: true,
    isCompanyCustom: false,
  },
  {
    id: 'occ-independence',
    title: 'Independence Day',
    monthDay: '08-15',
    greetings: {
      enIN: 'Happy Independence Day, {name}.',
      hinglish: 'Happy Independence Day, {name}.',
      hiIN: 'स्वतंत्रता दिवस की शुभकामनाएँ, {name}।',
    },
    active: true,
    isCompanyCustom: false,
  },
  {
    id: 'occ-gandhi',
    title: 'Gandhi Jayanti',
    monthDay: '10-02',
    greetings: {
      enIN: 'Warm wishes on Gandhi Jayanti, {name}.',
      hinglish: 'Gandhi Jayanti par shubhkamnayein, {name}.',
      hiIN: 'गांधी जयंती की शुभकामनाएँ, {name}।',
    },
    active: true,
    isCompanyCustom: false,
  },
]
