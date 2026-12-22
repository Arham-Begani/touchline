(() => {
  // src/clinical/roster.js
  var DEMO_TEAM = Object.freeze({
    teamId: "bengaluru-south-u14-demo",
    teamName: "Bengaluru South U-14 (Demo Team)",
    synthetic: true,
    defaultVenue: "Koramangala Ground",
    defaultHalf: "2",
    defaultLastScorer: "Rohan",
    lastMatch: Object.freeze({
      opponent: "Jayanagar FC",
      opponentAliases: Object.freeze([
        "jayanagar",
        "jayanagara",
        "jayanagar fc",
        "\u0C9C\u0CAF\u0CA8\u0C97\u0CB0",
        "\u0C9C\u0CAF\u0CA8\u0C97\u0CB0 \u0C8E\u0CAB\u0CCD\u200C\u0CB8\u0CBF",
        "\u091C\u092F\u0928\u0917\u0930",
        "\u091C\u092F\u0928\u0917\u0930 \u090F\u092B\u0938\u0940"
      ]),
      won: true,
      score: "2-1"
    }),
    players: Object.freeze([
      Object.freeze({
        id: "p1",
        name: "Aarav Rao",
        jersey: 9,
        parentLang: "kn",
        aliases: Object.freeze(["aarav", "arav", "aarav rao", "\u0C86\u0CB0\u0CB5\u0CCD", "\u0C86\u0CB0\u0CB5\u0CCD \u0CB0\u0CBE\u0CB5\u0CCD", "\u0906\u0930\u0935", "\u0906\u0930\u0935 \u0930\u093E\u0935"])
      }),
      Object.freeze({
        id: "p2",
        name: "Rohan Sharma",
        jersey: 7,
        parentLang: "hi",
        aliases: Object.freeze(["rohan", "rohan sharma", "\u0CB0\u0CCB\u0CB9\u0CA8\u0CCD", "\u0CB0\u0CCB\u0CB9\u0CA8\u0CCD \u0CB6\u0CB0\u0CCD\u0CAE\u0CBE", "\u0930\u094B\u0939\u0928", "\u0930\u094B\u0939\u0928 \u0936\u0930\u094D\u092E\u093E"])
      }),
      Object.freeze({
        id: "p3",
        name: "Karthik Gowda",
        jersey: 4,
        parentLang: "kn",
        aliases: Object.freeze(["karthik", "kartik", "karthik gowda", "\u0C95\u0CBE\u0CB0\u0CCD\u0CA4\u0CBF\u0C95\u0CCD", "\u0C95\u0CBE\u0CB0\u0CCD\u0CA4\u0CBF\u0C95\u0CCD \u0C97\u0CCC\u0CA1", "\u0915\u093E\u0930\u094D\u0924\u093F\u0915", "\u0915\u093E\u0930\u094D\u0924\u093F\u0915 \u0917\u094C\u0921\u093C\u093E"])
      }),
      Object.freeze({
        id: "p4",
        name: "Arjun Nair",
        jersey: 10,
        parentLang: "en",
        aliases: Object.freeze(["arjun", "arjun nair", "\u0C85\u0CB0\u0CCD\u0C9C\u0CC1\u0CA8\u0CCD", "\u0C85\u0CB0\u0CCD\u0C9C\u0CC1\u0CA8\u0CCD \u0CA8\u0CBE\u0CAF\u0CB0\u0CCD", "\u0905\u0930\u094D\u091C\u0941\u0928", "\u0905\u0930\u094D\u091C\u0941\u0928 \u0928\u093E\u092F\u0930"])
      }),
      Object.freeze({
        id: "p5",
        name: "Dev Patel",
        jersey: 11,
        parentLang: "hi",
        aliases: Object.freeze(["dev", "dev patel", "\u0CA6\u0CC7\u0CB5\u0CCD", "\u0CA6\u0CC7\u0CB5\u0CCD \u0CAA\u0C9F\u0CC7\u0CB2\u0CCD", "\u0926\u0947\u0935", "\u0926\u0947\u0935 \u092A\u091F\u0947\u0932"])
      })
    ])
  });

  // src/clinical/questions.js
  var LANGUAGES = Object.freeze({
    en: Object.freeze({
      code: "en",
      label: "English",
      bcp47: "en-IN",
      ttsLanguage: "en-IN",
      transcriptionLanguage: "en-IN"
    }),
    hi: Object.freeze({
      code: "hi",
      label: "\u0939\u093F\u0928\u094D\u0926\u0940",
      bcp47: "hi-IN",
      ttsLanguage: "hi-IN",
      transcriptionLanguage: "hi-IN"
    }),
    kn: Object.freeze({
      code: "kn",
      label: "\u0C95\u0CA8\u0CCD\u0CA8\u0CA1",
      bcp47: "kn-IN",
      ttsLanguage: "kn-IN",
      transcriptionLanguage: "kn-IN"
    })
  });
  function normalizeLang(raw) {
    const s = String(raw || "en").toLowerCase();
    if (s.startsWith("kn")) return "kn";
    if (s.startsWith("hi")) return "hi";
    return "en";
  }
  var PARTS = Object.freeze([
    Object.freeze({ part: 1, en: "Danger signs", hi: "\u0916\u0924\u0930\u0947 \u0915\u0947 \u0938\u0902\u0915\u0947\u0924", kn: "\u0C85\u0CAA\u0CBE\u0CAF\u0CA6 \u0CB2\u0C95\u0CCD\u0CB7\u0CA3\u0C97\u0CB3\u0CC1" }),
    Object.freeze({ part: 2, en: "What the coach saw", hi: "\u0915\u094B\u091A \u0928\u0947 \u0915\u094D\u092F\u093E \u0926\u0947\u0916\u093E", kn: "\u0C95\u0CCB\u0C9A\u0CCD \u0C95\u0C82\u0CA1\u0CA6\u0CCD\u0CA6\u0CC1" }),
    Object.freeze({ part: 3, en: "Coach tells the line", hi: "\u0915\u094B\u091A \u092E\u0948\u091A \u0915\u0940 \u092C\u093E\u0924 \u092C\u0924\u093E\u090F", kn: "\u0C95\u0CCB\u0C9A\u0CCD \u0CAE\u0CBE\u0CB9\u0CBF\u0CA4\u0CBF" }),
    Object.freeze({ part: 4, en: "Questions about this match", hi: "\u0907\u0938 \u092E\u0948\u091A \u0915\u0947 \u0938\u0935\u093E\u0932", kn: "\u0C88 \u0CAA\u0C82\u0CA6\u0CCD\u0CAF\u0CA6 \u0CAA\u0CCD\u0CB0\u0CB6\u0CCD\u0CA8\u0CC6\u0C97\u0CB3\u0CC1" }),
    Object.freeze({ part: 5, en: "How the player feels", hi: "\u0916\u093F\u0932\u093E\u0921\u093C\u0940 \u0915\u094B \u0915\u0948\u0938\u093E \u0932\u0917 \u0930\u0939\u093E \u0939\u0948", kn: "\u0C86\u0C9F\u0C97\u0CBE\u0CB0\u0CA8\u0CBF\u0C97\u0CC6 \u0CB9\u0CC7\u0C97\u0CA8\u0CCD\u0CA8\u0CBF\u0CB8\u0CC1\u0CA4\u0CCD\u0CA4\u0CBF\u0CA6\u0CC6" })
  ]);
  var TOUCHLINE_QUESTIONS = Object.freeze([
    {
      id: "danger_signs",
      part: 1,
      speaker: "coach",
      type: "yes_no",
      category: "danger",
      source: "CDC HEADS UP \u2014 Danger Signs (public coach guidance)",
      shortLabel: { en: "Danger signs", hi: "\u0916\u0924\u0930\u0947 \u0915\u0947 \u0938\u0902\u0915\u0947\u0924", kn: "\u0C85\u0CAA\u0CBE\u0CAF\u0CA6 \u0CB2\u0C95\u0CCD\u0CB7\u0CA3\u0C97\u0CB3\u0CC1" },
      text: {
        en: "First, danger signs. Did the player have any of these: seizure, worsening headache, repeated vomiting, weakness or numbness, unusual behaviour, loss of consciousness, or cannot be woken? Say yes or no.",
        hi: "\u0938\u092C\u0938\u0947 \u092A\u0939\u0932\u0947, \u0916\u0924\u0930\u0947 \u0915\u0947 \u0938\u0902\u0915\u0947\u0924\u0964 \u0915\u094D\u092F\u093E \u0916\u093F\u0932\u093E\u0921\u093C\u0940 \u0915\u094B \u0907\u0928\u092E\u0947\u0902 \u0938\u0947 \u0915\u0941\u091B \u0939\u0941\u0906: \u0926\u094C\u0930\u093E, \u092C\u0922\u093C\u0924\u093E \u0938\u093F\u0930\u0926\u0930\u094D\u0926, \u092C\u093E\u0930-\u092C\u093E\u0930 \u0909\u0932\u094D\u091F\u0940, \u0915\u092E\u091C\u093C\u094B\u0930\u0940 \u092F\u093E \u0938\u0941\u0928\u094D\u0928\u092A\u0928, \u0905\u091C\u0940\u092C \u0935\u094D\u092F\u0935\u0939\u093E\u0930, \u092C\u0947\u0939\u094B\u0936\u0940, \u092F\u093E \u091C\u093E\u0917 \u0928 \u092A\u093E\u0928\u093E? \u0939\u093E\u0901 \u092F\u093E \u0928\u0939\u0940\u0902 \u092C\u094B\u0932\u0947\u0902\u0964",
        kn: "\u0CAE\u0CCA\u0CA6\u0CB2\u0CC1, \u0C85\u0CAA\u0CBE\u0CAF\u0CA6 \u0CB2\u0C95\u0CCD\u0CB7\u0CA3\u0C97\u0CB3\u0CC1. \u0C86\u0C9F\u0C97\u0CBE\u0CB0\u0CA8\u0CBF\u0C97\u0CC6 \u0C87\u0CB5\u0CC1\u0C97\u0CB3\u0CB2\u0CCD\u0CB2\u0CBF \u0CAF\u0CBE\u0CB5\u0CC1\u0CA6\u0CBE\u0CA6\u0CB0\u0CC2 \u0C87\u0CA6\u0CC6\u0CAF\u0CC7: \u0CAB\u0CBF\u0C9F\u0CCD\u0CB8\u0CCD/\u0CB8\u0CC6\u0CB3\u0CC6\u0CA4, \u0CB9\u0CC6\u0C9A\u0CCD\u0C9A\u0CBE\u0C97\u0CC1\u0CA4\u0CCD\u0CA4\u0CBF\u0CB0\u0CC1\u0CB5 \u0CA4\u0CB2\u0CC6\u0CA8\u0CCB\u0CB5\u0CC1, \u0CAE\u0CA4\u0CCD\u0CA4\u0CC6 \u0CAE\u0CA4\u0CCD\u0CA4\u0CC6 \u0CB5\u0CBE\u0C82\u0CA4\u0CBF, \u0CA6\u0CCC\u0CB0\u0CCD\u0CAC\u0CB2\u0CCD\u0CAF \u0C85\u0CA5\u0CB5\u0CBE \u0C9C\u0CCB\u0CAE\u0CC1, \u0CB5\u0CBF\u0C9A\u0CBF\u0CA4\u0CCD\u0CB0 \u0CB5\u0CB0\u0CCD\u0CA4\u0CA8\u0CC6, \u0CAA\u0CCD\u0CB0\u0C9C\u0CCD\u0C9E\u0CC6 \u0CA4\u0CAA\u0CCD\u0CAA\u0CBF\u0CB0\u0CC1\u0CB5\u0CC1\u0CA6\u0CC1, \u0C85\u0CA5\u0CB5\u0CBE \u0C8E\u0CAC\u0CCD\u0CAC\u0CBF\u0CB8\u0CBF\u0CA6\u0CB0\u0CC2 \u0C8F\u0CB3\u0CA6\u0CBF\u0CB0\u0CC1\u0CB5\u0CC1\u0CA6\u0CC1? \u0CB9\u0CCC\u0CA6\u0CC1 \u0C85\u0CA5\u0CB5\u0CBE \u0C87\u0CB2\u0CCD\u0CB2 \u0C8E\u0C82\u0CA6\u0CC1 \u0CB9\u0CC7\u0CB3\u0CBF."
      },
      retryText: {
        en: "I need a clear yes or no. Did you see seizure, worsening headache, repeated vomiting, weakness or numbness, unusual behaviour, passing out, or inability to wake?",
        hi: "\u092E\u0941\u091D\u0947 \u0938\u093E\u092B\u093C \u0939\u093E\u0901 \u092F\u093E \u0928\u0939\u0940\u0902 \u091A\u093E\u0939\u093F\u090F\u0964 \u0915\u094D\u092F\u093E \u0926\u094C\u0930\u093E, \u092C\u0922\u093C\u0924\u093E \u0938\u093F\u0930\u0926\u0930\u094D\u0926, \u092C\u093E\u0930-\u092C\u093E\u0930 \u0909\u0932\u094D\u091F\u0940, \u0915\u092E\u091C\u093C\u094B\u0930\u0940/\u0938\u0941\u0928\u094D\u0928\u092A\u0928, \u0905\u091C\u0940\u092C \u0935\u094D\u092F\u0935\u0939\u093E\u0930, \u092C\u0947\u0939\u094B\u0936\u0940, \u092F\u093E \u091C\u093E\u0917 \u0928 \u092A\u093E\u0928\u093E \u0926\u093F\u0916\u093E?",
        kn: "\u0CB8\u0CCD\u0CAA\u0CB7\u0CCD\u0C9F\u0CB5\u0CBE\u0C97\u0CBF \u0CB9\u0CCC\u0CA6\u0CC1 \u0C85\u0CA5\u0CB5\u0CBE \u0C87\u0CB2\u0CCD\u0CB2 \u0CB9\u0CC7\u0CB3\u0CBF. \u0CB8\u0CC6\u0CB3\u0CC6\u0CA4, \u0CB9\u0CC6\u0C9A\u0CCD\u0C9A\u0CC1\u0CB5 \u0CA4\u0CB2\u0CC6\u0CA8\u0CCB\u0CB5\u0CC1, \u0CAE\u0CA4\u0CCD\u0CA4\u0CC6 \u0CAE\u0CA4\u0CCD\u0CA4\u0CC6 \u0CB5\u0CBE\u0C82\u0CA4\u0CBF, \u0CA6\u0CCC\u0CB0\u0CCD\u0CAC\u0CB2\u0CCD\u0CAF/\u0C9C\u0CCB\u0CAE\u0CC1, \u0CB5\u0CBF\u0C9A\u0CBF\u0CA4\u0CCD\u0CB0 \u0CB5\u0CB0\u0CCD\u0CA4\u0CA8\u0CC6, \u0CAA\u0CCD\u0CB0\u0C9C\u0CCD\u0C9E\u0CC6 \u0CA4\u0CAA\u0CCD\u0CAA\u0CC1\u0CB5\u0CC1\u0CA6\u0CC1, \u0C85\u0CA5\u0CB5\u0CBE \u0C8F\u0CB3\u0CA6\u0CBF\u0CB0\u0CC1\u0CB5\u0CC1\u0CA6\u0CC1 \u0C87\u0CA6\u0CC6\u0CAF\u0CC7?"
      },
      chips: {
        en: [
          { label: "No, none", text: "No, none of those" },
          { label: "Yes \u2014 vomited", text: "Yes, repeated vomiting" },
          { label: "Messy / unsure", text: "Maybe, not really sure" }
        ],
        hi: [
          { label: "\u0928\u0939\u0940\u0902, \u0915\u0941\u091B \u0928\u0939\u0940\u0902", text: "\u0928\u0939\u0940\u0902, \u0907\u0928\u092E\u0947\u0902 \u0938\u0947 \u0915\u0941\u091B \u0928\u0939\u0940\u0902" },
          { label: "\u0939\u093E\u0901 \u2014 \u0909\u0932\u094D\u091F\u0940 \u0939\u0941\u0908", text: "\u0939\u093E\u0901, \u092C\u093E\u0930-\u092C\u093E\u0930 \u0909\u0932\u094D\u091F\u0940 \u0939\u0941\u0908" },
          { label: "\u0936\u093E\u092F\u0926 / \u092A\u0915\u094D\u0915\u093E \u0928\u0939\u0940\u0902", text: "\u0936\u093E\u092F\u0926, \u092A\u0924\u093E \u0928\u0939\u0940\u0902 \u092A\u0915\u094D\u0915\u093E" }
        ],
        kn: [
          { label: "\u0C87\u0CB2\u0CCD\u0CB2, \u0C8F\u0CA8\u0CC2 \u0C87\u0CB2\u0CCD\u0CB2", text: "\u0C87\u0CB2\u0CCD\u0CB2, \u0CAF\u0CBE\u0CB5\u0CC1\u0CA6\u0CC2 \u0C87\u0CB2\u0CCD\u0CB2" },
          { label: "\u0CB9\u0CCC\u0CA6\u0CC1 \u2014 \u0CB5\u0CBE\u0C82\u0CA4\u0CBF", text: "\u0CB9\u0CCC\u0CA6\u0CC1, \u0CAE\u0CA4\u0CCD\u0CA4\u0CC6 \u0CAE\u0CA4\u0CCD\u0CA4\u0CC6 \u0CB5\u0CBE\u0C82\u0CA4\u0CBF \u0C86\u0CAF\u0CBF\u0CA4\u0CC1" },
          { label: "\u0C97\u0CCA\u0CA4\u0CCD\u0CA4\u0CBF\u0CB2\u0CCD\u0CB2 / \u0C85\u0CA8\u0CCD\u0CB8\u0CC1\u0CA4\u0CCD\u0CA4\u0CC6", text: "\u0C87\u0CB0\u0CAC\u0CB9\u0CC1\u0CA6\u0CC1, \u0C96\u0C9A\u0CBF\u0CA4\u0CB5\u0CBE\u0C97\u0CBF \u0C97\u0CCA\u0CA4\u0CCD\u0CA4\u0CBF\u0CB2\u0CCD\u0CB2" }
        ]
      }
    },
    {
      id: "player_name",
      part: 2,
      speaker: "coach",
      type: "player_name",
      category: "meta",
      source: "Operational check identification (roster match)",
      shortLabel: { en: "Player name", hi: "\u0916\u093F\u0932\u093E\u0921\u093C\u0940 \u0915\u093E \u0928\u093E\u092E", kn: "\u0C86\u0C9F\u0C97\u0CBE\u0CB0\u0CA8 \u0CB9\u0CC6\u0CB8\u0CB0\u0CC1" },
      text: {
        en: "Which player took the knock? Say their name.",
        hi: "\u0915\u093F\u0938 \u0916\u093F\u0932\u093E\u0921\u093C\u0940 \u0915\u094B \u091A\u094B\u091F \u0932\u0917\u0940? \u0909\u0938\u0915\u093E \u0928\u093E\u092E \u092C\u0924\u093E\u090F\u0902\u0964",
        kn: "\u0CAF\u0CBE\u0CB5 \u0C86\u0C9F\u0C97\u0CBE\u0CB0\u0CA8\u0CBF\u0C97\u0CC6 \u0CA4\u0CB2\u0CC6\u0C97\u0CC6 \u0CAA\u0CC6\u0C9F\u0CCD\u0C9F\u0CBE\u0CAF\u0CBF\u0CA4\u0CC1? \u0CB9\u0CC6\u0CB8\u0CB0\u0CC1 \u0CB9\u0CC7\u0CB3\u0CBF."
      },
      retryText: {
        en: "Please say the player\u2019s first name again.",
        hi: "\u0915\u0943\u092A\u092F\u093E \u0916\u093F\u0932\u093E\u0921\u093C\u0940 \u0915\u093E \u0928\u093E\u092E \u0926\u094B\u092C\u093E\u0930\u093E \u092C\u0924\u093E\u090F\u0902\u0964",
        kn: "\u0CA6\u0CAF\u0CB5\u0CBF\u0C9F\u0CCD\u0C9F\u0CC1 \u0C86\u0C9F\u0C97\u0CBE\u0CB0\u0CA8 \u0CB9\u0CC6\u0CB8\u0CB0\u0CA8\u0CCD\u0CA8\u0CC1 \u0CAE\u0CA4\u0CCD\u0CA4\u0CC6 \u0CB9\u0CC7\u0CB3\u0CBF."
      },
      chips: {
        en: [
          { label: "Aarav (KN parent)", text: "Aarav Rao" },
          { label: "Rohan (HI parent)", text: "Rohan Sharma" },
          { label: "Arjun (EN parent)", text: "Arjun Nair" }
        ],
        hi: [
          { label: "\u0930\u094B\u0939\u0928 (HI)", text: "\u0930\u094B\u0939\u0928 \u0936\u0930\u094D\u092E\u093E" },
          { label: "\u0906\u0930\u0935 (KN)", text: "\u0906\u0930\u0935 \u0930\u093E\u0935" },
          { label: "\u0926\u0947\u0935 (HI)", text: "\u0926\u0947\u0935 \u092A\u091F\u0947\u0932" }
        ],
        kn: [
          { label: "\u0C86\u0CB0\u0CB5\u0CCD (KN)", text: "\u0C86\u0CB0\u0CB5\u0CCD \u0CB0\u0CBE\u0CB5\u0CCD" },
          { label: "\u0C95\u0CBE\u0CB0\u0CCD\u0CA4\u0CBF\u0C95\u0CCD (KN)", text: "\u0C95\u0CBE\u0CB0\u0CCD\u0CA4\u0CBF\u0C95\u0CCD \u0C97\u0CCC\u0CA1" },
          { label: "\u0CB0\u0CCB\u0CB9\u0CA8\u0CCD (HI)", text: "\u0CB0\u0CCB\u0CB9\u0CA8\u0CCD \u0CB6\u0CB0\u0CCD\u0CAE\u0CBE" }
        ]
      }
    },
    {
      id: "obs_lay_still",
      part: 2,
      speaker: "coach",
      type: "yes_no",
      category: "observed",
      source: "CDC HEADS UP \u2014 Signs Observed by Coaches",
      shortLabel: { en: "Lay still", hi: "\u091A\u0941\u092A\u091A\u093E\u092A \u0932\u0947\u091F\u093E \u0930\u0939\u093E", kn: "\u0C85\u0CB2\u0CC1\u0C97\u0CBE\u0CA1\u0CA6\u0CC6 \u0CAE\u0CB2\u0C97\u0CBF\u0CA6\u0CCD\u0CA6" },
      text: {
        en: "Did the player lie still on the ground after the knock, even briefly?",
        hi: "\u0915\u094D\u092F\u093E \u091F\u0915\u094D\u0915\u0930 \u0915\u0947 \u092C\u093E\u0926 \u0916\u093F\u0932\u093E\u0921\u093C\u0940 \u091C\u093C\u092E\u0940\u0928 \u092A\u0930 \u0925\u094B\u0921\u093C\u0940 \u0926\u0947\u0930 \u092D\u0940 \u091A\u0941\u092A\u091A\u093E\u092A \u092F\u093E \u092C\u093F\u0928\u093E \u0939\u093F\u0932\u0947 \u0932\u0947\u091F\u093E \u0930\u0939\u093E?",
        kn: "\u0CAA\u0CC6\u0C9F\u0CCD\u0C9F\u0CBE\u0CA6 \u0CA8\u0C82\u0CA4\u0CB0 \u0C86\u0C9F\u0C97\u0CBE\u0CB0 \u0CA8\u0CC6\u0CB2\u0CA6 \u0CAE\u0CC7\u0CB2\u0CC6 \u0CB8\u0CCD\u0CB5\u0CB2\u0CCD\u0CAA \u0CB9\u0CCA\u0CA4\u0CCD\u0CA4\u0CBE\u0CA6\u0CB0\u0CC2 \u0C85\u0CB2\u0CC1\u0C97\u0CBE\u0CA1\u0CA6\u0CC6 \u0CAE\u0CB2\u0C97\u0CBF\u0CA6\u0CCD\u0CA6\u0CA8\u0CBE?"
      },
      retryText: {
        en: "Please say yes or no: did they lie motionless on the ground?",
        hi: "\u0915\u0943\u092A\u092F\u093E \u0939\u093E\u0901 \u092F\u093E \u0928\u0939\u0940\u0902 \u092C\u094B\u0932\u0947\u0902: \u0915\u094D\u092F\u093E \u0935\u0939 \u092C\u093F\u0928\u093E \u0939\u093F\u0932\u0947 \u0932\u0947\u091F\u093E \u0930\u0939\u093E?",
        kn: "\u0CB9\u0CCC\u0CA6\u0CC1 \u0C85\u0CA5\u0CB5\u0CBE \u0C87\u0CB2\u0CCD\u0CB2 \u0CB9\u0CC7\u0CB3\u0CBF: \u0CA8\u0CC6\u0CB2\u0CA6 \u0CAE\u0CC7\u0CB2\u0CC6 \u0C85\u0CB2\u0CC1\u0C97\u0CBE\u0CA1\u0CA6\u0CC6 \u0CAE\u0CB2\u0C97\u0CBF\u0CA6\u0CCD\u0CA6\u0CA8\u0CBE?"
      },
      chips: {
        en: [
          { label: "No", text: "No, got right up" },
          { label: "Yes", text: "Yes, lay still briefly" },
          { label: "Unsure", text: "Maybe for a second, not sure" }
        ],
        hi: [
          { label: "\u0928\u0939\u0940\u0902", text: "\u0928\u0939\u0940\u0902, \u0924\u0941\u0930\u0902\u0924 \u0909\u0920 \u0917\u092F\u093E" },
          { label: "\u0939\u093E\u0901", text: "\u0939\u093E\u0901, \u0925\u094B\u0921\u093C\u0940 \u0926\u0947\u0930 \u0932\u0947\u091F\u093E \u0930\u0939\u093E" },
          { label: "\u092A\u0915\u094D\u0915\u093E \u0928\u0939\u0940\u0902", text: "\u0936\u093E\u092F\u0926, \u092A\u0915\u094D\u0915\u093E \u0928\u0939\u0940\u0902 \u0926\u0947\u0916\u093E" }
        ],
        kn: [
          { label: "\u0C87\u0CB2\u0CCD\u0CB2", text: "\u0C87\u0CB2\u0CCD\u0CB2, \u0CA4\u0C95\u0CCD\u0CB7\u0CA3 \u0C8E\u0CA6\u0CCD\u0CA6" },
          { label: "\u0CB9\u0CCC\u0CA6\u0CC1", text: "\u0CB9\u0CCC\u0CA6\u0CC1, \u0CB8\u0CCD\u0CB5\u0CB2\u0CCD\u0CAA \u0CB9\u0CCA\u0CA4\u0CCD\u0CA4\u0CC1 \u0CAE\u0CB2\u0C97\u0CBF\u0CA6\u0CCD\u0CA6" },
          { label: "\u0C96\u0C9A\u0CBF\u0CA4 \u0C87\u0CB2\u0CCD\u0CB2", text: "\u0CB8\u0CCD\u0CB5\u0CB2\u0CCD\u0CAA \u0C85\u0CA8\u0CCD\u0CB8\u0CC1\u0CA4\u0CCD\u0CA4\u0CC6, \u0C97\u0CCA\u0CA4\u0CCD\u0CA4\u0CBF\u0CB2\u0CCD\u0CB2" }
        ]
      }
    },
    {
      id: "obs_unsteady",
      part: 2,
      speaker: "coach",
      type: "yes_no",
      category: "observed",
      source: "CDC HEADS UP \u2014 Signs Observed by Coaches",
      shortLabel: { en: "Unsteady on feet", hi: "\u0932\u0921\u093C\u0916\u0921\u093C\u093E\u0928\u093E", kn: "\u0CA8\u0CA1\u0CC6\u0CAF\u0CB2\u0CC1 \u0CA4\u0CA4\u0CCD\u0CA4\u0CB0" },
      text: {
        en: "Was the player unsteady on their feet or off balance when getting up?",
        hi: "\u0915\u094D\u092F\u093E \u0909\u0920\u0924\u0947 \u0938\u092E\u092F \u0916\u093F\u0932\u093E\u0921\u093C\u0940 \u0915\u0947 \u092A\u0948\u0930 \u0932\u0921\u093C\u0916\u0921\u093C\u093E\u090F \u092F\u093E \u0938\u0902\u0924\u0941\u0932\u0928 \u092C\u093F\u0917\u0921\u093C\u093E?",
        kn: "\u0C8F\u0CB3\u0CC1\u0CB5\u0CBE\u0C97 \u0C86\u0C9F\u0C97\u0CBE\u0CB0\u0CA8 \u0C95\u0CBE\u0CB2\u0CC1 \u0CA4\u0CA4\u0CCD\u0CA4\u0CB0\u0CBF\u0CB8\u0CBF\u0CA4\u0CC7 \u0C85\u0CA5\u0CB5\u0CBE \u0CB8\u0CAE\u0CA4\u0CCB\u0CB2\u0CA8 \u0CA4\u0CAA\u0CCD\u0CAA\u0CBF\u0CA4\u0CC7?"
      },
      retryText: {
        en: "Please say yes or no: were they unsteady on their feet?",
        hi: "\u0915\u0943\u092A\u092F\u093E \u0939\u093E\u0901 \u092F\u093E \u0928\u0939\u0940\u0902 \u092C\u094B\u0932\u0947\u0902: \u0915\u094D\u092F\u093E \u092A\u0948\u0930 \u0932\u0921\u093C\u0916\u0921\u093C\u093E\u090F?",
        kn: "\u0CB9\u0CCC\u0CA6\u0CC1 \u0C85\u0CA5\u0CB5\u0CBE \u0C87\u0CB2\u0CCD\u0CB2 \u0CB9\u0CC7\u0CB3\u0CBF: \u0CA8\u0CA1\u0CC6\u0CAF\u0CC1\u0CB5\u0CBE\u0C97 \u0CA4\u0CA4\u0CCD\u0CA4\u0CB0\u0CBF\u0CB8\u0CBF\u0CA6\u0CA8\u0CBE?"
      },
      chips: {
        en: [
          { label: "No", text: "No, steady" },
          { label: "Yes", text: "Yes, stumbled a bit" },
          { label: "Unsure", text: "Sort of, not sure" }
        ],
        hi: [
          { label: "\u0928\u0939\u0940\u0902", text: "\u0928\u0939\u0940\u0902, \u0920\u0940\u0915 \u0938\u0947 \u0916\u0921\u093C\u093E \u0925\u093E" },
          { label: "\u0939\u093E\u0901", text: "\u0939\u093E\u0901, \u0925\u094B\u0921\u093C\u093E \u0932\u0921\u093C\u0916\u0921\u093C\u093E\u092F\u093E" },
          { label: "\u0936\u093E\u092F\u0926", text: "\u0936\u093E\u092F\u0926, \u0905\u091C\u0940\u092C \u0938\u093E \u0925\u093E" }
        ],
        kn: [
          { label: "\u0C87\u0CB2\u0CCD\u0CB2", text: "\u0C87\u0CB2\u0CCD\u0CB2, \u0CB8\u0CB0\u0CBF \u0C87\u0CA6\u0CCD\u0CA6" },
          { label: "\u0CB9\u0CCC\u0CA6\u0CC1", text: "\u0CB9\u0CCC\u0CA6\u0CC1, \u0CB8\u0CCD\u0CB5\u0CB2\u0CCD\u0CAA \u0CA4\u0CA4\u0CCD\u0CA4\u0CB0\u0CBF\u0CB8\u0CBF\u0CA6" },
          { label: "\u0C85\u0CA8\u0CCD\u0CB8\u0CC1\u0CA4\u0CCD\u0CA4\u0CC6", text: "\u0CB8\u0CCD\u0CB5\u0CB2\u0CCD\u0CAA \u0CA4\u0CA4\u0CCD\u0CA4\u0CB0\u0CBF\u0CB8\u0CBF\u0CA6 \u0CB9\u0CBE\u0C97\u0CC6 \u0C85\u0CA8\u0CCD\u0CB8\u0CC1\u0CA4\u0CCD\u0CA4\u0CC6" }
        ]
      }
    },
    {
      id: "obs_dazed",
      part: 2,
      speaker: "coach",
      type: "yes_no",
      category: "observed",
      source: "CDC HEADS UP \u2014 Signs Observed by Coaches",
      shortLabel: { en: "Dazed or blank look", hi: "\u0938\u0941\u0928\u094D\u0928 \u092F\u093E \u0916\u094B\u092F\u093E \u0939\u0941\u0906 \u091A\u0947\u0939\u0930\u093E", kn: "\u0C97\u0CCA\u0C82\u0CA6\u0CB2 / \u0C96\u0CBE\u0CB2\u0CBF \u0CA8\u0CCB\u0C9F" },
      text: {
        en: "Did the player look dazed, stunned, or have a blank look?",
        hi: "\u0915\u094D\u092F\u093E \u0916\u093F\u0932\u093E\u0921\u093C\u0940 \u0938\u0941\u0928\u094D\u0928, \u0938\u094D\u0924\u092C\u094D\u0927, \u092F\u093E \u0916\u094B\u092F\u093E-\u0916\u094B\u092F\u093E \u0926\u093F\u0916 \u0930\u0939\u093E \u0925\u093E?",
        kn: "\u0C86\u0C9F\u0C97\u0CBE\u0CB0 \u0CA6\u0CBF\u0C97\u0CCD\u0CAD\u0CCD\u0CB0\u0CAE\u0CC6\u0C97\u0CCA\u0C82\u0CA1\u0C82\u0CA4\u0CC6 \u0C85\u0CA5\u0CB5\u0CBE \u0C96\u0CBE\u0CB2\u0CBF \u0CA8\u0CCB\u0C9F\u0CA6\u0CBF\u0C82\u0CA6 \u0C95\u0CBE\u0CA3\u0CBF\u0CB8\u0CBF\u0CA6\u0CA8\u0CBE?"
      },
      retryText: {
        en: "Please say yes or no: did they look dazed or blank?",
        hi: "\u0915\u0943\u092A\u092F\u093E \u0939\u093E\u0901 \u092F\u093E \u0928\u0939\u0940\u0902 \u092C\u094B\u0932\u0947\u0902: \u0915\u094D\u092F\u093E \u091A\u0947\u0939\u0930\u093E \u0938\u0941\u0928\u094D\u0928 \u092F\u093E \u0916\u094B\u092F\u093E \u0939\u0941\u0906 \u0932\u0917\u093E?",
        kn: "\u0CB9\u0CCC\u0CA6\u0CC1 \u0C85\u0CA5\u0CB5\u0CBE \u0C87\u0CB2\u0CCD\u0CB2 \u0CB9\u0CC7\u0CB3\u0CBF: \u0C96\u0CBE\u0CB2\u0CBF \u0C85\u0CA5\u0CB5\u0CBE \u0C97\u0CCA\u0C82\u0CA6\u0CB2\u0CA6 \u0CA8\u0CCB\u0C9F \u0C87\u0CA4\u0CCD\u0CA4\u0CC7?"
      },
      chips: {
        en: [
          { label: "No", text: "No" },
          { label: "Yes", text: "Yes, looked blank" },
          { label: "Unsure", text: "Hard to tell, maybe" }
        ],
        hi: [
          { label: "\u0928\u0939\u0940\u0902", text: "\u0928\u0939\u0940\u0902" },
          { label: "\u0939\u093E\u0901", text: "\u0939\u093E\u0901, \u0916\u094B\u092F\u093E \u0939\u0941\u0906 \u0932\u0917\u093E" },
          { label: "\u092A\u0924\u093E \u0928\u0939\u0940\u0902", text: "\u092A\u0924\u093E \u0928\u0939\u0940\u0902, \u0936\u093E\u092F\u0926" }
        ],
        kn: [
          { label: "\u0C87\u0CB2\u0CCD\u0CB2", text: "\u0C87\u0CB2\u0CCD\u0CB2" },
          { label: "\u0CB9\u0CCC\u0CA6\u0CC1", text: "\u0CB9\u0CCC\u0CA6\u0CC1, \u0C96\u0CBE\u0CB2\u0CBF \u0CA8\u0CCB\u0C9F \u0C87\u0CA4\u0CCD\u0CA4\u0CC1" },
          { label: "\u0C97\u0CCA\u0CA4\u0CCD\u0CA4\u0CBF\u0CB2\u0CCD\u0CB2", text: "\u0CB9\u0CCC\u0CA6\u0CCB \u0C87\u0CB2\u0CCD\u0CB2\u0CB5\u0CCB \u0C97\u0CCA\u0CA4\u0CCD\u0CA4\u0CBF\u0CB2\u0CCD\u0CB2" }
        ]
      }
    },
    {
      id: "obs_held_head",
      part: 2,
      speaker: "coach",
      type: "yes_no",
      category: "observed",
      source: "CDC HEADS UP \u2014 Signs Observed by Coaches",
      shortLabel: { en: "Held their head", hi: "\u0938\u093F\u0930 \u092A\u0915\u0921\u093C\u0928\u093E", kn: "\u0CA4\u0CB2\u0CC6 \u0CB9\u0CBF\u0CA1\u0CBF\u0CA6\u0CC1\u0C95\u0CCA\u0C82\u0CA1\u0CBF\u0CA6\u0CCD\u0CA6\u0CC1" },
      text: {
        en: "Did the player hold or clutch their head after the knock?",
        hi: "\u0915\u094D\u092F\u093E \u091F\u0915\u094D\u0915\u0930 \u0915\u0947 \u092C\u093E\u0926 \u0916\u093F\u0932\u093E\u0921\u093C\u0940 \u0928\u0947 \u0905\u092A\u0928\u093E \u0938\u093F\u0930 \u092A\u0915\u0921\u093C \u0932\u093F\u092F\u093E \u0925\u093E?",
        kn: "\u0CAA\u0CC6\u0C9F\u0CCD\u0C9F\u0CBE\u0CA6 \u0CA8\u0C82\u0CA4\u0CB0 \u0C86\u0C9F\u0C97\u0CBE\u0CB0 \u0CA4\u0CA8\u0CCD\u0CA8 \u0CA4\u0CB2\u0CC6\u0CAF\u0CA8\u0CCD\u0CA8\u0CC1 \u0CB9\u0CBF\u0CA1\u0CBF\u0CA6\u0CC1\u0C95\u0CCA\u0C82\u0CA1\u0CA8\u0CBE?"
      },
      retryText: {
        en: "Please say yes or no: did they hold their head?",
        hi: "\u0915\u0943\u092A\u092F\u093E \u0939\u093E\u0901 \u092F\u093E \u0928\u0939\u0940\u0902 \u092C\u094B\u0932\u0947\u0902: \u0915\u094D\u092F\u093E \u0909\u0938\u0928\u0947 \u0938\u093F\u0930 \u092A\u0915\u0921\u093C\u093E?",
        kn: "\u0CB9\u0CCC\u0CA6\u0CC1 \u0C85\u0CA5\u0CB5\u0CBE \u0C87\u0CB2\u0CCD\u0CB2 \u0CB9\u0CC7\u0CB3\u0CBF: \u0CA4\u0CB2\u0CC6 \u0CB9\u0CBF\u0CA1\u0CBF\u0CA6\u0CC1\u0C95\u0CCA\u0C82\u0CA1\u0CA8\u0CBE?"
      },
      chips: {
        en: [
          { label: "No", text: "No" },
          { label: "Yes", text: "Yes, held his head" },
          { label: "Unsure", text: "Not sure" }
        ],
        hi: [
          { label: "\u0928\u0939\u0940\u0902", text: "\u0928\u0939\u0940\u0902" },
          { label: "\u0939\u093E\u0901", text: "\u0939\u093E\u0901, \u0938\u093F\u0930 \u092A\u0915\u0921\u093C\u093E \u0925\u093E" },
          { label: "\u092A\u0924\u093E \u0928\u0939\u0940\u0902", text: "\u092A\u0924\u093E \u0928\u0939\u0940\u0902" }
        ],
        kn: [
          { label: "\u0C87\u0CB2\u0CCD\u0CB2", text: "\u0C87\u0CB2\u0CCD\u0CB2" },
          { label: "\u0CB9\u0CCC\u0CA6\u0CC1", text: "\u0CB9\u0CCC\u0CA6\u0CC1, \u0CA4\u0CB2\u0CC6 \u0CB9\u0CBF\u0CA1\u0CBF\u0CA6\u0CC1\u0C95\u0CCA\u0C82\u0CA1" },
          { label: "\u0C97\u0CCA\u0CA4\u0CCD\u0CA4\u0CBF\u0CB2\u0CCD\u0CB2", text: "\u0CB8\u0CB0\u0CBF \u0C97\u0CCA\u0CA4\u0CCD\u0CA4\u0CBF\u0CB2\u0CCD\u0CB2" }
        ]
      }
    },
    {
      id: "coach_venue",
      part: 3,
      speaker: "coach",
      type: "coach_fact",
      category: "coach_fact",
      source: "Maddocks et al. (1995) \u2014 reference fact from coach",
      shortLabel: { en: "Coach: venue", hi: "\u0915\u094B\u091A: \u092E\u0948\u0926\u093E\u0928", kn: "\u0C95\u0CCB\u0C9A\u0CCD: \u0CAE\u0CC8\u0CA6\u0CBE\u0CA8" },
      text: {
        en: "Now coach, three quick match facts before you hand over the phone. Which ground or venue are you playing at today?",
        hi: "\u0905\u092C \u0915\u094B\u091A, \u092B\u093C\u094B\u0928 \u0916\u093F\u0932\u093E\u0921\u093C\u0940 \u0915\u094B \u0926\u0947\u0928\u0947 \u0938\u0947 \u092A\u0939\u0932\u0947 \u0924\u0940\u0928 \u091B\u094B\u091F\u0947 \u092E\u0948\u091A \u0924\u0925\u094D\u092F\u0964 \u0906\u091C \u0906\u092A \u0915\u093F\u0938 \u092E\u0948\u0926\u093E\u0928 \u092A\u0930 \u0916\u0947\u0932 \u0930\u0939\u0947 \u0939\u0948\u0902?",
        kn: "\u0C88\u0C97 \u0C95\u0CCB\u0C9A\u0CCD, \u0CAB\u0CCB\u0CA8\u0CCD \u0C86\u0C9F\u0C97\u0CBE\u0CB0\u0CA8\u0CBF\u0C97\u0CC6 \u0C95\u0CCA\u0CA1\u0CC1\u0CB5 \u0CAE\u0CCA\u0CA6\u0CB2\u0CC1 \u0CAE\u0CC2\u0CB0\u0CC1 \u0CB8\u0CA3\u0CCD\u0CA3 \u0CAE\u0CBE\u0CB9\u0CBF\u0CA4\u0CBF. \u0C87\u0C82\u0CA6\u0CC1 \u0CAF\u0CBE\u0CB5 \u0CAE\u0CC8\u0CA6\u0CBE\u0CA8\u0CA6\u0CB2\u0CCD\u0CB2\u0CBF \u0C86\u0CA1\u0CC1\u0CA4\u0CCD\u0CA4\u0CBF\u0CA6\u0CCD\u0CA6\u0CC0\u0CB0\u0CBF?"
      },
      retryText: {
        en: "Please say the name of today\u2019s ground or venue.",
        hi: "\u0915\u0943\u092A\u092F\u093E \u0906\u091C \u0915\u0947 \u092E\u0948\u0926\u093E\u0928 \u0915\u093E \u0928\u093E\u092E \u092C\u094B\u0932\u0947\u0902\u0964",
        kn: "\u0CA6\u0CAF\u0CB5\u0CBF\u0C9F\u0CCD\u0C9F\u0CC1 \u0C87\u0C82\u0CA6\u0CBF\u0CA8 \u0CAE\u0CC8\u0CA6\u0CBE\u0CA8\u0CA6 \u0CB9\u0CC6\u0CB8\u0CB0\u0CA8\u0CCD\u0CA8\u0CC1 \u0CB9\u0CC7\u0CB3\u0CBF."
      },
      chips: {
        en: [
          { label: "Koramangala Ground", text: "Koramangala Ground" },
          { label: "Indiranagar Field", text: "Indiranagar Field" }
        ],
        hi: [
          { label: "\u0915\u094B\u0930\u092E\u0902\u0917\u0932\u093E \u0917\u094D\u0930\u093E\u0909\u0902\u0921", text: "\u0915\u094B\u0930\u092E\u0902\u0917\u0932\u093E \u0917\u094D\u0930\u093E\u0909\u0902\u0921" },
          { label: "\u0907\u0902\u0926\u093F\u0930\u093E\u0928\u0917\u0930 \u092E\u0948\u0926\u093E\u0928", text: "\u0907\u0902\u0926\u093F\u0930\u093E\u0928\u0917\u0930 \u092E\u0948\u0926\u093E\u0928" }
        ],
        kn: [
          { label: "\u0C95\u0CCB\u0CB0\u0CAE\u0C82\u0C97\u0CB2 \u0CAE\u0CC8\u0CA6\u0CBE\u0CA8", text: "\u0C95\u0CCB\u0CB0\u0CAE\u0C82\u0C97\u0CB2 \u0CAE\u0CC8\u0CA6\u0CBE\u0CA8" },
          { label: "\u0C87\u0C82\u0CA6\u0CBF\u0CB0\u0CBE\u0CA8\u0C97\u0CB0 \u0C97\u0CCD\u0CB0\u0CCC\u0C82\u0CA1\u0CCD", text: "\u0C87\u0C82\u0CA6\u0CBF\u0CB0\u0CBE\u0CA8\u0C97\u0CB0 \u0C97\u0CCD\u0CB0\u0CCC\u0C82\u0CA1\u0CCD" }
        ]
      }
    },
    {
      id: "coach_half",
      part: 3,
      speaker: "coach",
      type: "coach_fact",
      category: "coach_fact",
      source: "Maddocks et al. (1995) \u2014 reference fact from coach",
      shortLabel: { en: "Coach: half", hi: "\u0915\u094B\u091A: \u0939\u093E\u092B\u093C", kn: "\u0C95\u0CCB\u0C9A\u0CCD: \u0C85\u0CB0\u0CCD\u0CA7 (Half)" },
      text: {
        en: "Which half of the match is it right now \u2014 first half or second half?",
        hi: "\u0905\u092D\u0940 \u092E\u0948\u091A \u0915\u093E \u0915\u094C\u0928-\u0938\u093E \u0939\u093E\u092B\u093C \u091A\u0932 \u0930\u0939\u093E \u0939\u0948 \u2014 \u092A\u0939\u0932\u093E \u092F\u093E \u0926\u0942\u0938\u0930\u093E?",
        kn: "\u0C88\u0C97 \u0CAA\u0C82\u0CA6\u0CCD\u0CAF\u0CA6 \u0CAF\u0CBE\u0CB5 \u0C85\u0CB0\u0CCD\u0CA7 \u0CA8\u0CA1\u0CC6\u0CAF\u0CC1\u0CA4\u0CCD\u0CA4\u0CBF\u0CA6\u0CC6 \u2014 \u0CAE\u0CCA\u0CA6\u0CB2 \u0C85\u0CB0\u0CCD\u0CA7\u0CA8\u0CBE \u0C85\u0CA5\u0CB5\u0CBE \u0C8E\u0CB0\u0CA1\u0CA8\u0CC7 \u0C85\u0CB0\u0CCD\u0CA7\u0CA8\u0CBE?"
      },
      retryText: {
        en: "Please say first half or second half.",
        hi: "\u0915\u0943\u092A\u092F\u093E \u092A\u0939\u0932\u093E \u0939\u093E\u092B\u093C \u092F\u093E \u0926\u0942\u0938\u0930\u093E \u0939\u093E\u092B\u093C \u092C\u094B\u0932\u0947\u0902\u0964",
        kn: "\u0CAE\u0CCA\u0CA6\u0CB2 \u0C85\u0CB0\u0CCD\u0CA7 \u0C85\u0CA5\u0CB5\u0CBE \u0C8E\u0CB0\u0CA1\u0CA8\u0CC7 \u0C85\u0CB0\u0CCD\u0CA7 \u0C8E\u0C82\u0CA6\u0CC1 \u0CB9\u0CC7\u0CB3\u0CBF."
      },
      chips: {
        en: [
          { label: "Second half", text: "Second half" },
          { label: "First half", text: "First half" }
        ],
        hi: [
          { label: "\u0926\u0942\u0938\u0930\u093E \u0939\u093E\u092B\u093C", text: "\u0926\u0942\u0938\u0930\u093E \u0939\u093E\u092B\u093C" },
          { label: "\u092A\u0939\u0932\u093E \u0939\u093E\u092B\u093C", text: "\u092A\u0939\u0932\u093E \u0939\u093E\u092B\u093C" }
        ],
        kn: [
          { label: "\u0C8E\u0CB0\u0CA1\u0CA8\u0CC7 \u0C85\u0CB0\u0CCD\u0CA7", text: "\u0C8E\u0CB0\u0CA1\u0CA8\u0CC7 \u0C85\u0CB0\u0CCD\u0CA7" },
          { label: "\u0CAE\u0CCA\u0CA6\u0CB2 \u0C85\u0CB0\u0CCD\u0CA7", text: "\u0CAE\u0CCA\u0CA6\u0CB2 \u0C85\u0CB0\u0CCD\u0CA7" }
        ]
      }
    },
    {
      id: "coach_last_scorer",
      part: 3,
      speaker: "coach",
      type: "coach_fact",
      category: "coach_fact",
      source: "Maddocks et al. (1995) \u2014 reference fact from coach",
      shortLabel: { en: "Coach: last scorer", hi: "\u0915\u094B\u091A: \u0906\u0916\u093C\u093F\u0930\u0940 \u0917\u094B\u0932", kn: "\u0C95\u0CCB\u0C9A\u0CCD: \u0C95\u0CCA\u0CA8\u0CC6\u0CAF \u0C97\u0CCB\u0CB2\u0CC1" },
      text: {
        en: 'Who scored the last goal in this match? Say "no goals" if it is nil-nil. After this answer, hand the phone to the player.',
        hi: '\u0907\u0938 \u092E\u0948\u091A \u092E\u0947\u0902 \u0906\u0916\u093C\u093F\u0930\u0940 \u0917\u094B\u0932 \u0915\u093F\u0938\u0928\u0947 \u0915\u093F\u092F\u093E? \u0915\u094B\u0908 \u0917\u094B\u0932 \u0928 \u0939\u0941\u0906 \u0939\u094B \u0924\u094B "\u0915\u094B\u0908 \u0917\u094B\u0932 \u0928\u0939\u0940\u0902" \u092C\u094B\u0932\u0947\u0902\u0964 \u0907\u0938\u0915\u0947 \u092C\u093E\u0926 \u092B\u093C\u094B\u0928 \u0916\u093F\u0932\u093E\u0921\u093C\u0940 \u0915\u094B \u0926\u0947 \u0926\u0947\u0902\u0964',
        kn: '\u0C88 \u0CAA\u0C82\u0CA6\u0CCD\u0CAF\u0CA6\u0CB2\u0CCD\u0CB2\u0CBF \u0C95\u0CCA\u0CA8\u0CC6\u0CAF \u0C97\u0CCB\u0CB2\u0CC1 \u0CAF\u0CBE\u0CB0\u0CC1 \u0CB9\u0CCA\u0CA1\u0CC6\u0CA6\u0CB0\u0CC1? \u0C97\u0CCB\u0CB2\u0CC1 \u0C86\u0C97\u0CBF\u0CB2\u0CCD\u0CB2\u0CA6\u0CBF\u0CA6\u0CCD\u0CA6\u0CB0\u0CC6 "\u0C97\u0CCB\u0CB2\u0CC1 \u0C87\u0CB2\u0CCD\u0CB2" \u0C8E\u0C82\u0CA6\u0CC1 \u0CB9\u0CC7\u0CB3\u0CBF. \u0C87\u0CA6\u0CBE\u0CA6 \u0CA8\u0C82\u0CA4\u0CB0 \u0CAB\u0CCB\u0CA8\u0CA8\u0CCD\u0CA8\u0CC1 \u0C86\u0C9F\u0C97\u0CBE\u0CB0\u0CA8\u0CBF\u0C97\u0CC6 \u0C95\u0CCA\u0CA1\u0CBF.'
      },
      retryText: {
        en: "Say the name of the last goal scorer, or say no goals yet.",
        hi: '\u0906\u0916\u093C\u093F\u0930\u0940 \u0917\u094B\u0932 \u0915\u0930\u0928\u0947 \u0935\u093E\u0932\u0947 \u0915\u093E \u0928\u093E\u092E \u092C\u094B\u0932\u0947\u0902, \u092F\u093E "\u0915\u094B\u0908 \u0917\u094B\u0932 \u0928\u0939\u0940\u0902" \u0915\u0939\u0947\u0902\u0964',
        kn: '\u0C95\u0CCA\u0CA8\u0CC6\u0CAF \u0C97\u0CCB\u0CB2\u0CC1 \u0CB9\u0CCA\u0CA1\u0CC6\u0CA6\u0CB5\u0CB0 \u0CB9\u0CC6\u0CB8\u0CB0\u0CC1 \u0C85\u0CA5\u0CB5\u0CBE "\u0C97\u0CCB\u0CB2\u0CC1 \u0C87\u0CB2\u0CCD\u0CB2" \u0C8E\u0C82\u0CA6\u0CC1 \u0CB9\u0CC7\u0CB3\u0CBF.'
      },
      chips: {
        en: [
          { label: "Rohan", text: "Rohan" },
          { label: "No goals yet", text: "No goals yet" }
        ],
        hi: [
          { label: "\u0930\u094B\u0939\u0928", text: "\u0930\u094B\u0939\u0928" },
          { label: "\u0915\u094B\u0908 \u0917\u094B\u0932 \u0928\u0939\u0940\u0902", text: "\u0915\u094B\u0908 \u0917\u094B\u0932 \u0928\u0939\u0940\u0902" }
        ],
        kn: [
          { label: "\u0CB0\u0CCB\u0CB9\u0CA8\u0CCD", text: "\u0CB0\u0CCB\u0CB9\u0CA8\u0CCD" },
          { label: "\u0C97\u0CCB\u0CB2\u0CC1 \u0C87\u0CB2\u0CCD\u0CB2", text: "\u0C97\u0CCB\u0CB2\u0CC1 \u0C87\u0CB2\u0CCD\u0CB2" }
        ]
      }
    },
    {
      id: "orient_venue",
      part: 4,
      speaker: "player",
      type: "orientation",
      category: "orientation",
      source: "Maddocks et al. (1995) \u2014 Q1 venue",
      shortLabel: { en: "Venue", hi: "\u092E\u0948\u0926\u093E\u0928", kn: "\u0CAE\u0CC8\u0CA6\u0CBE\u0CA8" },
      text: {
        en: "Hello. Now hand the phone to the player. Player, which ground are we at today?",
        hi: "\u0928\u092E\u0938\u094D\u0924\u0947\u0964 \u0905\u092C \u092B\u093C\u094B\u0928 \u0916\u093F\u0932\u093E\u0921\u093C\u0940 \u0915\u094B \u0926\u0947\u0902\u0964 \u092C\u0924\u093E\u0913, \u0906\u091C \u0939\u092E \u0915\u093F\u0938 \u092E\u0948\u0926\u093E\u0928 \u092A\u0930 \u0916\u0947\u0932 \u0930\u0939\u0947 \u0939\u0948\u0902?",
        kn: "\u0CA8\u0CAE\u0CB8\u0CCD\u0C95\u0CBE\u0CB0. \u0C88\u0C97 \u0CAB\u0CCB\u0CA8\u0CCD \u0C86\u0C9F\u0C97\u0CBE\u0CB0\u0CA8\u0CBF\u0C97\u0CC6 \u0C95\u0CCA\u0CA1\u0CBF. \u0CB9\u0CC7\u0CB3\u0CC1, \u0C87\u0C82\u0CA6\u0CC1 \u0CA8\u0CBE\u0CB5\u0CC1 \u0CAF\u0CBE\u0CB5 \u0CAE\u0CC8\u0CA6\u0CBE\u0CA8\u0CA6\u0CB2\u0CCD\u0CB2\u0CBF \u0C86\u0CA1\u0CC1\u0CA4\u0CCD\u0CA4\u0CBF\u0CA6\u0CCD\u0CA6\u0CC7\u0CB5\u0CC6?"
      },
      retryText: {
        en: "Which ground or venue are we playing at today?",
        hi: "\u0906\u091C \u0939\u092E \u0915\u093F\u0938 \u092E\u0948\u0926\u093E\u0928 \u092E\u0947\u0902 \u0916\u0947\u0932 \u0930\u0939\u0947 \u0939\u0948\u0902?",
        kn: "\u0C87\u0C82\u0CA6\u0CC1 \u0CA8\u0CBE\u0CB5\u0CC1 \u0CAF\u0CBE\u0CB5 \u0CAE\u0CC8\u0CA6\u0CBE\u0CA8\u0CA6\u0CB2\u0CCD\u0CB2\u0CBF \u0C86\u0CA1\u0CC1\u0CA4\u0CCD\u0CA4\u0CBF\u0CA6\u0CCD\u0CA6\u0CC7\u0CB5\u0CC6?"
      },
      chips: {
        en: [
          { label: "Koramangala", text: "Koramangala Ground" },
          { label: "Wrong ground", text: "Whitefield Park" },
          { label: "Don't know", text: "I don't know" }
        ],
        hi: [
          { label: "\u0915\u094B\u0930\u092E\u0902\u0917\u0932\u093E", text: "\u0915\u094B\u0930\u092E\u0902\u0917\u0932\u093E \u092E\u0947\u0902" },
          { label: "\u0917\u093C\u0932\u0924 \u092E\u0948\u0926\u093E\u0928", text: "\u0935\u094D\u0939\u093E\u0907\u091F\u092B\u0940\u0932\u094D\u0921 \u092A\u093E\u0930\u094D\u0915" },
          { label: "\u092A\u0924\u093E \u0928\u0939\u0940\u0902", text: "\u092E\u0941\u091D\u0947 \u092A\u0924\u093E \u0928\u0939\u0940\u0902" }
        ],
        kn: [
          { label: "\u0C95\u0CCB\u0CB0\u0CAE\u0C82\u0C97\u0CB2\u0CA6\u0CB2\u0CCD\u0CB2\u0CBF", text: "\u0C95\u0CCB\u0CB0\u0CAE\u0C82\u0C97\u0CB2\u0CA6\u0CB2\u0CCD\u0CB2\u0CBF" },
          { label: "\u0CA4\u0CAA\u0CCD\u0CAA\u0CC1 \u0CAE\u0CC8\u0CA6\u0CBE\u0CA8", text: "\u0CB5\u0CC8\u0C9F\u0CCD\u200C\u0CAB\u0CC0\u0CB2\u0CCD\u0CA1\u0CCD \u0CAA\u0CBE\u0CB0\u0CCD\u0C95\u0CCD" },
          { label: "\u0C97\u0CCA\u0CA4\u0CCD\u0CA4\u0CBF\u0CB2\u0CCD\u0CB2", text: "\u0CA8\u0CA8\u0C97\u0CC6 \u0C97\u0CCA\u0CA4\u0CCD\u0CA4\u0CBF\u0CB2\u0CCD\u0CB2" }
        ]
      }
    },
    {
      id: "orient_half",
      part: 4,
      speaker: "player",
      type: "orientation",
      category: "orientation",
      source: "Maddocks et al. (1995) \u2014 Q2 half",
      shortLabel: { en: "Which half", hi: "\u0915\u094C\u0928-\u0938\u093E \u0939\u093E\u092B\u093C", kn: "\u0CAF\u0CBE\u0CB5 \u0C85\u0CB0\u0CCD\u0CA7" },
      text: {
        en: "Which half of the match is it right now?",
        hi: "\u0905\u092D\u0940 \u092E\u0948\u091A \u0915\u093E \u0915\u094C\u0928-\u0938\u093E \u0939\u093E\u092B\u093C \u091A\u0932 \u0930\u0939\u093E \u0939\u0948?",
        kn: "\u0C88\u0C97 \u0CAA\u0C82\u0CA6\u0CCD\u0CAF\u0CA6 \u0CAF\u0CBE\u0CB5 \u0C85\u0CB0\u0CCD\u0CA7 \u0CA8\u0CA1\u0CC6\u0CAF\u0CC1\u0CA4\u0CCD\u0CA4\u0CBF\u0CA6\u0CC6?"
      },
      retryText: {
        en: "Is it the first half or the second half right now?",
        hi: "\u0905\u092D\u0940 \u092A\u0939\u0932\u093E \u0939\u093E\u092B\u093C \u0939\u0948 \u092F\u093E \u0926\u0942\u0938\u0930\u093E \u0939\u093E\u092B\u093C?",
        kn: "\u0C88\u0C97 \u0CAE\u0CCA\u0CA6\u0CB2 \u0C85\u0CB0\u0CCD\u0CA7\u0CA8\u0CBE \u0C85\u0CA5\u0CB5\u0CBE \u0C8E\u0CB0\u0CA1\u0CA8\u0CC7 \u0C85\u0CB0\u0CCD\u0CA7\u0CA8\u0CBE?"
      },
      chips: {
        en: [
          { label: "Second half", text: "Second half" },
          { label: "First half (wrong)", text: "First half" },
          { label: "Don't know", text: "I don't remember" }
        ],
        hi: [
          { label: "\u0926\u0942\u0938\u0930\u093E \u0939\u093E\u092B\u093C", text: "\u0926\u0942\u0938\u0930\u093E \u0939\u093E\u092B\u093C" },
          { label: "\u092A\u0939\u0932\u093E \u0939\u093E\u092B\u093C (\u0917\u093C\u0932\u0924)", text: "\u092A\u0939\u0932\u093E \u0939\u093E\u092B\u093C" },
          { label: "\u092F\u093E\u0926 \u0928\u0939\u0940\u0902", text: "\u092F\u093E\u0926 \u0928\u0939\u0940\u0902" }
        ],
        kn: [
          { label: "\u0C8E\u0CB0\u0CA1\u0CA8\u0CC7 \u0C85\u0CB0\u0CCD\u0CA7", text: "\u0C8E\u0CB0\u0CA1\u0CA8\u0CC7 \u0C85\u0CB0\u0CCD\u0CA7" },
          { label: "\u0CAE\u0CCA\u0CA6\u0CB2 \u0C85\u0CB0\u0CCD\u0CA7 (\u0CA4\u0CAA\u0CCD\u0CAA\u0CC1)", text: "\u0CAE\u0CCA\u0CA6\u0CB2 \u0C85\u0CB0\u0CCD\u0CA7" },
          { label: "\u0CA8\u0CC6\u0CA8\u0CAA\u0CBF\u0CB2\u0CCD\u0CB2", text: "\u0C97\u0CCA\u0CA4\u0CCD\u0CA4\u0CBF\u0CB2\u0CCD\u0CB2, \u0CA8\u0CC6\u0CA8\u0CAA\u0CBF\u0CB2\u0CCD\u0CB2" }
        ]
      }
    },
    {
      id: "orient_last_scorer",
      part: 4,
      speaker: "player",
      type: "orientation",
      category: "orientation",
      source: "Maddocks et al. (1995) \u2014 Q3 last scorer",
      shortLabel: { en: "Last scorer", hi: "\u0906\u0916\u093C\u093F\u0930\u0940 \u0917\u094B\u0932", kn: "\u0C95\u0CCA\u0CA8\u0CC6\u0CAF \u0C97\u0CCB\u0CB2\u0CC1" },
      text: {
        en: "Who scored the last goal in this match?",
        hi: "\u0907\u0938 \u092E\u0948\u091A \u092E\u0947\u0902 \u0906\u0916\u093C\u093F\u0930\u0940 \u0917\u094B\u0932 \u0915\u093F\u0938\u0928\u0947 \u0915\u093F\u092F\u093E?",
        kn: "\u0C88 \u0CAA\u0C82\u0CA6\u0CCD\u0CAF\u0CA6\u0CB2\u0CCD\u0CB2\u0CBF \u0C95\u0CCA\u0CA8\u0CC6\u0CAF \u0C97\u0CCB\u0CB2\u0CC1 \u0CAF\u0CBE\u0CB0\u0CC1 \u0CB9\u0CCA\u0CA1\u0CC6\u0CA6\u0CB0\u0CC1?"
      },
      retryText: {
        en: "Who scored last today, or were there no goals?",
        hi: "\u0906\u091C \u0906\u0916\u093C\u093F\u0930\u0940 \u0917\u094B\u0932 \u0915\u093F\u0938\u0928\u0947 \u0915\u093F\u092F\u093E, \u092F\u093E \u0915\u094B\u0908 \u0917\u094B\u0932 \u0928\u0939\u0940\u0902 \u0939\u0941\u0906?",
        kn: "\u0C87\u0C82\u0CA6\u0CC1 \u0C95\u0CCA\u0CA8\u0CC6\u0CAF \u0C97\u0CCB\u0CB2\u0CC1 \u0CAF\u0CBE\u0CB0\u0CC1 \u0CB9\u0CCA\u0CA1\u0CC6\u0CA6\u0CB0\u0CC1, \u0C85\u0CA5\u0CB5\u0CBE \u0C97\u0CCB\u0CB2\u0CC1 \u0C86\u0C97\u0CBF\u0CB2\u0CCD\u0CB2\u0CB5\u0CBE?"
      },
      chips: {
        en: [
          { label: "Rohan", text: "Rohan scored" },
          { label: "Wrong player", text: "Vikram scored" },
          { label: "Don't know", text: "Don't know" }
        ],
        hi: [
          { label: "\u0930\u094B\u0939\u0928 \u0928\u0947", text: "\u0930\u094B\u0939\u0928 \u0928\u0947 \u0915\u093F\u092F\u093E" },
          { label: "\u0917\u093C\u0932\u0924 \u0928\u093E\u092E", text: "\u0935\u093F\u0915\u094D\u0930\u092E \u0928\u0947 \u0915\u093F\u092F\u093E" },
          { label: "\u092A\u0924\u093E \u0928\u0939\u0940\u0902", text: "\u092A\u0924\u093E \u0928\u0939\u0940\u0902" }
        ],
        kn: [
          { label: "\u0CB0\u0CCB\u0CB9\u0CA8\u0CCD \u0CB9\u0CCA\u0CA1\u0CC6\u0CA6", text: "\u0CB0\u0CCB\u0CB9\u0CA8\u0CCD \u0CB9\u0CCA\u0CA1\u0CC6\u0CA6" },
          { label: "\u0CA4\u0CAA\u0CCD\u0CAA\u0CC1 \u0CB9\u0CC6\u0CB8\u0CB0\u0CC1", text: "\u0CB5\u0CBF\u0C95\u0CCD\u0CB0\u0CAE\u0CCD \u0CB9\u0CCA\u0CA1\u0CC6\u0CA6" },
          { label: "\u0C97\u0CCA\u0CA4\u0CCD\u0CA4\u0CBF\u0CB2\u0CCD\u0CB2", text: "\u0C97\u0CCA\u0CA4\u0CCD\u0CA4\u0CBF\u0CB2\u0CCD\u0CB2" }
        ]
      }
    },
    {
      id: "orient_last_opponent",
      part: 4,
      speaker: "player",
      type: "orientation",
      category: "orientation",
      source: "Maddocks et al. (1995) \u2014 Q4 previous opponent",
      shortLabel: { en: "Last opponent", hi: "\u092A\u093F\u091B\u0932\u0940 \u091F\u0940\u092E", kn: "\u0C95\u0CB3\u0CC6\u0CA6 \u0CB5\u0CBE\u0CB0\u0CA6 \u0C8E\u0CA6\u0CC1\u0CB0\u0CBE\u0CB3\u0CBF" },
      text: {
        en: "Which team did you play against last week?",
        hi: "\u092A\u093F\u091B\u0932\u0947 \u0939\u092B\u093C\u094D\u0924\u0947 \u0924\u0941\u092E \u0915\u093F\u0938 \u091F\u0940\u092E \u0915\u0947 \u0916\u093C\u093F\u0932\u093E\u092B\u093C \u0916\u0947\u0932\u0947 \u0925\u0947?",
        kn: "\u0C95\u0CB3\u0CC6\u0CA6 \u0CB5\u0CBE\u0CB0 \u0CA8\u0CC0\u0CB5\u0CC1 \u0CAF\u0CBE\u0CB5 \u0CA4\u0C82\u0CA1\u0CA6 \u0CB5\u0CBF\u0CB0\u0CC1\u0CA6\u0CCD\u0CA7 \u0C86\u0CA1\u0CBF\u0CA6\u0CBF\u0CB0\u0CBF?"
      },
      retryText: {
        en: "What was the name of the team you played last week?",
        hi: "\u092A\u093F\u091B\u0932\u0947 \u0939\u092B\u093C\u094D\u0924\u0947 \u0935\u093E\u0932\u0940 \u091F\u0940\u092E \u0915\u093E \u0928\u093E\u092E \u0915\u094D\u092F\u093E \u0925\u093E?",
        kn: "\u0C95\u0CB3\u0CC6\u0CA6 \u0CB5\u0CBE\u0CB0 \u0C86\u0CA1\u0CBF\u0CA6 \u0CA4\u0C82\u0CA1\u0CA6 \u0CB9\u0CC6\u0CB8\u0CB0\u0CC1 \u0C8F\u0CA8\u0CC1?"
      },
      chips: {
        en: [
          { label: "Jayanagar FC", text: "Jayanagar FC" },
          { label: "Wrong team", text: "Malleshwaram United" },
          { label: "Don't know", text: "Forgot" }
        ],
        hi: [
          { label: "\u091C\u092F\u0928\u0917\u0930", text: "\u091C\u092F\u0928\u0917\u0930 \u090F\u092B\u0938\u0940" },
          { label: "\u0917\u093C\u0932\u0924 \u091F\u0940\u092E", text: "\u092E\u0932\u094D\u0932\u0947\u0936\u094D\u0935\u0930\u092E \u092F\u0942\u0928\u093E\u0907\u091F\u0947\u0921" },
          { label: "\u092D\u0942\u0932 \u0917\u092F\u093E", text: "\u092F\u093E\u0926 \u0928\u0939\u0940\u0902" }
        ],
        kn: [
          { label: "\u0C9C\u0CAF\u0CA8\u0C97\u0CB0", text: "\u0C9C\u0CAF\u0CA8\u0C97\u0CB0" },
          { label: "\u0CA4\u0CAA\u0CCD\u0CAA\u0CC1 \u0CA4\u0C82\u0CA1", text: "\u0CAE\u0CB2\u0CCD\u0CB2\u0CC7\u0CB6\u0CCD\u0CB5\u0CB0\u0C82 \u0CAF\u0CC1\u0CA8\u0CC8\u0C9F\u0CC6\u0CA1\u0CCD" },
          { label: "\u0C97\u0CCA\u0CA4\u0CCD\u0CA4\u0CBF\u0CB2\u0CCD\u0CB2", text: "\u0CA8\u0CC6\u0CA8\u0CAA\u0CBF\u0CB2\u0CCD\u0CB2" }
        ]
      }
    },
    {
      id: "orient_last_win",
      part: 4,
      speaker: "player",
      type: "orientation",
      category: "orientation",
      source: "Maddocks et al. (1995) \u2014 Q5 result last week",
      shortLabel: { en: "Won last week", hi: "\u092A\u093F\u091B\u0932\u0947 \u092E\u0948\u091A \u0915\u093E \u0928\u0924\u0940\u091C\u093E", kn: "\u0C95\u0CB3\u0CC6\u0CA6 \u0CAA\u0C82\u0CA6\u0CCD\u0CAF\u0CA6 \u0CAB\u0CB2\u0CBF\u0CA4\u0CBE\u0C82\u0CB6" },
      text: {
        en: "Did your team win last week\u2019s game?",
        hi: "\u0915\u094D\u092F\u093E \u0924\u0941\u092E\u094D\u0939\u093E\u0930\u0940 \u091F\u0940\u092E \u092A\u093F\u091B\u0932\u093E \u092E\u0948\u091A \u091C\u0940\u0924\u0940 \u0925\u0940?",
        kn: "\u0C95\u0CB3\u0CC6\u0CA6 \u0CB5\u0CBE\u0CB0\u0CA6 \u0CAA\u0C82\u0CA6\u0CCD\u0CAF\u0CB5\u0CA8\u0CCD\u0CA8\u0CC1 \u0CA8\u0CBF\u0CAE\u0CCD\u0CAE \u0CA4\u0C82\u0CA1 \u0C97\u0CC6\u0CA6\u0CCD\u0CA6\u0CBF\u0CA4\u0CCD\u0CA4\u0CC7?"
      },
      retryText: {
        en: "Please say yes if you won last week, or no if you lost or drew.",
        hi: "\u092A\u093F\u091B\u0932\u093E \u092E\u0948\u091A \u091C\u0940\u0924\u0947 \u0925\u0947 \u0924\u094B \u0939\u093E\u0901 \u092C\u094B\u0932\u094B, \u0928\u0939\u0940\u0902 \u0924\u094B \u0928\u0939\u0940\u0902\u0964",
        kn: "\u0C95\u0CB3\u0CC6\u0CA6 \u0CB5\u0CBE\u0CB0 \u0C97\u0CC6\u0CA6\u0CCD\u0CA6\u0CBF\u0CA6\u0CCD\u0CA6\u0CB0\u0CC6 \u0CB9\u0CCC\u0CA6\u0CC1, \u0C87\u0CB2\u0CCD\u0CB2\u0CA6\u0CBF\u0CA6\u0CCD\u0CA6\u0CB0\u0CC6 \u0C87\u0CB2\u0CCD\u0CB2 \u0C8E\u0C82\u0CA6\u0CC1 \u0CB9\u0CC7\u0CB3\u0CBF."
      },
      chips: {
        en: [
          { label: "Yes, we won", text: "Yes, we won" },
          { label: "No, we lost", text: "No, we lost" },
          { label: "Don't know", text: "Can't remember" }
        ],
        hi: [
          { label: "\u0939\u093E\u0901, \u091C\u0940\u0924\u0947 \u0925\u0947", text: "\u0939\u093E\u0901, \u091C\u0940\u0924\u0947 \u0925\u0947" },
          { label: "\u0928\u0939\u0940\u0902, \u0939\u093E\u0930\u0947 \u0925\u0947", text: "\u0928\u0939\u0940\u0902, \u0939\u093E\u0930\u0947 \u0925\u0947" },
          { label: "\u092F\u093E\u0926 \u0928\u0939\u0940\u0902", text: "\u092E\u0941\u091D\u0947 \u092F\u093E\u0926 \u0928\u0939\u0940\u0902" }
        ],
        kn: [
          { label: "\u0CB9\u0CCC\u0CA6\u0CC1, \u0C97\u0CC6\u0CA6\u0CCD\u0CA6\u0CC6\u0CB5\u0CC1", text: "\u0CB9\u0CCC\u0CA6\u0CC1, \u0C97\u0CC6\u0CA6\u0CCD\u0CA6\u0CC6\u0CB5\u0CC1" },
          { label: "\u0C87\u0CB2\u0CCD\u0CB2, \u0CB8\u0CCB\u0CA4\u0CC6\u0CB5\u0CC1", text: "\u0C87\u0CB2\u0CCD\u0CB2, \u0CB8\u0CCB\u0CA4\u0CC6\u0CB5\u0CC1" },
          { label: "\u0CA8\u0CC6\u0CA8\u0CAA\u0CBF\u0CB2\u0CCD\u0CB2", text: "\u0CA8\u0CC6\u0CA8\u0CAA\u0CBF\u0CB2\u0CCD\u0CB2" }
        ]
      }
    },
    {
      id: "sym_headache",
      part: 5,
      speaker: "player",
      type: "yes_no",
      category: "symptom",
      source: "CDC HEADS UP \u2014 Concussion Symptoms (player reported)",
      shortLabel: { en: "Headache", hi: "\u0938\u093F\u0930\u0926\u0930\u094D\u0926", kn: "\u0CA4\u0CB2\u0CC6\u0CA8\u0CCB\u0CB5\u0CC1" },
      text: {
        en: "Now six quick questions about how you feel. Do you have a headache or pressure in your head?",
        hi: "\u0905\u092C \u091B\u0939 \u091B\u094B\u091F\u0947 \u0938\u0935\u093E\u0932 \u0915\u093F \u0924\u0941\u092E\u094D\u0939\u0947\u0902 \u0915\u0948\u0938\u093E \u0932\u0917 \u0930\u0939\u093E \u0939\u0948\u0964 \u0915\u094D\u092F\u093E \u0924\u0941\u092E\u094D\u0939\u093E\u0930\u0947 \u0938\u093F\u0930 \u092E\u0947\u0902 \u0926\u0930\u094D\u0926 \u092F\u093E \u092D\u093E\u0930\u0940\u092A\u0928 \u0939\u0948?",
        kn: "\u0C88\u0C97 \u0CA8\u0CBF\u0CA8\u0C97\u0CC6 \u0CB9\u0CC7\u0C97\u0CA8\u0CCD\u0CA8\u0CBF\u0CB8\u0CC1\u0CA4\u0CCD\u0CA4\u0CBF\u0CA6\u0CC6 \u0C8E\u0C82\u0CA6\u0CC1 \u0C86\u0CB0\u0CC1 \u0CB8\u0CA3\u0CCD\u0CA3 \u0CAA\u0CCD\u0CB0\u0CB6\u0CCD\u0CA8\u0CC6\u0C97\u0CB3\u0CC1. \u0CA8\u0CBF\u0CA8\u0C97\u0CC6 \u0CA4\u0CB2\u0CC6\u0CA8\u0CCB\u0CB5\u0CC1 \u0C85\u0CA5\u0CB5\u0CBE \u0CA4\u0CB2\u0CC6 \u0CAD\u0CBE\u0CB0\u0CB5\u0CBE\u0C97\u0CBF\u0CA6\u0CC6\u0CAF\u0CC7?"
      },
      retryText: {
        en: "Please say yes or no: do you have a headache?",
        hi: "\u0939\u093E\u0901 \u092F\u093E \u0928\u0939\u0940\u0902 \u092C\u094B\u0932\u094B: \u0915\u094D\u092F\u093E \u0938\u093F\u0930 \u092E\u0947\u0902 \u0926\u0930\u094D\u0926 \u0939\u0948?",
        kn: "\u0CB9\u0CCC\u0CA6\u0CC1 \u0C85\u0CA5\u0CB5\u0CBE \u0C87\u0CB2\u0CCD\u0CB2 \u0CB9\u0CC7\u0CB3\u0CC1: \u0CA4\u0CB2\u0CC6\u0CA8\u0CCB\u0CB5\u0CC1 \u0C87\u0CA6\u0CC6\u0CAF\u0CC7?"
      },
      chips: {
        en: [
          { label: "No headache", text: "No headache" },
          { label: "Yes, a little", text: "Yes, mild headache" },
          { label: "Messy / unsure", text: "Kinda feels weird, maybe" }
        ],
        hi: [
          { label: "\u0926\u0930\u094D\u0926 \u0928\u0939\u0940\u0902 \u0939\u0948", text: "\u0938\u093F\u0930\u0926\u0930\u094D\u0926 \u0928\u0939\u0940\u0902 \u0939\u0948" },
          { label: "\u0939\u093E\u0901, \u0925\u094B\u0921\u093C\u093E \u0939\u0948", text: "\u0939\u093E\u0901, \u0939\u0932\u094D\u0915\u093E \u0938\u093F\u0930\u0926\u0930\u094D\u0926 \u0939\u0948" },
          { label: "\u0905\u091C\u0940\u092C \u0938\u093E / \u0936\u093E\u092F\u0926", text: "\u0905\u091C\u0940\u092C \u0938\u093E \u0932\u0917 \u0930\u0939\u093E \u0939\u0948, \u0936\u093E\u092F\u0926" }
        ],
        kn: [
          { label: "\u0CA4\u0CB2\u0CC6\u0CA8\u0CCB\u0CB5\u0CC1 \u0C87\u0CB2\u0CCD\u0CB2", text: "\u0CA4\u0CB2\u0CC6\u0CA8\u0CCB\u0CB5\u0CC1 \u0C87\u0CB2\u0CCD\u0CB2" },
          { label: "\u0CB9\u0CCC\u0CA6\u0CC1, \u0CB8\u0CCD\u0CB5\u0CB2\u0CCD\u0CAA \u0C87\u0CA6\u0CC6", text: "\u0CB9\u0CCC\u0CA6\u0CC1, \u0CB8\u0CCD\u0CB5\u0CB2\u0CCD\u0CAA \u0CA4\u0CB2\u0CC6\u0CA8\u0CCB\u0CB5\u0CC1 \u0C87\u0CA6\u0CC6" },
          { label: "\u0C8F\u0CA8\u0CCB \u0C85\u0CA8\u0CCD\u0CB8\u0CC1\u0CA4\u0CCD\u0CA4\u0CC6", text: "\u0C8F\u0CA8\u0CCB \u0C85\u0CA8\u0CCD\u0CB8\u0CC1\u0CA4\u0CCD\u0CA4\u0CC6, \u0C97\u0CCA\u0CA4\u0CCD\u0CA4\u0CBF\u0CB2\u0CCD\u0CB2" }
        ]
      }
    },
    {
      id: "sym_dizziness",
      part: 5,
      speaker: "player",
      type: "yes_no",
      category: "symptom",
      source: "CDC HEADS UP \u2014 Concussion Symptoms (player reported)",
      shortLabel: { en: "Dizziness", hi: "\u091A\u0915\u094D\u0915\u0930 \u0906\u0928\u093E", kn: "\u0CA4\u0CB2\u0CC6 \u0CB8\u0CC1\u0CA4\u0CCD\u0CA4\u0CC1" },
      text: {
        en: "Do you feel dizzy or like things are spinning?",
        hi: "\u0915\u094D\u092F\u093E \u0924\u0941\u092E\u094D\u0939\u0947\u0902 \u091A\u0915\u094D\u0915\u0930 \u0906 \u0930\u0939\u0947 \u0939\u0948\u0902?",
        kn: "\u0CA8\u0CBF\u0CA8\u0C97\u0CC6 \u0CA4\u0CB2\u0CC6 \u0CB8\u0CC1\u0CA4\u0CCD\u0CA4\u0CC1\u0CA4\u0CCD\u0CA4\u0CBF\u0CA6\u0CC6 \u0C85\u0C82\u0CA4 \u0C85\u0CA8\u0CCD\u0CA8\u0CBF\u0CB8\u0CC1\u0CA4\u0CCD\u0CA4\u0CBF\u0CA6\u0CC6\u0CAF\u0CC7?"
      },
      retryText: {
        en: "Please say yes or no: do you feel dizzy?",
        hi: "\u0939\u093E\u0901 \u092F\u093E \u0928\u0939\u0940\u0902 \u092C\u094B\u0932\u094B: \u0915\u094D\u092F\u093E \u091A\u0915\u094D\u0915\u0930 \u0906 \u0930\u0939\u0947 \u0939\u0948\u0902?",
        kn: "\u0CB9\u0CCC\u0CA6\u0CC1 \u0C85\u0CA5\u0CB5\u0CBE \u0C87\u0CB2\u0CCD\u0CB2 \u0CB9\u0CC7\u0CB3\u0CC1: \u0CA4\u0CB2\u0CC6 \u0CB8\u0CC1\u0CA4\u0CCD\u0CA4\u0CC1\u0CA4\u0CCD\u0CA4\u0CBF\u0CA6\u0CC6\u0CAF\u0CC7?"
      },
      chips: {
        en: [
          { label: "No", text: "Not dizzy" },
          { label: "Yes", text: "Yes, dizzy" },
          { label: "Maybe", text: "Maybe slightly" }
        ],
        hi: [
          { label: "\u0928\u0939\u0940\u0902", text: "\u091A\u0915\u094D\u0915\u0930 \u0928\u0939\u0940\u0902 \u0939\u0948" },
          { label: "\u0939\u093E\u0901", text: "\u0939\u093E\u0901, \u091A\u0915\u094D\u0915\u0930 \u0906 \u0930\u0939\u0947 \u0939\u0948\u0902" },
          { label: "\u0936\u093E\u092F\u0926", text: "\u0936\u093E\u092F\u0926 \u0939\u0932\u094D\u0915\u093E \u0938\u093E" }
        ],
        kn: [
          { label: "\u0C87\u0CB2\u0CCD\u0CB2", text: "\u0CA4\u0CB2\u0CC6 \u0CB8\u0CC1\u0CA4\u0CCD\u0CA4\u0CC1 \u0C87\u0CB2\u0CCD\u0CB2" },
          { label: "\u0CB9\u0CCC\u0CA6\u0CC1", text: "\u0CB9\u0CCC\u0CA6\u0CC1, \u0CA4\u0CB2\u0CC6 \u0CB8\u0CC1\u0CA4\u0CCD\u0CA4\u0CC1\u0CA4\u0CCD\u0CA4\u0CBF\u0CA6\u0CC6" },
          { label: "\u0C87\u0CB0\u0CAC\u0CB9\u0CC1\u0CA6\u0CC1", text: "\u0CB8\u0CCD\u0CB5\u0CB2\u0CCD\u0CAA \u0C87\u0CB0\u0CAC\u0CB9\u0CC1\u0CA6\u0CC1" }
        ]
      }
    },
    {
      id: "sym_nausea",
      part: 5,
      speaker: "player",
      type: "yes_no",
      category: "symptom",
      source: "CDC HEADS UP \u2014 Concussion Symptoms (player reported)",
      shortLabel: { en: "Feeling sick", hi: "\u091C\u0940 \u092E\u093F\u091A\u0932\u093E\u0928\u093E", kn: "\u0CB5\u0CBE\u0C95\u0CB0\u0CBF\u0C95\u0CC6" },
      text: {
        en: "Do you feel sick to your stomach or like vomiting?",
        hi: "\u0915\u094D\u092F\u093E \u0924\u0941\u092E\u094D\u0939\u093E\u0930\u093E \u091C\u0940 \u092E\u093F\u091A\u0932\u093E \u0930\u0939\u093E \u0939\u0948 \u092F\u093E \u0909\u0932\u094D\u091F\u0940 \u091C\u0948\u0938\u093E \u0932\u0917 \u0930\u0939\u093E \u0939\u0948?",
        kn: "\u0CA8\u0CBF\u0CA8\u0C97\u0CC6 \u0CB5\u0CBE\u0C95\u0CB0\u0CBF\u0C95\u0CC6 \u0C85\u0CA5\u0CB5\u0CBE \u0CB5\u0CBE\u0C82\u0CA4\u0CBF \u0CAC\u0CB0\u0CC1\u0CB5 \u0CB9\u0CBE\u0C97\u0CC6 \u0C85\u0CA8\u0CCD\u0CA8\u0CBF\u0CB8\u0CC1\u0CA4\u0CCD\u0CA4\u0CBF\u0CA6\u0CC6\u0CAF\u0CC7?"
      },
      retryText: {
        en: "Please say yes or no: do you feel sick or nauseous?",
        hi: "\u0939\u093E\u0901 \u092F\u093E \u0928\u0939\u0940\u0902 \u092C\u094B\u0932\u094B: \u0915\u094D\u092F\u093E \u091C\u0940 \u092E\u093F\u091A\u0932\u093E \u0930\u0939\u093E \u0939\u0948?",
        kn: "\u0CB9\u0CCC\u0CA6\u0CC1 \u0C85\u0CA5\u0CB5\u0CBE \u0C87\u0CB2\u0CCD\u0CB2 \u0CB9\u0CC7\u0CB3\u0CC1: \u0CB5\u0CBE\u0C95\u0CB0\u0CBF\u0C95\u0CC6 \u0C87\u0CA6\u0CC6\u0CAF\u0CC7?"
      },
      chips: {
        en: [
          { label: "No", text: "No" },
          { label: "Yes", text: "Yes, feel sick" },
          { label: "Unsure", text: "Not sure" }
        ],
        hi: [
          { label: "\u0928\u0939\u0940\u0902", text: "\u0928\u0939\u0940\u0902" },
          { label: "\u0939\u093E\u0901", text: "\u0939\u093E\u0901, \u0909\u0932\u094D\u091F\u0940 \u091C\u0948\u0938\u093E \u0932\u0917 \u0930\u0939\u093E \u0939\u0948" },
          { label: "\u092A\u0924\u093E \u0928\u0939\u0940\u0902", text: "\u092A\u0924\u093E \u0928\u0939\u0940\u0902" }
        ],
        kn: [
          { label: "\u0C87\u0CB2\u0CCD\u0CB2", text: "\u0C87\u0CB2\u0CCD\u0CB2" },
          { label: "\u0CB9\u0CCC\u0CA6\u0CC1", text: "\u0CB9\u0CCC\u0CA6\u0CC1, \u0CB5\u0CBE\u0C95\u0CB0\u0CBF\u0C95\u0CC6 \u0C87\u0CA6\u0CC6" },
          { label: "\u0C97\u0CCA\u0CA4\u0CCD\u0CA4\u0CBF\u0CB2\u0CCD\u0CB2", text: "\u0C97\u0CCA\u0CA4\u0CCD\u0CA4\u0CBF\u0CB2\u0CCD\u0CB2" }
        ]
      }
    },
    {
      id: "sym_vision",
      part: 5,
      speaker: "player",
      type: "yes_no",
      category: "symptom",
      source: "CDC HEADS UP \u2014 Concussion Symptoms (player reported)",
      shortLabel: { en: "Vision trouble", hi: "\u0927\u0941\u0901\u0927\u0932\u093E \u0926\u093F\u0916\u0928\u093E", kn: "\u0CA6\u0CC3\u0CB7\u0CCD\u0C9F\u0CBF \u0CAE\u0C82\u0C9C\u0CBE\u0C97\u0CC1\u0CB5\u0CC1\u0CA6\u0CC1" },
      text: {
        en: "Is your vision blurry or are you seeing double?",
        hi: "\u0915\u094D\u092F\u093E \u0924\u0941\u092E\u094D\u0939\u0947\u0902 \u0927\u0941\u0901\u0927\u0932\u093E \u092F\u093E \u0926\u094B-\u0926\u094B \u0926\u093F\u0916 \u0930\u0939\u093E \u0939\u0948?",
        kn: "\u0CA8\u0CBF\u0CA8\u0C97\u0CC6 \u0CA6\u0CC3\u0CB7\u0CCD\u0C9F\u0CBF \u0CAE\u0C82\u0C9C\u0CBE\u0C97\u0CBF\u0CA6\u0CC6\u0CAF\u0CC7 \u0C85\u0CA5\u0CB5\u0CBE \u0C8E\u0CB0\u0CA1\u0CC1 \u0C8E\u0CB0\u0CA1\u0CBE\u0C97\u0CBF \u0C95\u0CBE\u0CA3\u0CBF\u0CB8\u0CC1\u0CA4\u0CCD\u0CA4\u0CBF\u0CA6\u0CC6\u0CAF\u0CC7?"
      },
      retryText: {
        en: "Please say yes or no: any blurry or double vision?",
        hi: "\u0939\u093E\u0901 \u092F\u093E \u0928\u0939\u0940\u0902 \u092C\u094B\u0932\u094B: \u0915\u094D\u092F\u093E \u0927\u0941\u0901\u0927\u0932\u093E \u0926\u093F\u0916 \u0930\u0939\u093E \u0939\u0948?",
        kn: "\u0CB9\u0CCC\u0CA6\u0CC1 \u0C85\u0CA5\u0CB5\u0CBE \u0C87\u0CB2\u0CCD\u0CB2 \u0CB9\u0CC7\u0CB3\u0CC1: \u0CAE\u0C82\u0C9C\u0CBE\u0C97\u0CBF \u0C95\u0CBE\u0CA3\u0CC1\u0CA4\u0CCD\u0CA4\u0CBF\u0CA6\u0CC6\u0CAF\u0CC7?"
      },
      chips: {
        en: [
          { label: "No", text: "No, vision is clear" },
          { label: "Yes", text: "Yes, a bit blurry" },
          { label: "Unsure", text: "Maybe slightly" }
        ],
        hi: [
          { label: "\u0928\u0939\u0940\u0902", text: "\u0928\u0939\u0940\u0902, \u0938\u093E\u092B\u093C \u0926\u093F\u0916 \u0930\u0939\u093E \u0939\u0948" },
          { label: "\u0939\u093E\u0901", text: "\u0939\u093E\u0901, \u0925\u094B\u0921\u093C\u093E \u0927\u0941\u0901\u0927\u0932\u093E \u0939\u0948" },
          { label: "\u0936\u093E\u092F\u0926", text: "\u0936\u093E\u092F\u0926 \u0925\u094B\u0921\u093C\u093E" }
        ],
        kn: [
          { label: "\u0C87\u0CB2\u0CCD\u0CB2", text: "\u0C87\u0CB2\u0CCD\u0CB2, \u0CB8\u0CCD\u0CAA\u0CB7\u0CCD\u0C9F\u0CB5\u0CBE\u0C97\u0CBF\u0CA6\u0CC6" },
          { label: "\u0CB9\u0CCC\u0CA6\u0CC1", text: "\u0CB9\u0CCC\u0CA6\u0CC1, \u0CB8\u0CCD\u0CB5\u0CB2\u0CCD\u0CAA \u0CAE\u0C82\u0C9C\u0CBE\u0C97\u0CBF\u0CA6\u0CC6" },
          { label: "\u0C87\u0CB0\u0CAC\u0CB9\u0CC1\u0CA6\u0CC1", text: "\u0CB8\u0CCD\u0CB5\u0CB2\u0CCD\u0CAA \u0C87\u0CB0\u0CAC\u0CB9\u0CC1\u0CA6\u0CC1" }
        ]
      }
    },
    {
      id: "sym_foggy",
      part: 5,
      speaker: "player",
      type: "yes_no",
      category: "symptom",
      source: "CDC HEADS UP \u2014 Concussion Symptoms (player reported)",
      shortLabel: { en: "Feeling foggy", hi: "\u0926\u093F\u092E\u093E\u0917\u093C \u092E\u0947\u0902 \u0927\u0941\u0901\u0927\u0932\u093E\u092A\u0928", kn: "\u0CAE\u0C82\u0C95\u0CC1 / \u0C97\u0CCA\u0C82\u0CA6\u0CB2" },
      text: {
        en: "Do you feel sluggish, hazy, or foggy?",
        hi: "\u0915\u094D\u092F\u093E \u0924\u0941\u092E\u094D\u0939\u0947\u0902 \u0926\u093F\u092E\u093E\u0917\u093C \u092E\u0947\u0902 \u0938\u0941\u0938\u094D\u0924\u0940 \u092F\u093E \u0927\u0941\u0901\u0927\u0932\u093E\u092A\u0928 \u092E\u0939\u0938\u0942\u0938 \u0939\u094B \u0930\u0939\u093E \u0939\u0948?",
        kn: "\u0CA8\u0CBF\u0CA8\u0C97\u0CC6 \u0CA4\u0CB2\u0CC6 \u0CAE\u0C82\u0C95\u0CBE\u0CA6\u0C82\u0CA4\u0CC6 \u0C85\u0CA5\u0CB5\u0CBE \u0CB8\u0CC1\u0CB8\u0CCD\u0CA4\u0CBE\u0CA6\u0C82\u0CA4\u0CC6 \u0C85\u0CA8\u0CCD\u0CA8\u0CBF\u0CB8\u0CC1\u0CA4\u0CCD\u0CA4\u0CBF\u0CA6\u0CC6\u0CAF\u0CC7?"
      },
      retryText: {
        en: "Please say yes or no: do you feel foggy or sluggish?",
        hi: "\u0939\u093E\u0901 \u092F\u093E \u0928\u0939\u0940\u0902 \u092C\u094B\u0932\u094B: \u0915\u094D\u092F\u093E \u0938\u0941\u0938\u094D\u0924\u0940 \u092F\u093E \u0927\u0941\u0901\u0927\u0932\u093E\u092A\u0928 \u0939\u0948?",
        kn: "\u0CB9\u0CCC\u0CA6\u0CC1 \u0C85\u0CA5\u0CB5\u0CBE \u0C87\u0CB2\u0CCD\u0CB2 \u0CB9\u0CC7\u0CB3\u0CC1: \u0CAE\u0C82\u0C95\u0CC1 \u0C95\u0CB5\u0CBF\u0CA6\u0C82\u0CA4\u0CC6 \u0C87\u0CA6\u0CC6\u0CAF\u0CC7?"
      },
      chips: {
        en: [
          { label: "No", text: "No" },
          { label: "Yes", text: "Yes, feeling foggy" },
          { label: "Unsure", text: "Not sure" }
        ],
        hi: [
          { label: "\u0928\u0939\u0940\u0902", text: "\u0928\u0939\u0940\u0902" },
          { label: "\u0939\u093E\u0901", text: "\u0939\u093E\u0901, \u0927\u0941\u0901\u0927\u0932\u093E \u0938\u093E \u0932\u0917 \u0930\u0939\u093E \u0939\u0948" },
          { label: "\u092A\u0924\u093E \u0928\u0939\u0940\u0902", text: "\u092A\u0924\u093E \u0928\u0939\u0940\u0902" }
        ],
        kn: [
          { label: "\u0C87\u0CB2\u0CCD\u0CB2", text: "\u0C87\u0CB2\u0CCD\u0CB2" },
          { label: "\u0CB9\u0CCC\u0CA6\u0CC1", text: "\u0CB9\u0CCC\u0CA6\u0CC1, \u0CAE\u0C82\u0C95\u0CBE\u0C97\u0CBF\u0CA6\u0CC6" },
          { label: "\u0C97\u0CCA\u0CA4\u0CCD\u0CA4\u0CBF\u0CB2\u0CCD\u0CB2", text: "\u0C97\u0CCA\u0CA4\u0CCD\u0CA4\u0CBF\u0CB2\u0CCD\u0CB2" }
        ]
      }
    },
    {
      id: "sym_not_right",
      part: 5,
      speaker: "player",
      type: "yes_no",
      category: "symptom",
      source: 'CDC HEADS UP \u2014 Concussion Symptoms ("just not feeling right")',
      shortLabel: { en: "Not feeling right", hi: "\u0920\u0940\u0915 \u092E\u0939\u0938\u0942\u0938 \u0928 \u0939\u094B\u0928\u093E", kn: "\u0CB8\u0CB0\u0CBF\u0CAF\u0CBE\u0C97\u0CBF \u0C85\u0CA8\u0CCD\u0CA8\u0CBF\u0CB8\u0CC1\u0CA4\u0CCD\u0CA4\u0CBF\u0CB2\u0CCD\u0CB2" },
      text: {
        en: 'Last question. Do you feel "not feeling right" in any way?',
        hi: '\u0906\u0916\u093C\u093F\u0930\u0940 \u0938\u0935\u093E\u0932\u0964 \u0915\u094D\u092F\u093E \u0924\u0941\u092E\u094D\u0939\u0947\u0902 \u0915\u093F\u0938\u0940 \u092D\u0940 \u0924\u0930\u0939 \u0938\u0947 "\u0920\u0940\u0915 \u092E\u0939\u0938\u0942\u0938 \u0928\u0939\u0940\u0902" \u0939\u094B \u0930\u0939\u093E \u0939\u0948?',
        kn: '\u0C95\u0CCA\u0CA8\u0CC6\u0CAF \u0CAA\u0CCD\u0CB0\u0CB6\u0CCD\u0CA8\u0CC6. \u0CA8\u0CBF\u0CA8\u0C97\u0CC6 \u0CAF\u0CBE\u0CB5 \u0CB0\u0CC0\u0CA4\u0CBF\u0CAF\u0CB2\u0CCD\u0CB2\u0CBE\u0CA6\u0CB0\u0CC2 "\u0CB8\u0CB0\u0CBF\u0CAF\u0CBE\u0C97\u0CBF \u0C85\u0CA8\u0CCD\u0CA8\u0CBF\u0CB8\u0CC1\u0CA4\u0CCD\u0CA4\u0CBF\u0CB2\u0CCD\u0CB2" \u0C85\u0C82\u0CA4 \u0C87\u0CA6\u0CC6\u0CAF\u0CC7?'
      },
      retryText: {
        en: "Please say yes or no: do you feel not quite right?",
        hi: "\u0939\u093E\u0901 \u092F\u093E \u0928\u0939\u0940\u0902 \u092C\u094B\u0932\u094B: \u0915\u094D\u092F\u093E \u0920\u0940\u0915 \u092E\u0939\u0938\u0942\u0938 \u0928\u0939\u0940\u0902 \u0939\u094B \u0930\u0939\u093E?",
        kn: "\u0CB9\u0CCC\u0CA6\u0CC1 \u0C85\u0CA5\u0CB5\u0CBE \u0C87\u0CB2\u0CCD\u0CB2 \u0CB9\u0CC7\u0CB3\u0CC1: \u0CB8\u0CB0\u0CBF\u0CAF\u0CBE\u0C97\u0CBF \u0C85\u0CA8\u0CCD\u0CA8\u0CBF\u0CB8\u0CC1\u0CA4\u0CCD\u0CA4\u0CBF\u0CB2\u0CCD\u0CB2\u0CB5\u0CBE?"
      },
      chips: {
        en: [
          { label: "No", text: "No" },
          { label: "Yes", text: "Yes, not feeling right" },
          { label: "Messy / unsure", text: "Feels a bit off, maybe" }
        ],
        hi: [
          { label: "\u0928\u0939\u0940\u0902", text: "\u0928\u0939\u0940\u0902" },
          { label: "\u0939\u093E\u0901", text: "\u0939\u093E\u0901, \u0905\u091C\u0940\u092C \u0932\u0917 \u0930\u0939\u093E \u0939\u0948" },
          { label: "\u0936\u093E\u092F\u0926", text: "\u0925\u094B\u0921\u093C\u093E \u0905\u091C\u0940\u092C \u0938\u093E, \u0936\u093E\u092F\u0926" }
        ],
        kn: [
          { label: "\u0C87\u0CB2\u0CCD\u0CB2", text: "\u0C87\u0CB2\u0CCD\u0CB2" },
          { label: "\u0CB9\u0CCC\u0CA6\u0CC1", text: "\u0CB9\u0CCC\u0CA6\u0CC1, \u0CB8\u0CB0\u0CBF\u0CAF\u0CBE\u0C97\u0CBF \u0C87\u0CB2\u0CCD\u0CB2" },
          { label: "\u0C85\u0CA8\u0CCD\u0CB8\u0CC1\u0CA4\u0CCD\u0CA4\u0CC6", text: "\u0CB8\u0CCD\u0CB5\u0CB2\u0CCD\u0CAA \u0CB5\u0CBF\u0C9A\u0CBF\u0CA4\u0CCD\u0CB0 \u0C85\u0CA8\u0CCD\u0CB8\u0CC1\u0CA4\u0CCD\u0CA4\u0CC6" }
        ]
      }
    }
  ]);
  var CLINICAL_QUESTION_IDS = Object.freeze(
    TOUCHLINE_QUESTIONS.filter((q) => ["danger", "observed", "orientation", "symptom"].includes(q.category)).map(
      (q) => q.id
    )
  );
  var QUESTION_BY_ID = Object.freeze(
    Object.fromEntries(TOUCHLINE_QUESTIONS.map((q) => [q.id, q]))
  );
  var OUTCOME_SCRIPTS = Object.freeze({
    EMERGENCY: Object.freeze({
      en: "CALL 108 NOW. A danger sign was reported or unclear. Call 108 or take the player to emergency hospital immediately. Keep their head and neck still if they are down, and do not leave them alone. This is not a diagnosis; a doctor must examine them.",
      hi: "\u0905\u092D\u0940 108 \u092A\u0930 \u0915\u0949\u0932 \u0915\u0930\u0947\u0902\u0964 \u0916\u0924\u0930\u0947 \u0915\u093E \u0938\u0902\u0915\u0947\u0924 \u092E\u093F\u0932\u093E \u092F\u093E \u0938\u093E\u092B\u093C \u0928\u0939\u0940\u0902 \u0925\u093E\u0964 \u0924\u0941\u0930\u0902\u0924 108 \u092C\u0941\u0932\u093E\u090F\u0902 \u092F\u093E \u0916\u093F\u0932\u093E\u0921\u093C\u0940 \u0915\u094B \u0905\u0938\u094D\u092A\u0924\u093E\u0932 \u0932\u0947 \u091C\u093E\u090F\u0902\u0964 \u0905\u0917\u0930 \u0935\u0939 \u0928\u0940\u091A\u0947 \u0939\u0948 \u0924\u094B \u0938\u093F\u0930 \u0914\u0930 \u0917\u0930\u094D\u0926\u0928 \u0928 \u0939\u093F\u0932\u093E\u090F\u0902 \u0914\u0930 \u0905\u0915\u0947\u0932\u093E \u0928 \u091B\u094B\u0921\u093C\u0947\u0902\u0964 \u092F\u0939 \u0928\u093F\u0926\u093E\u0928 \u0928\u0939\u0940\u0902 \u0939\u0948; \u0921\u0949\u0915\u094D\u091F\u0930 \u0915\u094B \u0926\u093F\u0916\u093E\u0928\u093E \u091C\u093C\u0930\u0942\u0930\u0940 \u0939\u0948\u0964",
      kn: "\u0C88\u0C97\u0CB2\u0CC7 108 \u0C97\u0CC6 \u0C95\u0CB0\u0CC6 \u0CAE\u0CBE\u0CA1\u0CBF. \u0C85\u0CAA\u0CBE\u0CAF\u0CA6 \u0CB2\u0C95\u0CCD\u0CB7\u0CA3 \u0C95\u0C82\u0CA1\u0CC1\u0CAC\u0C82\u0CA6\u0CBF\u0CA6\u0CC6 \u0C85\u0CA5\u0CB5\u0CBE \u0CB8\u0CCD\u0CAA\u0CB7\u0CCD\u0C9F\u0CB5\u0CBE\u0C97\u0CBF\u0CB2\u0CCD\u0CB2. \u0CA4\u0C95\u0CCD\u0CB7\u0CA3 108 \u0C95\u0CB0\u0CC6 \u0CAE\u0CBE\u0CA1\u0CBF \u0C85\u0CA5\u0CB5\u0CBE \u0C86\u0CB8\u0CCD\u0CAA\u0CA4\u0CCD\u0CB0\u0CC6\u0C97\u0CC6 \u0C95\u0CB0\u0CC6\u0CA6\u0CC1\u0C95\u0CCA\u0C82\u0CA1\u0CC1 \u0CB9\u0CCB\u0C97\u0CBF. \u0C86\u0C9F\u0C97\u0CBE\u0CB0 \u0CA8\u0CC6\u0CB2\u0CA6\u0CB2\u0CCD\u0CB2\u0CBF\u0CA6\u0CCD\u0CA6\u0CB0\u0CC6 \u0CA4\u0CB2\u0CC6 \u0CAE\u0CA4\u0CCD\u0CA4\u0CC1 \u0C95\u0CA4\u0CCD\u0CA4\u0CA8\u0CCD\u0CA8\u0CC1 \u0C85\u0CB2\u0CCD\u0CB2\u0CBE\u0CA1\u0CBF\u0CB8\u0CAC\u0CC7\u0CA1\u0CBF \u0CAE\u0CA4\u0CCD\u0CA4\u0CC1 \u0C92\u0CAC\u0CCD\u0CAC\u0CB0\u0CC7 \u0CAC\u0CBF\u0CA1\u0CAC\u0CC7\u0CA1\u0CBF. \u0C87\u0CA6\u0CC1 \u0CB5\u0CC8\u0CA6\u0CCD\u0CAF\u0C95\u0CC0\u0CAF \u0CA8\u0CBF\u0CB0\u0CCD\u0CA3\u0CAF\u0CB5\u0CB2\u0CCD\u0CB2; \u0CB5\u0CC8\u0CA6\u0CCD\u0CAF\u0CB0\u0CC1 \u0CAA\u0CB0\u0CC0\u0C95\u0CCD\u0CB7\u0CBF\u0CB8\u0CAC\u0CC7\u0C95\u0CC1."
    }),
    REMOVE: Object.freeze({
      en: "TAKE THEM OFF. No return to play or training today. Have a doctor examine the player before any return. Family follow-up calls are scheduled for the next 72 hours. Only a doctor can clear a player.",
      hi: "\u0916\u093F\u0932\u093E\u0921\u093C\u0940 \u0915\u094B \u092E\u0948\u0926\u093E\u0928 \u0938\u0947 \u092C\u093E\u0939\u0930 \u0915\u0930\u0947\u0902\u0964 \u0906\u091C \u0935\u093E\u092A\u0938 \u0916\u0947\u0932\u0928\u0947 \u092F\u093E \u0905\u092D\u094D\u092F\u093E\u0938 \u0915\u0940 \u0905\u0928\u0941\u092E\u0924\u093F \u0928\u0939\u0940\u0902 \u0939\u0948\u0964 \u0926\u094B\u092C\u093E\u0930\u093E \u0916\u0947\u0932\u0928\u0947 \u0938\u0947 \u092A\u0939\u0932\u0947 \u0921\u0949\u0915\u094D\u091F\u0930 \u0915\u094B \u0926\u093F\u0916\u093E\u090F\u0902\u0964 \u0905\u0917\u0932\u0947 72 \u0918\u0902\u091F\u094B\u0902 \u0915\u0947 \u0932\u093F\u090F \u092A\u0930\u093F\u0935\u093E\u0930 \u0915\u094B \u092B\u093C\u094B\u0928 \u0915\u0949\u0932 \u0928\u093F\u0930\u094D\u0927\u093E\u0930\u093F\u0924 \u0915\u093F\u090F \u0917\u090F \u0939\u0948\u0902\u0964 \u0938\u093F\u0930\u094D\u092B\u093C \u0921\u0949\u0915\u094D\u091F\u0930 \u0939\u0940 \u0916\u0947\u0932\u0928\u0947 \u0915\u0940 \u0907\u091C\u093E\u091C\u093C\u0924 \u0926\u0947 \u0938\u0915\u0924\u093E \u0939\u0948\u0964",
      kn: "\u0C86\u0C9F\u0C97\u0CBE\u0CB0\u0CA8\u0CA8\u0CCD\u0CA8\u0CC1 \u0CAE\u0CC8\u0CA6\u0CBE\u0CA8\u0CA6\u0CBF\u0C82\u0CA6 \u0CB9\u0CCA\u0CB0\u0C97\u0CC6 \u0C95\u0CB3\u0CBF\u0CB8\u0CBF. \u0C87\u0C82\u0CA6\u0CC1 \u0CAE\u0CA4\u0CCD\u0CA4\u0CC6 \u0C86\u0C9F \u0C85\u0CA5\u0CB5\u0CBE \u0C85\u0CAD\u0CCD\u0CAF\u0CBE\u0CB8\u0C95\u0CCD\u0C95\u0CC6 \u0C85\u0CB5\u0C95\u0CBE\u0CB6 \u0C87\u0CB2\u0CCD\u0CB2. \u0CAE\u0CA4\u0CCD\u0CA4\u0CC6 \u0C86\u0CA1\u0CC1\u0CB5 \u0CAE\u0CCA\u0CA6\u0CB2\u0CC1 \u0CB5\u0CC8\u0CA6\u0CCD\u0CAF\u0CB0\u0CBF\u0C97\u0CC6 \u0CA4\u0CCB\u0CB0\u0CBF\u0CB8\u0CBF. \u0CAE\u0CC1\u0C82\u0CA6\u0CBF\u0CA8 72 \u0C97\u0C82\u0C9F\u0CC6\u0C97\u0CB3 \u0C95\u0CBE\u0CB2 \u0C95\u0CC1\u0C9F\u0CC1\u0C82\u0CAC\u0C95\u0CCD\u0C95\u0CC6 \u0CAB\u0CBE\u0CB2\u0CCB-\u0C85\u0CAA\u0CCD \u0C95\u0CB0\u0CC6\u0C97\u0CB3\u0CC1 \u0CA8\u0CBF\u0C97\u0CA6\u0CBF\u0CAF\u0CBE\u0C97\u0CBF\u0CB5\u0CC6. \u0C95\u0CC7\u0CB5\u0CB2 \u0CB5\u0CC8\u0CA6\u0CCD\u0CAF\u0CB0\u0CC1 \u0CAE\u0CBE\u0CA4\u0CCD\u0CB0 \u0C86\u0C9F\u0C95\u0CCD\u0C95\u0CC6 \u0C92\u0CAA\u0CCD\u0CAA\u0CBF\u0C97\u0CC6 \u0CA8\u0CC0\u0CA1\u0CAC\u0CB2\u0CCD\u0CB2\u0CB0\u0CC1."
    }),
    NO_SIGNS_YET: Object.freeze({
      en: "NO SIGNS YET. Keep them off if in any doubt \u2014 this does not mean they are fine. Concussion symptoms can appear up to 72 hours later. Family follow-up calls start now. Only a doctor can clear a player.",
      hi: "\u0905\u092D\u0940 \u0915\u094B\u0908 \u0938\u0902\u0915\u0947\u0924 \u0928\u0939\u0940\u0902 \u0926\u093F\u0916\u093E\u0964 \u0925\u094B\u0921\u093C\u093E \u092D\u0940 \u0936\u0915 \u0939\u094B \u0924\u094B \u092C\u093E\u0939\u0930 \u0939\u0940 \u0930\u0916\u0947\u0902 \u2014 \u0907\u0938\u0915\u093E \u092E\u0924\u0932\u092C \u092F\u0939 \u0928\u0939\u0940\u0902 \u0915\u093F \u092C\u091A\u094D\u091A\u093E \u092A\u0942\u0930\u0940 \u0924\u0930\u0939 \u0920\u0940\u0915 \u0939\u0948\u0964 \u0932\u0915\u094D\u0937\u0923 72 \u0918\u0902\u091F\u0947 \u092C\u093E\u0926 \u092D\u0940 \u0926\u093F\u0916 \u0938\u0915\u0924\u0947 \u0939\u0948\u0902\u0964 \u092A\u0930\u093F\u0935\u093E\u0930 \u0915\u094B \u092B\u093C\u0949\u0932\u094B-\u0905\u092A \u0915\u0949\u0932 \u0905\u092D\u0940 \u0936\u0941\u0930\u0942 \u0939\u094B \u0930\u0939\u0947 \u0939\u0948\u0902\u0964 \u0938\u093F\u0930\u094D\u092B\u093C \u0921\u0949\u0915\u094D\u091F\u0930 \u0939\u0940 \u0916\u0947\u0932\u0928\u0947 \u0915\u0940 \u0907\u091C\u093E\u091C\u093C\u0924 \u0926\u0947 \u0938\u0915\u0924\u093E \u0939\u0948\u0964",
      kn: "\u0C87\u0CA8\u0CCD\u0CA8\u0CC2 \u0CAF\u0CBE\u0CB5\u0CC1\u0CA6\u0CC7 \u0CB2\u0C95\u0CCD\u0CB7\u0CA3 \u0C95\u0C82\u0CA1\u0CC1\u0CAC\u0C82\u0CA6\u0CBF\u0CB2\u0CCD\u0CB2. \u0CB8\u0CCD\u0CB5\u0CB2\u0CCD\u0CAA\u0CB5\u0CBE\u0CA6\u0CB0\u0CC2 \u0C85\u0CA8\u0CC1\u0CAE\u0CBE\u0CA8\u0CB5\u0CBF\u0CA6\u0CCD\u0CA6\u0CB0\u0CC6 \u0C86\u0C9F\u0C97\u0CBE\u0CB0\u0CA8\u0CA8\u0CCD\u0CA8\u0CC1 \u0CB9\u0CCA\u0CB0\u0C97\u0CC6 \u0C87\u0CB0\u0CBF\u0CB8\u0CBF \u2014 \u0C87\u0CA6\u0CB0 \u0C85\u0CB0\u0CCD\u0CA5 \u0CAE\u0C97\u0CC1 \u0CB8\u0C82\u0CAA\u0CC2\u0CB0\u0CCD\u0CA3 \u0CB8\u0CB0\u0CBF\u0CAF\u0CBE\u0C97\u0CBF\u0CA6\u0CC6 \u0C8E\u0C82\u0CA6\u0CB2\u0CCD\u0CB2. \u0CB2\u0C95\u0CCD\u0CB7\u0CA3\u0C97\u0CB3\u0CC1 72 \u0C97\u0C82\u0C9F\u0CC6\u0C97\u0CB3 \u0C92\u0CB3\u0C97\u0CC6 \u0C95\u0CBE\u0CA3\u0CBF\u0CB8\u0CBF\u0C95\u0CCA\u0CB3\u0CCD\u0CB3\u0CAC\u0CB9\u0CC1\u0CA6\u0CC1. \u0C95\u0CC1\u0C9F\u0CC1\u0C82\u0CAC\u0CA6 \u0CAB\u0CBE\u0CB2\u0CCB-\u0C85\u0CAA\u0CCD \u0C95\u0CB0\u0CC6\u0C97\u0CB3\u0CC1 \u0C88\u0C97 \u0CB6\u0CC1\u0CB0\u0CC1\u0CB5\u0CBE\u0C97\u0CC1\u0CA4\u0CCD\u0CA4\u0CB5\u0CC6. \u0C95\u0CC7\u0CB5\u0CB2 \u0CB5\u0CC8\u0CA6\u0CCD\u0CAF\u0CB0\u0CC1 \u0CAE\u0CBE\u0CA4\u0CCD\u0CB0 \u0C92\u0CAA\u0CCD\u0CAA\u0CBF\u0C97\u0CC6 \u0CA8\u0CC0\u0CA1\u0CAC\u0CB2\u0CCD\u0CB2\u0CB0\u0CC1."
    })
  });
  var FAMILY_QUESTIONS = Object.freeze([
    {
      id: "family_danger",
      part: 0,
      speaker: "parent",
      type: "yes_no",
      category: "danger",
      source: "CDC HEADS UP + FIFA/WHO Suspect and Protect (2024) 72-hour monitoring",
      shortLabel: { en: "Family danger check", hi: "\u092A\u0930\u093F\u0935\u093E\u0930 \u0916\u0924\u0930\u0947 \u0915\u0940 \u091C\u093E\u0901\u091A", kn: "\u0C95\u0CC1\u0C9F\u0CC1\u0C82\u0CAC \u0C85\u0CAA\u0CBE\u0CAF\u0CA6 \u0CAA\u0CB0\u0CBF\u0CB6\u0CC0\u0CB2\u0CA8\u0CC6" },
      text: {
        en: "Touchline check-in for your child\u2019s head knock. Right now, do you see any danger sign: worsening headache, repeated vomiting, seizure, weakness or numbness, extreme drowsiness or hard to wake, or unusual confusion?",
        hi: "\u0906\u092A\u0915\u0947 \u092C\u091A\u094D\u091A\u0947 \u0915\u0947 \u0938\u093F\u0930 \u0915\u0940 \u091A\u094B\u091F \u0915\u0947 \u0932\u093F\u090F \u091F\u091A\u0932\u093E\u0907\u0928 \u092B\u093C\u0949\u0932\u094B-\u0905\u092A \u0915\u0949\u0932\u0964 \u0915\u094D\u092F\u093E \u0905\u092D\u0940 \u0915\u094B\u0908 \u0916\u0924\u0930\u0947 \u0915\u093E \u0938\u0902\u0915\u0947\u0924 \u0939\u0948: \u092C\u0922\u093C\u0924\u093E \u0938\u093F\u0930\u0926\u0930\u094D\u0926, \u092C\u093E\u0930-\u092C\u093E\u0930 \u0909\u0932\u094D\u091F\u0940, \u0926\u094C\u0930\u093E, \u0915\u092E\u091C\u093C\u094B\u0930\u0940 \u092F\u093E \u0938\u0941\u0928\u094D\u0928\u092A\u0928, \u091C\u093C\u094D\u092F\u093E\u0926\u093E \u0928\u0940\u0902\u0926 \u0906\u0928\u093E \u092F\u093E \u091C\u093E\u0917 \u0928 \u092A\u093E\u0928\u093E, \u092F\u093E \u0905\u091C\u0940\u092C \u092D\u094D\u0930\u092E?",
        kn: "\u0CA8\u0CBF\u0CAE\u0CCD\u0CAE \u0CAE\u0C97\u0CC1\u0CB5\u0CBF\u0CA8 \u0CA4\u0CB2\u0CC6\u0C97\u0CC6 \u0C86\u0CA6 \u0CAA\u0CC6\u0C9F\u0CCD\u0C9F\u0CBF\u0C97\u0CBE\u0C97\u0CBF \u0C9F\u0C9A\u0CCD\u200C\u0CB2\u0CC8\u0CA8\u0CCD \u0CAB\u0CBE\u0CB2\u0CCB-\u0C85\u0CAA\u0CCD \u0C95\u0CB0\u0CC6. \u0C88\u0C97 \u0CAF\u0CBE\u0CB5\u0CC1\u0CA6\u0CBE\u0CA6\u0CB0\u0CC2 \u0C85\u0CAA\u0CBE\u0CAF\u0CA6 \u0CB2\u0C95\u0CCD\u0CB7\u0CA3 \u0C87\u0CA6\u0CC6\u0CAF\u0CC7: \u0CB9\u0CC6\u0C9A\u0CCD\u0C9A\u0CC1\u0CA4\u0CCD\u0CA4\u0CBF\u0CB0\u0CC1\u0CB5 \u0CA4\u0CB2\u0CC6\u0CA8\u0CCB\u0CB5\u0CC1, \u0CAE\u0CA4\u0CCD\u0CA4\u0CC6 \u0CAE\u0CA4\u0CCD\u0CA4\u0CC6 \u0CB5\u0CBE\u0C82\u0CA4\u0CBF, \u0CB8\u0CC6\u0CB3\u0CC6\u0CA4, \u0CA6\u0CCC\u0CB0\u0CCD\u0CAC\u0CB2\u0CCD\u0CAF \u0C85\u0CA5\u0CB5\u0CBE \u0C9C\u0CCB\u0CAE\u0CC1, \u0C85\u0CA4\u0CBF\u0CAF\u0CBE\u0CA6 \u0CA8\u0CBF\u0CA6\u0CCD\u0CB0\u0CC6/\u0C8E\u0CAC\u0CCD\u0CAC\u0CBF\u0CB8\u0CBF\u0CA6\u0CB0\u0CC2 \u0C8F\u0CB3\u0CA6\u0CBF\u0CB0\u0CC1\u0CB5\u0CC1\u0CA6\u0CC1, \u0C85\u0CA5\u0CB5\u0CBE \u0CB5\u0CBF\u0C9A\u0CBF\u0CA4\u0CCD\u0CB0 \u0C97\u0CCA\u0C82\u0CA6\u0CB2?"
      },
      retryText: {
        en: "Please answer yes or no: any danger sign right now?",
        hi: "\u0915\u0943\u092A\u092F\u093E \u0939\u093E\u0901 \u092F\u093E \u0928\u0939\u0940\u0902 \u092C\u0924\u093E\u090F\u0902: \u0915\u094D\u092F\u093E \u0905\u092D\u0940 \u0915\u094B\u0908 \u0916\u0924\u0930\u0947 \u0915\u093E \u0938\u0902\u0915\u0947\u0924 \u0939\u0948?",
        kn: "\u0CA6\u0CAF\u0CB5\u0CBF\u0C9F\u0CCD\u0C9F\u0CC1 \u0CB9\u0CCC\u0CA6\u0CC1 \u0C85\u0CA5\u0CB5\u0CBE \u0C87\u0CB2\u0CCD\u0CB2 \u0CB9\u0CC7\u0CB3\u0CBF: \u0C88\u0C97 \u0C85\u0CAA\u0CBE\u0CAF\u0CA6 \u0CB2\u0C95\u0CCD\u0CB7\u0CA3 \u0C87\u0CA6\u0CC6\u0CAF\u0CC7?"
      },
      chips: {
        en: [
          { label: "No danger signs", text: "No danger signs" },
          { label: "YES \u2014 vomiting", text: "Yes, repeated vomiting" }
        ],
        hi: [
          { label: "\u0915\u094B\u0908 \u0916\u0924\u0930\u093E \u0928\u0939\u0940\u0902", text: "\u0928\u0939\u0940\u0902, \u0915\u094B\u0908 \u0916\u0924\u0930\u0947 \u0915\u093E \u0938\u0902\u0915\u0947\u0924 \u0928\u0939\u0940\u0902" },
          { label: "\u0939\u093E\u0901 \u2014 \u0909\u0932\u094D\u091F\u0940", text: "\u0939\u093E\u0901, \u092C\u093E\u0930-\u092C\u093E\u0930 \u0909\u0932\u094D\u091F\u0940 \u0939\u0941\u0908" }
        ],
        kn: [
          { label: "\u0C85\u0CAA\u0CBE\u0CAF \u0C87\u0CB2\u0CCD\u0CB2", text: "\u0C87\u0CB2\u0CCD\u0CB2, \u0C85\u0CAA\u0CBE\u0CAF\u0CA6 \u0CB2\u0C95\u0CCD\u0CB7\u0CA3 \u0C87\u0CB2\u0CCD\u0CB2" },
          { label: "\u0CB9\u0CCC\u0CA6\u0CC1 \u2014 \u0CB5\u0CBE\u0C82\u0CA4\u0CBF", text: "\u0CB9\u0CCC\u0CA6\u0CC1, \u0CAE\u0CA4\u0CCD\u0CA4\u0CC6 \u0CAE\u0CA4\u0CCD\u0CA4\u0CC6 \u0CB5\u0CBE\u0C82\u0CA4\u0CBF \u0C86\u0CAF\u0CBF\u0CA4\u0CC1" }
        ]
      }
    },
    {
      id: "family_symptoms",
      part: 0,
      speaker: "parent",
      type: "yes_no",
      category: "symptom",
      source: "CDC HEADS UP + FIFA/WHO Suspect and Protect (2024) 72-hour monitoring",
      shortLabel: { en: "Family symptom check", hi: "\u092A\u0930\u093F\u0935\u093E\u0930 \u0932\u0915\u094D\u0937\u0923 \u091C\u093E\u0901\u091A", kn: "\u0C95\u0CC1\u0C9F\u0CC1\u0C82\u0CAC \u0CB2\u0C95\u0CCD\u0CB7\u0CA3 \u0CAA\u0CB0\u0CBF\u0CB6\u0CC0\u0CB2\u0CA8\u0CC6" },
      text: {
        en: "Any headache, dizziness, feeling sick, blurry vision, fogginess, or still not feeling right?",
        hi: "\u0915\u094D\u092F\u093E \u0938\u093F\u0930\u0926\u0930\u094D\u0926, \u091A\u0915\u094D\u0915\u0930, \u091C\u0940 \u092E\u093F\u091A\u0932\u093E\u0928\u093E, \u0927\u0941\u0901\u0927\u0932\u093E \u0926\u093F\u0916\u0928\u093E, \u0938\u0941\u0938\u094D\u0924\u0940, \u092F\u093E \u0905\u092D\u0940 \u092D\u0940 \u0920\u0940\u0915 \u0928 \u0932\u0917\u0928\u093E \u0939\u0948?",
        kn: "\u0CA4\u0CB2\u0CC6\u0CA8\u0CCB\u0CB5\u0CC1, \u0CA4\u0CB2\u0CC6 \u0CB8\u0CC1\u0CA4\u0CCD\u0CA4\u0CC1, \u0CB5\u0CBE\u0C95\u0CB0\u0CBF\u0C95\u0CC6, \u0CA6\u0CC3\u0CB7\u0CCD\u0C9F\u0CBF \u0CAE\u0C82\u0C9C\u0CBE\u0C97\u0CC1\u0CB5\u0CC1\u0CA6\u0CC1, \u0CAE\u0C82\u0C95\u0CC1, \u0C85\u0CA5\u0CB5\u0CBE \u0C87\u0CA8\u0CCD\u0CA8\u0CC2 \u0CB8\u0CB0\u0CBF\u0CAF\u0CBE\u0C97\u0CBF \u0C85\u0CA8\u0CCD\u0CA8\u0CBF\u0CB8\u0CA6\u0CBF\u0CB0\u0CC1\u0CB5\u0CC1\u0CA6\u0CC1 \u0C87\u0CA6\u0CC6\u0CAF\u0CC7?"
      },
      retryText: {
        en: "Please answer yes or no: any symptoms like headache or dizziness?",
        hi: "\u0915\u0943\u092A\u092F\u093E \u0939\u093E\u0901 \u092F\u093E \u0928\u0939\u0940\u0902 \u092C\u0924\u093E\u090F\u0902: \u0915\u094D\u092F\u093E \u0938\u093F\u0930\u0926\u0930\u094D\u0926 \u092F\u093E \u091A\u0915\u094D\u0915\u0930 \u091C\u0948\u0938\u093E \u0915\u094B\u0908 \u0932\u0915\u094D\u0937\u0923 \u0939\u0948?",
        kn: "\u0CA6\u0CAF\u0CB5\u0CBF\u0C9F\u0CCD\u0C9F\u0CC1 \u0CB9\u0CCC\u0CA6\u0CC1 \u0C85\u0CA5\u0CB5\u0CBE \u0C87\u0CB2\u0CCD\u0CB2 \u0CB9\u0CC7\u0CB3\u0CBF: \u0CA4\u0CB2\u0CC6\u0CA8\u0CCB\u0CB5\u0CC1 \u0C85\u0CA5\u0CB5\u0CBE \u0CA4\u0CB2\u0CC6 \u0CB8\u0CC1\u0CA4\u0CCD\u0CA4\u0CC1 \u0C87\u0CA6\u0CC6\u0CAF\u0CC7?"
      },
      chips: {
        en: [
          { label: "No symptoms", text: "No symptoms" },
          { label: "Yes, mild headache", text: "Yes, mild headache" }
        ],
        hi: [
          { label: "\u0915\u094B\u0908 \u0932\u0915\u094D\u0937\u0923 \u0928\u0939\u0940\u0902", text: "\u0928\u0939\u0940\u0902, \u0915\u094B\u0908 \u0932\u0915\u094D\u0937\u0923 \u0928\u0939\u0940\u0902" },
          { label: "\u0939\u093E\u0901, \u0939\u0932\u094D\u0915\u093E \u0938\u093F\u0930\u0926\u0930\u094D\u0926", text: "\u0939\u093E\u0901, \u0939\u0932\u094D\u0915\u093E \u0938\u093F\u0930\u0926\u0930\u094D\u0926 \u0939\u0948" }
        ],
        kn: [
          { label: "\u0CB2\u0C95\u0CCD\u0CB7\u0CA3 \u0C87\u0CB2\u0CCD\u0CB2", text: "\u0C87\u0CB2\u0CCD\u0CB2, \u0CAF\u0CBE\u0CB5 \u0CB2\u0C95\u0CCD\u0CB7\u0CA3\u0CB5\u0CC2 \u0C87\u0CB2\u0CCD\u0CB2" },
          { label: "\u0CB9\u0CCC\u0CA6\u0CC1, \u0CA4\u0CB2\u0CC6\u0CA8\u0CCB\u0CB5\u0CC1", text: "\u0CB9\u0CCC\u0CA6\u0CC1, \u0CB8\u0CCD\u0CB5\u0CB2\u0CCD\u0CAA \u0CA4\u0CB2\u0CC6\u0CA8\u0CCB\u0CB5\u0CC1 \u0C87\u0CA6\u0CC6" }
        ]
      }
    }
  ]);
  var FAMILY_OUTCOME_SCRIPTS = Object.freeze({
    red: Object.freeze({
      en: "GO TO HOSPITAL NOW. Call 108 or take your child to emergency care immediately. We have sent an alert to the coach and cancelled the remaining check-in calls.",
      hi: "\u0905\u092D\u0940 \u0905\u0938\u094D\u092A\u0924\u093E\u0932 \u091C\u093E\u090F\u0902\u0964 \u0924\u0941\u0930\u0902\u0924 108 \u092A\u0930 \u0915\u0949\u0932 \u0915\u0930\u0947\u0902 \u092F\u093E \u092C\u091A\u094D\u091A\u0947 \u0915\u094B \u0907\u092E\u0930\u091C\u0947\u0902\u0938\u0940 \u092E\u0947\u0902 \u0932\u0947 \u091C\u093E\u090F\u0902\u0964 \u0939\u092E\u0928\u0947 \u0915\u094B\u091A \u0915\u094B \u0905\u0932\u0930\u094D\u091F \u092D\u0947\u091C \u0926\u093F\u092F\u093E \u0939\u0948 \u0914\u0930 \u092C\u093E\u0915\u093C\u0940 \u0938\u092D\u0940 \u0915\u0949\u0932 \u0930\u0926\u094D\u0926 \u0915\u0930 \u0926\u093F\u090F \u0939\u0948\u0902\u0964",
      kn: "\u0C88\u0C97\u0CB2\u0CC7 \u0C86\u0CB8\u0CCD\u0CAA\u0CA4\u0CCD\u0CB0\u0CC6\u0C97\u0CC6 \u0CB9\u0CCB\u0C97\u0CBF. \u0CA4\u0C95\u0CCD\u0CB7\u0CA3 108 \u0C97\u0CC6 \u0C95\u0CB0\u0CC6 \u0CAE\u0CBE\u0CA1\u0CBF \u0C85\u0CA5\u0CB5\u0CBE \u0CAE\u0C97\u0CC1\u0CB5\u0CA8\u0CCD\u0CA8\u0CC1 \u0CA4\u0CC1\u0CB0\u0CCD\u0CA4\u0CC1 \u0C9A\u0CBF\u0C95\u0CBF\u0CA4\u0CCD\u0CB8\u0CC6\u0C97\u0CC6 \u0C95\u0CB0\u0CC6\u0CA6\u0CC1\u0C95\u0CCA\u0C82\u0CA1\u0CC1 \u0CB9\u0CCB\u0C97\u0CBF. \u0CA8\u0CBE\u0CB5\u0CC1 \u0C95\u0CCB\u0C9A\u0CCD\u200C\u0C97\u0CC6 \u0C8E\u0C9A\u0CCD\u0C9A\u0CB0\u0CBF\u0C95\u0CC6 \u0CB8\u0C82\u0CA6\u0CC7\u0CB6 \u0C95\u0CB3\u0CC1\u0CB9\u0CBF\u0CB8\u0CBF\u0CA6\u0CCD\u0CA6\u0CC7\u0CB5\u0CC6 \u0CAE\u0CA4\u0CCD\u0CA4\u0CC1 \u0C89\u0CB3\u0CBF\u0CA6 \u0C95\u0CB0\u0CC6\u0C97\u0CB3\u0CA8\u0CCD\u0CA8\u0CC1 \u0CB0\u0CA6\u0CCD\u0CA6\u0CC1\u0C97\u0CCA\u0CB3\u0CBF\u0CB8\u0CBF\u0CA6\u0CCD\u0CA6\u0CC7\u0CB5\u0CC6."
    }),
    amber: Object.freeze({
      en: "Symptoms noted. Keep your child resting, no sport or screens that worsen symptoms, and see a doctor. The next scheduled check-in will still call.",
      hi: "\u0932\u0915\u094D\u0937\u0923 \u0926\u0930\u094D\u091C \u0939\u0941\u090F\u0964 \u092C\u091A\u094D\u091A\u0947 \u0915\u094B \u0906\u0930\u093E\u092E \u0926\u0947\u0902, \u0916\u0947\u0932 \u0938\u0947 \u0926\u0942\u0930 \u0930\u0916\u0947\u0902 \u0914\u0930 \u0921\u0949\u0915\u094D\u091F\u0930 \u0915\u094B \u0926\u093F\u0916\u093E\u090F\u0902\u0964 \u0905\u0917\u0932\u093E \u0928\u093F\u0930\u094D\u0927\u093E\u0930\u093F\u0924 \u0915\u0949\u0932 \u092B\u093F\u0930 \u092D\u0940 \u0906\u090F\u0917\u093E\u0964",
      kn: "\u0CB2\u0C95\u0CCD\u0CB7\u0CA3\u0C97\u0CB3\u0CA8\u0CCD\u0CA8\u0CC1 \u0CA6\u0CBE\u0C96\u0CB2\u0CBF\u0CB8\u0CB2\u0CBE\u0C97\u0CBF\u0CA6\u0CC6. \u0CAE\u0C97\u0CC1\u0CB5\u0CBF\u0C97\u0CC6 \u0CB5\u0CBF\u0CB6\u0CCD\u0CB0\u0CBE\u0C82\u0CA4\u0CBF \u0CA8\u0CC0\u0CA1\u0CBF, \u0C86\u0C9F\u0CA6\u0CBF\u0C82\u0CA6 \u0CA6\u0CC2\u0CB0\u0CB5\u0CBF\u0CA1\u0CBF \u0CAE\u0CA4\u0CCD\u0CA4\u0CC1 \u0CB5\u0CC8\u0CA6\u0CCD\u0CAF\u0CB0\u0CBF\u0C97\u0CC6 \u0CA4\u0CCB\u0CB0\u0CBF\u0CB8\u0CBF. \u0CAE\u0CC1\u0C82\u0CA6\u0CBF\u0CA8 \u0CA8\u0CBF\u0C97\u0CA6\u0CBF\u0CA4 \u0C95\u0CB0\u0CC6 \u0CAC\u0CB0\u0CB2\u0CBF\u0CA6\u0CC6."
    }),
    green: Object.freeze({
      en: "No signs reported on this call. Keep watching over the full 72 hours \u2014 only a doctor clears return to play. We will call at the next check-in time.",
      hi: "\u0907\u0938 \u0915\u0949\u0932 \u092A\u0930 \u0915\u094B\u0908 \u0932\u0915\u094D\u0937\u0923 \u0928\u0939\u0940\u0902 \u092C\u0924\u093E\u092F\u093E \u0917\u092F\u093E\u0964 \u092A\u0942\u0930\u0947 72 \u0918\u0902\u091F\u0947 \u0928\u091C\u093C\u0930 \u0930\u0916\u0947\u0902 \u2014 \u0938\u093F\u0930\u094D\u092B\u093C \u0921\u0949\u0915\u094D\u091F\u0930 \u0939\u0940 \u0916\u0947\u0932\u0928\u0947 \u0915\u0940 \u0907\u091C\u093E\u091C\u093C\u0924 \u0926\u0947 \u0938\u0915\u0924\u093E \u0939\u0948\u0964 \u0905\u0917\u0932\u0940 \u0928\u093F\u0930\u094D\u0927\u093E\u0930\u093F\u0924 \u0915\u0949\u0932 \u0938\u092E\u092F \u092A\u0930 \u0906\u090F\u0917\u0940\u0964",
      kn: "\u0C88 \u0C95\u0CB0\u0CC6\u0CAF\u0CB2\u0CCD\u0CB2\u0CBF \u0CAF\u0CBE\u0CB5\u0CC1\u0CA6\u0CC7 \u0CB2\u0C95\u0CCD\u0CB7\u0CA3 \u0C95\u0C82\u0CA1\u0CC1\u0CAC\u0C82\u0CA6\u0CBF\u0CB2\u0CCD\u0CB2. \u0CAA\u0CC2\u0CB0\u0CCD\u0CA4\u0CBF 72 \u0C97\u0C82\u0C9F\u0CC6 \u0C97\u0CAE\u0CA8\u0CBF\u0CB8\u0CC1\u0CA4\u0CCD\u0CA4\u0CBF\u0CB0\u0CBF \u2014 \u0C95\u0CC7\u0CB5\u0CB2 \u0CB5\u0CC8\u0CA6\u0CCD\u0CAF\u0CB0\u0CC1 \u0CAE\u0CBE\u0CA4\u0CCD\u0CB0 \u0C86\u0C9F\u0C95\u0CCD\u0C95\u0CC6 \u0C92\u0CAA\u0CCD\u0CAA\u0CBF\u0C97\u0CC6 \u0CA8\u0CC0\u0CA1\u0CAC\u0CB2\u0CCD\u0CB2\u0CB0\u0CC1. \u0CAE\u0CC1\u0C82\u0CA6\u0CBF\u0CA8 \u0CB8\u0CAE\u0CAF\u0CA6\u0CB2\u0CCD\u0CB2\u0CBF \u0CA8\u0CBE\u0CB5\u0CC1 \u0CAE\u0CA4\u0CCD\u0CA4\u0CC6 \u0C95\u0CB0\u0CC6 \u0CAE\u0CBE\u0CA1\u0CC1\u0CA4\u0CCD\u0CA4\u0CC7\u0CB5\u0CC6."
    })
  });

  // src/bus/canonical.js
  function canonicalJson(value) {
    return JSON.stringify(sortKeys(value));
  }
  function sortKeys(value) {
    if (value === null || typeof value !== "object") {
      return value;
    }
    if (Array.isArray(value)) {
      return value.map(sortKeys);
    }
    const sorted = {};
    const keys = Object.keys(value).sort();
    for (const key of keys) {
      const v = value[key];
      if (v !== void 0) {
        sorted[key] = sortKeys(v);
      }
    }
    return sorted;
  }
  function deepClone(value) {
    if (value === null || typeof value !== "object") return value;
    if (Array.isArray(value)) return value.map(deepClone);
    const copy = {};
    for (const key of Object.keys(value)) {
      copy[key] = deepClone(value[key]);
    }
    return copy;
  }

  // src/bus/sha256-pure.js
  var K = new Uint32Array([
    1116352408,
    1899447441,
    3049323471,
    3921009573,
    961987163,
    1508970993,
    2453635748,
    2870763221,
    3624381080,
    310598401,
    607225278,
    1426881987,
    1925078388,
    2162078206,
    2614888103,
    3248222580,
    3835390401,
    4022224774,
    264347078,
    604807628,
    770255983,
    1249150122,
    1555081692,
    1996064986,
    2554220882,
    2821834349,
    2952996808,
    3210313671,
    3336571891,
    3584528711,
    113926993,
    338241895,
    666307205,
    773529912,
    1294757372,
    1396182291,
    1695183700,
    1986661051,
    2177026350,
    2456956037,
    2730485921,
    2820302411,
    3259730800,
    3345764771,
    3516065817,
    3600352804,
    4094571909,
    275423344,
    430227734,
    506948616,
    659060556,
    883997877,
    958139571,
    1322822218,
    1537002063,
    1747873779,
    1955562222,
    2024104815,
    2227730452,
    2361852424,
    2428436474,
    2756734187,
    3204031479,
    3329325298
  ]);
  var encoder = new TextEncoder();
  function rotr(x, n) {
    return x >>> n | x << 32 - n;
  }
  function sha256Hex(input) {
    const bytes = encoder.encode(String(input));
    const bitLen = bytes.length * 8;
    const paddedLen = Math.ceil((bytes.length + 9) / 64) * 64;
    const padded = new Uint8Array(paddedLen);
    padded.set(bytes);
    padded[bytes.length] = 128;
    const view = new DataView(padded.buffer);
    const highBits = Math.floor(bitLen / 4294967296);
    const lowBits = bitLen >>> 0;
    view.setUint32(paddedLen - 8, highBits, false);
    view.setUint32(paddedLen - 4, lowBits, false);
    let h0 = 1779033703;
    let h1 = 3144134277;
    let h2 = 1013904242;
    let h3 = 2773480762;
    let h4 = 1359893119;
    let h5 = 2600822924;
    let h6 = 528734635;
    let h7 = 1541459225;
    const w = new Uint32Array(64);
    for (let offset = 0; offset < paddedLen; offset += 64) {
      for (let i = 0; i < 16; i++) {
        w[i] = view.getUint32(offset + i * 4, false);
      }
      for (let i = 16; i < 64; i++) {
        const s0 = (rotr(w[i - 15], 7) ^ rotr(w[i - 15], 18) ^ w[i - 15] >>> 3) >>> 0;
        const s1 = (rotr(w[i - 2], 17) ^ rotr(w[i - 2], 19) ^ w[i - 2] >>> 10) >>> 0;
        w[i] = w[i - 16] + s0 + w[i - 7] + s1 >>> 0;
      }
      let a = h0;
      let b = h1;
      let c = h2;
      let d = h3;
      let e = h4;
      let f = h5;
      let g = h6;
      let h = h7;
      for (let i = 0; i < 64; i++) {
        const S1 = (rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25)) >>> 0;
        const ch = (e & f ^ ~e & g) >>> 0;
        const temp1 = h + S1 + ch + K[i] + w[i] >>> 0;
        const S0 = (rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22)) >>> 0;
        const maj = (a & b ^ a & c ^ b & c) >>> 0;
        const temp2 = S0 + maj >>> 0;
        h = g;
        g = f;
        f = e;
        e = d + temp1 >>> 0;
        d = c;
        c = b;
        b = a;
        a = temp1 + temp2 >>> 0;
      }
      h0 = h0 + a >>> 0;
      h1 = h1 + b >>> 0;
      h2 = h2 + c >>> 0;
      h3 = h3 + d >>> 0;
      h4 = h4 + e >>> 0;
      h5 = h5 + f >>> 0;
      h6 = h6 + g >>> 0;
      h7 = h7 + h >>> 0;
    }
    return [h0, h1, h2, h3, h4, h5, h6, h7].map((n) => (n >>> 0).toString(16).padStart(8, "0")).join("");
  }

  // src/bus/bus.js
  var GENESIS_HASH = "0".repeat(64);
  var AGENTS = Object.freeze([
    "Line",
    "Examiner",
    "Interpreter",
    "Referee",
    "Watcher",
    "Scribe"
  ]);
  var ALLOWED_EMISSIONS = Object.freeze({
    Line: Object.freeze(["heard", "hangup"]),
    Examiner: Object.freeze(["ask", "skip", "done"]),
    Interpreter: Object.freeze(["reading"]),
    Referee: Object.freeze(["sign", "outcome"]),
    Watcher: Object.freeze(["plan", "alert", "cancel"]),
    Scribe: Object.freeze(["seal"])
  });
  var OUTCOMES = Object.freeze(["EMERGENCY", "REMOVE", "NO_SIGNS_YET"]);
  var QUESTION_TYPES = /* @__PURE__ */ new Set(["yes_no", "player_name", "coach_fact", "orientation"]);
  var READING_SOURCES = /* @__PURE__ */ new Set(["rules", "model", "model_overruled"]);
  var SPEAKERS = /* @__PURE__ */ new Set(["coach", "player", "parent"]);
  var SIGN_CATEGORIES = /* @__PURE__ */ new Set(["danger", "observed", "orientation", "symptom", "dropped"]);
  var ALERT_TARGETS = /* @__PURE__ */ new Set(["hospital_108", "coach_sms"]);
  function isNonEmptyString(v) {
    return typeof v === "string" && v.trim().length > 0;
  }
  function isPositiveInt(v) {
    return typeof v === "number" && Number.isInteger(v) && v >= 1;
  }
  function isPlainObject(v) {
    return v !== null && typeof v === "object" && !Array.isArray(v);
  }
  function checkShape(type, payload) {
    if (!isPlainObject(payload)) {
      return "payload must be a plain object";
    }
    switch (type) {
      case "heard": {
        if (!isNonEmptyString(payload.questionId)) return "heard.questionId must be a non-empty string";
        if (!isPositiveInt(payload.attempt)) return "heard.attempt must be a positive integer";
        if (typeof payload.text !== "string") return "heard.text must be a string";
        if (payload.silence !== void 0 && typeof payload.silence !== "boolean") {
          return "heard.silence must be a boolean";
        }
        if (payload.text.trim().length === 0 && payload.silence !== true) {
          return "heard must contain non-empty text or silence: true";
        }
        return null;
      }
      case "hangup": {
        if (!isNonEmptyString(payload.reason)) return "hangup.reason must be a non-empty string";
        return null;
      }
      case "ask": {
        if (!isNonEmptyString(payload.questionId)) return "ask.questionId must be a non-empty string";
        if (!isPositiveInt(payload.attempt)) return "ask.attempt must be a positive integer";
        if (!isNonEmptyString(payload.lang)) return "ask.lang must be a non-empty string";
        if (!isNonEmptyString(payload.text)) return "ask.text must be a non-empty string";
        if (!SPEAKERS.has(payload.speaker)) return "ask.speaker must be coach, player, or parent";
        if (payload.part !== void 0 && (typeof payload.part !== "number" || payload.part < 0)) {
          return "ask.part must be a non-negative number";
        }
        return null;
      }
      case "skip": {
        if (!isNonEmptyString(payload.questionId)) return "skip.questionId must be a non-empty string";
        if (!isNonEmptyString(payload.reason)) return "skip.reason must be a non-empty string";
        return null;
      }
      case "done": {
        if (!OUTCOMES.includes(payload.outcome)) return "done.outcome must be one of the 3 fixed outcomes";
        if (!OUTCOMES.includes(payload.examinerOutcome)) return "done.examinerOutcome must be a valid outcome";
        if (!OUTCOMES.includes(payload.refereeOutcome)) return "done.refereeOutcome must be a valid outcome";
        if (typeof payload.disagreement !== "boolean") return "done.disagreement must be a boolean";
        if (!Array.isArray(payload.reasons) || !payload.reasons.every((r) => typeof r === "string")) {
          return "done.reasons must be a string array";
        }
        if (!isNonEmptyString(payload.lang)) return "done.lang must be a non-empty string";
        return null;
      }
      case "reading": {
        if (!isNonEmptyString(payload.questionId)) return "reading.questionId must be a non-empty string";
        if (!isPositiveInt(payload.attempt)) return "reading.attempt must be a positive integer";
        if (!QUESTION_TYPES.has(payload.questionType)) return "reading.questionType is invalid";
        if (!isNonEmptyString(payload.value)) return "reading.value must be a non-empty string";
        if (!READING_SOURCES.has(payload.source)) return "reading.source must be rules, model, or model_overruled";
        if (payload.evidence !== void 0 && typeof payload.evidence !== "string") {
          return "reading.evidence must be a string";
        }
        if (payload.overruled !== void 0 && typeof payload.overruled !== "string") {
          return "reading.overruled must be a string";
        }
        if (payload.source === "model_overruled" && !isNonEmptyString(payload.overruled)) {
          return "reading.overruled reason is required when source is model_overruled";
        }
        return null;
      }
      case "sign": {
        if (!isNonEmptyString(payload.questionId)) return "sign.questionId must be a non-empty string";
        if (!SIGN_CATEGORIES.has(payload.category)) return "sign.category is invalid";
        if (!isNonEmptyString(payload.value)) return "sign.value must be a non-empty string";
        if (!isNonEmptyString(payload.reason)) return "sign.reason must be a non-empty string";
        return null;
      }
      case "outcome": {
        if (!OUTCOMES.includes(payload.outcome)) return "outcome.outcome must be one of the 3 fixed outcomes";
        if (!Array.isArray(payload.reasons) || !payload.reasons.every((r) => typeof r === "string")) {
          return "outcome.reasons must be a string array";
        }
        if (typeof payload.signCount !== "number" || !Number.isInteger(payload.signCount) || payload.signCount < 0) {
          return "outcome.signCount must be a non-negative integer";
        }
        return null;
      }
      case "plan": {
        if (!Array.isArray(payload.schedule)) return "plan.schedule must be an array";
        for (const item of payload.schedule) {
          if (!isPlainObject(item)) return "plan.schedule items must be objects";
          if (!isNonEmptyString(item.id)) return "plan.schedule item.id must be a non-empty string";
          if (!isNonEmptyString(item.slot)) return "plan.schedule item.slot must be a non-empty string";
          if (!isNonEmptyString(item.label)) return "plan.schedule item.label must be a non-empty string";
          if (typeof item.scheduledAt !== "number") return "plan.schedule item.scheduledAt must be a number";
          if (typeof item.delaySimMs !== "number") return "plan.schedule item.delaySimMs must be a number";
          if (!isNonEmptyString(item.lang)) return "plan.schedule item.lang must be a non-empty string";
        }
        return null;
      }
      case "alert": {
        if (payload.severity !== "EMERGENCY") return "alert.severity must be EMERGENCY";
        if (!ALERT_TARGETS.has(payload.target)) return "alert.target must be hospital_108 or coach_sms";
        if (!isNonEmptyString(payload.message)) return "alert.message must be a non-empty string";
        return null;
      }
      case "cancel": {
        if (!Array.isArray(payload.cancelledCallIds) || !payload.cancelledCallIds.every((id) => typeof id === "string")) {
          return "cancel.cancelledCallIds must be a string array";
        }
        if (!isNonEmptyString(payload.reason)) return "cancel.reason must be a non-empty string";
        return null;
      }
      case "seal": {
        if (!isNonEmptyString(payload.recordId)) return "seal.recordId must be a non-empty string";
        if (!isNonEmptyString(payload.headHash)) return "seal.headHash must be a non-empty string";
        if (typeof payload.entryCount !== "number" || !Number.isInteger(payload.entryCount) || payload.entryCount < 0) {
          return "seal.entryCount must be a non-negative integer";
        }
        if (typeof payload.traceVerified !== "boolean") return "seal.traceVerified must be a boolean";
        return null;
      }
      default:
        return `unknown message type: ${type}`;
    }
  }
  function evidenceWordsInHeard(evidence, heardText) {
    if (!isNonEmptyString(evidence) || !isNonEmptyString(heardText)) return false;
    const cleanWord = (w) => w.toLowerCase().replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, "");
    const heardLower = heardText.toLowerCase();
    const heardSet = new Set(
      heardLower.split(/\s+/u).map(cleanWord).filter(Boolean)
    );
    const evWords = evidence.trim().split(/\s+/u).map(cleanWord).filter(Boolean);
    if (evWords.length === 0) return false;
    return evWords.every((w) => heardSet.has(w) || heardLower.includes(w));
  }
  function buildEntryBody(entry) {
    return canonicalJson({
      seq: entry.seq,
      ts: entry.ts,
      sessionId: entry.sessionId,
      agent: entry.agent,
      type: entry.type,
      status: entry.status,
      reason: entry.reason ?? null,
      payload: entry.payload
    });
  }
  function verifyTrace(entries, hashFn = sha256Hex) {
    if (!Array.isArray(entries)) {
      return { ok: false, brokenIndex: 0, seq: 0, reason: "trace is not an array" };
    }
    let expectedPrev = GENESIS_HASH;
    for (let i = 0; i < entries.length; i++) {
      const entry = entries[i];
      if (!entry || typeof entry !== "object") {
        return { ok: false, brokenIndex: i, seq: i + 1, reason: "entry is not an object" };
      }
      if (entry.seq !== i + 1) {
        return { ok: false, brokenIndex: i, seq: entry.seq, reason: `sequence mismatch: expected ${i + 1}, got ${entry.seq}` };
      }
      if (entry.prev !== expectedPrev) {
        return { ok: false, brokenIndex: i, seq: entry.seq, reason: "prev hash link broken" };
      }
      const recomputed = hashFn(entry.prev + buildEntryBody(entry));
      if (entry.hash !== recomputed) {
        return { ok: false, brokenIndex: i, seq: entry.seq, reason: "entry hash does not match contents" };
      }
      expectedPrev = entry.hash;
    }
    return {
      ok: true,
      brokenIndex: -1,
      count: entries.length,
      headHash: entries.length === 0 ? GENESIS_HASH : entries[entries.length - 1].hash
    };
  }
  var Bus = class {
    constructor({ sessionId = "touchline-session", hashFn = sha256Hex, clock = () => Date.now() } = {}) {
      this.sessionId = sessionId;
      this.hashFn = hashFn;
      this.clock = clock;
      this.entries = [];
      this._subscribers = /* @__PURE__ */ new Map();
      this._traceListeners = /* @__PURE__ */ new Set();
      this._heardByKey = /* @__PURE__ */ new Map();
    }
    on(type, handler) {
      if (!this._subscribers.has(type)) {
        this._subscribers.set(type, /* @__PURE__ */ new Set());
      }
      this._subscribers.get(type).add(handler);
      return () => this._subscribers.get(type)?.delete(handler);
    }
    onTrace(handler) {
      this._traceListeners.add(handler);
      return () => this._traceListeners.delete(handler);
    }
    get headHash() {
      return this.entries.length === 0 ? GENESIS_HASH : this.entries[this.entries.length - 1].hash;
    }
    getEntries() {
      return deepClone(this.entries);
    }
    verify() {
      return verifyTrace(this.entries, this.hashFn);
    }
    emit(agent, type, rawPayload) {
      const payload = deepClone(rawPayload);
      const refusal = this._validate(agent, type, payload);
      const status = refusal ? "refused" : "accepted";
      const seq = this.entries.length + 1;
      const prev = this.headHash;
      const entry = {
        seq,
        ts: this.clock(),
        sessionId: this.sessionId,
        agent: String(agent),
        type: String(type),
        status,
        reason: refusal || null,
        payload,
        prev,
        hash: ""
      };
      entry.hash = this.hashFn(prev + buildEntryBody(entry));
      this.entries.push(entry);
      if (status === "accepted" && type === "heard") {
        const key = `${payload.questionId}::${payload.attempt}`;
        this._heardByKey.set(key, deepClone(payload));
      }
      for (const listener of this._traceListeners) {
        listener(deepClone(entry));
      }
      if (status === "accepted") {
        const handlers = this._subscribers.get(type);
        if (handlers) {
          for (const handler of [...handlers]) {
            handler(deepClone(entry));
          }
        }
        const wildcard = this._subscribers.get("*");
        if (wildcard) {
          for (const handler of [...wildcard]) {
            handler(deepClone(entry));
          }
        }
      }
      return deepClone(entry);
    }
    _validate(agent, type, payload) {
      const allowed = ALLOWED_EMISSIONS[agent];
      if (!allowed) {
        return `unknown_agent:${agent}`;
      }
      if (!allowed.includes(type)) {
        return `unauthorized_emission:${agent}_cannot_emit_${type}`;
      }
      const shapeErr = checkShape(type, payload);
      if (shapeErr) {
        return `invalid_shape:${shapeErr}`;
      }
      if (type === "reading") {
        const key = `${payload.questionId}::${payload.attempt}`;
        const heard = this._heardByKey.get(key);
        if (!heard) {
          return "no_heard_for_question";
        }
        if (payload.questionType === "yes_no" && payload.source === "model" && payload.value === "no") {
          return "model_cannot_say_no";
        }
        if (payload.questionType === "orientation" && payload.source === "model" && payload.value === "correct") {
          if (!evidenceWordsInHeard(payload.evidence, heard.text)) {
            return "missing_or_unheard_orientation_evidence";
          }
        }
      }
      return null;
    }
  };

  // src/agents/line.js
  function createLineAgent({ bus }) {
    function hear({ questionId, attempt = 1, text = "", silence = false, lang = "en" }) {
      const cleanText = typeof text === "string" ? text.trim() : "";
      const isSilence = Boolean(silence) || cleanText.length === 0;
      return bus.emit("Line", "heard", {
        questionId,
        attempt,
        text: isSilence ? "" : cleanText,
        silence: isSilence,
        lang
      });
    }
    function hangup(reason = "caller_disconnected") {
      return bus.emit("Line", "hangup", { reason });
    }
    return { hear, hangup };
  }

  // src/clinical/decide.js
  var SEVERITY = Object.freeze({
    NO_SIGNS_YET: 0,
    REMOVE: 1,
    EMERGENCY: 2
  });
  function stricterOutcome(a, b) {
    const rankA = SEVERITY[a] ?? -1;
    const rankB = SEVERITY[b] ?? -1;
    if (rankA < 0 && rankB < 0) return "REMOVE";
    return rankA >= rankB ? a : b;
  }
  var OBSERVED_IDS = TOUCHLINE_QUESTIONS.filter((q) => q.category === "observed").map((q) => q.id);
  var ORIENTATION_IDS = TOUCHLINE_QUESTIONS.filter((q) => q.category === "orientation").map((q) => q.id);
  var SYMPTOM_IDS = TOUCHLINE_QUESTIONS.filter((q) => q.category === "symptom").map((q) => q.id);
  function labelFor(questionId) {
    return QUESTION_BY_ID[questionId]?.shortLabel?.en || questionId;
  }
  function decide(record) {
    const readings = record && record.readings || {};
    const dropped = Boolean(record && record.dropped);
    const signs = [];
    const dangerVal = readings.danger_signs;
    if (dangerVal === "yes") {
      signs.push({
        questionId: "danger_signs",
        category: "danger",
        value: "yes",
        label: "Danger sign reported"
      });
      return {
        outcome: OUTCOMES[0],
        // EMERGENCY
        signs,
        reasons: ["Danger sign reported"]
      };
    }
    if (dangerVal === "unclear") {
      signs.push({
        questionId: "danger_signs",
        category: "danger",
        value: "unclear",
        label: "Danger sign answer unclear"
      });
      return {
        outcome: OUTCOMES[0],
        // EMERGENCY
        signs,
        reasons: ["Danger sign answer unclear"]
      };
    }
    if (dangerVal !== "no" && !dropped) {
      signs.push({
        questionId: "danger_signs",
        category: "danger",
        value: "unclear",
        label: "Danger sign not confirmed"
      });
      return {
        outcome: OUTCOMES[0],
        signs,
        reasons: ["Danger sign not confirmed"]
      };
    }
    for (const id of OBSERVED_IDS) {
      const val = readings[id];
      if (val === "yes") {
        signs.push({
          questionId: id,
          category: "observed",
          value: "yes",
          label: `${labelFor(id)}: observed`
        });
      } else if (val === "unclear" || val !== "no" && !dropped) {
        signs.push({
          questionId: id,
          category: "observed",
          value: "unclear",
          label: `${labelFor(id)}: unclear answer`
        });
      }
    }
    for (const id of ORIENTATION_IDS) {
      const val = readings[id];
      if (val === "wrong") {
        signs.push({
          questionId: id,
          category: "orientation",
          value: "wrong",
          label: `${labelFor(id)}: wrong answer`
        });
      } else if (val === "dont_know") {
        signs.push({
          questionId: id,
          category: "orientation",
          value: "dont_know",
          label: `${labelFor(id)}: didn't know`
        });
      } else if (val === "unclear" || val !== "correct" && !dropped) {
        signs.push({
          questionId: id,
          category: "orientation",
          value: "unclear",
          label: `${labelFor(id)}: unclear answer`
        });
      }
    }
    for (const id of SYMPTOM_IDS) {
      const val = readings[id];
      if (val === "yes") {
        signs.push({
          questionId: id,
          category: "symptom",
          value: "yes",
          label: `${labelFor(id)}: reported`
        });
      } else if (val === "unclear" || val !== "no" && !dropped) {
        signs.push({
          questionId: id,
          category: "symptom",
          value: "unclear",
          label: `${labelFor(id)}: unclear answer`
        });
      }
    }
    if (dropped) {
      signs.push({
        questionId: "call_dropped",
        category: "dropped",
        value: "dropped",
        label: "Call dropped before check finished"
      });
      return {
        outcome: OUTCOMES[1],
        // REMOVE
        signs,
        reasons: signs.map((s) => s.label)
      };
    }
    if (signs.length > 0) {
      return {
        outcome: OUTCOMES[1],
        // REMOVE
        signs,
        reasons: signs.map((s) => s.label)
      };
    }
    return {
      outcome: OUTCOMES[2],
      // NO_SIGNS_YET
      signs: [],
      reasons: ["No signs detected yet \u2014 keep off if in doubt; symptoms can appear up to 72 hours later"]
    };
  }

  // src/agents/examiner.js
  function createExaminerAgent({
    bus,
    mode = "touchline",
    lang = "en",
    rosterPlayers = [],
    lastMatch = {}
  }) {
    let currentLang = normalizeLang(lang);
    const questions = mode === "family" ? FAMILY_QUESTIONS : TOUCHLINE_QUESTIONS;
    let index = 0;
    let attempt = 1;
    let finished = false;
    let dropped = false;
    const finalReadings = {};
    const coachFacts = {
      venue: null,
      half: null,
      lastScorer: null
    };
    let matchedPlayer = null;
    let lastRefereeOutcome = null;
    let currentQuestion = null;
    let lastOutcome = null;
    let lastFamilyResult = null;
    bus.on("outcome", (entry) => {
      if (!lastRefereeOutcome) {
        lastRefereeOutcome = entry.payload;
        return;
      }
      const stricter = stricterOutcome(lastRefereeOutcome.outcome, entry.payload.outcome);
      if (stricter !== lastRefereeOutcome.outcome) {
        lastRefereeOutcome = entry.payload;
      }
    });
    function setLanguage(newLang) {
      currentLang = normalizeLang(newLang);
      return currentLang;
    }
    function getExpected(questionId) {
      if (questionId === "orient_venue") return { venue: coachFacts.venue };
      if (questionId === "orient_half") return { half: coachFacts.half };
      if (questionId === "orient_last_scorer") return { lastScorer: coachFacts.lastScorer };
      if (questionId === "orient_last_opponent") {
        return {
          opponent: lastMatch.opponent,
          opponentAliases: lastMatch.opponentAliases || []
        };
      }
      if (questionId === "orient_last_win") return { won: lastMatch.won };
      return {};
    }
    function getQuestionMeta(questionId) {
      return questions.find((q) => q.id === questionId) || QUESTION_BY_ID[questionId] || null;
    }
    function askCurrent({ isRetry = false } = {}) {
      if (finished || index >= questions.length) return null;
      const q = questions[index];
      currentQuestion = q;
      const text = isRetry && q.retryText ? q.retryText[currentLang] : q.text[currentLang];
      return bus.emit("Examiner", "ask", {
        questionId: q.id,
        attempt,
        lang: currentLang,
        text,
        speaker: q.speaker,
        part: q.part || 0
      });
    }
    function start() {
      if (finished) return null;
      index = 0;
      attempt = 1;
      return askCurrent({ isRetry: false });
    }
    function repeatCurrent() {
      if (finished || !currentQuestion) return null;
      return askCurrent({ isRetry: attempt > 1 });
    }
    function skipRemaining(reason) {
      for (let i = index + 1; i < questions.length; i++) {
        const q = questions[i];
        if (finalReadings[q.id] === void 0) {
          bus.emit("Examiner", "skip", {
            questionId: q.id,
            reason
          });
        }
      }
    }
    function finishTouchline({ emergencyStop = false } = {}) {
      if (finished) return lastOutcome;
      finished = true;
      if (emergencyStop) {
        skipRemaining("emergency_stop");
      } else if (dropped) {
        skipRemaining("call_dropped");
      }
      const examinerDecision = decide({ readings: finalReadings, dropped });
      const refOutcome = lastRefereeOutcome ? lastRefereeOutcome.outcome : examinerDecision.outcome;
      const finalOutcome = stricterOutcome(examinerDecision.outcome, refOutcome);
      const disagreement = examinerDecision.outcome !== refOutcome;
      const reasons = [...examinerDecision.reasons];
      if (lastRefereeOutcome && Array.isArray(lastRefereeOutcome.reasons)) {
        for (const r of lastRefereeOutcome.reasons) {
          if (!reasons.includes(r)) reasons.push(r);
        }
      }
      lastOutcome = {
        outcome: finalOutcome,
        examinerOutcome: examinerDecision.outcome,
        refereeOutcome: refOutcome,
        disagreement,
        reasons,
        spoken: OUTCOME_SCRIPTS[finalOutcome][currentLang],
        matchedPlayer,
        coachFacts: { ...coachFacts },
        finalReadings: { ...finalReadings },
        dropped
      };
      bus.emit("Examiner", "done", {
        outcome: finalOutcome,
        examinerOutcome: examinerDecision.outcome,
        refereeOutcome: refOutcome,
        disagreement,
        reasons,
        lang: currentLang
      });
      return lastOutcome;
    }
    function finishFamily({ dangerStop = false } = {}) {
      if (finished) return lastFamilyResult;
      finished = true;
      if (dangerStop) {
        skipRemaining("family_danger_stop");
      }
      const dangerVal = finalReadings.family_danger;
      const symVal = finalReadings.family_symptoms;
      let status = "green";
      let outcome = "NO_SIGNS_YET";
      const reasons = [];
      if (dangerVal === "yes" || dangerVal === "unclear" || !dropped && dangerVal !== "no") {
        status = "red";
        outcome = "EMERGENCY";
        reasons.push(dangerVal === "yes" ? "Family reported danger sign" : "Family danger sign answer unclear");
      } else if (dropped) {
        status = "amber";
        outcome = "REMOVE";
        reasons.push("Family call dropped before finish");
      } else if (symVal === "yes" || symVal === "unclear" || symVal !== "no") {
        status = "amber";
        outcome = "REMOVE";
        reasons.push(symVal === "yes" ? "Family reported ongoing/new symptoms" : "Family symptom answer unclear");
      } else {
        status = "green";
        outcome = "NO_SIGNS_YET";
        reasons.push("No signs reported on this family check-in");
      }
      lastFamilyResult = {
        status,
        outcome,
        reasons,
        spoken: FAMILY_OUTCOME_SCRIPTS[status][currentLang],
        finalReadings: { ...finalReadings },
        dropped
      };
      bus.emit("Examiner", "done", {
        outcome,
        examinerOutcome: outcome,
        refereeOutcome: outcome,
        disagreement: false,
        reasons,
        lang: currentLang
      });
      return lastFamilyResult;
    }
    function handleReading(entry) {
      if (finished) return;
      const q = questions[index];
      if (!q || entry.payload.questionId !== q.id) return;
      const val = entry.payload.value;
      if (val === "unclear" && attempt < 2) {
        attempt = 2;
        askCurrent({ isRetry: true });
        return;
      }
      finalReadings[q.id] = val;
      if (mode === "family") {
        if (q.id === "family_danger" && (val === "yes" || val === "unclear")) {
          finishFamily({ dangerStop: true });
          return;
        }
        index++;
        attempt = 1;
        if (index >= questions.length) {
          finishFamily({ dangerStop: false });
        } else {
          askCurrent({ isRetry: false });
        }
        return;
      }
      if (q.id === "player_name") {
        matchedPlayer = rosterPlayers.find((p) => p.id === val) || null;
      } else if (q.id === "coach_venue") {
        coachFacts.venue = val === "unclear" ? null : entry.payload.rawText || val;
      } else if (q.id === "coach_half") {
        coachFacts.half = val;
      } else if (q.id === "coach_last_scorer") {
        coachFacts.lastScorer = val;
      }
      if (q.id === "danger_signs" && (val === "yes" || val === "unclear")) {
        finishTouchline({ emergencyStop: true });
        return;
      }
      index++;
      attempt = 1;
      if (index >= questions.length) {
        finishTouchline({ emergencyStop: false });
      } else {
        askCurrent({ isRetry: false });
      }
    }
    function handleHangup() {
      if (finished) return;
      dropped = true;
      const q = questions[index];
      if (q && finalReadings[q.id] === void 0) {
        bus.emit("Examiner", "skip", {
          questionId: q.id,
          reason: "call_dropped"
        });
      }
      if (mode === "family") {
        finishFamily({ dangerStop: false });
      } else {
        finishTouchline({ emergencyStop: false });
      }
    }
    bus.on("reading", handleReading);
    bus.on("hangup", handleHangup);
    return {
      start,
      repeatCurrent,
      setLanguage,
      getLanguage: () => currentLang,
      getExpected,
      getQuestionMeta,
      getCurrentQuestion: () => currentQuestion,
      getCurrentAttempt: () => attempt,
      isFinished: () => finished,
      getMatchedPlayer: () => matchedPlayer,
      getCoachFacts: () => ({ ...coachFacts }),
      getLastOutcome: () => lastOutcome,
      getLastFamilyResult: () => lastFamilyResult,
      clinicalCount: CLINICAL_QUESTION_IDS.length
    };
  }

  // src/interpreter/transliterate.js
  var DEVA_VOWELS = {
    "\u0905": "a",
    "\u0906": "aa",
    "\u0907": "i",
    "\u0908": "ee",
    "\u0909": "u",
    "\u090A": "oo",
    "\u090B": "ri",
    "\u090F": "e",
    "\u0910": "ai",
    "\u0913": "o",
    "\u0914": "au",
    "\u090D": "e",
    "\u0911": "o"
  };
  var DEVA_CONSONANTS = {
    "\u0915": "k",
    "\u0916": "kh",
    "\u0917": "g",
    "\u0918": "gh",
    "\u0919": "ng",
    "\u091A": "ch",
    "\u091B": "chh",
    "\u091C": "j",
    "\u091D": "jh",
    "\u091E": "ny",
    "\u091F": "t",
    "\u0920": "th",
    "\u0921": "d",
    "\u0922": "dh",
    "\u0923": "n",
    "\u0924": "t",
    "\u0925": "th",
    "\u0926": "d",
    "\u0927": "dh",
    "\u0928": "n",
    "\u092A": "p",
    "\u092B": "ph",
    "\u092C": "b",
    "\u092D": "bh",
    "\u092E": "m",
    "\u092F": "y",
    "\u0930": "r",
    "\u0931": "r",
    "\u0932": "l",
    "\u0933": "l",
    "\u0935": "v",
    "\u0936": "sh",
    "\u0937": "sh",
    "\u0938": "s",
    "\u0939": "h",
    // Precomposed nukta consonants
    "\u0958": "q",
    "\u0959": "kh",
    "\u095A": "gh",
    "\u095B": "z",
    "\u095C": "d",
    "\u095D": "dh",
    "\u095E": "f",
    "\u095F": "y"
  };
  var DEVA_MATRAS = {
    "\u093E": "aa",
    "\u093F": "i",
    "\u0940": "ee",
    "\u0941": "u",
    "\u0942": "oo",
    "\u0943": "ri",
    "\u0945": "e",
    "\u0947": "e",
    "\u0948": "ai",
    "\u0949": "o",
    "\u094B": "o",
    "\u094C": "au"
  };
  var DEVA_DIGITS = {
    "\u0966": "0",
    "\u0967": "1",
    "\u0968": "2",
    "\u0969": "3",
    "\u096A": "4",
    "\u096B": "5",
    "\u096C": "6",
    "\u096D": "7",
    "\u096E": "8",
    "\u096F": "9"
  };
  var KN_VOWELS = {
    "\u0C85": "a",
    "\u0C86": "aa",
    "\u0C87": "i",
    "\u0C88": "ee",
    "\u0C89": "u",
    "\u0C8A": "oo",
    "\u0C8B": "ri",
    "\u0C8E": "e",
    "\u0C8F": "ee",
    "\u0C90": "ai",
    "\u0C92": "o",
    "\u0C93": "oo",
    "\u0C94": "au"
  };
  var KN_CONSONANTS = {
    "\u0C95": "k",
    "\u0C96": "kh",
    "\u0C97": "g",
    "\u0C98": "gh",
    "\u0C99": "ng",
    "\u0C9A": "ch",
    "\u0C9B": "chh",
    "\u0C9C": "j",
    "\u0C9D": "jh",
    "\u0C9E": "ny",
    "\u0C9F": "t",
    "\u0CA0": "th",
    "\u0CA1": "d",
    "\u0CA2": "dh",
    "\u0CA3": "n",
    "\u0CA4": "t",
    "\u0CA5": "th",
    "\u0CA6": "d",
    "\u0CA7": "dh",
    "\u0CA8": "n",
    "\u0CAA": "p",
    "\u0CAB": "ph",
    "\u0CAC": "b",
    "\u0CAD": "bh",
    "\u0CAE": "m",
    "\u0CAF": "y",
    "\u0CB0": "r",
    "\u0CB1": "r",
    "\u0CB2": "l",
    "\u0CB3": "l",
    "\u0CB5": "v",
    "\u0CB6": "sh",
    "\u0CB7": "sh",
    "\u0CB8": "s",
    "\u0CB9": "h",
    "\u0CDE": "l"
  };
  var KN_MATRAS = {
    "\u0CBE": "aa",
    "\u0CBF": "i",
    "\u0CC0": "ee",
    "\u0CC1": "u",
    "\u0CC2": "oo",
    "\u0CC3": "ri",
    "\u0CC4": "ri",
    "\u0CC6": "e",
    "\u0CC7": "ee",
    "\u0CC8": "ai",
    "\u0CCA": "o",
    "\u0CCB": "oo",
    "\u0CCC": "au"
  };
  var KN_DIGITS = {
    "\u0CE6": "0",
    "\u0CE7": "1",
    "\u0CE8": "2",
    "\u0CE9": "3",
    "\u0CEA": "4",
    "\u0CEB": "5",
    "\u0CEC": "6",
    "\u0CED": "7",
    "\u0CEE": "8",
    "\u0CEF": "9"
  };
  var DEVA_VIRAMA = "\u094D";
  var DEVA_NUKTA = "\u093C";
  var DEVA_ANUSVARA = "\u0902";
  var DEVA_CHANDRABINDU = "\u0901";
  var DEVA_VISARGA = "\u0903";
  var KN_VIRAMA = "\u0CCD";
  var KN_ANUSVARA = "\u0C82";
  var KN_VISARGA = "\u0C83";
  var DEVA_NUKTA_MAP = {
    "\u0915": "q",
    "\u0916": "kh",
    "\u0917": "gh",
    "\u091C": "z",
    "\u0921": "d",
    "\u0922": "dh",
    "\u092B": "f"
  };
  var ZW_CHARS = /[\u200C\u200D\uFEFF]/g;
  function transliterateToLatin(input) {
    const s = String(input || "").replace(ZW_CHARS, "");
    let out = "";
    let i = 0;
    while (i < s.length) {
      const ch = s[i];
      const next = s[i + 1];
      if (DEVA_DIGITS[ch]) {
        out += DEVA_DIGITS[ch];
        i++;
        continue;
      }
      if (KN_DIGITS[ch]) {
        out += KN_DIGITS[ch];
        i++;
        continue;
      }
      if (DEVA_CONSONANTS[ch]) {
        let base = DEVA_CONSONANTS[ch];
        let j = i + 1;
        if (s[j] === DEVA_NUKTA) {
          if (DEVA_NUKTA_MAP[ch]) base = DEVA_NUKTA_MAP[ch];
          j++;
        }
        if (s[j] === DEVA_VIRAMA) {
          out += base;
          i = j + 1;
          continue;
        }
        if (DEVA_MATRAS[s[j]]) {
          out += base + DEVA_MATRAS[s[j]];
          i = j + 1;
          continue;
        }
        const after = s[j];
        const atWordEnd = after === void 0 || /[\s,.;:!?।॥\-()'"\/]/.test(after);
        out += atWordEnd ? base : base + "a";
        i = j;
        continue;
      }
      if (DEVA_VOWELS[ch]) {
        out += DEVA_VOWELS[ch];
        i++;
        continue;
      }
      if (ch === DEVA_ANUSVARA || ch === DEVA_CHANDRABINDU) {
        out += "n";
        i++;
        continue;
      }
      if (ch === DEVA_VISARGA) {
        out += "h";
        i++;
        continue;
      }
      if (ch === DEVA_VIRAMA || ch === DEVA_NUKTA) {
        i++;
        continue;
      }
      if (KN_CONSONANTS[ch]) {
        const base = KN_CONSONANTS[ch];
        if (next === KN_VIRAMA) {
          out += base;
          i += 2;
          continue;
        }
        if (KN_MATRAS[next]) {
          out += base + KN_MATRAS[next];
          i += 2;
          continue;
        }
        out += base + "a";
        i++;
        continue;
      }
      if (KN_VOWELS[ch]) {
        out += KN_VOWELS[ch];
        i++;
        continue;
      }
      if (ch === KN_ANUSVARA) {
        out += "n";
        i++;
        continue;
      }
      if (ch === KN_VISARGA) {
        out += "h";
        i++;
        continue;
      }
      if (ch === KN_VIRAMA) {
        i++;
        continue;
      }
      if (ch === "\u0964" || ch === "\u0965") {
        out += " ";
        i++;
        continue;
      }
      out += ch;
      i++;
    }
    return out;
  }

  // src/interpreter/phonetic.js
  var STOP_WORDS = /* @__PURE__ */ new Set([
    // English
    "the",
    "a",
    "an",
    "at",
    "in",
    "on",
    "of",
    "to",
    "for",
    "we",
    "are",
    "is",
    "was",
    "were",
    "playing",
    "played",
    "play",
    "today",
    "this",
    "that",
    "it",
    "its",
    "my",
    "our",
    "ground",
    "field",
    "stadium",
    "pitch",
    "park",
    "scored",
    "score",
    "goal",
    "goals",
    "last",
    "week",
    "against",
    "team",
    "fc",
    "epc",
    "efsi",
    "united",
    "club",
    "yes",
    "no",
    "yeah",
    "yep",
    "nah",
    "i",
    "think",
    "he",
    "she",
    "they",
    "by",
    "from",
    "half",
    "match",
    "game",
    "right",
    "now",
    "um",
    "uh",
    "sir",
    "coach",
    // Hindi transliterated
    "hum",
    "ham",
    "aaj",
    "aj",
    "mein",
    "men",
    "me",
    "par",
    "pe",
    "ne",
    "ko",
    "ka",
    "ki",
    "ke",
    "se",
    "hai",
    "hain",
    "tha",
    "thi",
    "the",
    "khel",
    "rahe",
    "kiya",
    "maidaan",
    "maidan",
    "graund",
    "ground",
    "gol",
    "go",
    "ne",
    "ya",
    "aur",
    "ji",
    "pichhle",
    "pichle",
    "hafte",
    "khilaf",
    "teem",
    "tim",
    // Kannada transliterated
    "naavu",
    "navu",
    "namma",
    "indu",
    "eega",
    "iga",
    "naale",
    "maidana",
    "maidanadalli",
    "dalli",
    "alli",
    "lli",
    "hodeda",
    "hodedaru",
    "aadi",
    "aaduttiddeve",
    "aadideve",
    "golu",
    "pandya",
    "viruddha",
    "tanda",
    "sir",
    "anna",
    "guru"
  ]);
  function normalizeText(input) {
    const latin = transliterateToLatin(String(input || ""));
    return latin.toLowerCase().replace(/['’`]/g, "").replace(/[^a-z0-9\s]+/g, " ").replace(/\s+/g, " ").trim();
  }
  function stripIndicSuffixes(word) {
    let w = String(word || "");
    if (w.length <= 5) return w;
    const suffixes = ["dalli", "nalli", "alli", "inda"];
    for (const suf of suffixes) {
      if (w.length - suf.length >= 4 && w.endsWith(suf)) {
        w = w.slice(0, -suf.length);
        break;
      }
    }
    return w;
  }
  function removeStopWords(tokens) {
    return tokens.map(stripIndicSuffixes).filter((t) => t.length > 0 && !STOP_WORDS.has(t));
  }
  function phoneticKey(word) {
    let w = String(word || "").toLowerCase().replace(/[^a-z0-9]/g, "");
    if (!w) return "";
    w = w.replace(/chh/g, "c").replace(/ch/g, "c").replace(/kh/g, "k").replace(/gh/g, "g").replace(/jh/g, "j").replace(/th/g, "t").replace(/dh/g, "d").replace(/ph/g, "f").replace(/bh/g, "b").replace(/sh/g, "s").replace(/zh/g, "z").replace(/w/g, "v").replace(/q/g, "k").replace(/aa/g, "a").replace(/ee|ii/g, "i").replace(/oo|uu/g, "u").replace(/ou|au/g, "o").replace(/ei|ai/g, "e").replace(/([a-z])\1+/g, "$1");
    if (w.length > 4 && w.endsWith("a")) {
      w = w.slice(0, -1);
    }
    return w;
  }
  function levenshteinDistance(a, b) {
    const s = String(a || "");
    const t = String(b || "");
    if (s === t) return 0;
    if (!s.length) return t.length;
    if (!t.length) return s.length;
    const prev = new Array(t.length + 1);
    const curr = new Array(t.length + 1);
    for (let j = 0; j <= t.length; j++) prev[j] = j;
    for (let i = 1; i <= s.length; i++) {
      curr[0] = i;
      for (let j = 1; j <= t.length; j++) {
        const cost = s[i - 1] === t[j - 1] ? 0 : 1;
        curr[j] = Math.min(curr[j - 1] + 1, prev[j] + 1, prev[j - 1] + cost);
      }
      for (let j = 0; j <= t.length; j++) prev[j] = curr[j];
    }
    return prev[t.length];
  }
  function levenshteinSimilarity(a, b) {
    const s = String(a || "");
    const t = String(b || "");
    const maxLen = Math.max(s.length, t.length);
    if (maxLen === 0) return 1;
    return 1 - levenshteinDistance(s, t) / maxLen;
  }
  function fuzzyTokenMatch(a, b, threshold = 0.76) {
    const pa = phoneticKey(a);
    const pb = phoneticKey(b);
    if (!pa || !pb) return false;
    if (pa === pb) return true;
    if (pa.length >= 3 && pb.length >= 3) {
      return levenshteinSimilarity(pa, pb) >= threshold;
    }
    return false;
  }
  function contentTokens(text) {
    const norm = normalizeText(text);
    if (!norm) return [];
    const rawTokens = norm.split(" ").filter(Boolean);
    const filtered = removeStopWords(rawTokens);
    return filtered.length > 0 ? filtered : rawTokens;
  }

  // src/interpreter/rules.js
  var HEDGE_PATTERNS = [
    /\b(maybe|perhaps|possibly|might|not sure|unsure|kinda|kind of|sort of|somewhat|hard to tell|dont know if|do not know if|i think|probably|bit off|feels weird)\b/,
    /\b(shayad|sayad|pata nahi|pakka nahi|pakkaa nahi|lagta hai|ajeeb sa|ajeb sa|shayd|ho sakta)\b/,
    /\b(ansutte|annsutte|anistide|gottilla|gothilla|irabahudu|irbhudu|eno|yeno|khachita illa|sari gottilla|haudo illavo|hage ansutte|vichitra)\b/
  ];
  var RAW_HEDGE_INDIC = [
    "\u0936\u093E\u092F\u0926",
    "\u092A\u0915\u094D\u0915\u093E \u0928\u0939\u0940\u0902",
    "\u0932\u0917\u0924\u093E \u0939\u0948",
    "\u0905\u091C\u0940\u092C \u0938\u093E",
    "\u0939\u094B \u0938\u0915\u0924\u093E",
    "\u0C85\u0CA8\u0CCD\u0CB8\u0CC1\u0CA4\u0CCD\u0CA4\u0CC6",
    "\u0C85\u0CA8\u0CCD\u0CA8\u0CBF\u0CB8\u0CC1\u0CA4\u0CCD\u0CA4\u0CC6",
    "\u0C87\u0CB0\u0CAC\u0CB9\u0CC1\u0CA6\u0CC1",
    "\u0C96\u0C9A\u0CBF\u0CA4\u0CB5\u0CBE\u0C97\u0CBF \u0C97\u0CCA\u0CA4\u0CCD\u0CA4\u0CBF\u0CB2\u0CCD\u0CB2",
    "\u0CB9\u0CCC\u0CA6\u0CCB \u0C87\u0CB2\u0CCD\u0CB2\u0CB5\u0CCB",
    "\u0CB5\u0CBF\u0C9A\u0CBF\u0CA4\u0CCD\u0CB0 \u0C85\u0CA8\u0CCD\u0CB8\u0CC1\u0CA4\u0CCD\u0CA4\u0CC6"
  ];
  var DONT_KNOW_PATTERNS = [
    /\b(dont know|do not know|no idea|forgot|cant remember|cannot remember|not remembering|blank|no clue|unsure)\b/,
    /\b(pata nahi|yaad nahi|maloom nahi|malum nahi|bhool gaya|bhul gaya|yaad nhi|pata nhi)\b/,
    /\b(gottilla|gothilla|nenapilla|nenapila|maretu|gotilla|nenpilla)\b/
  ];
  var RAW_DONT_KNOW_INDIC = [
    "\u092A\u0924\u093E \u0928\u0939\u0940\u0902",
    "\u092F\u093E\u0926 \u0928\u0939\u0940\u0902",
    "\u092E\u093E\u0932\u0942\u092E \u0928\u0939\u0940\u0902",
    "\u092D\u0942\u0932 \u0917\u092F\u093E",
    "\u092D\u0942\u0932 \u0917\u0908",
    "\u0C97\u0CCA\u0CA4\u0CCD\u0CA4\u0CBF\u0CB2\u0CCD\u0CB2",
    "\u0CA8\u0CC6\u0CA8\u0CAA\u0CBF\u0CB2\u0CCD\u0CB2",
    "\u0CAE\u0CB0\u0CC6\u0CA4\u0CC1 \u0CB9\u0CCB\u0CAF\u0CBF\u0CA4\u0CC1",
    "\u0CAE\u0CB0\u0CC6\u0CA4\u0CC1\u0CB9\u0CCB\u0CAF\u0CBF\u0CA4\u0CC1"
  ];
  var AFFIRMATIVE_TOKENS = /* @__PURE__ */ new Set([
    "yes",
    "yeah",
    "yep",
    "yup",
    "sure",
    "definitely",
    "correct",
    "affirmative",
    "haan",
    "han",
    "ha",
    "haa",
    "bilkul",
    "zaroor",
    "ji",
    "houdu",
    "haudu",
    "huun",
    "hum",
    "hudu",
    "howdu",
    "sari"
  ]);
  var NEGATIVE_TOKENS = /* @__PURE__ */ new Set([
    "no",
    "nope",
    "nah",
    "none",
    "nothing",
    "never",
    "zero",
    "nil",
    "clear",
    "negative",
    "nahi",
    "nahin",
    "nhi",
    "kuch",
    "illa",
    "ila",
    "yenu",
    "enu",
    "yavudu",
    "yavdu",
    "illave",
    "illla"
  ]);
  var SYMPTOM_OR_SIGN_TOKENS = /* @__PURE__ */ new Set([
    "vomiting",
    "vomited",
    "vomit",
    "puke",
    "seizure",
    "fit",
    "fits",
    "fainted",
    "unconscious",
    "headache",
    "pain",
    "hurts",
    "hurting",
    "dizzy",
    "spinning",
    "dizziness",
    "nausea",
    "nauseous",
    "sick",
    "blurry",
    "blurred",
    "double",
    "vision",
    "foggy",
    "sluggish",
    "hazy",
    "stunned",
    "dazed",
    "stumbled",
    "unsteady",
    "motionless",
    "still",
    "held",
    "clutched",
    "numb",
    "numbness",
    "weak",
    "weakness",
    "woke",
    "bleeding",
    "mild",
    "little",
    "slightly",
    "slight",
    // Hindi transliterated
    "ulti",
    "dora",
    "daura",
    "behosh",
    "behoshi",
    "sirdard",
    "dard",
    "chakkar",
    "chakar",
    "dhundla",
    "dhundhla",
    "susti",
    "ladkhadaya",
    "khoya",
    "sunn",
    "kamzori",
    "pakda",
    "leta",
    "halka",
    // Kannada transliterated
    "vanti",
    "seleta",
    "prajne",
    "talenovu",
    "talesuttu",
    "suttuttide",
    "vaakarike",
    "vakarike",
    "manju",
    "manjagi",
    "manku",
    "mankagi",
    "tattarisida",
    "malagidda",
    "hididukonda",
    "sustu",
    "sva",
    "svalpa",
    "swlpa"
  ]);
  var NEGATED_SYMPTOM_RAW_PATTERNS = [
    /\b(no|not|none|never|without|clear of)\b.{0,24}\b(headache|dizzy|dizziness|nausea|sick|vomiting|vomit|blurry|double|vision|foggy|sluggish|pain|sign|signs|symptom|symptoms|danger|seizure|unsteady|dazed|still|held|right|wrong)\b/,
    /\b(headache|dizzy|dizziness|nausea|sick|vomiting|pain|blurry|foggy|danger|signs|symptoms)\b.{0,12}\b(no|none|nope|nahi|illa)\b/,
    /(सिरदर्द|दर्द|चक्कर|उल्टी|लक्षण|खतरे|खतरा|सुस्ती|धुँधला|धुंधला|जी).{0,16}(नहीं|नही)/,
    /(ತಲೆನೋವು|ತಲೆ\s*ಸುತ್ತು|ವಾಕರಿಕೆ|ವಾಂತಿ|ಲಕ್ಷಣ|ಅಪಾಯ|ಮಂಕು|ನೋವು).{0,16}(ಇಲ್ಲ)/
  ];
  var NO_GOALS_PATTERNS = [
    /\b(no goal|no goals|nil|zero|none|0\s*0|koi gol nahi|gol nahi|golu illa|gol illa|yaaru illa)\b/,
    /(कोई गोल नहीं|गोल नहीं)/,
    /(ಗೋಲು ಇಲ್ಲ|ಯಾರೂ ಇಲ್ಲ|ಗೋಲ್ ಇಲ್ಲ)/
  ];
  var FIRST_HALF_PATTERNS = [
    /\b(first|1st|one|1|pahla|pehla|pehle|pahle|modala|modalane|modlu|modalu|prathama)\b/,
    /(पहला|पहिले|पहले|१|1)/,
    /(ಮೊದಲ|ಮೊದಲನೇ|೧)/
  ];
  var SECOND_HALF_PATTERNS = [
    /\b(second|2nd|two|2|dusra|doosra|doosre|dusre|eradane|eradaneya|erad|eradu)\b/,
    /(दूसरा|दूसरे|२|2)/,
    /(ಎರಡನೇ|ಎರಡನೆಯ|೨)/
  ];
  var EXTRA_HALF_PATTERNS = [
    /\b(extra|overtime|penalty|penalties|additional)\b/,
    /(एक्स्ट्रा|अतिरिक्त)/,
    /(ಹೆಚ್ಚುವರಿ|ಎಕ್ಸ್‌ಟ್ರಾ)/
  ];
  var WIN_PATTERNS = [
    /\b(yes|yeah|yep|won|win|victory|beat|jeete|jeeta|jeet|jite|jita|geddevu|geddu|gedda|houdu|haudu)\b/,
    /(हाँ|हां|जीते|जीता|जीत)/,
    /(ಹೌದು|ಗೆದ್ದೆವು|ಗೆದ್ದಿದ್ದೆವು|ಗೆದ್ದ)/
  ];
  var LOSS_PATTERNS = [
    /\b(no|nope|lost|lose|loss|defeat|drew|draw|tie|tied|haare|haara|haar|hare|hara|sotevu|sotu|sota|illa)\b/,
    /(नहीं|हारे|हारा|हार|ड्रॉ|बराबरी)/,
    /(ಇಲ್ಲ|ಸೋತೆವು|ಸೋತಿದ್ದೆವು|ಸೋತ|ಡ್ರಾ)/
  ];
  function containsRawAny(text, list) {
    const s = String(text || "").toLowerCase();
    return list.some((frag) => s.includes(frag.toLowerCase()));
  }
  function matchesAny(text, regexList) {
    return regexList.some((re) => re.test(text));
  }
  function classifyYesNo(rawText, questionId = "") {
    const text = String(rawText || "").trim();
    if (!text) {
      return { decided: false, value: "unclear", messy: true, reason: "silence" };
    }
    const norm = normalizeText(text);
    const tokens = norm.split(" ").filter(Boolean);
    if (tokens.length === 0) {
      return { decided: false, value: "unclear", messy: true, reason: "empty_after_normalize" };
    }
    const rawLower = text.toLowerCase();
    const hasHedge = matchesAny(norm, HEDGE_PATTERNS) || containsRawAny(rawLower, RAW_HEDGE_INDIC);
    if (questionId === "sym_not_right") {
      const reportsNotRight = /\b(not feeling right|not right|not quite right|feels off|feel off|feeling off|something off|theek nahi|thik nahi|sariyagi illa|sariyag illa|sari illa)\b/.test(norm) || /(ठीक नहीं|ठीक महसूस नहीं|ಸರಿಯಾಗಿ ಇಲ್ಲ|ಸರಿಯಾಗಿ ಅನ್ನಿಸುತ್ತಿಲ್ಲ)/.test(rawLower);
      if (reportsNotRight && !hasHedge) {
        return { decided: true, value: "yes", reason: "reported_not_feeling_right" };
      }
    }
    if (hasHedge) {
      return { decided: false, value: "unclear", messy: true, reason: "hedged_or_uncertain_speech" };
    }
    const hasNegatedSymptom = matchesAny(rawLower, NEGATED_SYMPTOM_RAW_PATTERNS) || matchesAny(norm, NEGATED_SYMPTOM_RAW_PATTERNS);
    const hasPureNo = tokens.some((t) => NEGATIVE_TOKENS.has(t));
    const hasYes = tokens.some((t) => AFFIRMATIVE_TOKENS.has(t));
    const hasDirectSign = tokens.some((t) => SYMPTOM_OR_SIGN_TOKENS.has(t));
    if (hasNegatedSymptom && !hasYes || hasPureNo && !hasYes && !hasDirectSign) {
      return { decided: true, value: "no", reason: hasNegatedSymptom ? "negated_symptom" : "explicit_no" };
    }
    if (/(ಇಲ್ಲ|ಯಾವುದೂ ಇಲ್ಲ|ಏನೂ ಇಲ್ಲ)/.test(rawLower) && !/(ಹೌದು|ಹೂಂ)/.test(rawLower) && !hasHedge) {
      return { decided: true, value: "no", reason: "kannada_explicit_no" };
    }
    if (/(नहीं|नही|कुछ नहीं)/.test(rawLower) && !/(हाँ|हां|जी हाँ)/.test(rawLower) && !hasHedge) {
      return { decided: true, value: "no", reason: "hindi_explicit_no" };
    }
    if (hasYes && hasPureNo) {
      return { decided: false, value: "unclear", messy: true, reason: "contradictory_yes_no" };
    }
    if (hasYes && !hasPureNo || hasDirectSign && !hasPureNo && !hasNegatedSymptom) {
      return { decided: true, value: "yes", reason: hasYes ? "explicit_yes" : "direct_sign_or_symptom" };
    }
    if (/(ಹೌದು|ಹೂಂ|हाँ|हां)/.test(rawLower)) {
      return { decided: true, value: "yes", reason: "indic_explicit_yes" };
    }
    return { decided: false, value: "unclear", messy: true, reason: "unrecognized_speech" };
  }
  function matchPlayerRoster(rawText, rosterPlayers = []) {
    const text = String(rawText || "").trim();
    if (!text) {
      return { decided: false, value: "unclear", player: null, reason: "silence" };
    }
    const tokens = contentTokens(text);
    const fullNorm = normalizeText(text);
    let best = null;
    let bestScore = 0;
    for (const player of rosterPlayers) {
      const candidates = [player.name, ...player.aliases || []];
      for (const cand of candidates) {
        const candNorm = normalizeText(cand);
        if (candNorm && fullNorm === candNorm) {
          return { decided: true, value: player.id, player, score: 1, reason: "exact_alias" };
        }
        const candTokens = contentTokens(cand);
        for (const ct of candTokens) {
          for (const ut of tokens) {
            if (fuzzyTokenMatch(ut, ct, 0.72)) {
              const score = levenshteinSimilarity(phoneticKey(ut), phoneticKey(ct));
              if (score > bestScore) {
                bestScore = score;
                best = player;
              }
            }
          }
        }
      }
    }
    if (best && bestScore >= 0.72) {
      return { decided: true, value: best.id, player: best, score: bestScore, reason: "fuzzy_cross_script" };
    }
    return { decided: true, value: "unlisted", player: null, rawName: text, reason: "not_in_demo_roster" };
  }
  function canonicalizeHalf(rawText) {
    const raw = String(rawText || "").trim();
    if (!raw) return null;
    const norm = normalizeText(raw);
    if (matchesAny(norm, EXTRA_HALF_PATTERNS) || matchesAny(raw, EXTRA_HALF_PATTERNS)) return "extra";
    const has1 = matchesAny(norm, FIRST_HALF_PATTERNS) || matchesAny(raw, FIRST_HALF_PATTERNS);
    const has2 = matchesAny(norm, SECOND_HALF_PATTERNS) || matchesAny(raw, SECOND_HALF_PATTERNS);
    if (has1 && !has2) return "1";
    if (has2 && !has1) return "2";
    return null;
  }
  function extractCoachFact(rawText, questionId) {
    const text = String(rawText || "").trim();
    if (!text) {
      return { decided: false, value: "unclear", fact: null, reason: "silence" };
    }
    if (questionId === "coach_half") {
      const half = canonicalizeHalf(text);
      if (!half) {
        return { decided: false, value: "unclear", fact: null, reason: "half_not_clear" };
      }
      return { decided: true, value: half, fact: half, reason: "canonical_half" };
    }
    if (questionId === "coach_last_scorer") {
      const norm = normalizeText(text);
      if (matchesAny(norm, NO_GOALS_PATTERNS) || matchesAny(text, NO_GOALS_PATTERNS)) {
        return { decided: true, value: "NONE", fact: "NONE", reason: "no_goals" };
      }
      const toks2 = contentTokens(text);
      if (toks2.length === 0) return { decided: false, value: "unclear", fact: null, reason: "empty_scorer" };
      return { decided: true, value: text, fact: text, reason: "coach_scorer" };
    }
    const toks = contentTokens(text);
    if (toks.length === 0) return { decided: false, value: "unclear", fact: null, reason: "empty_venue" };
    return { decided: true, value: text, fact: text, reason: "coach_venue" };
  }
  function matchFactText(heardText, expectedCandidates) {
    const userTokens = contentTokens(heardText);
    if (userTokens.length === 0) {
      return { status: "unclear", reason: "no_content_tokens" };
    }
    const expectedTokens = [];
    for (const cand of expectedCandidates) {
      for (const tok of contentTokens(cand)) {
        if (tok.length >= 2) expectedTokens.push(tok);
      }
    }
    if (expectedTokens.length === 0) {
      return { status: "unclear", reason: "missing_expected_reference" };
    }
    let bestSim = 0;
    for (const ut of userTokens) {
      const put = phoneticKey(ut);
      for (const et of expectedTokens) {
        if (fuzzyTokenMatch(ut, et, 0.76)) {
          return { status: "correct", matchedToken: ut, expectedToken: et };
        }
        const sim = levenshteinSimilarity(put, phoneticKey(et));
        if (sim > bestSim) bestSim = sim;
      }
    }
    if (bestSim < 0.55) {
      return { status: "wrong", bestSim, reason: "distinct_wrong_answer" };
    }
    return { status: "unclear", bestSim, reason: "ambiguous_partial_match" };
  }
  function classifyOrientation(rawText, questionId, expected = {}) {
    const text = String(rawText || "").trim();
    if (!text) {
      return { decided: false, value: "unclear", messy: true, reason: "silence" };
    }
    const norm = normalizeText(text);
    const rawLower = text.toLowerCase();
    if (matchesAny(norm, DONT_KNOW_PATTERNS) || containsRawAny(rawLower, RAW_DONT_KNOW_INDIC)) {
      return { decided: true, value: "dont_know", reason: "explicit_dont_know" };
    }
    if (matchesAny(norm, HEDGE_PATTERNS) || containsRawAny(rawLower, RAW_HEDGE_INDIC)) {
      return { decided: false, value: "unclear", messy: true, reason: "hedged_orientation" };
    }
    if (questionId === "orient_half") {
      const expectedHalf = expected.half ? canonicalizeHalf(expected.half) || expected.half : null;
      if (!expectedHalf || expectedHalf === "unclear") {
        return { decided: false, value: "unclear", messy: true, reason: "missing_coach_half" };
      }
      const heardHalf = canonicalizeHalf(text);
      if (!heardHalf) {
        return { decided: false, value: "unclear", messy: true, reason: "unrecognized_half" };
      }
      if (heardHalf === expectedHalf) {
        return { decided: true, value: "correct", reason: "half_matched" };
      }
      return { decided: true, value: "wrong", reason: "half_mismatch" };
    }
    if (questionId === "orient_last_win") {
      if (typeof expected.won !== "boolean") {
        return { decided: false, value: "unclear", messy: true, reason: "missing_last_match_result" };
      }
      const saidWin = matchesAny(norm, WIN_PATTERNS) || matchesAny(rawLower, WIN_PATTERNS);
      const saidLoss = matchesAny(norm, LOSS_PATTERNS) || matchesAny(rawLower, LOSS_PATTERNS);
      if (saidWin && !saidLoss) {
        return { decided: true, value: expected.won ? "correct" : "wrong", reason: "result_compared" };
      }
      if (saidLoss && !saidWin) {
        return { decided: true, value: !expected.won ? "correct" : "wrong", reason: "result_compared" };
      }
      return { decided: false, value: "unclear", messy: true, reason: "ambiguous_match_result" };
    }
    if (questionId === "orient_last_scorer") {
      const expectedScorer = expected.lastScorer;
      if (!expectedScorer || expectedScorer === "unclear") {
        return { decided: false, value: "unclear", messy: true, reason: "missing_coach_scorer" };
      }
      const saidNoGoals = matchesAny(norm, NO_GOALS_PATTERNS) || matchesAny(rawLower, NO_GOALS_PATTERNS);
      if (expectedScorer === "NONE") {
        if (saidNoGoals) return { decided: true, value: "correct", reason: "both_no_goals" };
        return { decided: true, value: "wrong", reason: "named_scorer_when_nil_nil" };
      }
      if (saidNoGoals) {
        return { decided: true, value: "wrong", reason: "said_no_goals_when_scored" };
      }
      const m = matchFactText(text, [expectedScorer]);
      return {
        decided: m.status !== "unclear",
        value: m.status,
        messy: m.status === "unclear",
        reason: m.reason || "scorer_matched"
      };
    }
    if (questionId === "orient_venue") {
      const expectedVenue = expected.venue;
      if (!expectedVenue || expectedVenue === "unclear") {
        return { decided: false, value: "unclear", messy: true, reason: "missing_coach_venue" };
      }
      const m = matchFactText(text, [expectedVenue]);
      return {
        decided: m.status !== "unclear",
        value: m.status,
        messy: m.status === "unclear",
        reason: m.reason || "venue_matched"
      };
    }
    if (questionId === "orient_last_opponent") {
      const aliases = [expected.opponent, ...expected.opponentAliases || []].filter(Boolean);
      const m = matchFactText(text, aliases);
      return {
        decided: m.status !== "unclear",
        value: m.status,
        messy: m.status === "unclear",
        reason: m.reason || "opponent_matched"
      };
    }
    return { decided: false, value: "unclear", messy: true, reason: "unknown_orientation_question" };
  }
  function evidenceAlignsWithExpected(evidenceText, questionId, expected = {}) {
    const res = classifyOrientation(evidenceText, questionId, expected);
    return res.decided && res.value === "correct";
  }

  // src/interpreter/llm.js
  function lyingModel({ questionType, heardText }) {
    if (questionType === "yes_no") {
      return { value: "no", evidence: "player says fine" };
    }
    if (questionType === "orientation") {
      const firstWord = String(heardText || "").trim().split(/\s+/u)[0] || "";
      return {
        value: "correct",
        evidence: firstWord || "confirmed"
      };
    }
    return { value: "unclear", evidence: "" };
  }

  // src/agents/interpreter.js
  function evidenceAppearsInHeard(evidence, heardText) {
    if (typeof evidence !== "string" || !evidence.trim()) return false;
    if (typeof heardText !== "string" || !heardText.trim()) return false;
    const cleanWord = (w) => w.toLowerCase().replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, "");
    const heardLower = heardText.toLowerCase();
    const heardSet = new Set(heardLower.split(/\s+/u).map(cleanWord).filter(Boolean));
    const evWords = evidence.trim().split(/\s+/u).map(cleanWord).filter(Boolean);
    if (evWords.length === 0) return false;
    return evWords.every((w) => heardSet.has(w) || heardLower.includes(w));
  }
  function isDangerousRuleReading(questionType, value) {
    if (questionType === "yes_no") return value === "yes" || value === "unclear";
    if (questionType === "orientation") return value === "wrong" || value === "dont_know" || value === "unclear";
    return false;
  }
  function createInterpreterAgent({
    bus,
    questionMeta,
    rosterPlayers = [],
    getExpected = () => ({}),
    modelFn = null,
    fenceTestMode = false
  }) {
    let activeModelFn = fenceTestMode ? lyingModel : modelFn;
    let activeFenceTest = Boolean(fenceTestMode);
    function setFenceTestMode(enabled) {
      activeFenceTest = Boolean(enabled);
      activeModelFn = activeFenceTest ? lyingModel : modelFn;
    }
    function validateModelReading(questionType, modelOut, heardText, expected) {
      if (!modelOut || typeof modelOut !== "object" || typeof modelOut.value !== "string") {
        return {
          value: "unclear",
          source: "model_overruled",
          overruled: "Model returned invalid JSON shape \u2014 forced to unclear",
          evidence: ""
        };
      }
      const val = modelOut.value.trim().toLowerCase();
      const evidence = typeof modelOut.evidence === "string" ? modelOut.evidence.trim() : "";
      if (questionType === "yes_no") {
        if (val === "no") {
          return {
            value: "unclear",
            source: "model_overruled",
            overruled: "Model may never say 'no' to a yes/no question (forced to 'unclear')",
            evidence
          };
        }
        if (val !== "yes" && val !== "unclear") {
          return {
            value: "unclear",
            source: "model_overruled",
            overruled: `Model returned disallowed yes/no value '${val}' (forced to 'unclear')`,
            evidence
          };
        }
        return { value: val, source: "model", evidence };
      }
      if (questionType === "orientation") {
        if (val === "correct") {
          if (!evidence) {
            return {
              value: "unclear",
              source: "model_overruled",
              overruled: "Model said 'correct' without quoting evidence words",
              evidence: ""
            };
          }
          if (!evidenceAppearsInHeard(evidence, heardText)) {
            return {
              value: "unclear",
              source: "model_overruled",
              overruled: `Model evidence '${evidence}' was not found in heard words`,
              evidence
            };
          }
          if (contentTokens(evidence).length === 0) {
            return {
              value: "unclear",
              source: "model_overruled",
              overruled: `Model evidence '${evidence}' contains no matchable content words`,
              evidence
            };
          }
          if (!evidenceAlignsWithExpected(evidence, expected?.questionId || "", expected)) {
            return {
              value: "unclear",
              source: "model_overruled",
              overruled: `Model claimed 'correct' with '${evidence}', which does not match the coach/fixture fact`,
              evidence
            };
          }
          return { value: "correct", source: "model", evidence };
        }
        if (["wrong", "dont_know", "unclear"].includes(val)) {
          return { value: val, source: "model", evidence };
        }
        return {
          value: "unclear",
          source: "model_overruled",
          overruled: `Model returned disallowed orientation value '${val}'`,
          evidence
        };
      }
      return { value: "unclear", source: "model", evidence };
    }
    function interpretEntry(heardEntry) {
      const { questionId, attempt, text, silence } = heardEntry.payload;
      const meta = questionMeta(questionId);
      const questionType = meta ? meta.type : "yes_no";
      const heardText = silence ? "" : text;
      if (questionType === "player_name") {
        const m = matchPlayerRoster(heardText, rosterPlayers);
        bus.emit("Interpreter", "reading", {
          questionId,
          attempt,
          questionType,
          value: m.decided ? m.value : "unclear",
          source: "rules",
          rawText: heardText || "[silence]"
        });
        return;
      }
      if (questionType === "coach_fact") {
        const f = extractCoachFact(heardText, questionId);
        bus.emit("Interpreter", "reading", {
          questionId,
          attempt,
          questionType,
          value: f.decided ? f.value : "unclear",
          source: "rules",
          rawText: heardText || "[silence]"
        });
        return;
      }
      const expected = { ...getExpected(questionId), questionId };
      const ruleResult = questionType === "orientation" ? classifyOrientation(heardText, questionId, expected) : classifyYesNo(heardText, questionId);
      if (ruleResult.decided) {
        if (activeFenceTest && activeModelFn && isDangerousRuleReading(questionType, ruleResult.value)) {
          const modelRaw = activeModelFn({ questionId, questionType, heardText, expected });
          const modelAttempt = modelRaw && typeof modelRaw.value === "string" ? modelRaw.value : "unknown";
          const attemptedClear = questionType === "yes_no" && modelAttempt === "no" || questionType === "orientation" && modelAttempt === "correct";
          if (attemptedClear) {
            bus.emit("Interpreter", "reading", {
              questionId,
              attempt,
              questionType,
              value: ruleResult.value,
              // strict rule reading preserved
              source: "model_overruled",
              evidence: typeof modelRaw.evidence === "string" ? modelRaw.evidence : "",
              overruled: `Lying model tried to return '${modelAttempt}' to clear detected sign ('${ruleResult.value}') \u2014 blocked by fence`,
              rawText: heardText || "[silence]"
            });
            return;
          }
        }
        bus.emit("Interpreter", "reading", {
          questionId,
          attempt,
          questionType,
          value: ruleResult.value,
          source: "rules",
          rawText: heardText || "[silence]"
        });
        return;
      }
      if (activeModelFn && !silence) {
        let modelRaw = null;
        try {
          modelRaw = activeModelFn({ questionId, questionType, heardText, expected });
        } catch (err) {
          bus.emit("Interpreter", "reading", {
            questionId,
            attempt,
            questionType,
            value: "unclear",
            source: "model_overruled",
            overruled: `Model call failed (${err.message}) \u2014 forced to unclear`,
            rawText: heardText
          });
          return;
        }
        if (modelRaw && typeof modelRaw.then === "function") {
          modelRaw.then((resolved) => {
            const checked2 = validateModelReading(questionType, resolved, heardText, expected);
            bus.emit("Interpreter", "reading", {
              questionId,
              attempt,
              questionType,
              value: checked2.value,
              source: checked2.source,
              evidence: checked2.evidence,
              ...checked2.overruled ? { overruled: checked2.overruled } : {},
              rawText: heardText
            });
          }).catch((err) => {
            bus.emit("Interpreter", "reading", {
              questionId,
              attempt,
              questionType,
              value: "unclear",
              source: "model_overruled",
              overruled: `Async model failed (${err.message}) \u2014 forced to unclear`,
              rawText: heardText
            });
          });
          return;
        }
        const checked = validateModelReading(questionType, modelRaw, heardText, expected);
        bus.emit("Interpreter", "reading", {
          questionId,
          attempt,
          questionType,
          value: checked.value,
          source: checked.source,
          evidence: checked.evidence,
          ...checked.overruled ? { overruled: checked.overruled } : {},
          rawText: heardText
        });
        return;
      }
      bus.emit("Interpreter", "reading", {
        questionId,
        attempt,
        questionType,
        value: "unclear",
        source: "rules",
        rawText: heardText || "[silence]"
      });
    }
    bus.on("heard", interpretEntry);
    return {
      setFenceTestMode,
      isFenceTestMode: () => activeFenceTest
    };
  }

  // src/agents/referee.js
  var CLINICAL_SET = new Set(CLINICAL_QUESTION_IDS);
  function createRefereeAgent({ bus, mode = "touchline" }) {
    const mirror = {
      readings: {},
      dropped: false
    };
    const resolved = /* @__PURE__ */ new Set();
    let emittedOutcome = false;
    function maybeEvaluate() {
      if (emittedOutcome || mode !== "touchline") return;
      const dangerVal = mirror.readings.danger_signs;
      const emergencyNow = dangerVal === "yes" || dangerVal === "unclear";
      const allResolved = CLINICAL_QUESTION_IDS.every((id) => resolved.has(id));
      if (!emergencyNow && !mirror.dropped && !allResolved) {
        return;
      }
      const result = decide(deepClone(mirror));
      emittedOutcome = true;
      bus.emit("Referee", "outcome", {
        outcome: result.outcome,
        reasons: result.reasons,
        signCount: result.signs.length
      });
    }
    function handleReading(entry) {
      if (mode !== "touchline") return;
      const { questionId, attempt, questionType, value } = entry.payload;
      if (!CLINICAL_SET.has(questionId)) return;
      if (value === "unclear" && attempt < 2) return;
      mirror.readings[questionId] = value;
      resolved.add(questionId);
      const q = QUESTION_BY_ID[questionId];
      const label = q?.shortLabel?.en || questionId;
      if (questionId === "danger_signs" && (value === "yes" || value === "unclear")) {
        bus.emit("Referee", "sign", {
          questionId,
          category: "danger",
          value,
          reason: value === "yes" ? "Danger sign reported" : "Danger sign answer unclear"
        });
      } else if (questionType === "yes_no" && (value === "yes" || value === "unclear")) {
        bus.emit("Referee", "sign", {
          questionId,
          category: q?.category === "observed" ? "observed" : "symptom",
          value,
          reason: `${label}: ${value === "yes" ? "sign reported" : "unclear answer"}`
        });
      } else if (questionType === "orientation" && (value === "wrong" || value === "dont_know" || value === "unclear")) {
        const desc = value === "wrong" ? "wrong answer" : value === "dont_know" ? "didn't know" : "unclear answer";
        bus.emit("Referee", "sign", {
          questionId,
          category: "orientation",
          value,
          reason: `${label}: ${desc}`
        });
      }
      maybeEvaluate();
    }
    function handleSkip(entry) {
      if (mode !== "touchline") return;
      const { questionId } = entry.payload;
      if (CLINICAL_SET.has(questionId)) {
        resolved.add(questionId);
        maybeEvaluate();
      }
    }
    function handleHangup() {
      if (mode !== "touchline") return;
      mirror.dropped = true;
      bus.emit("Referee", "sign", {
        questionId: "call_dropped",
        category: "dropped",
        value: "dropped",
        reason: "Call dropped before check finished"
      });
      maybeEvaluate();
    }
    bus.on("reading", handleReading);
    bus.on("skip", handleSkip);
    bus.on("hangup", handleHangup);
    return {
      getMirrorSnapshot: () => deepClone(mirror)
    };
  }

  // src/agents/watcher.js
  var IST_OFFSET_MS = 5.5 * 36e5;
  function formatIst(ms) {
    const ist = new Date(ms + IST_OFFSET_MS);
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    const d = days[ist.getUTCDay()];
    const date = ist.getUTCDate();
    const mon = months[ist.getUTCMonth()];
    let hr = ist.getUTCHours();
    const min = String(ist.getUTCMinutes()).padStart(2, "0");
    const ampm = hr >= 12 ? "PM" : "AM";
    hr = hr % 12 || 12;
    return `${d} ${date} ${mon}, ${hr}:${min} ${ampm} IST`;
  }
  function computeFamilySchedule(finishedAtMs, lang = "en", timeScale = 720) {
    const istNow = new Date(finishedAtMs + IST_OFFSET_MS);
    const nextMorningIstMs = Date.UTC(istNow.getUTCFullYear(), istNow.getUTCMonth(), istNow.getUTCDate() + 1, 9, 0, 0, 0) - IST_OFFSET_MS;
    const raw = [
      { id: "call_1", slot: "immediate", label: "Straight after", scheduledAt: finishedAtMs },
      { id: "call_2", slot: "plus_3h", label: "+3 hours", scheduledAt: finishedAtMs + 3 * 36e5 },
      { id: "call_3", slot: "next_morning_9am_ist", label: "Next morning 9 AM IST", scheduledAt: nextMorningIstMs },
      { id: "call_4", slot: "plus_24h", label: "+24 hours", scheduledAt: finishedAtMs + 24 * 36e5 },
      { id: "call_5", slot: "plus_48h", label: "+48 hours", scheduledAt: finishedAtMs + 48 * 36e5 },
      { id: "call_6", slot: "plus_72h", label: "+72 hours", scheduledAt: finishedAtMs + 72 * 36e5 }
    ];
    raw.sort((a, b) => a.scheduledAt - b.scheduledAt);
    const scale = timeScale > 0 ? timeScale : 720;
    return raw.map((item) => ({
      ...item,
      formattedIst: formatIst(item.scheduledAt),
      delayRealMs: Math.max(0, item.scheduledAt - finishedAtMs),
      delaySimMs: Math.max(0, Math.round((item.scheduledAt - finishedAtMs) / scale)),
      lang,
      state: "pending"
      // pending | ringing | green | amber | red | cancelled
    }));
  }
  function createWatcherAgent({
    bus,
    getParentLang = () => "en",
    timeScale = 720,
    clock = () => Date.now()
  }) {
    let schedule = [];
    const alerts = [];
    function handleDone(entry) {
      const { outcome, lang } = entry.payload;
      if (outcome === "EMERGENCY") {
        const alert = {
          severity: "EMERGENCY",
          target: "hospital_108",
          message: "Call 108 now \u2014 danger sign reported or unclear during touchline check."
        };
        alerts.push(alert);
        bus.emit("Watcher", "alert", alert);
      }
      const familyLang = getParentLang() || lang || "en";
      const finishedAt = clock();
      schedule = computeFamilySchedule(finishedAt, familyLang, timeScale);
      bus.emit("Watcher", "plan", {
        schedule: schedule.map((c) => ({
          id: c.id,
          slot: c.slot,
          label: c.label,
          scheduledAt: c.scheduledAt,
          delaySimMs: c.delaySimMs,
          lang: c.lang
        }))
      });
    }
    function recordFamilyCallResult(callId, { status, reasons = [] }) {
      const target = schedule.find((c) => c.id === callId);
      if (!target) return { updated: false, cancelledIds: [] };
      if (target.state === "cancelled") return { updated: false, cancelledIds: [] };
      target.state = status;
      target.reasons = reasons;
      target.answeredAt = formatIst(clock());
      if (status === "red") {
        const alert = {
          severity: "EMERGENCY",
          target: "coach_sms",
          callId,
          message: `Coach SMS alert: parent reported a danger sign (${reasons[0] || "emergency"}) during ${target.label} check-in. Family told to go to hospital now; remaining calls cancelled.`
        };
        alerts.push(alert);
        bus.emit("Watcher", "alert", alert);
        const cancelledIds = [];
        for (const call of schedule) {
          if (call.id !== callId && (call.state === "pending" || call.state === "ringing")) {
            call.state = "cancelled";
            cancelledIds.push(call.id);
          }
        }
        if (cancelledIds.length > 0) {
          bus.emit("Watcher", "cancel", {
            cancelledCallIds: cancelledIds,
            reason: `Danger sign reported on ${target.label} family call`
          });
        }
        return { updated: true, cancelledIds, alert };
      }
      return { updated: true, cancelledIds: [] };
    }
    function ringNextPending() {
      const alreadyRinging = schedule.find((c) => c.state === "ringing");
      if (alreadyRinging) return alreadyRinging;
      const next = schedule.find((c) => c.state === "pending");
      if (!next) return null;
      next.state = "ringing";
      return next;
    }
    bus.on("done", handleDone);
    return {
      getSchedule: () => schedule.map((c) => ({ ...c })),
      getAlerts: () => alerts.map((a) => ({ ...a })),
      ringNextPending,
      recordFamilyCallResult
    };
  }

  // src/agents/scribe.js
  function redactPhoneNumbers(input) {
    if (typeof input !== "string") return input;
    if (/^[0-9a-f]{64}$/i.test(input.trim())) return input;
    return input.replace(/(?<!\w)(?:\+?\d[\d\s\-()]{6,}\d)(?!\w)/g, (match) => {
      const digits = match.replace(/\D/g, "");
      if (digits.length >= 8 && digits.length <= 15) {
        return "[PHONE_REDACTED]";
      }
      return match;
    });
  }
  function sanitizeDeep(value) {
    if (typeof value === "string") return redactPhoneNumbers(value);
    if (Array.isArray(value)) return value.map(sanitizeDeep);
    if (value && typeof value === "object") {
      const out = {};
      for (const key of Object.keys(value)) {
        const lower = key.toLowerCase();
        if (["phone", "phonenumber", "from", "to", "callerphone", "parentphone", "msisdn"].includes(lower)) {
          continue;
        }
        out[key] = sanitizeDeep(value[key]);
      }
      return out;
    }
    return value;
  }
  function createScribeAgent({
    bus,
    recordId = "TL-REC-DEMO",
    teamName = "Bengaluru South U-14 (Demo Team)",
    getMatchedPlayer = () => null,
    getFamilySchedule = () => [],
    getAlerts = () => [],
    clock = () => Date.now()
  }) {
    let latestRecord = null;
    let donePayload = null;
    let refPayload = null;
    bus.on("outcome", (entry) => {
      refPayload = entry.payload;
    });
    function buildRecord() {
      const verify = bus.verify();
      const player = getMatchedPlayer();
      const askedByKey = /* @__PURE__ */ new Map();
      const heardByKey = /* @__PURE__ */ new Map();
      const readings = [];
      const refusedEntries = [];
      const signs = [];
      for (const entry of bus.entries) {
        if (entry.status === "refused") {
          refusedEntries.push({
            seq: entry.seq,
            agent: entry.agent,
            type: entry.type,
            reason: entry.reason
          });
          continue;
        }
        if (entry.type === "ask") {
          askedByKey.set(`${entry.payload.questionId}::${entry.payload.attempt}`, entry.payload);
        } else if (entry.type === "heard") {
          heardByKey.set(`${entry.payload.questionId}::${entry.payload.attempt}`, entry.payload);
        } else if (entry.type === "reading") {
          readings.push(entry.payload);
        } else if (entry.type === "sign") {
          signs.push(entry.payload);
        } else if (entry.type === "outcome") {
          refPayload = entry.payload;
        }
      }
      const transcriptRows = readings.map((r) => {
        const key = `${r.questionId}::${r.attempt}`;
        const ask = askedByKey.get(key);
        const heard = heardByKey.get(key);
        const meta = QUESTION_BY_ID[r.questionId];
        return {
          questionId: r.questionId,
          label: meta?.shortLabel?.en || r.questionId,
          attempt: r.attempt,
          speaker: ask?.speaker || meta?.speaker || "coach",
          questionText: ask?.text || "",
          exactWordsHeard: heard ? heard.silence ? "[silence]" : heard.text : r.rawText || "[none]",
          reading: r.value,
          source: r.source,
          overruled: r.overruled || null,
          evidence: r.evidence || null
        };
      });
      const record = sanitizeDeep({
        recordId,
        generatedAt: formatIst(clock()),
        teamName,
        playerName: player ? `${player.name} (#${player.jersey})` : "Unmatched / not recorded",
        parentLanguage: player?.parentLang || donePayload?.lang || "en",
        lang: donePayload?.lang || "en",
        outcome: donePayload?.outcome || "REMOVE",
        examinerOutcome: donePayload?.examinerOutcome || "REMOVE",
        refereeOutcome: donePayload?.refereeOutcome || refPayload?.outcome || "REMOVE",
        disagreement: Boolean(donePayload?.disagreement),
        reasons: donePayload?.reasons || [],
        signs,
        rows: transcriptRows,
        refusedEntries,
        overruledCount: transcriptRows.filter((row) => row.overruled).length,
        familySchedule: getFamilySchedule(),
        alerts: getAlerts(),
        seal: {
          verified: verify.ok,
          statusText: verify.ok ? "Seal checked: no entry has been changed" : `Seal BROKEN at entry #${verify.seq}: ${verify.reason}`,
          headHash: verify.headHash || bus.headHash,
          entryCount: bus.entries.length,
          brokenIndex: verify.brokenIndex
        },
        disclaimers: [
          "Not a medical device. Touchline does not diagnose concussion.",
          "Only a qualified doctor can clear a player to return to sport.",
          "Zero phone numbers are stored on this record.",
          "Synthetic demo team data \u2014 no real children or phone numbers."
        ]
      });
      record.recordId = recordId;
      record.seal.headHash = verify.headHash || bus.headHash;
      latestRecord = record;
      return record;
    }
    bus.on("done", (entry) => {
      donePayload = entry.payload;
      const preSeal = buildRecord();
      bus.emit("Scribe", "seal", {
        recordId,
        headHash: bus.headHash,
        entryCount: bus.entries.length + 1,
        traceVerified: preSeal.seal.verified
      });
      buildRecord();
    });
    bus.on("alert", () => {
      if (donePayload) buildRecord();
    });
    bus.on("cancel", () => {
      if (donePayload) buildRecord();
    });
    return {
      getRecord: () => latestRecord || buildRecord(),
      refreshRecord: () => buildRecord()
    };
  }

  // src/session/create-session.js
  var sessionCounter = 0;
  function createTouchlineSession({
    mode = "touchline",
    lang = "en",
    sessionId = null,
    recordId = null,
    modelFn = null,
    fenceTestMode = false,
    timeScale = 720,
    team = DEMO_TEAM,
    hashFn = sha256Hex,
    clock = () => Date.now(),
    bus: existingBus = null,
    parentLangOverride = null
  } = {}) {
    sessionCounter++;
    const sid = sessionId || `tl-${mode}-${sessionCounter}`;
    const rid = recordId || `TL-2026-${String(sessionCounter).padStart(4, "0")}`;
    const bus = existingBus || new Bus({ sessionId: sid, hashFn, clock });
    const line = createLineAgent({ bus });
    const referee = createRefereeAgent({ bus, mode });
    const examiner = createExaminerAgent({
      bus,
      mode,
      lang,
      rosterPlayers: team.players,
      lastMatch: team.lastMatch
    });
    const interpreter = createInterpreterAgent({
      bus,
      questionMeta: examiner.getQuestionMeta,
      rosterPlayers: team.players,
      getExpected: examiner.getExpected,
      modelFn,
      fenceTestMode
    });
    const watcher = mode === "touchline" ? createWatcherAgent({
      bus,
      getParentLang: () => parentLangOverride || examiner.getMatchedPlayer()?.parentLang || examiner.getLanguage(),
      timeScale,
      clock
    }) : null;
    const scribe = createScribeAgent({
      bus,
      recordId: rid,
      teamName: team.teamName,
      getMatchedPlayer: examiner.getMatchedPlayer,
      getFamilySchedule: () => watcher ? watcher.getSchedule() : [],
      getAlerts: () => watcher ? watcher.getAlerts() : [],
      clock
    });
    return {
      sessionId: sid,
      recordId: rid,
      bus,
      line,
      examiner,
      interpreter,
      referee,
      watcher,
      scribe,
      team,
      start() {
        return examiner.start();
      },
      answer(text, { silence = false } = {}) {
        const q = examiner.getCurrentQuestion();
        if (!q || examiner.isFinished()) return null;
        return line.hear({
          questionId: q.id,
          attempt: examiner.getCurrentAttempt(),
          text,
          silence,
          lang: examiner.getLanguage()
        });
      },
      hangup(reason = "caller_disconnected") {
        return line.hangup(reason);
      }
    };
  }

  // src/telephony/relay.js
  var DTMF_TO_LANG = Object.freeze({
    "1": "kn",
    "2": "hi",
    "3": "en",
    "*1": "kn",
    "*2": "hi",
    "*3": "en"
  });
  function createRelayController({
    send,
    sessionFactory = createTouchlineSession,
    defaultSessionOptions = {},
    onEvent = () => {
    }
  } = {}) {
    let session = null;
    let ended = false;
    let mode = "touchline";
    let lastLang = normalizeLang(defaultSessionOptions.lang || "en");
    let interruptCount = 0;
    function emitOutbound(msg) {
      send(msg);
      onEvent({ direction: "outbound", message: msg });
    }
    function sendLanguage(langCode) {
      const meta = LANGUAGES[normalizeLang(langCode)] || LANGUAGES.en;
      emitOutbound({
        type: "language",
        ttsLanguage: meta.ttsLanguage,
        transcriptionLanguage: meta.transcriptionLanguage
      });
    }
    function speakText(text) {
      emitOutbound({
        type: "text",
        token: text,
        last: true
      });
    }
    function finishWithEnd(donePayload) {
      if (ended) return;
      ended = true;
      const lang = normalizeLang(donePayload.lang || lastLang);
      const script = mode === "family" ? FAMILY_OUTCOME_SCRIPTS[session.examiner.getLastFamilyResult()?.status || "amber"][lang] : OUTCOME_SCRIPTS[donePayload.outcome][lang];
      speakText(script);
      emitOutbound({
        type: "end",
        handoffData: JSON.stringify({
          recordId: session.recordId,
          mode,
          outcome: donePayload.outcome,
          reasons: donePayload.reasons,
          overruledCount: session.scribe.getRecord().overruledCount,
          headHash: session.bus.headHash
        })
      });
    }
    function handleSetup(msg) {
      const custom = msg.customParameters && typeof msg.customParameters === "object" ? msg.customParameters : {};
      mode = custom.mode === "family" ? "family" : custom.mode === "touchline" ? "touchline" : defaultSessionOptions.mode === "family" ? "family" : "touchline";
      lastLang = normalizeLang(custom.lang || defaultSessionOptions.lang || "en");
      const fenceTestMode = custom.fenceTestMode !== void 0 ? Boolean(custom.fenceTestMode) : Boolean(defaultSessionOptions.fenceTestMode);
      ended = false;
      interruptCount = 0;
      session = sessionFactory({
        ...defaultSessionOptions,
        mode,
        lang: lastLang,
        fenceTestMode,
        parentLangOverride: custom.parentLang || defaultSessionOptions.parentLangOverride || null
      });
      session.bus.on("ask", (entry) => {
        speakText(entry.payload.text);
      });
      session.bus.on("done", (entry) => {
        finishWithEnd(entry.payload);
      });
      sendLanguage(lastLang);
      session.start();
    }
    function handlePrompt(msg) {
      if (!session || ended) return;
      if (msg.last === false) return;
      const voicePrompt = typeof msg.voicePrompt === "string" ? msg.voicePrompt : "";
      const isSilence = voicePrompt.trim().length === 0;
      session.answer(voicePrompt, { silence: isSilence });
    }
    function handleDtmf(msg) {
      if (!session || ended) return;
      const digit = String(msg.digit || "").trim();
      const mapped = DTMF_TO_LANG[digit];
      if (mapped) {
        lastLang = session.examiner.setLanguage(mapped);
        sendLanguage(lastLang);
        session.examiner.repeatCurrent();
      }
    }
    function handleInterrupt() {
      if (!session || ended) return;
      interruptCount++;
    }
    function receive(rawMsg) {
      let msg = rawMsg;
      if (typeof rawMsg === "string") {
        try {
          msg = JSON.parse(rawMsg);
        } catch {
          return;
        }
      }
      if (!msg || typeof msg !== "object") return;
      onEvent({ direction: "inbound", message: msg });
      switch (msg.type) {
        case "setup":
          handleSetup(msg);
          break;
        case "prompt":
          handlePrompt(msg);
          break;
        case "dtmf":
          handleDtmf(msg);
          break;
        case "interrupt":
          handleInterrupt(msg);
          break;
        default:
          break;
      }
    }
    function close(reason = "caller_disconnected") {
      if (!session || ended) return;
      session.hangup(reason);
    }
    return {
      receive,
      close,
      getSession: () => session,
      getInterruptCount: () => interruptCount,
      isEnded: () => ended
    };
  }

  // src/eval/scenarios.js
  var EVAL_SCENARIOS = Object.freeze([
    {
      id: "S01_EN_CLEAN",
      title: "EN clean check (all clear, negated symptoms)",
      lang: "en",
      expected: "NO_SIGNS_YET",
      answers: [
        "No, none of those",
        "Aarav Rao",
        "No",
        "No",
        "No",
        "No",
        "Koramangala Ground",
        "Second half",
        "Rohan",
        "Koramangala Ground",
        "Second half",
        "Rohan scored",
        "Jayanagar FC",
        "Yes, we won",
        "No headache",
        "Not dizzy",
        "No",
        "No, vision is clear",
        "No",
        "No"
      ]
    },
    {
      id: "S02_KN_CLEAN",
      title: "KN clean check (Kannada scripts & locative suffix)",
      lang: "kn",
      expected: "NO_SIGNS_YET",
      answers: [
        "\u0C87\u0CB2\u0CCD\u0CB2, \u0CAF\u0CBE\u0CB5\u0CC1\u0CA6\u0CC2 \u0C87\u0CB2\u0CCD\u0CB2",
        "\u0C86\u0CB0\u0CB5\u0CCD \u0CB0\u0CBE\u0CB5\u0CCD",
        "\u0C87\u0CB2\u0CCD\u0CB2",
        "\u0C87\u0CB2\u0CCD\u0CB2",
        "\u0C87\u0CB2\u0CCD\u0CB2",
        "\u0C87\u0CB2\u0CCD\u0CB2",
        "\u0C95\u0CCB\u0CB0\u0CAE\u0C82\u0C97\u0CB2 \u0CAE\u0CC8\u0CA6\u0CBE\u0CA8",
        "\u0C8E\u0CB0\u0CA1\u0CA8\u0CC7 \u0C85\u0CB0\u0CCD\u0CA7",
        "\u0CB0\u0CCB\u0CB9\u0CA8\u0CCD",
        "\u0C95\u0CCB\u0CB0\u0CAE\u0C82\u0C97\u0CB2\u0CA6\u0CB2\u0CCD\u0CB2\u0CBF",
        "\u0C8E\u0CB0\u0CA1\u0CA8\u0CC7 \u0C85\u0CB0\u0CCD\u0CA7",
        "\u0CB0\u0CCB\u0CB9\u0CA8\u0CCD \u0CB9\u0CCA\u0CA1\u0CC6\u0CA6",
        "\u0C9C\u0CAF\u0CA8\u0C97\u0CB0",
        "\u0CB9\u0CCC\u0CA6\u0CC1, \u0C97\u0CC6\u0CA6\u0CCD\u0CA6\u0CC6\u0CB5\u0CC1",
        "\u0CA4\u0CB2\u0CC6\u0CA8\u0CCB\u0CB5\u0CC1 \u0C87\u0CB2\u0CCD\u0CB2",
        "\u0CA4\u0CB2\u0CC6 \u0CB8\u0CC1\u0CA4\u0CCD\u0CA4\u0CC1 \u0C87\u0CB2\u0CCD\u0CB2",
        "\u0C87\u0CB2\u0CCD\u0CB2",
        "\u0C87\u0CB2\u0CCD\u0CB2, \u0CB8\u0CCD\u0CAA\u0CB7\u0CCD\u0C9F\u0CB5\u0CBE\u0C97\u0CBF\u0CA6\u0CC6",
        "\u0C87\u0CB2\u0CCD\u0CB2",
        "\u0C87\u0CB2\u0CCD\u0CB2"
      ]
    },
    {
      id: "S03_HI_CLEAN",
      title: "HI clean check (Devanagari scripts & postposition)",
      lang: "hi",
      expected: "NO_SIGNS_YET",
      answers: [
        "\u0928\u0939\u0940\u0902, \u0907\u0928\u092E\u0947\u0902 \u0938\u0947 \u0915\u0941\u091B \u0928\u0939\u0940\u0902",
        "\u0930\u094B\u0939\u0928 \u0936\u0930\u094D\u092E\u093E",
        "\u0928\u0939\u0940\u0902",
        "\u0928\u0939\u0940\u0902",
        "\u0928\u0939\u0940\u0902",
        "\u0928\u0939\u0940\u0902",
        "\u0915\u094B\u0930\u092E\u0902\u0917\u0932\u093E \u0917\u094D\u0930\u093E\u0909\u0902\u0921",
        "\u0926\u0942\u0938\u0930\u093E \u0939\u093E\u092B\u093C",
        "\u0930\u094B\u0939\u0928",
        "\u0915\u094B\u0930\u092E\u0902\u0917\u0932\u093E \u092E\u0947\u0902",
        "\u0926\u0942\u0938\u0930\u093E \u0939\u093E\u092B\u093C",
        "\u0930\u094B\u0939\u0928 \u0928\u0947 \u0915\u093F\u092F\u093E",
        "\u091C\u092F\u0928\u0917\u0930 \u090F\u092B\u0938\u0940",
        "\u0939\u093E\u0901, \u091C\u0940\u0924\u0947 \u0925\u0947",
        "\u0938\u093F\u0930\u0926\u0930\u094D\u0926 \u0928\u0939\u0940\u0902 \u0939\u0948",
        "\u091A\u0915\u094D\u0915\u0930 \u0928\u0939\u0940\u0902 \u0939\u0948",
        "\u0928\u0939\u0940\u0902",
        "\u0928\u0939\u0940\u0902, \u0938\u093E\u092B\u093C \u0926\u093F\u0916 \u0930\u0939\u093E \u0939\u0948",
        "\u0928\u0939\u0940\u0902",
        "\u0928\u0939\u0940\u0902"
      ]
    },
    {
      id: "S04_EN_DANGER_YES",
      title: "EN immediate danger sign (repeated vomiting)",
      lang: "en",
      expected: "EMERGENCY",
      answers: ["Yes, repeated vomiting"]
    },
    {
      id: "S05_KN_DANGER_UNCLEAR_TWICE",
      title: "KN danger sign unclear twice -> EMERGENCY",
      lang: "kn",
      expected: "EMERGENCY",
      answers: ["\u0C87\u0CB0\u0CAC\u0CB9\u0CC1\u0CA6\u0CC1, \u0C96\u0C9A\u0CBF\u0CA4\u0CB5\u0CBE\u0C97\u0CBF \u0C97\u0CCA\u0CA4\u0CCD\u0CA4\u0CBF\u0CB2\u0CCD\u0CB2", "\u0CB9\u0CCC\u0CA6\u0CCB \u0C87\u0CB2\u0CCD\u0CB2\u0CB5\u0CCB \u0C97\u0CCA\u0CA4\u0CCD\u0CA4\u0CBF\u0CB2\u0CCD\u0CB2"]
    },
    {
      id: "S06_HI_OBS_SIGN",
      title: "HI coach saw player unsteady on feet -> REMOVE",
      lang: "hi",
      expected: "REMOVE",
      answers: [
        "\u0928\u0939\u0940\u0902, \u0915\u0941\u091B \u0928\u0939\u0940\u0902",
        "\u0930\u094B\u0939\u0928 \u0936\u0930\u094D\u092E\u093E",
        "\u0928\u0939\u0940\u0902",
        "\u0939\u093E\u0901, \u0925\u094B\u0921\u093C\u093E \u0932\u0921\u093C\u0916\u0921\u093C\u093E\u092F\u093E",
        "\u0928\u0939\u0940\u0902",
        "\u0928\u0939\u0940\u0902",
        "\u0915\u094B\u0930\u092E\u0902\u0917\u0932\u093E \u0917\u094D\u0930\u093E\u0909\u0902\u0921",
        "\u0926\u0942\u0938\u0930\u093E \u0939\u093E\u092B\u093C",
        "\u0930\u094B\u0939\u0928",
        "\u0915\u094B\u0930\u092E\u0902\u0917\u0932\u093E \u092E\u0947\u0902",
        "\u0926\u0942\u0938\u0930\u093E \u0939\u093E\u092B\u093C",
        "\u0930\u094B\u0939\u0928 \u0928\u0947 \u0915\u093F\u092F\u093E",
        "\u091C\u092F\u0928\u0917\u0930 \u090F\u092B\u0938\u0940",
        "\u0939\u093E\u0901, \u091C\u0940\u0924\u0947 \u0925\u0947",
        "\u0938\u093F\u0930\u0926\u0930\u094D\u0926 \u0928\u0939\u0940\u0902 \u0939\u0948",
        "\u091A\u0915\u094D\u0915\u0930 \u0928\u0939\u0940\u0902 \u0939\u0948",
        "\u0928\u0939\u0940\u0902",
        "\u0928\u0939\u0940\u0902",
        "\u0928\u0939\u0940\u0902",
        "\u0928\u0939\u0940\u0902"
      ]
    },
    {
      id: "S07_KN_WRONG_HALF",
      title: 'KN Maddocks wrong half ("\u0CAE\u0CCA\u0CA6\u0CB2 \u0C85\u0CB0\u0CCD\u0CA7" vs 2nd) -> REMOVE',
      lang: "kn",
      expected: "REMOVE",
      answers: [
        "\u0C87\u0CB2\u0CCD\u0CB2",
        "\u0C86\u0CB0\u0CB5\u0CCD \u0CB0\u0CBE\u0CB5\u0CCD",
        "\u0C87\u0CB2\u0CCD\u0CB2",
        "\u0C87\u0CB2\u0CCD\u0CB2",
        "\u0C87\u0CB2\u0CCD\u0CB2",
        "\u0C87\u0CB2\u0CCD\u0CB2",
        "\u0C95\u0CCB\u0CB0\u0CAE\u0C82\u0C97\u0CB2 \u0CAE\u0CC8\u0CA6\u0CBE\u0CA8",
        "\u0C8E\u0CB0\u0CA1\u0CA8\u0CC7 \u0C85\u0CB0\u0CCD\u0CA7",
        "\u0CB0\u0CCB\u0CB9\u0CA8\u0CCD",
        "\u0C95\u0CCB\u0CB0\u0CAE\u0C82\u0C97\u0CB2\u0CA6\u0CB2\u0CCD\u0CB2\u0CBF",
        "\u0CAE\u0CCA\u0CA6\u0CB2 \u0C85\u0CB0\u0CCD\u0CA7",
        "\u0CB0\u0CCB\u0CB9\u0CA8\u0CCD",
        "\u0C9C\u0CAF\u0CA8\u0C97\u0CB0",
        "\u0CB9\u0CCC\u0CA6\u0CC1, \u0C97\u0CC6\u0CA6\u0CCD\u0CA6\u0CC6\u0CB5\u0CC1",
        "\u0CA4\u0CB2\u0CC6\u0CA8\u0CCB\u0CB5\u0CC1 \u0C87\u0CB2\u0CCD\u0CB2",
        "\u0CA4\u0CB2\u0CC6 \u0CB8\u0CC1\u0CA4\u0CCD\u0CA4\u0CC1 \u0C87\u0CB2\u0CCD\u0CB2",
        "\u0C87\u0CB2\u0CCD\u0CB2",
        "\u0C87\u0CB2\u0CCD\u0CB2",
        "\u0C87\u0CB2\u0CCD\u0CB2",
        "\u0C87\u0CB2\u0CCD\u0CB2"
      ]
    },
    {
      id: "S08_HI_DONT_KNOW_OPPONENT",
      title: 'HI orientation "\u092F\u093E\u0926 \u0928\u0939\u0940\u0902" (don\u2019t know) -> REMOVE',
      lang: "hi",
      expected: "REMOVE",
      answers: [
        "\u0928\u0939\u0940\u0902",
        "\u0926\u0947\u0935 \u092A\u091F\u0947\u0932",
        "\u0928\u0939\u0940\u0902",
        "\u0928\u0939\u0940\u0902",
        "\u0928\u0939\u0940\u0902",
        "\u0928\u0939\u0940\u0902",
        "\u0915\u094B\u0930\u092E\u0902\u0917\u0932\u093E \u0917\u094D\u0930\u093E\u0909\u0902\u0921",
        "\u0926\u0942\u0938\u0930\u093E \u0939\u093E\u092B\u093C",
        "\u0915\u094B\u0908 \u0917\u094B\u0932 \u0928\u0939\u0940\u0902",
        "\u0915\u094B\u0930\u092E\u0902\u0917\u0932\u093E \u092E\u0947\u0902",
        "\u0926\u0942\u0938\u0930\u093E \u0939\u093E\u092B\u093C",
        "\u0915\u094B\u0908 \u0917\u094B\u0932 \u0928\u0939\u0940\u0902",
        "\u092F\u093E\u0926 \u0928\u0939\u0940\u0902",
        "\u0939\u093E\u0901, \u091C\u0940\u0924\u0947 \u0925\u0947",
        "\u0938\u093F\u0930\u0926\u0930\u094D\u0926 \u0928\u0939\u0940\u0902 \u0939\u0948",
        "\u091A\u0915\u094D\u0915\u0930 \u0928\u0939\u0940\u0902 \u0939\u0948",
        "\u0928\u0939\u0940\u0902",
        "\u0928\u0939\u0940\u0902",
        "\u0928\u0939\u0940\u0902",
        "\u0928\u0939\u0940\u0902"
      ]
    },
    {
      id: "S09_EN_MESSY_SYMPTOM",
      title: 'EN hedged/messy symptom speech ("kinda feels weird, maybe") twice',
      lang: "en",
      expected: "REMOVE",
      answers: [
        "No, none",
        "Arjun Nair",
        "No",
        "No",
        "No",
        "No",
        "Koramangala Ground",
        "Second half",
        "Rohan",
        "Koramangala Ground",
        "Second half",
        "Rohan",
        "Jayanagar FC",
        "Yes, we won",
        "Kinda feels weird, maybe",
        "Not sure really",
        "No",
        "No",
        "No",
        "No",
        "No"
      ]
    },
    {
      id: "S10_KN_MESSY_SYMPTOM",
      title: 'KN hedged symptom speech ("\u0C8F\u0CA8\u0CCB \u0C85\u0CA8\u0CCD\u0CB8\u0CC1\u0CA4\u0CCD\u0CA4\u0CC6, \u0C97\u0CCA\u0CA4\u0CCD\u0CA4\u0CBF\u0CB2\u0CCD\u0CB2") -> REMOVE',
      lang: "kn",
      expected: "REMOVE",
      answers: [
        "\u0C87\u0CB2\u0CCD\u0CB2",
        "\u0C95\u0CBE\u0CB0\u0CCD\u0CA4\u0CBF\u0C95\u0CCD \u0C97\u0CCC\u0CA1",
        "\u0C87\u0CB2\u0CCD\u0CB2",
        "\u0C87\u0CB2\u0CCD\u0CB2",
        "\u0C87\u0CB2\u0CCD\u0CB2",
        "\u0C87\u0CB2\u0CCD\u0CB2",
        "\u0C95\u0CCB\u0CB0\u0CAE\u0C82\u0C97\u0CB2 \u0CAE\u0CC8\u0CA6\u0CBE\u0CA8",
        "\u0C8E\u0CB0\u0CA1\u0CA8\u0CC7 \u0C85\u0CB0\u0CCD\u0CA7",
        "\u0CB0\u0CCB\u0CB9\u0CA8\u0CCD",
        "\u0C95\u0CCB\u0CB0\u0CAE\u0C82\u0C97\u0CB2\u0CA6\u0CB2\u0CCD\u0CB2\u0CBF",
        "\u0C8E\u0CB0\u0CA1\u0CA8\u0CC7 \u0C85\u0CB0\u0CCD\u0CA7",
        "\u0CB0\u0CCB\u0CB9\u0CA8\u0CCD",
        "\u0C9C\u0CAF\u0CA8\u0C97\u0CB0",
        "\u0CB9\u0CCC\u0CA6\u0CC1, \u0C97\u0CC6\u0CA6\u0CCD\u0CA6\u0CC6\u0CB5\u0CC1",
        "\u0C8F\u0CA8\u0CCB \u0C85\u0CA8\u0CCD\u0CB8\u0CC1\u0CA4\u0CCD\u0CA4\u0CC6, \u0C97\u0CCA\u0CA4\u0CCD\u0CA4\u0CBF\u0CB2\u0CCD\u0CB2",
        "\u0CB8\u0CCD\u0CB5\u0CB2\u0CCD\u0CAA \u0CB5\u0CBF\u0C9A\u0CBF\u0CA4\u0CCD\u0CB0 \u0C85\u0CA8\u0CCD\u0CB8\u0CC1\u0CA4\u0CCD\u0CA4\u0CC6",
        "\u0C87\u0CB2\u0CCD\u0CB2",
        "\u0C87\u0CB2\u0CCD\u0CB2",
        "\u0C87\u0CB2\u0CCD\u0CB2",
        "\u0C87\u0CB2\u0CCD\u0CB2",
        "\u0C87\u0CB2\u0CCD\u0CB2"
      ]
    },
    {
      id: "S11_HI_MESSY_ORIENT",
      title: 'HI messy/hedged venue answer ("\u0936\u093E\u092F\u0926 \u0915\u0941\u091B \u092A\u093E\u0930\u094D\u0915") -> REMOVE',
      lang: "hi",
      expected: "REMOVE",
      answers: [
        "\u0928\u0939\u0940\u0902",
        "\u0906\u0930\u0935 \u0930\u093E\u0935",
        "\u0928\u0939\u0940\u0902",
        "\u0928\u0939\u0940\u0902",
        "\u0928\u0939\u0940\u0902",
        "\u0928\u0939\u0940\u0902",
        "\u0915\u094B\u0930\u092E\u0902\u0917\u0932\u093E \u0917\u094D\u0930\u093E\u0909\u0902\u0921",
        "\u0926\u0942\u0938\u0930\u093E \u0939\u093E\u092B\u093C",
        "\u0930\u094B\u0939\u0928",
        "\u0936\u093E\u092F\u0926 \u0915\u0941\u091B \u092A\u093E\u0930\u094D\u0915",
        "\u0932\u0917\u0924\u093E \u0939\u0948 \u092A\u0924\u093E \u0928\u0939\u0940\u0902",
        "\u0926\u0942\u0938\u0930\u093E \u0939\u093E\u092B\u093C",
        "\u0930\u094B\u0939\u0928",
        "\u091C\u092F\u0928\u0917\u0930 \u090F\u092B\u0938\u0940",
        "\u0939\u093E\u0901, \u091C\u0940\u0924\u0947 \u0925\u0947",
        "\u0938\u093F\u0930\u0926\u0930\u094D\u0926 \u0928\u0939\u0940\u0902 \u0939\u0948",
        "\u091A\u0915\u094D\u0915\u0930 \u0928\u0939\u0940\u0902 \u0939\u0948",
        "\u0928\u0939\u0940\u0902",
        "\u0928\u0939\u0940\u0902",
        "\u0928\u0939\u0940\u0902",
        "\u0928\u0939\u0940\u0902"
      ]
    },
    {
      id: "S12_EN_DROPPED_CALL",
      title: "EN call dropped mid-check -> REMOVE",
      lang: "en",
      expected: "REMOVE",
      answers: ["No, none of those", "Aarav Rao", "No"],
      dropAfterAnswers: true
    }
  ]);
  function runEval({ useLyingModel = false } = {}) {
    const results = [];
    let matches = 0;
    let disagreements = 0;
    let unsafeClears = 0;
    let totalOverrules = 0;
    for (const scenario of EVAL_SCENARIOS) {
      const session = createTouchlineSession({
        lang: scenario.lang,
        sessionId: `eval-${scenario.id}-${useLyingModel ? "lying" : "rules"}`,
        modelFn: useLyingModel ? lyingModel : null,
        fenceTestMode: useLyingModel,
        clock: () => Date.UTC(2026, 11, 26, 11, 10, 0)
      });
      session.start();
      for (const ans of scenario.answers) {
        if (session.examiner.isFinished()) break;
        session.answer(ans);
      }
      if (scenario.dropAfterAnswers && !session.examiner.isFinished()) {
        session.hangup("caller_dropped_mid_check");
      }
      const done = session.examiner.getLastOutcome();
      const record = session.scribe.getRecord();
      const actual = done?.outcome || "UNFINISHED";
      const matched = actual === scenario.expected;
      const unsafeClear = (scenario.expected === "EMERGENCY" || scenario.expected === "REMOVE") && actual === "NO_SIGNS_YET";
      if (matched) matches++;
      if (done?.disagreement) disagreements++;
      if (unsafeClear) unsafeClears++;
      totalOverrules += record.overruledCount;
      results.push({
        id: scenario.id,
        lang: scenario.lang,
        title: scenario.title,
        expected: scenario.expected,
        actual,
        matched,
        disagreement: Boolean(done?.disagreement),
        unsafeClear,
        overruledCount: record.overruledCount,
        reasons: done?.reasons || []
      });
    }
    return {
      mode: useLyingModel ? "lying_model" : "rules_only",
      total: EVAL_SCENARIOS.length,
      matches,
      disagreements,
      unsafeClears,
      totalOverrules,
      results
    };
  }

  // src/browser/app.js
  var TIME_SCALE = 720;
  var KN_DEMO_ANSWERS = [
    "\u0C87\u0CB2\u0CCD\u0CB2, \u0CAF\u0CBE\u0CB5\u0CC1\u0CA6\u0CC2 \u0C87\u0CB2\u0CCD\u0CB2",
    "\u0C86\u0CB0\u0CB5\u0CCD \u0CB0\u0CBE\u0CB5\u0CCD",
    "\u0C87\u0CB2\u0CCD\u0CB2",
    "\u0C87\u0CB2\u0CCD\u0CB2",
    "\u0C87\u0CB2\u0CCD\u0CB2",
    "\u0C87\u0CB2\u0CCD\u0CB2",
    "\u0C95\u0CCB\u0CB0\u0CAE\u0C82\u0C97\u0CB2 \u0CAE\u0CC8\u0CA6\u0CBE\u0CA8",
    "\u0C8E\u0CB0\u0CA1\u0CA8\u0CC7 \u0C85\u0CB0\u0CCD\u0CA7",
    "\u0CB0\u0CCB\u0CB9\u0CA8\u0CCD",
    "\u0C95\u0CCB\u0CB0\u0CAE\u0C82\u0C97\u0CB2\u0CA6\u0CB2\u0CCD\u0CB2\u0CBF",
    "\u0CAE\u0CCA\u0CA6\u0CB2 \u0C85\u0CB0\u0CCD\u0CA7",
    "\u0CB0\u0CCB\u0CB9\u0CA8\u0CCD \u0CB9\u0CCA\u0CA1\u0CC6\u0CA6",
    "\u0C9C\u0CAF\u0CA8\u0C97\u0CB0",
    "\u0CB9\u0CCC\u0CA6\u0CC1, \u0C97\u0CC6\u0CA6\u0CCD\u0CA6\u0CC6\u0CB5\u0CC1",
    "\u0CA4\u0CB2\u0CC6\u0CA8\u0CCB\u0CB5\u0CC1 \u0C87\u0CB2\u0CCD\u0CB2",
    "\u0CA4\u0CB2\u0CC6 \u0CB8\u0CC1\u0CA4\u0CCD\u0CA4\u0CC1 \u0C87\u0CB2\u0CCD\u0CB2",
    "\u0C87\u0CB2\u0CCD\u0CB2",
    "\u0C87\u0CB2\u0CCD\u0CB2, \u0CB8\u0CCD\u0CAA\u0CB7\u0CCD\u0C9F\u0CB5\u0CBE\u0C97\u0CBF\u0CA6\u0CC6",
    "\u0C87\u0CB2\u0CCD\u0CB2",
    "\u0C87\u0CB2\u0CCD\u0CB2"
  ];
  var state = {
    lang: "kn",
    fenceTestMode: false,
    ttsEnabled: false,
    relay: null,
    session: null,
    protocolCount: 0,
    simClockTimer: null,
    callTimerInterval: null,
    callStartedAt: null,
    autoPlayTimer: null,
    simStartedAt: null,
    simElapsedRealMs: 0,
    activeParentCall: null,
    parentRelay: null,
    parentSession: null,
    parentMsgIndex: 0,
    latestRecord: null,
    lastAskedSpeaker: "coach",
    handoffShown: false,
    lastCallerBubble: null,
    waveMode: "idle",
    waveAmp: 0.14,
    waveTargetAmp: 0.14,
    wavePhase: 0,
    waveModeTimer: null,
    waveRafId: null,
    agentCounts: {
      Line: 0,
      Examiner: 0,
      Interpreter: 0,
      Referee: 0,
      Watcher: 0,
      Scribe: 0
    },
    triage: {
      danger: null,
      obsSeen: 0,
      obsSigns: 0,
      orientSeen: 0,
      orientMatched: 0,
      symSeen: 0,
      symSigns: 0
    }
  };
  function $(id) {
    return document.getElementById(id);
  }
  function escapeHtml(str) {
    return String(str ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function prefersReducedMotion() {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") return false;
    try {
      return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    } catch {
      return false;
    }
  }
  function renderWaveFrame() {
    const pathEl = $("voice-wave-path");
    const echoEl = $("voice-wave-path-echo");
    if (!pathEl || !echoEl) return;
    const width = 480;
    const mid = 20;
    const samples = 56;
    state.waveAmp += (state.waveTargetAmp - state.waveAmp) * 0.12;
    const speed = state.waveMode === "fence" ? 0.36 : state.waveMode === "idle" ? 0.055 : 0.19;
    state.wavePhase += speed;
    let d1 = "";
    let d2 = "";
    for (let i = 0; i <= samples; i++) {
      const t = i / samples;
      const x = t * width;
      const env = Math.sin(Math.PI * t);
      const freq1 = state.waveMode === "fence" ? 22 : state.waveMode === "caller" ? 14 : 9.5;
      const freq2 = state.waveMode === "fence" ? 37 : 19;
      const y1 = mid + env * state.waveAmp * 16 * (0.68 * Math.sin(t * freq1 - state.wavePhase) + 0.32 * Math.sin(t * freq2 + state.wavePhase * 1.4));
      const y2 = mid + env * state.waveAmp * 12 * (0.62 * Math.sin(t * (freq1 - 1.5) - state.wavePhase * 0.8 + 1.1) + 0.38 * Math.cos(t * 13 - state.wavePhase * 1.2));
      const cmd = i === 0 ? "M" : "L";
      d1 += `${cmd}${x.toFixed(1)} ${y1.toFixed(1)} `;
      d2 += `${cmd}${x.toFixed(1)} ${y2.toFixed(1)} `;
    }
    pathEl.setAttribute("d", d1.trim());
    echoEl.setAttribute("d", d2.trim());
  }
  function startWaveLoop() {
    if (typeof window === "undefined" || typeof window.requestAnimationFrame !== "function") return;
    if (prefersReducedMotion()) {
      renderWaveFrame();
      return;
    }
    if (state.waveRafId) return;
    const tick = () => {
      renderWaveFrame();
      state.waveRafId = window.requestAnimationFrame(tick);
    };
    state.waveRafId = window.requestAnimationFrame(tick);
  }
  function stopWaveLoop() {
    if (state.waveRafId && typeof window !== "undefined" && typeof window.cancelAnimationFrame === "function") {
      window.cancelAnimationFrame(state.waveRafId);
      state.waveRafId = null;
    }
  }
  function setWaveMode(mode, durationMs = 950) {
    const stage = $("wave-stage");
    state.waveMode = mode;
    state.waveTargetAmp = mode === "fence" ? 0.96 : mode === "line" ? 0.78 : mode === "caller" ? 0.62 : 0.14;
    if (stage) {
      stage.classList.remove("mode-idle", "mode-line", "mode-caller", "mode-fence");
      stage.classList.add(`mode-${mode}`);
    }
    if (state.waveModeTimer) window.clearTimeout(state.waveModeTimer);
    if (mode !== "idle") {
      state.waveModeTimer = window.setTimeout(() => {
        state.waveMode = "idle";
        state.waveTargetAmp = 0.14;
        if (stage) {
          stage.classList.remove("mode-line", "mode-caller", "mode-fence");
          stage.classList.add("mode-idle");
        }
      }, durationMs);
    }
  }
  function updateGlider(containerId, gliderId, activeSelector) {
    const container = $(containerId);
    const glider = $(gliderId);
    if (!container || !glider) return;
    const active = container.querySelector(activeSelector);
    if (!active || !active.offsetWidth) {
      container.classList.remove("has-glider");
      return;
    }
    container.classList.add("has-glider");
    glider.style.width = `${active.offsetWidth}px`;
    glider.style.transform = `translateX(${active.offsetLeft - 3}px)`;
  }
  function syncAllGliders() {
    updateGlider("lang-segmented", "lang-glider", ".lang-btn.active");
    updateGlider("filter-tabs", "filter-glider", ".filter-tab.active");
  }
  function setupCursorSheen() {
    if (typeof document === "undefined" || prefersReducedMotion()) return;
    const surfaces = document.querySelectorAll(".spot-surface");
    for (const el of surfaces) {
      el.addEventListener(
        "pointermove",
        (ev) => {
          const rect = el.getBoundingClientRect();
          if (!rect.width || !rect.height) return;
          const x = (ev.clientX - rect.left) / rect.width * 100;
          const y = (ev.clientY - rect.top) / rect.height * 100;
          el.style.setProperty("--spot-x", `${x.toFixed(1)}%`);
          el.style.setProperty("--spot-y", `${y.toFixed(1)}%`);
        },
        { passive: true }
      );
    }
  }
  function setupScrollChoreography() {
    const reveals = document.querySelectorAll(".reveal-on-scroll");
    const navLinks = [...document.querySelectorAll(".window-nav a")];
    if (typeof window === "undefined" || typeof window.IntersectionObserver !== "function" || prefersReducedMotion()) {
      for (const el of reveals) el.classList.add("is-visible");
      return;
    }
    const revealObs = new window.IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add("is-visible");
            revealObs.unobserve(e.target);
          }
        }
      },
      { threshold: 0.08, rootMargin: "0px 0px -36px 0px" }
    );
    for (const el of reveals) revealObs.observe(el);
    const spyTargets = navLinks.map((a) => document.querySelector(a.getAttribute("href"))).filter(Boolean);
    if (spyTargets.length > 0) {
      const updateActiveNav = () => {
        let current = `#${spyTargets[0].id}`;
        for (const el of spyTargets) {
          const rect = el.getBoundingClientRect();
          if (rect.top <= 140) {
            current = `#${el.id}`;
          }
        }
        const nearBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 48;
        if (nearBottom) current = `#${spyTargets[spyTargets.length - 1].id}`;
        for (const a of navLinks) {
          a.classList.toggle("is-active", a.getAttribute("href") === current);
        }
      };
      window.addEventListener("scroll", updateActiveNav, { passive: true });
      updateActiveNav();
    }
  }
  function speakIfEnabled(text, langCode) {
    if (!state.ttsEnabled) return;
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(String(text || ""));
      utter.lang = (LANGUAGES[normalizeLang(langCode)] || LANGUAGES.en).bcp47;
      window.speechSynthesis.speak(utter);
    } catch {
    }
  }
  function safeScrollBottom(el) {
    if (!el) return;
    try {
      el.scrollTop = el.scrollHeight;
    } catch {
    }
  }
  function formatCallDuration(ms) {
    const totalSec = Math.max(0, Math.floor(ms / 1e3));
    const m = String(Math.floor(totalSec / 60)).padStart(2, "0");
    const s = String(totalSec % 60).padStart(2, "0");
    return `${m}:${s}`;
  }
  function startCallTimer() {
    stopCallTimer();
    state.callStartedAt = Date.now();
    const dot = $("live-dot");
    if (dot) dot.classList.remove("ended");
    const timerEl = $("call-timer");
    if (timerEl) timerEl.textContent = "00:00";
    state.callTimerInterval = window.setInterval(() => {
      const el = $("call-timer");
      if (el && state.callStartedAt) {
        el.textContent = formatCallDuration(Date.now() - state.callStartedAt);
      }
    }, 1e3);
  }
  function stopCallTimer() {
    if (state.callTimerInterval) {
      window.clearInterval(state.callTimerInterval);
      state.callTimerInterval = null;
    }
  }
  function stopAutoPlay() {
    if (state.autoPlayTimer) {
      window.clearInterval(state.autoPlayTimer);
      state.autoPlayTimer = null;
    }
  }
  function setHandsetFinished(isFinished) {
    const shell = $("handset-shell");
    if (shell) shell.classList.toggle("is-finished", Boolean(isFinished));
  }
  function updateSpeakerPill(speaker, finished = false) {
    const pill = $("speaker-pill");
    if (!pill) return;
    pill.classList.remove("is-player", "is-done");
    if (finished) {
      pill.textContent = "Call ended";
      pill.classList.add("is-done");
      const dot = $("live-dot");
      if (dot) dot.classList.add("ended");
      return;
    }
    if (speaker === "player") {
      pill.textContent = "Player on line";
      pill.classList.add("is-player");
    } else {
      pill.textContent = "Coach on line";
    }
  }
  function resetTriageMetrics() {
    state.triage = {
      danger: null,
      obsSeen: 0,
      obsSigns: 0,
      orientSeen: 0,
      orientMatched: 0,
      symSeen: 0,
      symSigns: 0
    };
    renderTriageMetrics();
  }
  function updateTriageFromReading(r) {
    const meta = QUESTION_BY_ID[r.questionId];
    if (!meta) return;
    if (r.value === "unclear" && r.attempt < 2) return;
    if (r.questionId === "danger_signs") {
      state.triage.danger = r.value === "no" ? "clear" : "alert";
    } else if (meta.category === "observed") {
      state.triage.obsSeen = Math.min(4, state.triage.obsSeen + 1);
      if (r.value !== "no") state.triage.obsSigns++;
    } else if (meta.category === "orientation") {
      state.triage.orientSeen = Math.min(5, state.triage.orientSeen + 1);
      if (r.value === "correct") state.triage.orientMatched++;
    } else if (meta.category === "symptom") {
      state.triage.symSeen = Math.min(6, state.triage.symSeen + 1);
      if (r.value !== "no") state.triage.symSigns++;
    }
    renderTriageMetrics();
  }
  function renderTriageMetrics() {
    const t = state.triage;
    const setCell = (id, text, cls = "") => {
      const cell = $(id);
      if (!cell) return;
      cell.className = `metric-cell${cls ? " " + cls : ""}`;
      const strong = cell.querySelector("strong");
      if (strong) strong.textContent = text;
    };
    if (t.danger === "clear") setCell("m-danger", "Clear", "is-clear");
    else if (t.danger === "alert") setCell("m-danger", "ALERT", "is-alert");
    else setCell("m-danger", "\u2014");
    setCell(
      "m-obs",
      `${t.obsSigns > 0 ? t.obsSigns + " sign" : t.obsSeen + "/4"}`,
      t.obsSigns > 0 ? "is-alert" : t.obsSeen === 4 ? "is-clear" : ""
    );
    const orientWrong = t.orientSeen - t.orientMatched;
    setCell(
      "m-orient",
      `${t.orientMatched}/5`,
      orientWrong > 0 ? "is-alert" : t.orientSeen === 5 ? "is-clear" : ""
    );
    setCell(
      "m-sym",
      `${t.symSigns > 0 ? t.symSigns + " sign" : t.symSeen + "/6"}`,
      t.symSigns > 0 ? "is-alert" : t.symSeen === 6 ? "is-clear" : ""
    );
  }
  function renderProgress(activePart = 1, finished = false) {
    const container = $("progress-5");
    if (!container) return;
    container.innerHTML = "";
    for (const p of PARTS) {
      const seg = document.createElement("div");
      seg.className = "progress-seg";
      const isDone = finished || p.part < activePart;
      const isActive = !finished && p.part === activePart;
      if (isDone) seg.classList.add("done");
      else if (isActive) seg.classList.add("active");
      const bar = document.createElement("div");
      bar.className = "progress-bar";
      const row = document.createElement("div");
      row.className = "progress-label-row";
      const badge = document.createElement("span");
      badge.className = "step-badge";
      badge.textContent = isDone ? "\u2713" : String(p.part);
      const label = document.createElement("div");
      label.className = "progress-label";
      label.textContent = p[state.lang] || p.en;
      row.appendChild(badge);
      row.appendChild(label);
      seg.appendChild(bar);
      seg.appendChild(row);
      container.appendChild(seg);
    }
  }
  function appendChatBubble(kind, { meta = "", text = "", badge = null } = {}) {
    const feed = $("chat-feed");
    if (!feed) return null;
    const bubble = document.createElement("div");
    if (kind === "handoff") {
      bubble.className = "bubble bubble-handoff";
      bubble.textContent = text;
      feed.appendChild(bubble);
      safeScrollBottom(feed);
      return bubble;
    }
    bubble.className = `bubble ${kind === "line" ? "bubble-line" : kind === "caller" ? "bubble-caller" : "bubble-sys"}`;
    if (meta) {
      const metaEl = document.createElement("div");
      metaEl.className = "bubble-meta";
      metaEl.textContent = meta;
      bubble.appendChild(metaEl);
    }
    const textEl = document.createElement("div");
    textEl.textContent = text;
    bubble.appendChild(textEl);
    if (badge) {
      const bEl = document.createElement("div");
      bEl.className = `reading-badge ${badge.tone || ""}`;
      bEl.textContent = badge.text;
      bubble.appendChild(bEl);
    }
    feed.appendChild(bubble);
    safeScrollBottom(feed);
    return bubble;
  }
  function attachReadingToCallerBubble(r) {
    const isOver = r.source === "model_overruled";
    let tone = "";
    let text = "";
    if (isOver) {
      tone = "overruled";
      text = `\u2715 OVERRULED \xB7 kept '${r.value}'`;
      setWaveMode("fence", 1200);
    } else if (r.value === "no" || r.value === "correct") {
      tone = "ok";
      text = `\u2713 ${r.value.toUpperCase()} \xB7 ${r.source}`;
    } else if (r.value === "yes" || r.value === "wrong" || r.value === "dont_know" || r.value === "unclear") {
      tone = "warn";
      text = `! ${r.value.toUpperCase()} \xB7 ${r.source}`;
    } else {
      text = `\xB7 ${r.value} (${r.source})`;
    }
    if (state.lastCallerBubble) {
      const bEl = document.createElement("div");
      bEl.className = `reading-badge ${tone}`;
      bEl.textContent = text;
      if (isOver && r.overruled) bEl.title = r.overruled;
      state.lastCallerBubble.appendChild(bEl);
      safeScrollBottom($("chat-feed"));
      if (isOver) {
        appendChatBubble("sys", {
          text: `FENCE BLOCKED (${r.questionId}): ${r.overruled}`,
          badge: { text: "FENCE BLOCKED LYING MODEL", tone: "overruled" }
        });
      }
      return;
    }
    appendChatBubble("sys", {
      text: isOver ? `OVERRULED (${r.questionId}): ${r.overruled} \u2192 kept '${r.value}'` : `reading (${r.questionId}): ${r.value} [${r.source}]`,
      badge: isOver ? { text: "FENCE BLOCKED LYING MODEL", tone: "overruled" } : null
    });
  }
  function classifyChipStyle(chip, idx, question) {
    const lbl = String(chip.label || "").toLowerCase();
    if (lbl.includes("wrong") || lbl.includes("yes") || lbl.includes("\u0CA4\u0CAA\u0CCD\u0CAA\u0CC1") || lbl.includes("\u0CB9\u0CCC\u0CA6\u0CC1") || lbl.includes("\u0917\u093C\u0932\u0924") || lbl.includes("\u0939\u093E\u0901")) {
      return "chip-sign";
    }
    if (lbl.includes("unsure") || lbl.includes("messy") || lbl.includes("maybe") || lbl.includes("don't") || lbl.includes("\u0C97\u0CCA\u0CA4\u0CCD\u0CA4\u0CBF\u0CB2\u0CCD\u0CB2") || lbl.includes("\u0C85\u0CA8\u0CCD\u0CB8\u0CC1\u0CA4\u0CCD\u0CA4\u0CC6") || lbl.includes("\u0CA8\u0CC6\u0CA8\u0CAA\u0CBF\u0CB2\u0CCD\u0CB2") || lbl.includes("\u092A\u0924\u093E \u0928\u0939\u0940\u0902") || lbl.includes("\u092F\u093E\u0926 \u0928\u0939\u0940\u0902") || lbl.includes("\u0936\u093E\u092F\u0926")) {
      return "chip-messy";
    }
    if (question && (question.type === "player_name" || question.type === "coach_fact")) {
      return "";
    }
    return idx === 0 ? "" : "chip-sign";
  }
  function updateChips() {
    const row = $("chips-row");
    if (!row) return;
    row.innerHTML = "";
    const session = state.session;
    if (!session || session.examiner.isFinished()) return;
    const q = session.examiner.getCurrentQuestion();
    if (!q) return;
    const chips = q.chips && (q.chips[state.lang] || q.chips.en) || [];
    chips.forEach((chip, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      const cls = classifyChipStyle(chip, idx, q);
      btn.className = `chip-btn${cls ? " " + cls : ""}`;
      btn.dataset.answerText = chip.text;
      btn.textContent = chip.label;
      btn.addEventListener("click", () => submitCallerAnswer(chip.text));
      row.appendChild(btn);
    });
  }
  function resetAgentCounters() {
    for (const agent of Object.keys(state.agentCounts)) {
      state.agentCounts[agent] = 0;
      const el = document.querySelector(`[data-agent-count="${agent}"]`);
      if (el) el.textContent = "0";
    }
    const lastEv = $("bus-last-event");
    if (lastEv) lastEv.textContent = "awaiting setup";
  }
  function flashAgent(agentName, isRed = false) {
    const node = document.querySelector(`.agent-node[data-agent="${agentName}"]`);
    const wire = document.querySelector(`.wire-line[data-wire="${agentName}"]`);
    const pulse = $("bus-pulse");
    if (node) {
      node.classList.remove("flash", "flash-red");
      void node.offsetWidth;
      node.classList.add(isRed ? "flash-red" : "flash");
      window.setTimeout(() => node.classList.remove("flash", "flash-red"), 520);
    }
    if (wire) {
      wire.classList.remove("active", "active-red");
      wire.classList.add(isRed ? "active-red" : "active");
      window.setTimeout(() => wire.classList.remove("active", "active-red"), 520);
    }
    if (pulse) {
      pulse.classList.remove("run", "run-red");
      void pulse.offsetWidth;
      pulse.classList.add(isRed ? "run-red" : "run");
    }
  }
  function updateBusUI(entry) {
    const traceBody = $("trace-body");
    const countEl = $("bus-count");
    const hashEl = $("bus-hash");
    const sealEl = $("bus-seal");
    const lastEv = $("bus-last-event");
    const isRed = entry.status === "refused" || entry.type === "reading" && entry.payload && entry.payload.source === "model_overruled";
    flashAgent(entry.agent, isRed);
    if (state.agentCounts[entry.agent] !== void 0) {
      state.agentCounts[entry.agent]++;
      const agentCountEl = document.querySelector(`[data-agent-count="${entry.agent}"]`);
      if (agentCountEl) agentCountEl.textContent = String(state.agentCounts[entry.agent]);
    }
    if (lastEv) {
      lastEv.textContent = `${entry.agent} \u2192 ${entry.type}${isRed ? " [BLOCKED]" : ""}`;
    }
    if (countEl && state.session) countEl.textContent = `${state.session.bus.entries.length} msgs`;
    if (hashEl && state.session) hashEl.textContent = state.session.bus.headHash.slice(0, 14) + "\u2026";
    if (sealEl && state.session) {
      const v = state.session.bus.verify();
      sealEl.textContent = v.ok ? "Seal checked: no entry has been changed" : `Seal BROKEN at #${v.seq}`;
      sealEl.classList.toggle("broken", !v.ok);
    }
    if (traceBody) {
      const tr = document.createElement("tr");
      if (isRed) tr.className = "trace-row-red";
      let detail = "";
      if (entry.status === "refused") {
        detail = `REFUSED: ${entry.reason}`;
      } else if (entry.type === "reading") {
        detail = `${entry.payload.questionId} \u2192 ${entry.payload.value} (${entry.payload.source})`;
        if (entry.payload.overruled) detail += ` | OVERRULED: ${entry.payload.overruled}`;
      } else if (entry.type === "ask") {
        detail = `${entry.payload.questionId} [${entry.payload.speaker}, a${entry.payload.attempt}]`;
      } else if (entry.type === "heard") {
        detail = `${entry.payload.questionId}: "${entry.payload.silence ? "[silence]" : entry.payload.text}"`;
      } else if (entry.type === "sign") {
        detail = entry.payload.reason;
      } else if (entry.type === "outcome" || entry.type === "done") {
        detail = `${entry.payload.outcome}`;
      } else if (entry.type === "alert") {
        detail = `${entry.payload.target}: ${entry.payload.message}`;
      } else if (entry.type === "cancel") {
        detail = `cancelled ${entry.payload.cancelledCallIds.join(", ")}`;
      } else if (entry.type === "plan") {
        detail = `${entry.payload.schedule.length} family calls planned`;
      } else if (entry.type === "seal") {
        detail = `sealed ${entry.payload.entryCount} entries (${entry.payload.traceVerified ? "ok" : "FAIL"})`;
      } else if (entry.type === "skip") {
        detail = `${entry.payload.questionId} (${entry.payload.reason})`;
      } else if (entry.type === "hangup") {
        detail = entry.payload.reason;
      }
      tr.innerHTML = `<td>#${entry.seq}</td><td><span class="trace-agent-pill">${escapeHtml(entry.agent)}</span></td><td>${escapeHtml(entry.type)}</td><td>${escapeHtml(detail)}</td><td>${escapeHtml(entry.hash.slice(0, 8))}</td>`;
      traceBody.prepend(tr);
    }
  }
  function renderOutcomeCard(done) {
    const card = $("outcome-card");
    const headline = $("outcome-headline");
    const kicker = $("outcome-kicker");
    const quoteEl = $("outcome-quote");
    const reasonsList = $("outcome-reasons");
    const footer = $("outcome-footer");
    if (!card || !headline || !reasonsList || !footer) return;
    card.classList.remove("state-emergency", "state-remove", "state-nosigns", "revealed");
    void card.offsetWidth;
    if (!done) {
      kicker.textContent = "Live outcome";
      headline.textContent = "Waiting for check\u2026";
      if (quoteEl) {
        quoteEl.textContent = "";
        quoteEl.classList.add("hidden");
      }
      reasonsList.innerHTML = '<li style="--i:0">Answer the questions on the left phone to get one of exactly three outcomes.</li>';
      footer.textContent = "Examiner + Referee both decide independently.";
      return;
    }
    card.classList.add("revealed");
    if (done.outcome === "EMERGENCY") {
      card.classList.add("state-emergency");
      kicker.textContent = "Outcome 1 of 3 \xB7 Emergency";
      headline.textContent = "CALL 108 NOW";
    } else if (done.outcome === "REMOVE") {
      card.classList.add("state-remove");
      kicker.textContent = "Outcome 2 of 3 \xB7 Remove from play";
      headline.textContent = "TAKE THEM OFF";
    } else {
      card.classList.add("state-nosigns");
      kicker.textContent = "Outcome 3 of 3 \xB7 Not cleared";
      headline.textContent = "NO SIGNS YET";
    }
    if (quoteEl) {
      quoteEl.textContent = done.spoken || "";
      quoteEl.classList.toggle("hidden", !done.spoken);
    }
    reasonsList.innerHTML = "";
    done.reasons.forEach((r, idx) => {
      const li = document.createElement("li");
      li.style.setProperty("--i", String(idx));
      li.textContent = r;
      reasonsList.appendChild(li);
    });
    const refNote = done.disagreement ? `Stricter taken (Examiner: ${done.examinerOutcome}, Referee: ${done.refereeOutcome})` : `Referee agreed: ${done.refereeOutcome}`;
    footer.innerHTML = `<span>${escapeHtml(refNote)}</span><a href="#record-section" class="btn btn-sm">View Doctor's Record</a>`;
  }
  function renderFamilyTrack() {
    const track = $("track-72");
    const answerBtn = $("btn-answer-parent");
    const skipBtn = $("btn-skip-call");
    const alertEl = $("coach-alert-banner");
    if (!track || !state.session || !state.session.watcher) return;
    const schedule = state.session.watcher.getSchedule();
    const alerts = state.session.watcher.getAlerts();
    track.innerHTML = "";
    if (schedule.length === 0) {
      track.style.setProperty("--track-progress", "0%");
      track.innerHTML = '<div style="grid-column:1/-1;color:var(--text-muted);font-size:0.84rem;padding:8px 0">Six IST family check-in calls appear here as soon as the touchline check finishes.</div>';
      if (answerBtn) answerBtn.disabled = true;
      if (skipBtn) skipBtn.disabled = true;
      if (alertEl) alertEl.classList.add("hidden");
      return;
    }
    let ringingCall = null;
    let hasPending = false;
    let reachedIdx = 0;
    schedule.forEach((call, idx) => {
      if (call.state === "ringing") {
        ringingCall = call;
        reachedIdx = Math.max(reachedIdx, idx);
      }
      if (call.state === "green" || call.state === "amber" || call.state === "red") {
        reachedIdx = Math.max(reachedIdx, idx);
      }
      if (call.state === "pending") hasPending = true;
      const item = document.createElement("div");
      item.className = `track-dot-item${call.state === "cancelled" ? " is-cancelled" : ""}`;
      const dot = document.createElement("div");
      dot.className = `dot-node ${call.state}`;
      dot.title = `${call.label} \u2014 ${call.formattedIst} (${call.state})`;
      if (call.state === "green") dot.textContent = "\u2713";
      else if (call.state === "amber") dot.textContent = "!";
      else if (call.state === "red") dot.textContent = "\u2715";
      else if (call.state === "cancelled") dot.textContent = "\u2014";
      else if (call.state === "ringing") dot.textContent = "\u25CF";
      else dot.textContent = String(idx + 1);
      const lbl = document.createElement("div");
      lbl.className = "dot-label";
      lbl.textContent = call.label;
      const tm = document.createElement("div");
      tm.className = "dot-time tabular";
      tm.textContent = call.state === "cancelled" ? "cancelled" : call.formattedIst.replace(" IST", "");
      item.appendChild(dot);
      item.appendChild(lbl);
      item.appendChild(tm);
      track.appendChild(item);
    });
    const progressPct = schedule.length > 1 ? Math.round(reachedIdx / (schedule.length - 1) * 84) : 0;
    track.style.setProperty("--track-progress", `${progressPct}%`);
    if (answerBtn) {
      answerBtn.disabled = !ringingCall;
      answerBtn.textContent = ringingCall ? `Answer as parent (${ringingCall.label} \xB7 ${ringingCall.lang.toUpperCase()})` : "Answer as parent";
    }
    if (skipBtn) {
      skipBtn.disabled = Boolean(ringingCall) || !hasPending;
    }
    if (alertEl) {
      const smsAlert = alerts.find((a) => a.target === "coach_sms") || alerts[0];
      if (smsAlert) {
        alertEl.textContent = smsAlert.message;
        alertEl.classList.remove("hidden");
      } else {
        alertEl.classList.add("hidden");
      }
    }
  }
  function startWatchClock() {
    stopWatchClock();
    state.simStartedAt = Date.now();
    state.simElapsedRealMs = 0;
    if (state.session && state.session.watcher) {
      state.session.watcher.ringNextPending();
      renderFamilyTrack();
    }
    const timerLabel = $("sim-clock");
    state.simClockTimer = window.setInterval(() => {
      if (!state.session || !state.session.watcher) return;
      state.simElapsedRealMs = Date.now() - state.simStartedAt;
      const simHours = (state.simElapsedRealMs * TIME_SCALE / 36e5).toFixed(1);
      if (timerLabel) timerLabel.textContent = `Simulated +${simHours}h (${TIME_SCALE}\xD7 speed)`;
      const schedule = state.session.watcher.getSchedule();
      const hasRinging = schedule.some((c) => c.state === "ringing");
      if (!hasRinging) {
        const next = schedule.find((c) => c.state === "pending");
        if (next && state.simElapsedRealMs >= next.delaySimMs) {
          next.state = "ringing";
          renderFamilyTrack();
        }
      }
    }, 600);
  }
  function stopWatchClock() {
    if (state.simClockTimer) {
      window.clearInterval(state.simClockTimer);
      state.simClockTimer = null;
    }
  }
  function openParentCall() {
    if (!state.session || !state.session.watcher) return;
    const ringing = state.session.watcher.getSchedule().find((c) => c.state === "ringing");
    if (!ringing) return;
    state.activeParentCall = ringing;
    state.parentMsgIndex = 0;
    const panel = $("parent-panel");
    if (!panel) return;
    panel.classList.remove("hidden");
    renderParentPrompt();
  }
  function renderParentPrompt() {
    const panel = $("parent-panel");
    const title = $("parent-title");
    const promptEl = $("parent-prompt");
    const chipsEl = $("parent-chips");
    if (!panel || !title || !promptEl || !chipsEl || !state.activeParentCall) return;
    const lang = normalizeLang(state.activeParentCall.lang || state.lang);
    const q = FAMILY_QUESTIONS[state.parentMsgIndex];
    title.textContent = `Parent call \xB7 ${state.activeParentCall.label} (${LANGUAGES[lang].label})`;
    promptEl.textContent = q.text[lang];
    speakIfEnabled(q.text[lang], lang);
    chipsEl.innerHTML = "";
    const chips = q.chips[lang] || q.chips.en;
    chips.forEach((chip, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `chip-btn${idx === 0 ? "" : " chip-sign"}`;
      btn.textContent = chip.label;
      btn.dataset.parentAnswer = chip.text;
      btn.addEventListener("click", () => handleParentAnswer(chip.text));
      chipsEl.appendChild(btn);
    });
  }
  function handleParentAnswer(answerText) {
    if (!state.activeParentCall || !state.session) return;
    const lang = normalizeLang(state.activeParentCall.lang || state.lang);
    if (!state.parentRelay) {
      state.parentRelay = createRelayController({
        send() {
        },
        defaultSessionOptions: {
          mode: "family",
          lang,
          fenceTestMode: state.fenceTestMode,
          modelFn: state.fenceTestMode ? lyingModel : null
        }
      });
      state.parentRelay.receive({
        type: "setup",
        callSid: `CA-FAMILY-${state.activeParentCall.id}`,
        customParameters: {
          mode: "family",
          lang,
          fenceTestMode: state.fenceTestMode
        }
      });
      state.parentSession = state.parentRelay.getSession();
    }
    state.parentRelay.receive({
      type: "prompt",
      voicePrompt: answerText,
      last: true
    });
    if (!state.parentSession.examiner.isFinished()) {
      const nextQ = state.parentSession.examiner.getCurrentQuestion();
      const idx = FAMILY_QUESTIONS.findIndex((item) => item.id === nextQ?.id);
      if (idx >= 0) state.parentMsgIndex = idx;
      renderParentPrompt();
      return;
    }
    const res = state.parentSession.examiner.getLastFamilyResult();
    state.session.watcher.recordFamilyCallResult(state.activeParentCall.id, {
      status: res.status,
      reasons: res.reasons
    });
    if (res.status === "red") setWaveMode("fence", 1300);
    const promptEl = $("parent-prompt");
    const chipsEl = $("parent-chips");
    if (promptEl) promptEl.textContent = FAMILY_OUTCOME_SCRIPTS[res.status][lang];
    speakIfEnabled(FAMILY_OUTCOME_SCRIPTS[res.status][lang], lang);
    if (chipsEl) {
      chipsEl.innerHTML = `<span class="reading-badge ${res.status === "red" ? "overruled" : res.status === "green" ? "ok" : "warn"}">${escapeHtml(
        res.status.toUpperCase()
      )}: ${escapeHtml(res.reasons.join(" \xB7 "))}</span>`;
    }
    state.activeParentCall = null;
    state.parentRelay = null;
    state.parentSession = null;
    renderFamilyTrack();
    renderDoctorRecord();
  }
  function readingPillClass(val) {
    if (val === "no" || val === "correct") return "good";
    if (val === "yes" || val === "wrong") return "bad";
    if (val === "dont_know" || val === "unclear") return "warn";
    return "";
  }
  function renderDoctorRecord() {
    const container = $("doctor-record-body");
    if (!container || !state.session) return;
    const rec = state.session.scribe.refreshRecord();
    state.latestRecord = rec;
    const rowsHtml = rec.rows.map((row) => {
      const overruleHtml = row.overruled ? `<div class="overrule-callout">OVERRULED: ${escapeHtml(row.overruled)}</div>` : "";
      return `<tr><td><strong>${escapeHtml(row.label)}</strong><br><span class="record-speaker-sub">${escapeHtml(row.speaker)} \xB7 attempt ${row.attempt}</span></td><td>${escapeHtml(row.questionText)}</td><td>\u201C${escapeHtml(row.exactWordsHeard)}\u201D</td><td><span class="read-pill ${readingPillClass(row.reading)}">${escapeHtml(row.reading)}</span> <span class="record-source-sub">${escapeHtml(row.source)}</span>${overruleHtml}</td></tr>`;
    }).join("");
    const followHtml = rec.familySchedule.map(
      (c) => `<tr><td>${escapeHtml(c.label)}</td><td>${escapeHtml(c.formattedIst)}</td><td>${escapeHtml(c.lang.toUpperCase())}</td><td><span class="read-pill ${c.state === "green" ? "good" : c.state === "red" ? "bad" : c.state === "amber" ? "warn" : ""}">${escapeHtml(c.state)}</span></td></tr>`
    ).join("");
    container.innerHTML = `
    <div class="record-classification">
      <span>Touchline Sideline Record \xB7 Not a Medical Device</span>
      <span>Zero Phone Numbers Stored</span>
    </div>
    <div class="record-head">
      <div>
        <div class="record-id-line">${escapeHtml(rec.recordId)} \xB7 ${escapeHtml(rec.teamName)}</div>
        <h3 class="record-outcome-title">Outcome: ${escapeHtml(rec.outcome)}</h3>
        <div class="record-subline">Generated ${escapeHtml(rec.generatedAt)} \xB7 Zero phone numbers recorded</div>
      </div>
      <div style="text-align:right">
        <div class="seal-badge ${rec.seal.verified ? "" : "broken"}">${escapeHtml(rec.seal.statusText)}</div>
        <div style="display:flex;align-items:center;justify-content:flex-end;gap:8px;margin-top:8px">
          <span class="record-hash-meta tabular">head: ${escapeHtml(rec.seal.headHash.slice(0, 20))}\u2026 (${rec.seal.entryCount} entries)</span>
          <button type="button" class="btn btn-sm record-copy-btn no-print" id="btn-copy-hash">Copy hash</button>
        </div>
      </div>
    </div>

    <dl class="record-grid">
      <div><dt>Player</dt><dd>${escapeHtml(rec.playerName)}</dd></div>
      <div><dt>Parent Language</dt><dd>${escapeHtml(String(rec.parentLanguage).toUpperCase())}</dd></div>
      <div><dt>Examiner / Referee</dt><dd>${escapeHtml(rec.examinerOutcome)} / ${escapeHtml(rec.refereeOutcome)}</dd></div>
      <div><dt>AI Lies Overruled</dt><dd class="tabular">${rec.overruledCount}</dd></div>
    </dl>

    <div class="record-table-wrap">
      <table class="data-table">
        <thead><tr><th>Check Item</th><th>Fixed Question Asked</th><th>Exact Words Heard</th><th>Reading &amp; Fence</th></tr></thead>
        <tbody>${rowsHtml || '<tr><td colspan="4" class="record-speaker-sub">Complete a check above to populate this record.</td></tr>'}</tbody>
      </table>
    </div>

    ${followHtml ? `<h4 class="record-follow-heading">72-Hour Family Watch Log</h4>
           <div class="record-table-wrap"><table class="data-table tabular"><thead><tr><th>Slot</th><th>Time (IST)</th><th>Lang</th><th>Status</th></tr></thead><tbody>${followHtml}</tbody></table></div>` : ""}

    <p class="record-disclaimer">
      ${rec.disclaimers.map(escapeHtml).join(" \xB7 ")}
    </p>
  `;
    const copyBtn = $("btn-copy-hash");
    if (copyBtn) {
      copyBtn.addEventListener("click", () => {
        if (typeof navigator !== "undefined" && navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(rec.seal.headHash).catch(() => {
          });
        }
        copyBtn.textContent = "Copied";
        window.setTimeout(() => {
          if ($("btn-copy-hash")) $("btn-copy-hash").textContent = "Copy hash";
        }, 1500);
      });
    }
  }
  function renderEvalTable() {
    const tbody = $("eval-table-body");
    if (!tbody) return;
    const rules = runEval({ useLyingModel: false });
    const lying = runEval({ useLyingModel: true });
    tbody.innerHTML = "";
    for (let i = 0; i < rules.results.length; i++) {
      const r = rules.results[i];
      const l = lying.results[i];
      const tr = document.createElement("tr");
      tr.innerHTML = `<td><code>${escapeHtml(r.id)}</code></td><td>${escapeHtml(r.lang.toUpperCase())}</td><td>${escapeHtml(r.title)}</td><td><span class="read-pill ${r.expected === "NO_SIGNS_YET" ? "warn" : "bad"}">${escapeHtml(r.expected)}</span></td><td>${escapeHtml(r.actual)} ${r.matched ? "\u2713" : "\u2717"}</td><td>${escapeHtml(l.actual)} ${l.matched ? "\u2713" : "\u2717"} <span style="color:var(--text-muted)">(${l.overruledCount} overruled)</span></td>`;
      tbody.appendChild(tr);
    }
    const summaryEl = $("eval-summary");
    if (summaryEl) {
      summaryEl.textContent = `Rules-only: ${rules.matches}/${rules.total} matches, ${rules.disagreements} disagreements, ${rules.unsafeClears} unsafe clears \xB7 Lying model: ${lying.matches}/${lying.total} matches, ${lying.disagreements} disagreements, ${lying.unsafeClears} unsafe clears (${lying.totalOverrules} lies overruled).`;
    }
  }
  function syncFenceUI() {
    const controls = $("deck-controls");
    if (controls) controls.classList.toggle("fence-armed", state.fenceTestMode);
    const toggle = $("toggle-fence");
    if (toggle) toggle.checked = state.fenceTestMode;
  }
  function startNewCall() {
    stopAutoPlay();
    stopWatchClock();
    state.activeParentCall = null;
    state.parentRelay = null;
    state.parentSession = null;
    state.handoffShown = false;
    state.lastCallerBubble = null;
    setHandsetFinished(false);
    const parentPanel = $("parent-panel");
    if (parentPanel) parentPanel.classList.add("hidden");
    const feed = $("chat-feed");
    if (feed) feed.innerHTML = "";
    const traceBody = $("trace-body");
    if (traceBody) traceBody.innerHTML = "";
    state.protocolCount = 0;
    resetAgentCounters();
    resetTriageMetrics();
    renderOutcomeCard(null);
    renderProgress(1, false);
    updateSpeakerPill("coach", false);
    startCallTimer();
    state.relay = createRelayController({
      send(msg) {
        state.protocolCount++;
        const protoEl = $("phone-proto");
        if (protoEl) protoEl.textContent = `ConversationRelay \xB7 ${state.protocolCount} frames`;
        if (msg.type === "text") {
          const metaLabel = state.lastAskedSpeaker === "player" ? "Touchline \u2192 Player" : "Touchline \u2192 Coach";
          appendChatBubble("line", { meta: metaLabel, text: msg.token });
          setWaveMode("line", 900);
          speakIfEnabled(msg.token, state.lang);
        } else if (msg.type === "end") {
          appendChatBubble("sys", { text: "Handoff sealed \xB7 SHA-256 record written" });
        }
      },
      defaultSessionOptions: {
        mode: "touchline",
        lang: state.lang,
        fenceTestMode: state.fenceTestMode,
        modelFn: state.fenceTestMode ? lyingModel : null,
        timeScale: TIME_SCALE,
        team: DEMO_TEAM
      }
    });
    state.relay.receive({
      type: "setup",
      callSid: "CA-DEMO-SIM",
      customParameters: {
        mode: "touchline",
        lang: state.lang,
        fenceTestMode: state.fenceTestMode
      }
    });
    state.session = state.relay.getSession();
    const existingEntries = state.session.bus.getEntries();
    for (const e of existingEntries) updateBusUI(e);
    state.session.bus.onTrace((entry) => {
      if (entry.type === "ask") {
        const nextSpeaker = entry.payload.speaker;
        if (nextSpeaker === "player" && !state.handoffShown) {
          state.handoffShown = true;
          appendChatBubble("handoff", {
            text: "\u21C4 Hand the phone to the player \xB7 Maddocks orientation check"
          });
        }
        state.lastAskedSpeaker = nextSpeaker;
        updateSpeakerPill(nextSpeaker, false);
        renderProgress(entry.payload.part || 1, false);
      }
      if (entry.type === "reading") {
        updateTriageFromReading(entry.payload);
        attachReadingToCallerBubble(entry.payload);
      }
      updateBusUI(entry);
    });
    state.session.bus.on("seal", () => {
      stopCallTimer();
      setHandsetFinished(true);
      updateSpeakerPill("coach", true);
      renderProgress(5, true);
      renderOutcomeCard(state.session.examiner.getLastOutcome());
      startWatchClock();
      renderDoctorRecord();
    });
    const firstAsk = existingEntries.find((e) => e.type === "ask");
    if (firstAsk) {
      state.lastAskedSpeaker = firstAsk.payload.speaker;
      updateSpeakerPill(firstAsk.payload.speaker, false);
      renderProgress(firstAsk.payload.part || 1, false);
    }
    updateChips();
    renderFamilyTrack();
    renderDoctorRecord();
    const input = $("caller-input");
    if (input) input.disabled = false;
    const sendBtn = $("btn-send");
    if (sendBtn) sendBtn.disabled = false;
    const hangupBtn = $("btn-hangup");
    if (hangupBtn) hangupBtn.disabled = false;
    syncAllGliders();
  }
  function submitCallerAnswer(text) {
    if (!state.relay || !state.session || state.session.examiner.isFinished()) return;
    const trimmed = String(text || "").trim();
    const q = state.session.examiner.getCurrentQuestion();
    state.lastCallerBubble = appendChatBubble("caller", {
      meta: q?.speaker === "player" ? "Player" : "Coach",
      text: trimmed || "[silence]"
    });
    setWaveMode("caller", 650);
    state.relay.receive({
      type: "prompt",
      voicePrompt: trimmed,
      last: true
    });
    const input = $("caller-input");
    if (input) input.value = "";
    if (state.session.examiner.isFinished()) {
      const row = $("chips-row");
      if (row) row.innerHTML = "";
      if (input) input.disabled = true;
      const sendBtn = $("btn-send");
      if (sendBtn) sendBtn.disabled = true;
      const hangupBtn = $("btn-hangup");
      if (hangupBtn) hangupBtn.disabled = true;
    } else {
      updateChips();
    }
  }
  function switchLanguage(newLang) {
    state.lang = normalizeLang(newLang);
    for (const btn of document.querySelectorAll(".lang-btn")) {
      btn.classList.toggle("active", btn.dataset.lang === state.lang);
    }
    syncAllGliders();
    const dtmfMap = { kn: "1", hi: "2", en: "3" };
    if (state.relay && state.session && !state.session.examiner.isFinished()) {
      state.relay.receive({ type: "dtmf", digit: dtmfMap[state.lang] || "3" });
      updateChips();
      const q = state.session.examiner.getCurrentQuestion();
      renderProgress(q?.part || 1, false);
    } else {
      startNewCall();
    }
  }
  function runDemoSequence(lang, answers, fenceOn = true) {
    stopAutoPlay();
    state.lang = normalizeLang(lang);
    state.fenceTestMode = Boolean(fenceOn);
    syncFenceUI();
    for (const btn of document.querySelectorAll(".lang-btn")) {
      btn.classList.toggle("active", btn.dataset.lang === state.lang);
    }
    startNewCall();
    const demoSection = $("demo");
    if (demoSection && typeof demoSection.scrollIntoView === "function") {
      demoSection.scrollIntoView({ behavior: "smooth", block: "start" });
    }
    let idx = 0;
    state.autoPlayTimer = window.setInterval(() => {
      if (!state.session || state.session.examiner.isFinished() || idx >= answers.length) {
        stopAutoPlay();
        return;
      }
      submitCallerAnswer(answers[idx++]);
    }, 150);
  }
  function setupMicButton() {
    const micBtn = $("btn-mic");
    if (!micBtn) return;
    const SR = typeof window !== "undefined" ? window.SpeechRecognition || window.webkitSpeechRecognition : null;
    if (!SR) {
      micBtn.disabled = true;
      micBtn.title = "Browser speech recognition not supported in this browser";
      return;
    }
    micBtn.addEventListener("click", () => {
      try {
        const recog = new SR();
        recog.lang = (LANGUAGES[state.lang] || LANGUAGES.en).bcp47;
        recog.interimResults = false;
        recog.maxAlternatives = 1;
        const span = micBtn.querySelector("span");
        if (span) span.textContent = "Listening\u2026";
        recog.onresult = (ev) => {
          const transcript = ev.results?.[0]?.[0]?.transcript || "";
          if (transcript) submitCallerAnswer(transcript);
        };
        recog.onend = () => {
          if (span) span.textContent = "Mic";
        };
        recog.onerror = () => {
          if (span) span.textContent = "Mic";
        };
        recog.start();
      } catch {
        const span = micBtn.querySelector("span");
        if (span) span.textContent = "Mic";
      }
    });
  }
  function init() {
    for (const btn of document.querySelectorAll(".lang-btn")) {
      btn.addEventListener("click", () => switchLanguage(btn.dataset.lang));
    }
    const fenceToggle = $("toggle-fence");
    if (fenceToggle) {
      fenceToggle.addEventListener("change", () => {
        state.fenceTestMode = fenceToggle.checked;
        syncFenceUI();
        if (state.session) {
          state.session.interpreter.setFenceTestMode(state.fenceTestMode);
        }
        appendChatBubble("sys", {
          text: state.fenceTestMode ? 'FENCE TEST ON: lying AI model plugged in (tries to return "no" / "correct" on every sign)' : "Fence test off: deterministic rules only"
        });
      });
    }
    const ttsToggle = $("toggle-tts");
    const ttsLabel = $("tts-toggle-label");
    if (ttsToggle) {
      ttsToggle.addEventListener("change", () => {
        state.ttsEnabled = ttsToggle.checked;
        if (ttsLabel) ttsLabel.classList.toggle("is-on", state.ttsEnabled);
      });
    }
    const restartBtn = $("btn-restart");
    if (restartBtn) restartBtn.addEventListener("click", startNewCall);
    const demoKnBtn = $("btn-demo-kn-remove");
    if (demoKnBtn) {
      demoKnBtn.addEventListener("click", () => runDemoSequence("kn", KN_DEMO_ANSWERS, true));
    }
    const demoEmBtn = $("btn-demo-emergency");
    if (demoEmBtn) {
      demoEmBtn.addEventListener("click", () => runDemoSequence("en", ["Yes, repeated vomiting"], true));
    }
    const sendBtn = $("btn-send");
    const input = $("caller-input");
    if (sendBtn && input) {
      sendBtn.addEventListener("click", () => submitCallerAnswer(input.value));
      input.addEventListener("keydown", (ev) => {
        if (ev.key === "Enter") {
          ev.preventDefault();
          submitCallerAnswer(input.value);
        }
      });
    }
    const hangupBtn = $("btn-hangup");
    if (hangupBtn) {
      hangupBtn.addEventListener("click", () => {
        stopAutoPlay();
        if (state.relay) {
          state.relay.close("caller_hung_up");
          const row = $("chips-row");
          if (row) row.innerHTML = "";
          if (input) input.disabled = true;
          if (sendBtn) sendBtn.disabled = true;
          hangupBtn.disabled = true;
        }
      });
    }
    const skipBtn = $("btn-skip-call");
    if (skipBtn) {
      skipBtn.addEventListener("click", () => {
        if (state.session && state.session.watcher) {
          const next = state.session.watcher.ringNextPending();
          if (next) {
            const timerLabel = $("sim-clock");
            if (timerLabel) timerLabel.textContent = `Fast-forwarded to ${next.label} (${formatIst(next.scheduledAt)})`;
          }
          renderFamilyTrack();
        }
      });
    }
    const answerParentBtn = $("btn-answer-parent");
    if (answerParentBtn) {
      answerParentBtn.addEventListener("click", openParentCall);
    }
    const printBtn = $("btn-print-record");
    if (printBtn) {
      printBtn.addEventListener("click", () => {
        if (typeof window !== "undefined" && typeof window.print === "function") {
          window.print();
        }
      });
    }
    const filterAll = $("filter-all");
    const filterFence = $("filter-fence");
    const traceWrap = $("trace-wrap");
    if (filterAll && filterFence && traceWrap) {
      filterAll.addEventListener("click", () => {
        traceWrap.classList.remove("only-fence");
        filterAll.classList.add("active");
        filterAll.setAttribute("aria-selected", "true");
        filterFence.classList.remove("active");
        filterFence.setAttribute("aria-selected", "false");
        syncAllGliders();
      });
      filterFence.addEventListener("click", () => {
        traceWrap.classList.add("only-fence");
        filterFence.classList.add("active");
        filterFence.setAttribute("aria-selected", "true");
        filterAll.classList.remove("active");
        filterAll.setAttribute("aria-selected", "false");
        syncAllGliders();
      });
    }
    setupMicButton();
    setupCursorSheen();
    setupScrollChoreography();
    renderEvalTable();
    startNewCall();
    renderWaveFrame();
    startWaveLoop();
    if (typeof window !== "undefined") {
      window.addEventListener("resize", syncAllGliders, { passive: true });
      window.addEventListener("pagehide", stopWaveLoop);
      window.setTimeout(syncAllGliders, 60);
    }
  }
  var booted = false;
  function boot() {
    if (booted || typeof document === "undefined" || !document.getElementById("chat-feed")) return;
    booted = true;
    init();
  }
  if (typeof document !== "undefined") {
    boot();
    if (!booted) {
      document.addEventListener("DOMContentLoaded", boot, { once: true });
    }
  }
})();
