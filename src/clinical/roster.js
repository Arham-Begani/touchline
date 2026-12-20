/**
 * Synthetic demo team only. No real children, schools, or phone numbers.
 */
export const DEMO_TEAM = Object.freeze({
  teamId: 'bengaluru-south-u14-demo',
  teamName: 'Bengaluru South U-14 (Demo Team)',
  synthetic: true,
  defaultVenue: 'Koramangala Ground',
  defaultHalf: '2',
  defaultLastScorer: 'Rohan',
  lastMatch: Object.freeze({
    opponent: 'Jayanagar FC',
    opponentAliases: Object.freeze([
      'jayanagar',
      'jayanagara',
      'jayanagar fc',
      'ಜಯನಗರ',
      'ಜಯನಗರ ಎಫ್‌ಸಿ',
      'जयनगर',
      'जयनगर एफसी',
    ]),
    won: true,
    score: '2-1',
  }),
  players: Object.freeze([
    Object.freeze({
      id: 'p1',
      name: 'Aarav Rao',
      jersey: 9,
      parentLang: 'kn',
      aliases: Object.freeze(['aarav', 'arav', 'aarav rao', 'ಆರವ್', 'ಆರವ್ ರಾವ್', 'आरव', 'आरव राव']),
    }),
    Object.freeze({
      id: 'p2',
      name: 'Rohan Sharma',
      jersey: 7,
      parentLang: 'hi',
      aliases: Object.freeze(['rohan', 'rohan sharma', 'ರೋಹನ್', 'ರೋಹನ್ ಶರ್ಮಾ', 'रोहन', 'रोहन शर्मा']),
    }),
    Object.freeze({
      id: 'p3',
      name: 'Karthik Gowda',
      jersey: 4,
      parentLang: 'kn',
      aliases: Object.freeze(['karthik', 'kartik', 'karthik gowda', 'ಕಾರ್ತಿಕ್', 'ಕಾರ್ತಿಕ್ ಗೌಡ', 'कार्तिक', 'कार्तिक गौड़ा']),
    }),
    Object.freeze({
      id: 'p4',
      name: 'Arjun Nair',
      jersey: 10,
      parentLang: 'en',
      aliases: Object.freeze(['arjun', 'arjun nair', 'ಅರ್ಜುನ್', 'ಅರ್ಜುನ್ ನಾಯರ್', 'अर्जुन', 'अर्जुन नायर']),
    }),
    Object.freeze({
      id: 'p5',
      name: 'Dev Patel',
      jersey: 11,
      parentLang: 'hi',
      aliases: Object.freeze(['dev', 'dev patel', 'ದೇವ್', 'ದೇವ್ ಪಟೇಲ್', 'देव', 'देव पटेल']),
    }),
  ]),
});
