export interface ExampleSentence {
  arabic: string
  transliteration: string
  translation: string
  source: 'conversation' | 'quran' | 'hadith' | 'adhkar'
  reference?: string
}

export interface GrammarExercise {
  type: 'identify' | 'complete' | 'translate'
  question: string
  arabicPrompt?: string
  answer: string
  explanation?: string
}

export interface GrammarPattern {
  id: string
  level: number
  title: string
  arabicTitle: string
  explanation: string
  formula?: string
  conversationalExample: ExampleSentence
  quranicExamples: ExampleSentence[]
  exercises: GrammarExercise[]
  tip?: string
}

export const GRAMMAR_PATTERNS: GrammarPattern[] = [
  {
    id: 'gram-01',
    level: 1,
    title: 'The Nominal Sentence',
    arabicTitle: 'الجُمْلَةُ الاِسْمِيَّة',
    explanation:
      'Arabic sentences can be built with just two nouns — a topic (مُبْتَدَأ) and what you say about it (خَبَر), with no verb needed.',
    formula: 'مُبْتَدَأ + خَبَر (subject + predicate)',
    conversationalExample: {
      arabic: 'اِسْمِي مُحَمَّد',
      transliteration: 'ismī Muḥammad',
      translation: 'My name is Muhammad',
      source: 'conversation',
    },
    quranicExamples: [
      {
        arabic: 'اللَّهُ نُورُ السَّمَاوَاتِ وَالأَرْض',
        transliteration: 'Allāhu nūru s-samāwāti wa-l-arḍ',
        translation: 'Allah is the Light of the heavens and the earth',
        source: 'quran',
        reference: 'Surah An-Nur 24:35',
      },
      {
        arabic: 'اللَّهُ أَكْبَر',
        transliteration: 'Allāhu akbar',
        translation: 'Allah is the Greatest',
        source: 'adhkar',
        reference: 'From the Adhan',
      },
      {
        arabic: 'مُحَمَّدٌ رَسُولُ اللَّهِ',
        transliteration: 'Muḥammadun rasūlu Llāh',
        translation: 'Muhammad is the Messenger of Allah',
        source: 'adhkar',
        reference: 'Shahadah',
      },
    ],
    exercises: [
      {
        type: 'identify',
        question: "In the sentence 'مُحَمَّدٌ رَسُولُ اللَّهِ', which word is the subject (مُبْتَدَأ)?",
        arabicPrompt: 'مُحَمَّدٌ رَسُولُ اللَّهِ',
        answer: 'مُحَمَّد',
        explanation:
          'مُحَمَّد is the topic being spoken about (مُبْتَدَأ), and رَسُولُ اللَّهِ is the predicate (خَبَر) telling us something about him.',
      },
      {
        type: 'translate',
        question: "Translate this nominal sentence into English:",
        arabicPrompt: 'اللَّهُ كَرِيم',
        answer: 'Allah is generous',
        explanation:
          'اللَّهُ is the subject (مُبْتَدَأ) and كَرِيم is the predicate (خَبَر). No verb is needed in Arabic.',
      },
      {
        type: 'complete',
        question: "Fill in the blank to complete this nominal sentence: _____ وَاحِد (meaning 'Allah is One')",
        arabicPrompt: '_____ وَاحِد',
        answer: 'اللَّهُ',
        explanation:
          'اللَّهُ وَاحِد — Allah is One. اللَّهُ acts as the مُبْتَدَأ (subject) and وَاحِد as the خَبَر (predicate).',
      },
    ],
    tip: "Think of it as an equation: مُبْتَدَأ = خَبَر. اللَّهُ أَكْبَر literally means 'Allah [is] Greatest' — the verb 'is' is invisible in Arabic!",
  },

  {
    id: 'gram-02',
    level: 2,
    title: 'The Verbal Sentence',
    arabicTitle: 'الجُمْلَةُ الفِعْلِيَّة',
    explanation:
      'Verbal sentences start with the verb, then the subject — opposite to English word order. The verb comes first.',
    formula: 'فِعْل + فَاعِل (verb + subject)',
    conversationalExample: {
      arabic: 'ذَهَبَ أَحْمَدُ إِلَى المَسْجِد',
      transliteration: 'dhahaba Aḥmadu ilā l-masjid',
      translation: 'Ahmad went to the mosque',
      source: 'conversation',
    },
    quranicExamples: [
      {
        arabic: 'قَالَ رَبُّكَ لِلْمَلَائِكَة',
        transliteration: 'qāla rabbuka lil-malāʾikah',
        translation: 'Your Lord said to the angels',
        source: 'quran',
        reference: 'Surah Al-Baqarah 2:30',
      },
      {
        arabic: 'جَاءَ الحَقُّ وَزَهَقَ البَاطِل',
        transliteration: 'jāʾa l-ḥaqqu wa-zahaqa l-bāṭil',
        translation: 'Truth has come and falsehood has vanished',
        source: 'quran',
        reference: 'Surah Al-Isra 17:81',
      },
      {
        arabic: 'خَلَقَ اللَّهُ السَّمَاوَاتِ وَالأَرْض',
        transliteration: 'khalaqa Llāhu s-samāwāti wa-l-arḍ',
        translation: 'Allah created the heavens and the earth',
        source: 'quran',
        reference: 'Various',
      },
    ],
    exercises: [
      {
        type: 'identify',
        question: "In 'قَالَ رَبُّكَ لِلْمَلَائِكَة', which word is the verb (فِعْل) and which is the subject (فَاعِل)?",
        arabicPrompt: 'قَالَ رَبُّكَ لِلْمَلَائِكَة',
        answer: 'قَالَ is the verb (فِعْل); رَبُّكَ is the subject (فَاعِل)',
        explanation:
          'The verb قَالَ (said) comes first, then the subject رَبُّكَ (your Lord). This is the standard order of the verbal sentence.',
      },
      {
        type: 'translate',
        question: 'Translate this verbal sentence:',
        arabicPrompt: 'ذَهَبَ الوَلَدُ إِلَى البَيْت',
        answer: 'The boy went to the house',
        explanation:
          'ذَهَبَ = went (verb/فِعْل), الوَلَدُ = the boy (subject/فَاعِل), إِلَى البَيْت = to the house.',
      },
      {
        type: 'complete',
        question:
          "Arrange these words into a correct verbal sentence: (اللَّهُ / خَلَقَ / الإِنسَان)",
        arabicPrompt: 'اللَّهُ — خَلَقَ — الإِنسَان',
        answer: 'خَلَقَ اللَّهُ الإِنسَان',
        explanation:
          'The verb خَلَقَ must come first, then the subject اللَّهُ, then the object الإِنسَان.',
      },
    ],
    tip: "Remember: in Arabic, the verb wears the lead! فِعْل + فَاعِل is the default order — verb first, then who did it.",
  },

  {
    id: 'gram-03',
    level: 3,
    title: 'Definite vs Indefinite',
    arabicTitle: 'المَعْرِفَة وَالنَّكِرَة',
    explanation:
      'Add ال (al-) before a noun to make it definite (the book). A noun without ال and with tanwin (ٌ or ً) is indefinite (a book).',
    formula: 'ال + noun (definite) / noun + ٌ (indefinite)',
    conversationalExample: {
      arabic: 'هَذَا كِتَابٌ — هَذَا الكِتَابُ',
      transliteration: 'hādhā kitābun — hādhā l-kitābu',
      translation: 'This is a book — This is THE book',
      source: 'conversation',
    },
    quranicExamples: [
      {
        arabic: 'الحَمْدُ لِلَّهِ رَبِّ العَالَمِين',
        transliteration: 'al-ḥamdu lillāhi rabbi l-ʿālamīn',
        translation: 'All praise is for Allah, Lord of all the worlds',
        source: 'quran',
        reference: 'Surah Al-Fatihah 1:2',
      },
      {
        arabic: 'إِنَّ الإِنسَانَ لَفِي خُسْر',
        transliteration: 'inna l-insāna lafī khusr',
        translation: 'Indeed, mankind is in loss',
        source: 'quran',
        reference: 'Surah Al-Asr 103:2',
      },
      {
        arabic: 'وَاللَّهُ عَلِيمٌ حَكِيم',
        transliteration: 'wa-Llāhu ʿalīmun ḥakīm',
        translation: 'And Allah is All-Knowing, All-Wise',
        source: 'quran',
        reference: 'Various',
      },
    ],
    exercises: [
      {
        type: 'identify',
        question: "Which words are definite (مَعْرِفَة) and which are indefinite (نَكِرَة)? Sort them: كِتَابٌ / الكِتَابُ / مَسْجِدٌ / المَسْجِدُ",
        arabicPrompt: 'كِتَابٌ — الكِتَابُ — مَسْجِدٌ — المَسْجِدُ',
        answer: 'Definite (مَعْرِفَة): الكِتَابُ, المَسْجِدُ — Indefinite (نَكِرَة): كِتَابٌ, مَسْجِدٌ',
        explanation:
          'Definite nouns begin with ال and have no tanwin (double vowel). Indefinite nouns have tanwin (ٌ ً ٍ) and no ال.',
      },
      {
        type: 'translate',
        question: 'What is the difference in meaning between these two phrases?',
        arabicPrompt: 'رَجُلٌ كَرِيم — الرَّجُلُ الكَرِيم',
        answer: 'رَجُلٌ كَرِيم = a generous man (indefinite) — الرَّجُلُ الكَرِيم = the generous man (definite)',
        explanation:
          'When ال is added to both the noun and its adjective, both become definite, forming a specific noun phrase.',
      },
      {
        type: 'complete',
        question: "Make this phrase definite by adding ال correctly: كِتَابٌ كَبِير (a big book)",
        arabicPrompt: 'كِتَابٌ كَبِير → _____',
        answer: 'الكِتَابُ الكَبِير',
        explanation:
          'Both the noun and the adjective take ال, and the tanwin (ٌ) is removed. The ضَمَّة remains but without doubling.',
      },
    ],
    tip: "Tanwin (the double vowel marks ٌ ً ٍ) is the mark of indefiniteness. When you see ال, the tanwin disappears. Never have both on the same word!",
  },

  {
    id: 'gram-04',
    level: 4,
    title: 'The Three Case Endings',
    arabicTitle: 'حَالَاتُ الإِعْرَاب الثَّلَاث',
    explanation:
      'Arabic nouns change their final vowel (ضَمَّة/فَتْحَة/كَسْرَة) based on their role in the sentence — subject gets ُ, object gets َ, after prepositions gets ِ.',
    formula: 'nominative ضَمَّة ُ / accusative فَتْحَة َ / genitive كَسْرَة ِ',
    conversationalExample: {
      arabic: 'ذَهَبَ الرَّجُلُ — رَأَيْتُ الرَّجُلَ — سَلَّمْتُ عَلَى الرَّجُلِ',
      transliteration: 'dhahaba r-rajulu — raʾaytu r-rajula — sallamtu ʿalā r-rajuli',
      translation: 'The man went / I saw the man / I greeted the man',
      source: 'conversation',
    },
    quranicExamples: [
      {
        arabic: 'الحَمْدُ لِلَّهِ',
        transliteration: 'al-ḥamdu lillāh',
        translation: 'All praise is for Allah — الحَمْدُ has ضَمَّة (nominative); اللَّهِ has كَسْرَة (genitive after لِ)',
        source: 'quran',
        reference: 'Surah Al-Fatihah 1:2',
      },
      {
        arabic: 'بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيم',
        transliteration: 'bismi Llāhi r-raḥmāni r-raḥīm',
        translation: 'In the name of Allah, the Most Gracious, the Most Merciful — all words after بِ are in genitive case',
        source: 'quran',
        reference: 'Surah Al-Fatihah 1:1',
      },
      {
        arabic: 'إِيَّاكَ نَعْبُدُ وَإِيَّاكَ نَسْتَعِين',
        transliteration: 'iyyāka naʿbudu wa-iyyāka nastaʿīn',
        translation: 'You alone we worship and You alone we ask for help — نَعْبُدُ ends in ضَمَّة (nominative verb)',
        source: 'quran',
        reference: 'Surah Al-Fatihah 1:5',
      },
    ],
    exercises: [
      {
        type: 'identify',
        question: "Look at 'الحَمْدُ لِلَّهِ'. Why does الحَمْدُ have a ضَمَّة and اللَّهِ have a كَسْرَة?",
        arabicPrompt: 'الحَمْدُ لِلَّهِ',
        answer: 'الحَمْدُ has ضَمَّة because it is the subject (مُبْتَدَأ / nominative case). اللَّهِ has كَسْرَة because it follows the preposition لِ (genitive case).',
        explanation:
          'The subject of a sentence always takes the nominative (ضَمَّة). Nouns after prepositions always take the genitive (كَسْرَة).',
      },
      {
        type: 'translate',
        question: 'What case (nominative/accusative/genitive) would رَجُل take in this sentence and why? ضَرَبَ مُحَمَّدٌ رَجُلًا',
        arabicPrompt: 'ضَرَبَ مُحَمَّدٌ رَجُلًا',
        answer: 'رَجُلًا is in the accusative case (فَتْحَة/tanwin) because it is the direct object of the verb ضَرَبَ.',
        explanation:
          'Direct objects receive the فَتْحَة ending. Notice the tanwin فَتْحَة (ً) marking it as an indefinite accusative noun.',
      },
      {
        type: 'complete',
        question: "Fill in the correct case ending for the noun in brackets: ذَهَبَ [الوَلَد__] إِلَى [المَسْجِد__]",
        arabicPrompt: 'ذَهَبَ [الوَلَد] إِلَى [المَسْجِد]',
        answer: 'ذَهَبَ الوَلَدُ إِلَى المَسْجِدِ',
        explanation:
          'الوَلَدُ is the subject (فَاعِل) → nominative ُ. المَسْجِدِ follows the preposition إِلَى → genitive ِ.',
      },
    ],
    tip: "Use the mnemonic: Subject=Up (ضَمَّة goes up), Object=Down (فَتْحَة goes forward/down in sound), Genitive=In (كَسْرَة goes below the line, like going 'into' something).",
  },

  {
    id: 'gram-05',
    level: 5,
    title: 'The Construct State (Idafa)',
    arabicTitle: 'الإِضَافَة',
    explanation:
      'Two nouns in a row where the first "belongs to" the second — like "the book of Allah". The first noun drops ال and any tanwin; the second takes genitive case.',
    formula: 'noun1 (no article) + noun2 (genitive ِ)',
    conversationalExample: {
      arabic: 'بَيْتُ اللَّهِ المَسْجِد',
      transliteration: 'baytu Llāhi l-masjid',
      translation: "The house of Allah is the mosque",
      source: 'conversation',
    },
    quranicExamples: [
      {
        arabic: 'كِتَابُ اللَّهِ',
        transliteration: 'kitābu Llāh',
        translation: 'The Book of Allah',
        source: 'quran',
        reference: 'Various',
      },
      {
        arabic: 'سَبِيلُ اللَّهِ',
        transliteration: 'sabīlu Llāh',
        translation: "In the way of Allah",
        source: 'quran',
        reference: 'Various',
      },
      {
        arabic: 'نِعْمَةُ اللَّهِ',
        transliteration: 'niʿmatu Llāh',
        translation: 'The blessing of Allah',
        source: 'quran',
        reference: 'Surah Al-Baqarah 2:231',
      },
    ],
    exercises: [
      {
        type: 'identify',
        question: "In 'كِتَابُ اللَّهِ', why does كِتَابُ have no ال and no tanwin?",
        arabicPrompt: 'كِتَابُ اللَّهِ',
        answer: "Because كِتَابُ is the first word in an إِضَافَة (construct state). The first noun loses both ال and tanwin — it is 'defined' by what follows it.",
        explanation:
          'The first noun (المُضَاف) cannot take ال or tanwin. It gets its definiteness from the second noun (المُضَاف إِلَيْه).',
      },
      {
        type: 'translate',
        question: 'Translate these إِضَافَة phrases:',
        arabicPrompt: 'رَسُولُ اللَّهِ — بَيْتُ الرَّجُلِ — كَلَامُ المُعَلِّم',
        answer: 'رَسُولُ اللَّهِ = the Messenger of Allah / بَيْتُ الرَّجُلِ = the man\'s house / كَلَامُ المُعَلِّم = the teacher\'s speech',
        explanation:
          "In English we say 'of' or use an apostrophe-s. In Arabic, just put the two nouns together — the second always takes the genitive (كَسْرَة).",
      },
      {
        type: 'complete',
        question: "Build an إِضَافَة using: (كِتَاب + الطَّالِب) = the student's book",
        arabicPrompt: 'كِتَاب + الطَّالِب = ?',
        answer: 'كِتَابُ الطَّالِبِ',
        explanation:
          'كِتَابُ loses its tanwin (was كِتَابٌ). الطَّالِبِ takes genitive (كَسْرَة). Together: كِتَابُ الطَّالِبِ.',
      },
    ],
    tip: "The إِضَافَة is everywhere in Islamic vocabulary: رَسُولُ اللَّهِ, بَيْتُ اللَّهِ, كِتَابُ اللَّهِ, سَبِيلُ اللَّهِ. Once you spot the pattern, you will see it on every page of the Quran.",
  },

  {
    id: 'gram-06',
    level: 6,
    title: 'Past Tense Verbs',
    arabicTitle: 'الفِعْلُ المَاضِي',
    explanation:
      'Past tense verbs follow the pattern CaCaCa (three root consonants with fatha vowels). Add suffixes for person: ـتُ (I), ـتَ (you m), ـنَا (we), ـُوا (they).',
    formula: 'root in CaCaCa pattern — e.g. كَتَبَ',
    conversationalExample: {
      arabic: 'ذَهَبْتُ إِلَى المَسْجِدِ أَمْس',
      transliteration: 'dhahabtu ilā l-masjidi ams',
      translation: 'I went to the mosque yesterday',
      source: 'conversation',
    },
    quranicExamples: [
      {
        arabic: 'قَالَ مُوسَى لِقَوْمِه',
        transliteration: 'qāla Mūsā li-qawmih',
        translation: 'Musa said to his people',
        source: 'quran',
        reference: 'Various',
      },
      {
        arabic: 'خَلَقَ اللَّهُ السَّمَاوَاتِ وَالأَرْض',
        transliteration: 'khalaqa Llāhu s-samāwāti wa-l-arḍ',
        translation: 'Allah created the heavens and the earth',
        source: 'quran',
        reference: 'Various',
      },
      {
        arabic: 'وَأَنزَلَ اللَّهُ عَلَيْكَ الكِتَاب',
        transliteration: 'wa-anzala Llāhu ʿalayka l-kitāb',
        translation: 'And Allah revealed to you the Book',
        source: 'quran',
        reference: 'Surah An-Nisa 4:113',
      },
    ],
    exercises: [
      {
        type: 'identify',
        question: "Match each past tense verb to its person: كَتَبْتُ / كَتَبَ / كَتَبُوا / كَتَبْنَا",
        arabicPrompt: 'كَتَبْتُ — كَتَبَ — كَتَبُوا — كَتَبْنَا',
        answer: 'كَتَبْتُ = I wrote / كَتَبَ = he wrote / كَتَبُوا = they wrote / كَتَبْنَا = we wrote',
        explanation:
          'The base form كَتَبَ means "he wrote". Suffixes change: ـتُ (I), no suffix (he), ـُوا (they), ـنَا (we).',
      },
      {
        type: 'translate',
        question: 'Translate into English:',
        arabicPrompt: 'ذَهَبُوا إِلَى المَسْجِدِ وَصَلَّوْا',
        answer: 'They went to the mosque and prayed',
        explanation:
          'ذَهَبُوا = they went (ذ-هـ-ب root + ـُوا suffix). صَلَّوْا = they prayed (ص-ل-و root + ـُوا).',
      },
      {
        type: 'complete',
        question: "Convert كَتَبَ (he wrote) into 'I wrote' and 'we wrote'.",
        arabicPrompt: 'كَتَبَ → أَنَا _____ / نَحْنُ _____',
        answer: 'أَنَا كَتَبْتُ / نَحْنُ كَتَبْنَا',
        explanation:
          "Add ـتُ for 'I wrote' (كَتَبْتُ) and ـنَا for 'we wrote' (كَتَبْنَا).",
      },
    ],
    tip: "The three-letter root is the heart of Arabic. كَتَبَ (wrote), كِتَاب (book), كَاتِب (writer), مَكْتُوب (written) — all from ك-ت-ب. Learn roots and the language opens up!",
  },

  {
    id: 'gram-07',
    level: 7,
    title: 'Present Tense Verbs',
    arabicTitle: 'الفِعْلُ المُضَارِع',
    explanation:
      'Present/future tense uses prefixes. يَكْتُبُ = he writes (now or generally). يَكْتُبُ غَدًا = he will write tomorrow. The same form covers both present and future.',
    formula: 'prefixes: أَ (I), يَ (he/it), تَ (you/she), نَ (we), يَ/تَ+ون (they/you pl)',
    conversationalExample: {
      arabic: 'يَذْهَبُ أَخِي إِلَى المَسْجِدِ كُلَّ يَوْم',
      transliteration: 'yadhhabu akhī ilā l-masjidi kulla yawm',
      translation: 'My brother goes to the mosque every day',
      source: 'conversation',
    },
    quranicExamples: [
      {
        arabic: 'يُرِيدُ اللَّهُ بِكُمُ اليُسْرَ وَلَا يُرِيدُ بِكُمُ العُسْر',
        transliteration: 'yurīdu Llāhu bikumu l-yusra wa-lā yurīdu bikumu l-ʿusr',
        translation: 'Allah intends for you ease and does not intend for you hardship',
        source: 'quran',
        reference: 'Surah Al-Baqarah 2:185',
      },
      {
        arabic: 'يَعْلَمُ مَا فِي السَّمَاوَاتِ وَمَا فِي الأَرْض',
        transliteration: 'yaʿlamu mā fī s-samāwāti wa-mā fī l-arḍ',
        translation: 'He knows what is in the heavens and what is on the earth',
        source: 'quran',
        reference: 'Various',
      },
      {
        arabic: 'نَعْبُدُ وَإِيَّاكَ نَسْتَعِين',
        transliteration: 'naʿbudu wa-iyyāka nastaʿīn',
        translation: 'We worship and from You alone we seek help',
        source: 'quran',
        reference: 'Surah Al-Fatihah 1:5',
      },
    ],
    exercises: [
      {
        type: 'identify',
        question: "What does the prefix يَ tell you about the verb يَعْلَمُ in 'يَعْلَمُ مَا فِي السَّمَاوَات'?",
        arabicPrompt: 'يَعْلَمُ مَا فِي السَّمَاوَات',
        answer: "The prefix يَ indicates third person masculine singular — 'He knows'. It refers to Allah.",
        explanation:
          'The present tense prefix يَ always means he/it (masculine). Add ون after the stem for plural: يَعْلَمُونَ = they know.',
      },
      {
        type: 'translate',
        question: 'Translate using the present tense prefix system:',
        arabicPrompt: 'أَقْرَأُ القُرْآنَ — تَقْرَأُ القُرْآنَ — نَقْرَأُ القُرْآن',
        answer: 'أَقْرَأُ = I read the Quran / تَقْرَأُ = you (m) read the Quran / نَقْرَأُ = we read the Quran',
        explanation:
          'أَ = I, تَ = you (masculine singular), نَ = we. All present tense prefixes attach directly before the root.',
      },
      {
        type: 'complete',
        question: "Change كَتَبَ (he wrote/past) to the present tense 'he writes':",
        arabicPrompt: 'كَتَبَ → يَ_____',
        answer: 'يَكْتُبُ',
        explanation:
          'Remove the past tense pattern and add the يَ prefix: يَكْتُبُ (he writes). The middle vowel often changes from a (past) to u (present).',
      },
    ],
    tip: "The present tense is the most important tense to learn because it doubles as the future. يَذْهَبُ غَدًا = he will go tomorrow. Context and time words tell you whether it is present or future.",
  },

  {
    id: 'gram-08',
    level: 8,
    title: 'The Command Form',
    arabicTitle: 'فِعْلُ الأَمْر',
    explanation:
      'Commands are formed from the present tense by removing the prefix. اُكْتُبْ (write!) from يَكْتُبُ. اِقْرَأْ (read!) from يَقْرَأُ.',
    formula: 'drop the present tense prefix + adjust first consonant',
    conversationalExample: {
      arabic: 'اِقْرَأِ القُرْآنَ كُلَّ يَوْم!',
      transliteration: 'iqraʾi l-Qurʾāna kulla yawm',
      translation: 'Read the Quran every day!',
      source: 'conversation',
    },
    quranicExamples: [
      {
        arabic: 'قُلْ هُوَ اللَّهُ أَحَد',
        transliteration: 'qul huwa Llāhu aḥad',
        translation: 'Say: He is Allah, One',
        source: 'quran',
        reference: 'Surah Al-Ikhlas 112:1',
      },
      {
        arabic: 'اِقْرَأْ بِاسْمِ رَبِّكَ الَّذِي خَلَق',
        transliteration: 'iqraʾ bismi rabbika lladhī khalaq',
        translation: 'Read in the name of your Lord who created',
        source: 'quran',
        reference: 'Surah Al-Alaq 96:1',
      },
      {
        arabic: 'اُدْعُ إِلَى سَبِيلِ رَبِّكَ',
        transliteration: 'udʿu ilā sabīli rabbik',
        translation: 'Call to the way of your Lord',
        source: 'quran',
        reference: 'Surah An-Nahl 16:125',
      },
    ],
    exercises: [
      {
        type: 'identify',
        question: "The Quran begins with the command اِقْرَأْ. Which present tense verb is it derived from?",
        arabicPrompt: 'اِقْرَأْ ← ؟',
        answer: 'يَقْرَأُ (he reads). Remove the يَ prefix → قْرَأ. Since it starts with a sukoon (قْ), add a connecting alif: اِقْرَأْ.',
        explanation:
          'When the root starts with two consonants after removing the prefix, Arabic adds an alif (اِ or اُ) to make it pronounceable.',
      },
      {
        type: 'translate',
        question: 'Translate these command forms (all from the Quran):',
        arabicPrompt: 'قُلْ — اُدْعُ — اِذْكُرْ — اِعْبُدْ',
        answer: 'قُلْ = Say! / اُدْعُ = Call/Invite! / اِذْكُرْ = Remember! / اِعْبُدْ = Worship!',
        explanation:
          'These four commands appear hundreds of times in the Quran. Recognising them instantly will transform your Quranic understanding.',
      },
      {
        type: 'complete',
        question: "Form the command from يَكْتُبُ (he writes) — how do you say 'Write!'?",
        arabicPrompt: 'يَكْتُبُ → _____!',
        answer: 'اُكْتُبْ',
        explanation:
          'Remove يَ from يَكْتُبُ → كْتُبُ. Add اُ because the root begins with a sukoon. Drop the final ُ and add sukoon: اُكْتُبْ.',
      },
    ],
    tip: "قُلْ (Say!) is the most frequent command in the Quran, appearing over 300 times. Every time you see it, you are seeing the command form in action.",
  },

  {
    id: 'gram-09',
    level: 9,
    title: 'Attached Pronouns',
    arabicTitle: 'الضَّمَائِرُ المُتَّصِلَة',
    explanation:
      'Pronouns attach as suffixes to nouns (possession) and verbs (object). كِتَابُهُ = his book. أَعْطَاهُ = he gave him.',
    formula: 'ـهُ (his/him) / ـهَا (her) / ـهُمْ (them) / ـكَ (your m) / ـنَا (our/us)',
    conversationalExample: {
      arabic: 'جَزَاهُ اللَّهُ خَيْرًا',
      transliteration: 'jazāhu Llāhu khayran',
      translation: 'May Allah reward him with good',
      source: 'adhkar',
    },
    quranicExamples: [
      {
        arabic: 'رَبَّنَا لَا تُزِغْ قُلُوبَنَا بَعْدَ إِذْ هَدَيْتَنَا',
        transliteration: 'rabbanā lā tuzigh qulūbanā baʿda idh hadaytanā',
        translation: 'Our Lord, do not cause our hearts to deviate after You have guided us',
        source: 'quran',
        reference: 'Surah Aal-Imran 3:8',
      },
      {
        arabic: 'لَهُ مَا فِي السَّمَاوَاتِ وَمَا فِي الأَرْض',
        transliteration: 'lahu mā fī s-samāwāti wa-mā fī l-arḍ',
        translation: 'To Him belongs what is in the heavens and what is on the earth',
        source: 'quran',
        reference: 'Surah Al-Baqarah 2:255',
      },
      {
        arabic: 'إِيَّاكَ نَعْبُدُ وَإِيَّاكَ نَسْتَعِين',
        transliteration: 'iyyāka naʿbudu wa-iyyāka nastaʿīn',
        translation: 'You alone we worship and from You alone we seek help',
        source: 'quran',
        reference: 'Surah Al-Fatihah 1:5',
      },
    ],
    exercises: [
      {
        type: 'identify',
        question: "In 'رَبَّنَا لَا تُزِغْ قُلُوبَنَا', identify both attached pronouns and what they refer to.",
        arabicPrompt: 'رَبَّنَا لَا تُزِغْ قُلُوبَنَا',
        answer: 'رَبَّنَا: ـنَا = our (we address Allah as "our Lord"). قُلُوبَنَا: ـنَا = our (our hearts). Both ـنَا refer to the believers speaking.',
        explanation:
          'The suffix ـنَا means "our" when attached to nouns and "us" when attached to verbs. Here it attaches to رَبّ (Lord) and قُلُوب (hearts).',
      },
      {
        type: 'translate',
        question: 'Translate these noun + pronoun combinations:',
        arabicPrompt: 'كِتَابُهُ — بَيْتُهَا — مَسْجِدُكَ — رَبُّنَا',
        answer: 'كِتَابُهُ = his book / بَيْتُهَا = her house / مَسْجِدُكَ = your mosque / رَبُّنَا = our Lord',
        explanation:
          'ـهُ = his, ـهَا = her, ـكَ = your (masculine), ـنَا = our. The pronoun attaches directly to the end of the noun.',
      },
      {
        type: 'complete',
        question: "Say 'his book', 'her book', and 'their book' in Arabic, starting from كِتَاب:",
        arabicPrompt: 'كِتَاب + ـهُ / ـهَا / ـهُم = ?',
        answer: 'كِتَابُهُ (his book) / كِتَابُهَا (her book) / كِتَابُهُمْ (their book)',
        explanation:
          'Add the pronoun suffix directly after the noun: ـهُ (his), ـهَا (her), ـهُمْ (their/plural).',
      },
    ],
    tip: "رَبَّنَا (Our Lord) is one of the most powerful phrases in du'a. ـنَا means 'our'. So when you say رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَة, you are using attached pronouns three times: رَبَّنَا (our Lord), آتِنَا (give us), and the ـنَا at the end.",
  },

  {
    id: 'gram-10',
    level: 10,
    title: 'Prepositions and Their Objects',
    arabicTitle: 'حُرُوفُ الجَرّ',
    explanation:
      'Prepositions (فِي، مِنْ، إِلَى، عَلَى، لِ، بِ) always put the following noun in the genitive case (kasra ending). They are among the most common words in the Quran.',
    formula: 'preposition + noun in genitive case (ِ)',
    conversationalExample: {
      arabic: 'أَنَا فِي المَسْجِدِ',
      transliteration: 'anā fī l-masjidi',
      translation: 'I am in the mosque',
      source: 'conversation',
    },
    quranicExamples: [
      {
        arabic: 'الحَمْدُ لِلَّهِ رَبِّ العَالَمِين',
        transliteration: 'al-ḥamdu lillāhi rabbi l-ʿālamīn',
        translation: 'All praise is for Allah, Lord of all the worlds — لِ puts اللَّه in genitive',
        source: 'quran',
        reference: 'Surah Al-Fatihah 1:2',
      },
      {
        arabic: 'وَهُوَ بِكُلِّ شَيْءٍ عَلِيم',
        transliteration: 'wa-huwa bikulli shayʾin ʿalīm',
        translation: 'And He is All-Knowing of everything — بِ puts كُلّ in genitive',
        source: 'quran',
        reference: 'Various',
      },
      {
        arabic: 'مِنَ اللَّهِ نُورٌ وَكِتَابٌ مُبِين',
        transliteration: 'mina Llāhi nūrun wa-kitābun mubīn',
        translation: 'From Allah has come to you a light and a clear Book',
        source: 'quran',
        reference: 'Surah Al-Maidah 5:15',
      },
    ],
    exercises: [
      {
        type: 'identify',
        question: "List all the prepositions you can find in: 'بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ، الحَمْدُ لِلَّهِ'",
        arabicPrompt: 'بِسْمِ اللَّهِ — الحَمْدُ لِلَّهِ',
        answer: 'بِ (in/with) in بِسْمِ, and لِ (for) in لِلَّهِ. Both put the following word in genitive (kasra).',
        explanation:
          'بِسْمِ = بِ + اِسْم (name in genitive). لِلَّهِ = لِ + اللَّه (Allah in genitive). The kasra ending marks genitive case.',
      },
      {
        type: 'translate',
        question: 'Translate each phrase and identify the preposition:',
        arabicPrompt: 'إِلَى المَسْجِدِ — مِنَ البَيْتِ — عَلَى الكُرْسِيّ — فِي السَّمَاء',
        answer: 'إِلَى المَسْجِدِ = to the mosque / مِنَ البَيْتِ = from the house / عَلَى الكُرْسِيِّ = on the chair / فِي السَّمَاءِ = in the sky',
        explanation:
          'All nouns after these prepositions take kasra (ِ) — the genitive case marker.',
      },
      {
        type: 'complete',
        question: "Add the correct case ending: ذَهَبَ [مِن + البَيْت] إِلَى [المَسْجِد]",
        arabicPrompt: 'ذَهَبَ مِن___البَيْت___ إِلَى المَسْجِد___',
        answer: 'ذَهَبَ مِنَ البَيْتِ إِلَى المَسْجِدِ',
        explanation:
          'Both البَيْت and المَسْجِد follow prepositions (مِن and إِلَى), so both take kasra (genitive ِ).',
      },
    ],
    tip: "The six most common prepositions in the Quran: بِ (by/with/in), لِ (for/to), مِنْ (from), إِلَى (to/towards), فِي (in), عَلَى (on/over). Master these and you unlock a huge portion of Quranic vocabulary.",
  },

  {
    id: 'gram-11',
    level: 11,
    title: 'Negation',
    arabicTitle: 'النَّفْي',
    explanation:
      "Arabic has different negation words for different tenses. لَا (not, general). لَمْ يَذْهَبْ (he did not go - past). لَن يَذْهَبَ (he will never go - future).",
    formula: 'لَا (no/not, present/future) / لَمْ + jussive (did not) / لَن (will never)',
    conversationalExample: {
      arabic: 'لَا أَعْرِفُ / لَمْ أَذْهَبِ اليَوْم',
      transliteration: 'lā aʿrifu / lam adhhabi l-yawm',
      translation: "I don't know / I didn't go today",
      source: 'conversation',
    },
    quranicExamples: [
      {
        arabic: 'لَا إِلَهَ إِلَّا اللَّه',
        transliteration: 'lā ilāha illā Llāh',
        translation: 'There is no god but Allah',
        source: 'adhkar',
        reference: 'The Shahadah',
      },
      {
        arabic: 'لَمْ يَلِدْ وَلَمْ يُولَدْ',
        transliteration: 'lam yalid wa-lam yūlad',
        translation: 'He neither begot nor was He begotten',
        source: 'quran',
        reference: 'Surah Al-Ikhlas 112:3',
      },
      {
        arabic: 'لَن تَنَالُوا البِرَّ حَتَّى تُنفِقُوا مِمَّا تُحِبُّون',
        transliteration: 'lan tanālū l-birra ḥattā tunfiqū mimmā tuḥibbūn',
        translation: 'You will never attain righteousness until you spend from what you love',
        source: 'quran',
        reference: 'Surah Aal-Imran 3:92',
      },
    ],
    exercises: [
      {
        type: 'identify',
        question: "What type of negation is used in 'لَمْ يَلِدْ وَلَمْ يُولَدْ' and why does the verb end in sukoon (ْ)?",
        arabicPrompt: 'لَمْ يَلِدْ وَلَمْ يُولَدْ',
        answer: 'لَمْ negates the past tense. After لَمْ, the present tense verb takes the jussive mood, which ends in sukoon (ْ) instead of the usual ضَمَّة (ُ).',
        explanation:
          'لَمْ + present tense with jussive ending = past negation. يَلِدُ (he begets) → لَمْ يَلِدْ (he did not beget).',
      },
      {
        type: 'translate',
        question: 'Translate and explain the difference:',
        arabicPrompt: 'لَا يَعْلَمُ — لَمْ يَعْلَمْ — لَن يَعْلَمَ',
        answer: 'لَا يَعْلَمُ = he does not know (present) / لَمْ يَعْلَمْ = he did not know (past) / لَن يَعْلَمَ = he will never know (emphatic future)',
        explanation:
          'Three negations, three timeframes. لَن + subjunctive (فَتْحَة ending) denies something emphatically for the future.',
      },
      {
        type: 'complete',
        question: "Negate each sentence: (1) يَذْهَبُ [in present] (2) ذَهَبَ [in past] (3) يَذْهَبُ [emphatic future never]",
        arabicPrompt: 'يَذْهَبُ / ذَهَبَ / يَذْهَبُ (emphatic future)',
        answer: '(1) لَا يَذْهَبُ — he does not go / (2) لَمْ يَذْهَبْ — he did not go / (3) لَن يَذْهَبَ — he will never go',
        explanation:
          'لَا + present (unchanged ending), لَمْ + present (sukoon ending/jussive), لَن + present (fatha ending/subjunctive).',
      },
    ],
    tip: "لَا إِلَهَ إِلَّا اللَّه is the most important sentence in Islam. The لَا here is negation of existence — 'there is no god' — followed by إِلَّا (except), making it: 'No god exists except Allah.'",
  },

  {
    id: 'gram-12',
    level: 12,
    title: 'إِنَّ and its Sisters',
    arabicTitle: 'إِنَّ وَأَخَوَاتُهَا',
    explanation:
      'إِنَّ (indeed) and its sisters put the subject that follows into the accusative case (فَتْحَة). إِنَّ اللَّهَ عَلِيم — notice اللَّهَ not اللَّهُ.',
    formula: 'إِنَّ/أَنَّ/كَأَنَّ/لَكِنَّ/لَيْتَ/لَعَلَّ + subject(accusative) + predicate',
    conversationalExample: {
      arabic: 'إِنَّ العِلْمَ نُور',
      transliteration: 'inna l-ʿilma nūr',
      translation: 'Indeed, knowledge is light',
      source: 'conversation',
    },
    quranicExamples: [
      {
        arabic: 'إِنَّ اللَّهَ سَمِيعٌ عَلِيم',
        transliteration: 'inna Llāha samīʿun ʿalīm',
        translation: 'Indeed, Allah is All-Hearing, All-Knowing — notice اللَّهَ in accusative',
        source: 'quran',
        reference: 'Surah Al-Baqarah 2:227',
      },
      {
        arabic: 'إِنَّ الإِنسَانَ لَفِي خُسْر',
        transliteration: 'inna l-insāna lafī khusr',
        translation: 'Indeed, mankind is in loss — الإِنسَانَ in accusative',
        source: 'quran',
        reference: 'Surah Al-Asr 103:2',
      },
      {
        arabic: 'إِنَّا أَعْطَيْنَاكَ الكَوْثَر',
        transliteration: 'innā aʿṭaynāka l-kawthar',
        translation: 'Indeed, We have given you Al-Kawthar — إِنَّا = إِنَّ + نَا (we)',
        source: 'quran',
        reference: 'Surah Al-Kawthar 108:1',
      },
    ],
    exercises: [
      {
        type: 'identify',
        question: "Why does اللَّه become اللَّهَ in 'إِنَّ اللَّهَ سَمِيعٌ عَلِيم'?",
        arabicPrompt: 'إِنَّ اللَّهَ سَمِيعٌ عَلِيم',
        answer: 'Because إِنَّ is one of the particles that puts its subject into the accusative case (نَصْب). Normally اللَّهُ has ضَمَّة, but after إِنَّ it takes فَتْحَة: اللَّهَ.',
        explanation:
          'إِنَّ and its sisters (أَنَّ، كَأَنَّ، لَكِنَّ، لَيْتَ، لَعَلَّ) all change the subject to accusative. This is called the اِسْم إِنَّ.',
      },
      {
        type: 'translate',
        question: 'Translate and identify the اِسْم إِنَّ and خَبَر إِنَّ in each:',
        arabicPrompt: 'إِنَّ اللَّهَ غَفُورٌ رَحِيم — لَعَلَّ اللَّهَ يَغْفِر',
        answer: 'إِنَّ اللَّهَ غَفُورٌ رَحِيم = Indeed Allah is All-Forgiving, Most Merciful (اِسْم: اللَّهَ / خَبَر: غَفُورٌ رَحِيم) / لَعَلَّ اللَّهَ يَغْفِر = Perhaps Allah will forgive',
        explanation:
          'لَعَلَّ (perhaps/maybe) is one of the six sisters of إِنَّ. It expresses hope and also takes an accusative subject.',
      },
      {
        type: 'complete',
        question: "Correct this sentence: إِنَّ اللَّهُ كَرِيم (it has an error!)",
        arabicPrompt: 'إِنَّ اللَّهُ كَرِيم ← correct to: إِنَّ اللَّهَ ___',
        answer: 'إِنَّ اللَّهَ كَرِيم',
        explanation:
          'After إِنَّ, the subject must be in accusative (فَتْحَة). اللَّهُ → اللَّهَ. The predicate كَرِيم stays as it is (nominative).',
      },
    ],
    tip: "The six sisters of إِنَّ: إِنَّ (indeed), أَنَّ (that), كَأَنَّ (as if), لَكِنَّ (but), لَيْتَ (I wish), لَعَلَّ (perhaps). A common memory trick: students call them the 'accusative six' because they all put the following subject into accusative case.",
  },

  {
    id: 'gram-13',
    level: 13,
    title: 'Relative Pronouns',
    arabicTitle: 'الأَسْمَاءُ المَوْصُولَة',
    explanation:
      'الَّذِي means "who/which/that" for masculine singular. الَّذِينَ for masculine plural. The clause after it describes the person/thing.',
    formula: 'الَّذِي (who m) / الَّتِي (who f) / الَّذِينَ (who pl)',
    conversationalExample: {
      arabic: 'هَذَا هُوَ الأَخُ الَّذِي ذَكَرْتُه',
      transliteration: 'hādhā huwa l-akhu lladhī dhakartuhu',
      translation: 'This is the brother whom I mentioned',
      source: 'conversation',
    },
    quranicExamples: [
      {
        arabic: 'الَّذِينَ يُؤْمِنُونَ بِالغَيْبِ',
        transliteration: 'alladhīna yuʾminūna bil-ghayb',
        translation: 'Those who believe in the unseen',
        source: 'quran',
        reference: 'Surah Al-Baqarah 2:3',
      },
      {
        arabic: 'الَّذِي خَلَقَ فَسَوَّى',
        transliteration: 'alladhī khalaqa fa-sawwā',
        translation: 'Who created and proportioned',
        source: 'quran',
        reference: 'Surah Al-Ala 87:2',
      },
      {
        arabic: 'إِنَّ الَّذِينَ آمَنُوا وَعَمِلُوا الصَّالِحَات',
        transliteration: 'inna lladhīna āmanū wa-ʿamilū ṣ-ṣāliḥāt',
        translation: 'Indeed those who believed and did righteous deeds',
        source: 'quran',
        reference: 'Surah Al-Baqarah 2:25',
      },
    ],
    exercises: [
      {
        type: 'identify',
        question: "In 'الَّذِينَ يُؤْمِنُونَ بِالغَيْبِ', what does الَّذِينَ refer to and why is it used instead of الَّذِي?",
        arabicPrompt: 'الَّذِينَ يُؤْمِنُونَ بِالغَيْب',
        answer: 'الَّذِينَ refers to a group of people (plural). الَّذِي is for masculine singular, so الَّذِينَ is used for masculine plural — those who believe.',
        explanation:
          'الَّذِي = masculine singular / الَّتِي = feminine singular / الَّذِينَ = masculine plural (or mixed group). The Quran uses الَّذِينَ hundreds of times.',
      },
      {
        type: 'translate',
        question: 'Translate these relative clauses:',
        arabicPrompt: 'الكِتَابُ الَّذِي قَرَأْتُهُ — المَرْأَةُ الَّتِي جَاءَت — القَوْمُ الَّذِينَ آمَنُوا',
        answer: 'الكِتَابُ الَّذِي قَرَأْتُهُ = the book that I read / المَرْأَةُ الَّتِي جَاءَت = the woman who came / القَوْمُ الَّذِينَ آمَنُوا = the people who believed',
        explanation:
          'The relative pronoun agrees with the noun it modifies in gender and number: masculine (الَّذِي), feminine (الَّتِي), plural (الَّذِينَ).',
      },
      {
        type: 'complete',
        question: "Fill in the correct relative pronoun: الرَّجُلُ _____ جَاءَ / المَرْأَةُ _____ جَاءَت / المُؤْمِنُونَ _____ صَلَّوْا",
        arabicPrompt: 'الرَّجُلُ _____ جَاءَ — المَرْأَةُ _____ جَاءَت — المُؤْمِنُونَ _____ صَلَّوْا',
        answer: 'الرَّجُلُ الَّذِي جَاءَ / المَرْأَةُ الَّتِي جَاءَت / المُؤْمِنُونَ الَّذِينَ صَلَّوْا',
        explanation:
          'الَّذِي for masculine singular (الرَّجُل), الَّتِي for feminine singular (المَرْأَة), الَّذِينَ for masculine/mixed plural (المُؤْمِنُون).',
      },
    ],
    tip: "The Quran opens with الَّذِينَ يُؤْمِنُونَ (those who believe) in Al-Baqarah 2:3. Recognising الَّذِي/الَّتِي/الَّذِينَ helps you understand hundreds of Quranic descriptions of believers and disbelievers.",
  },

  {
    id: 'gram-14',
    level: 14,
    title: 'Question Words (Interrogatives)',
    arabicTitle: 'أَدَوَاتُ الاِسْتِفْهَام',
    explanation:
      'Arabic question words come at the beginning of the sentence. مَنْ (who), مَا/مَاذَا (what), أَيْنَ (where), مَتَى (when), كَيْفَ (how), كَم (how many), لِمَاذَا (why), هَل (is/are? yes/no question marker).',
    conversationalExample: {
      arabic: 'مَنْ أَنتَ؟ مِنْ أَيْنَ أَنتَ؟',
      transliteration: 'man anta? min ayna ant?',
      translation: 'Who are you? Where are you from?',
      source: 'conversation',
    },
    quranicExamples: [
      {
        arabic: 'مَنْ ذَا الَّذِي يَشْفَعُ عِنْدَهُ إِلَّا بِإِذْنِه',
        transliteration: 'man dha lladhī yashfaʿu ʿindahu illā bi-idhnih',
        translation: 'Who is it that can intercede with Him except by His permission?',
        source: 'quran',
        reference: 'Surah Al-Baqarah 2:255 (Ayat Al-Kursi)',
      },
      {
        arabic: 'مَا هَذِهِ التَّمَاثِيلُ الَّتِي أَنتُمْ لَهَا عَاكِفُون',
        transliteration: 'mā hādhihi t-tamāthīlu llatī antum lahā ʿākifūn',
        translation: 'What are these statues to which you are devoted?',
        source: 'quran',
        reference: 'Surah Al-Anbiya 21:52',
      },
      {
        arabic: 'أَيْنَ مَا كُنتُمْ يُدْرِككُّمُ المَوْت',
        transliteration: 'aynamā kuntum yudrikku-kumu l-mawt',
        translation: 'Wherever you may be, death will overtake you',
        source: 'quran',
        reference: 'Surah An-Nisa 4:78',
      },
    ],
    exercises: [
      {
        type: 'identify',
        question: "Match each question word to its meaning: مَنْ / مَاذَا / أَيْنَ / مَتَى / كَيْفَ / هَل",
        arabicPrompt: 'مَنْ — مَاذَا — أَيْنَ — مَتَى — كَيْفَ — هَل',
        answer: 'مَنْ = who / مَاذَا = what / أَيْنَ = where / مَتَى = when / كَيْفَ = how / هَل = is/are (yes/no question)',
        explanation:
          'هَل is unique — it turns a statement into a yes/no question. هَل أَنتَ مُسْلِم؟ = Are you a Muslim? (expects نَعَم or لَا).',
      },
      {
        type: 'translate',
        question: 'Translate these questions (all useful for daily Islamic conversation):',
        arabicPrompt: 'كَيْفَ حَالُك؟ — مَتَى صَلَاةُ الفَجْر؟ — هَل قَرَأْتَ القُرْآنَ اليَوْم؟',
        answer: 'كَيْفَ حَالُك؟ = How are you? / مَتَى صَلَاةُ الفَجْر؟ = When is Fajr prayer? / هَل قَرَأْتَ القُرْآنَ اليَوْم؟ = Did you read the Quran today?',
        explanation:
          'These are practical Islamic conversation questions. Notice كَيْفَ (how), مَتَى (when) and هَل (yes/no marker) each used in context.',
      },
      {
        type: 'complete',
        question: "Form a question using the right question word: ___ اِسْمُكَ؟ (What is your name?)",
        arabicPrompt: '_____ اِسْمُكَ؟',
        answer: 'مَا اِسْمُكَ؟',
        explanation:
          "مَا is used for 'what' when asking about things, names, or definitions. مَاذَا is used when asking 'what did you do?' (what + a verb).",
      },
    ],
    tip: "In Ayat Al-Kursi (2:255), Allah uses مَنْ to pose a rhetorical question: 'Who can intercede with Him?' The answer: no one, except with His permission. This shows how Arabic question words can carry profound meaning.",
  },

  {
    id: 'gram-15',
    level: 15,
    title: 'Conditional Sentences',
    arabicTitle: 'الجُمْلَةُ الشَّرْطِيَّة',
    explanation:
      'Conditional sentences use إِذَا (when/if - for likely events) or إِنْ (if - for hypothetical). The result clause follows. إِذَا أَتَيتَ... (when you come...).',
    formula: 'إِذَا/إِنْ + condition + result',
    conversationalExample: {
      arabic: 'إِذَا أَرَدْتَ الخَيْرَ فَاتَّبِعِ السُّنَّة',
      transliteration: 'idhā aradta l-khayra f-ittabiʿi s-sunnah',
      translation: 'If you want good, follow the Sunnah',
      source: 'hadith',
    },
    quranicExamples: [
      {
        arabic: 'إِذَا جَاءَ نَصْرُ اللَّهِ وَالفَتْح',
        transliteration: 'idhā jāʾa naṣru Llāhi wa-l-fatḥ',
        translation: 'When the victory of Allah and the conquest comes',
        source: 'quran',
        reference: 'Surah An-Nasr 110:1',
      },
      {
        arabic: 'إِنْ كُنتُمْ تُحِبُّونَ اللَّهَ فَاتَّبِعُونِي',
        transliteration: 'in kuntum tuḥibbūna Llāha f-attabiʿūnī',
        translation: 'If you love Allah, then follow me',
        source: 'quran',
        reference: 'Surah Aal-Imran 3:31',
      },
      {
        arabic: 'إِذَا قُضِيَ الأَمْرُ وَاسْتَوَتْ عَلَى الجُودِيّ',
        transliteration: 'idhā quḍiya l-amru wa-stawaṭ ʿalā l-jūdiyy',
        translation: 'When the matter was concluded, it settled upon Al-Judi',
        source: 'quran',
        reference: 'Surah Hud 11:44',
      },
    ],
    exercises: [
      {
        type: 'identify',
        question: "In 'إِنْ كُنتُمْ تُحِبُّونَ اللَّهَ فَاتَّبِعُونِي', identify the condition clause and the result clause.",
        arabicPrompt: 'إِنْ كُنتُمْ تُحِبُّونَ اللَّهَ فَاتَّبِعُونِي',
        answer: 'Condition: إِنْ كُنتُمْ تُحِبُّونَ اللَّهَ (if you love Allah). Result: فَاتَّبِعُونِي (then follow me). The فَ at the start of the result marks it as the consequence.',
        explanation:
          'The فَ (then) at the beginning of the result clause is called فَاء الجَوَاب — it signals that what follows is the consequence of the condition.',
      },
      {
        type: 'translate',
        question: 'Translate this famous du\'a incorporating a conditional structure:',
        arabicPrompt: 'إِذَا أَتَيتَ إِلَى الصَّلَاةِ فَاغْسِلْ وَجْهَك',
        answer: 'When you come to prayer, wash your face',
        explanation:
          'إِذَا introduces the when/condition (coming to prayer), and فَاغْسِلْ is the command that results from it (wash your face — wudu instruction).',
      },
      {
        type: 'complete',
        question: "Complete this conditional with a result: إِذَا ذَكَرْتَ اللَّهَ _____ (When you remember Allah...)",
        arabicPrompt: 'إِذَا ذَكَرْتَ اللَّهَ _____',
        answer: 'إِذَا ذَكَرْتَ اللَّهَ اطْمَأَنَّ قَلْبُك (When you remember Allah, your heart becomes at ease)',
        explanation:
          'Based on Quran 13:28: أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ القُلُوب — Verily, in the remembrance of Allah do hearts find rest.',
      },
    ],
    tip: "إِذَا is used for events expected to happen (when), while إِنْ is for hypothetical conditions (if). Surah An-Nasr begins with إِذَا because the victory of Allah was certain to come — not hypothetical.",
  },

  {
    id: 'gram-16',
    level: 16,
    title: 'The Dual Form',
    arabicTitle: 'المُثَنَّى',
    explanation:
      'Arabic has a special dual form for exactly two of something. Add ـَان to the noun (nominative) or ـَيْن (after prepositions or as object). كِتَابَان = two books.',
    formula: 'add ـَان (nominative) or ـَيْن (accusative/genitive) to noun',
    conversationalExample: {
      arabic: 'عِنْدِي أَخَان',
      transliteration: 'ʿindī akhān',
      translation: 'I have two brothers',
      source: 'conversation',
    },
    quranicExamples: [
      {
        arabic: 'وَلِمَنْ خَافَ مَقَامَ رَبِّهِ جَنَّتَان',
        transliteration: 'wa-liman khāfa maqāma rabbihi jannatān',
        translation: 'But for the one who feared the position of their Lord are two gardens',
        source: 'quran',
        reference: 'Surah Ar-Rahman 55:46',
      },
      {
        arabic: 'سَنَشُدُّ عَضُدَكَ بِأَخِيكَ وَنَجْعَلُ لَكُمَا سُلْطَانًا',
        transliteration: 'sana-shuddū ʿaḍudaka bi-akhīka wa-najʿalu lakumā sulṭānan',
        translation: 'We will strengthen your arm through your brother and grant you both authority',
        source: 'quran',
        reference: 'Surah Al-Qasas 28:35',
      },
      {
        arabic: 'إِذْ يَقُولُ لِصَاحِبِهِ لَا تَحْزَنْ إِنَّ اللَّهَ مَعَنَا',
        transliteration: 'idh yaqūlu li-ṣāḥibihi lā taḥzan inna Llāha maʿanā',
        translation: 'When he said to his companion: Do not grieve, indeed Allah is with us (the two of them)',
        source: 'quran',
        reference: 'Surah At-Tawbah 9:40',
      },
    ],
    exercises: [
      {
        type: 'identify',
        question: "In Surah Ar-Rahman (55:46) 'جَنَّتَان', what ending signals the dual, and what would the singular and plural be?",
        arabicPrompt: 'جَنَّتَان',
        answer: 'ـَان signals the dual nominative. Singular: جَنَّة (one garden). Dual: جَنَّتَان (two gardens). Plural: جَنَّات (gardens/more than two).',
        explanation:
          'The dual always ends in ـَان (nominative) or ـَيْن (oblique). Surah Ar-Rahman (55) repeatedly describes blessings in pairs, using the dual extensively.',
      },
      {
        type: 'translate',
        question: 'Change from singular to dual (nominative):',
        arabicPrompt: 'كِتَاب → ___ / مَسْجِد → ___ / يَوْم → ___ / وَلَد → ___',
        answer: 'كِتَابَان (two books) / مَسْجِدَان (two mosques) / يَوْمَان (two days) / وَلَدَان (two boys)',
        explanation:
          'For most nouns: simply add ـَان for the nominative dual. If the noun ends in ة (taa marbuta), it becomes ـتَان: مَدِينَة → مَدِينَتَان.',
      },
      {
        type: 'complete',
        question: "How would you say 'in two mosques' (genitive/oblique dual)?",
        arabicPrompt: 'فِي + مَسْجِد (dual) = ?',
        answer: 'فِي مَسْجِدَيْن',
        explanation:
          'After a preposition (فِي), the dual takes the oblique ending ـَيْن instead of ـَان. مَسْجِد → مَسْجِدَيْن.',
      },
    ],
    tip: "Surah Ar-Rahman (55) uses the dual form throughout with the refrain فَبِأَيِّ آلَاءِ رَبِّكُمَا تُكَذِّبَان — 'So which of the favors of your Lord would you both deny?' The كُمَا ending is the dual attached pronoun ('you two').",
  },

  {
    id: 'gram-17',
    level: 17,
    title: 'Sound and Broken Plurals',
    arabicTitle: 'جَمْعُ المُذَكَّرِ السَّالِم وَجَمْعُ التَّكْسِير',
    explanation:
      'Sound masculine plural adds ـُون (nominative) or ـِين (oblique). Sound feminine adds ـَات. Broken plurals change the internal structure: كِتَاب → كُتُب, مَسْجِد → مَسَاجِد.',
    formula: 'sound pl: ـُون (m) / ـَات (f) — broken pl: internal change',
    conversationalExample: {
      arabic: 'المُسْلِمُونَ إِخْوَة',
      transliteration: 'al-muslimūna ikhwah',
      translation: 'Muslims are brothers',
      source: 'conversation',
    },
    quranicExamples: [
      {
        arabic: 'إِنَّ المُسْلِمِينَ وَالمُسْلِمَاتِ وَالمُؤْمِنِينَ وَالمُؤْمِنَات',
        transliteration: 'inna l-muslimīna wa-l-muslimāti wa-l-muʾminīna wa-l-muʾmināt',
        translation: 'Indeed the Muslim men and Muslim women and the believing men and believing women',
        source: 'quran',
        reference: 'Surah Al-Ahzab 33:35',
      },
      {
        arabic: 'الصَّالِحَاتُ قَانِتَاتٌ حَافِظَاتٌ لِلْغَيْب',
        transliteration: 'aṣ-ṣāliḥātu qānitātun ḥāfiẓātun lil-ghayb',
        translation: 'Righteous women are devoutly obedient, guarding in absence',
        source: 'quran',
        reference: 'Surah An-Nisa 4:34',
      },
      {
        arabic: 'وَأَقِيمُوا الصَّلَاةَ وَآتُوا الزَّكَاة',
        transliteration: 'wa-aqīmū ṣ-ṣalāta wa-ātū z-zakāh',
        translation: 'Establish prayer and give zakah',
        source: 'quran',
        reference: 'Various',
      },
    ],
    exercises: [
      {
        type: 'identify',
        question: "In 'إِنَّ المُسْلِمِينَ وَالمُسْلِمَات', why does المُسْلِمِينَ end in ـِين and not ـُون?",
        arabicPrompt: 'إِنَّ المُسْلِمِينَ وَالمُسْلِمَات',
        answer: 'Because إِنَّ puts its subject in the accusative/genitive (oblique) case. The sound masculine plural changes from ـُون (nominative) to ـِين (oblique). المُسْلِمُونَ → المُسْلِمِينَ after إِنَّ.',
        explanation:
          'Sound masculine plurals show their case by alternating between ـُون (nominative) and ـِين (accusative/genitive). The ن is lost in إِضَافَة constructions too.',
      },
      {
        type: 'translate',
        question: 'Identify each plural type (sound masculine / sound feminine / broken):',
        arabicPrompt: 'مُعَلِّمُون — مَدَارِس — طَالِبَات — كُتُب — مُؤْمِنُون — أَنْبِيَاء',
        answer: 'مُعَلِّمُون = sound masculine plural (teachers m) / مَدَارِس = broken plural (schools, from مَدْرَسَة) / طَالِبَات = sound feminine plural (female students) / كُتُب = broken plural (books, from كِتَاب) / مُؤْمِنُون = sound masculine plural (believers m) / أَنْبِيَاء = broken plural (prophets, from نَبِيّ)',
        explanation:
          'Words denoting rational beings (people) often take sound plurals. Non-rational nouns (objects, abstract) often take broken plurals — though there are many exceptions.',
      },
      {
        type: 'complete',
        question: "Form the sound masculine plural of: مُسْلِم / مُؤْمِن / كَافِر (in nominative)",
        arabicPrompt: 'مُسْلِم → ___ / مُؤْمِن → ___ / كَافِر → ___',
        answer: 'مُسْلِمُون / مُؤْمِنُون / كَافِرُون',
        explanation:
          'Add ـُون to the singular for the nominative sound masculine plural. These three words form some of the most frequent plurals in the Quran.',
      },
    ],
    tip: "There is no rule that reliably predicts which broken plural pattern a noun takes — you learn them with the noun. Start by memorising the plurals of the most frequent Quranic nouns: رَجُل/رِجَال, وَلَد/أَوْلَاد, قَوْم/أَقْوَام, كِتَاب/كُتُب.",
  },

  {
    id: 'gram-18',
    level: 18,
    title: 'Active and Passive Participles',
    arabicTitle: 'اِسْمُ الفَاعِلِ وَاِسْمُ المَفْعُول',
    explanation:
      'The فَاعِل pattern = the doer (كَاتِب = writer, عَالِم = scholar, مُؤْمِن = believer). The مَفْعُول pattern = what is done to (مَكْتُوب = written, مَعْلُوم = known, مَحْمُود = praised).',
    formula: 'active: فَاعِل pattern / passive: مَفْعُول pattern',
    conversationalExample: {
      arabic: 'هُوَ طَالِبٌ مُجْتَهِدٌ وَأُسْتَاذُهُ عَالِمٌ مَشْهُور',
      transliteration: 'huwa ṭālibun mujtahidun wa-ustādhuhu ʿālimun mashhūr',
      translation: 'He is a diligent student and his teacher is a well-known scholar',
      source: 'conversation',
    },
    quranicExamples: [
      {
        arabic: 'وَهُوَ اللَّطِيفُ الخَبِير',
        transliteration: 'wa-huwa l-laṭīfu l-khabīr',
        translation: 'And He is the Subtle, the All-Aware — both names follow the فَعِيل intensive pattern',
        source: 'quran',
        reference: 'Surah Al-Anam 6:103',
      },
      {
        arabic: 'عَسَى أَنْ يَبْعَثَكَ رَبُّكَ مَقَامًا مَحْمُودًا',
        transliteration: 'ʿasā an yabʿathaka rabbuka maqāman maḥmūdan',
        translation: 'Perhaps your Lord will raise you to a praised station — مَحْمُود is passive participle of حَمِدَ',
        source: 'quran',
        reference: 'Surah Al-Isra 17:79',
      },
      {
        arabic: 'إِنَّ هَذَا كَانَ فِي الكِتَابِ مَسْطُورًا',
        transliteration: 'inna hādhā kāna fī l-kitābi masṭūran',
        translation: 'Indeed this was written in the Book — مَسْطُور is passive participle of سَطَرَ',
        source: 'quran',
        reference: 'Surah Al-Isra 17:58',
      },
    ],
    exercises: [
      {
        type: 'identify',
        question: "Identify whether each word is an active (اِسْمُ الفَاعِل) or passive (اِسْمُ المَفْعُول) participle: كَاتِب / مَكْتُوب / عَالِم / مَعْلُوم / مُؤْمِن / مَحْمُود",
        arabicPrompt: 'كَاتِب — مَكْتُوب — عَالِم — مَعْلُوم — مُؤْمِن — مَحْمُود',
        answer: 'Active (فَاعِل): كَاتِب (writer), عَالِم (knower/scholar), مُؤْمِن (believer) / Passive (مَفْعُول): مَكْتُوب (written), مَعْلُوم (known), مَحْمُود (praised)',
        explanation:
          'The فَاعِل pattern (with alif between second and third root letters) = the one who does. The مَفْعُول pattern (mim prefix + long vowel before last letter) = what is done to.',
      },
      {
        type: 'translate',
        question: 'Many Divine Names follow participle patterns. Translate and identify the pattern:',
        arabicPrompt: 'الغَافِر — الرَّازِق — المَنْصُور — المَحْبُوب',
        answer: 'الغَافِر = the Forgiver (active: اِسْمُ الفَاعِل, from غَفَرَ) / الرَّازِق = the Provider (active, from رَزَقَ) / المَنْصُور = the one given victory (passive: اِسْمُ المَفْعُول, from نَصَرَ) / المَحْبُوب = the beloved (passive, from حَبَّ)',
        explanation:
          "Divine Names in Arabic are heavily based on اِسْمُ الفَاعِل (Allah's actions toward creation). Understanding this unlocks the deep meaning of the 99 Names.",
      },
      {
        type: 'complete',
        question: "Form the active and passive participle from كَتَبَ (to write):",
        arabicPrompt: 'كَتَبَ → active participle: ___ / passive participle: ___',
        answer: 'كَاتِب (active: writer) / مَكْتُوب (passive: written)',
        explanation:
          'From root ك-ت-ب: Insert alif after first root letter → كَاتِب (he who writes). Add مَ prefix + ـُو before last letter → مَكْتُوب (that which is written).',
      },
    ],
    tip: "The Allah's beautiful names (أَسْمَاء اللَّهِ الحُسْنَى) are largely built from اِسْمُ الفَاعِل: السَّمِيع (the All-Hearing), البَصِير (the All-Seeing), العَلِيم (the All-Knowing), القَدِير (the All-Powerful). Learn the pattern and you learn dozens of Divine Names at once.",
  },

  {
    id: 'gram-19',
    level: 19,
    title: 'Verbal Nouns (Masdar)',
    arabicTitle: 'المَصْدَر',
    explanation:
      'Every Arabic verb has a verbal noun (مَصْدَر) — the action as a noun. كَتَبَ → كِتَابَة (writing). عَلِمَ → عِلْم (knowledge). جَاهَدَ → جِهَاد (striving). These are everywhere in Islamic vocabulary.',
    formula: 'فِعَال، فُعُول، فَعَالَة، إِفْعَال، تَفْعِيل (patterns vary by verb type)',
    conversationalExample: {
      arabic: 'الصَّلَاةُ عِمَادُ الدِّين',
      transliteration: 'aṣ-ṣalātu ʿimādu d-dīn',
      translation: 'Prayer is the pillar of religion — both صَلَاة (prayer) and دِين (way of life) are masdar forms',
      source: 'hadith',
    },
    quranicExamples: [
      {
        arabic: 'وَإِقَامُ الصَّلَاةِ وَإِيتَاءُ الزَّكَاة',
        transliteration: 'wa-iqāmu ṣ-ṣalāti wa-ītāʾu z-zakāh',
        translation: 'And the establishment of prayer and the giving of zakah — إِقَام (masdar of أَقَامَ) and إِيتَاء (masdar of آتَى)',
        source: 'quran',
        reference: 'Various',
      },
      {
        arabic: 'وَمَا كَانَ لِبَشَرٍ أَنْ يُكَلِّمَهُ اللَّهُ إِلَّا وَحْيًا',
        transliteration: 'wa-mā kāna li-basharin an yukallimahu Llāhu illā waḥyan',
        translation: 'It is not for a human being that Allah should speak to him except by revelation — وَحْيًا is a masdar',
        source: 'quran',
        reference: 'Surah Ash-Shura 42:51',
      },
      {
        arabic: 'بِإِذْنِ اللَّهِ',
        transliteration: 'bi-idhni Llāh',
        translation: 'By the permission of Allah — إِذْن is the masdar of أَذِنَ (to permit)',
        source: 'quran',
        reference: 'Various',
      },
    ],
    exercises: [
      {
        type: 'identify',
        question: "Identify which words in this phrase are masdar (verbal nouns): الصِّيَامُ وَالصَّلَاةُ وَالزَّكَاةُ وَالحَجُّ مِنْ أَرْكَانِ الإِسْلَام",
        arabicPrompt: 'الصِّيَامُ وَالصَّلَاةُ وَالزَّكَاةُ وَالحَجُّ مِنْ أَرْكَانِ الإِسْلَام',
        answer: 'All four pillars are masdar forms: الصِّيَام (fasting, from صَامَ), الصَّلَاة (prayer, from صَلَّى), الزَّكَاة (zakah/purification, from زَكَا), الحَجّ (pilgrimage, from حَجَّ).',
        explanation:
          'The five pillars of Islam are all expressed using masdar (verbal nouns): الشَّهَادَة، الصَّلَاة، الزَّكَاة، الصِّيَام، الحَجّ — showing how central this form is to Islamic vocabulary.',
      },
      {
        type: 'translate',
        question: 'Recognise these core Islamic masdar terms:',
        arabicPrompt: 'عِلْم — إِيمَان — إِسْلَام — تَوْبَة — صَبْر — شُكْر',
        answer: 'عِلْم = knowledge (from عَلِمَ) / إِيمَان = faith (from آمَنَ) / إِسْلَام = submission (from أَسْلَمَ) / تَوْبَة = repentance (from تَابَ) / صَبْر = patience (from صَبَرَ) / شُكْر = gratitude (from شَكَرَ)',
        explanation:
          'These six words are the pillars of the Islamic spiritual vocabulary — and every single one is a masdar. Learning masdar forms gives you the nouns of the language.',
      },
      {
        type: 'complete',
        question: "What is the masdar of each verb? ذَهَبَ → ___ / كَتَبَ → ___ / جَلَسَ → ___",
        arabicPrompt: 'ذَهَبَ → ___ / كَتَبَ → ___ / جَلَسَ → ___',
        answer: 'ذَهَبَ → ذَهَاب (going) / كَتَبَ → كِتَابَة (writing) / جَلَسَ → جُلُوس (sitting)',
        explanation:
          'Form I (basic) verbs have many masdar patterns and these must be memorised. Common patterns: فَعَال (ذَهَاب), فِعَالَة (كِتَابَة), فُعُول (جُلُوس، دُخُول، خُرُوج).',
      },
    ],
    tip: "إِسْلَام, إِيمَان, إِحْسَان — the three levels of the religion — are all masdar forms from Form IV and Form II verbs. When you say 'I am Muslim', you are using the active participle (مُسْلِم) of the same root as the masdar إِسْلَام (ا-س-ل-م).",
  },

  {
    id: 'gram-20',
    level: 20,
    title: 'The Vocative (Calling/Addressing)',
    arabicTitle: 'النِّدَاء',
    explanation:
      "يَا is used to call or address someone. يَا مُحَمَّد (O Muhammad). يَا رَبِّ (O my Lord). يَا أَيُّهَا النَّاس (O People!). Very common in Quran and du'a.",
    formula: 'يَا + name/title (in nominative, loses tanwin)',
    conversationalExample: {
      arabic: 'يَا أَخِي، تَعَالَ هُنَا',
      transliteration: 'yā akhī, taʿāla hunā',
      translation: 'O my brother, come here',
      source: 'conversation',
    },
    quranicExamples: [
      {
        arabic: 'يَا أَيُّهَا النَّاسُ اعْبُدُوا رَبَّكُم',
        transliteration: 'yā ayyuhā n-nāsu ʿbudū rabbakum',
        translation: 'O People! Worship your Lord',
        source: 'quran',
        reference: 'Surah Al-Baqarah 2:21',
      },
      {
        arabic: 'يَا أَيُّهَا الَّذِينَ آمَنُوا اتَّقُوا اللَّه',
        transliteration: 'yā ayyuhā lladhīna āmanū ttaqū Llāh',
        translation: 'O you who believe! Fear Allah',
        source: 'quran',
        reference: 'Various',
      },
      {
        arabic: 'رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الآخِرَةِ حَسَنَة',
        transliteration: 'rabbanā ātinā fī d-dunyā ḥasanatan wa-fī l-ākhirati ḥasanah',
        translation: 'Our Lord, give us good in this world and good in the Hereafter — رَبَّنَا is vocative form (Our Lord, being addressed)',
        source: 'quran',
        reference: 'Surah Al-Baqarah 2:201',
      },
    ],
    exercises: [
      {
        type: 'identify',
        question: "In 'يَا أَيُّهَا الَّذِينَ آمَنُوا', what is the structure of this vocative and who is being addressed?",
        arabicPrompt: 'يَا أَيُّهَا الَّذِينَ آمَنُوا',
        answer: "يَا = the vocative particle. أَيُّهَا = the vocative filler used before nouns with ال (it means 'O' + [the one]). الَّذِينَ آمَنُوا = who believed. Together: 'O you who believed!' — addressing all believers.",
        explanation:
          "When addressing someone with ال, you cannot say يَا المُؤْمِنُون directly. Instead use: يَا أَيُّهَا المُؤْمِنُون or يَا أَيُّهَا الَّذِينَ آمَنُوا. أَيُّهَا acts as a bridge.",
      },
      {
        type: 'translate',
        question: "Translate these vocative phrases (all from du'a and Quran):",
        arabicPrompt: 'يَا رَبِّ — يَا اللَّه — يَا رَحْمَن — يَا غَفَّار — يَا أَيُّهَا النَّبِيّ',
        answer: 'يَا رَبِّ = O my Lord / يَا اللَّه = O Allah / يَا رَحْمَن = O Most Gracious / يَا غَفَّار = O Most Forgiving / يَا أَيُّهَا النَّبِيّ = O Prophet',
        explanation:
          "يَا + Allah's Names is one of the most powerful forms of du'a. يَا اللَّه is the most direct. يَا رَحْمَن calls upon His mercy. يَا غَفَّار calls upon His forgiveness.",
      },
      {
        type: 'complete',
        question: "How would you address 'O Muslims!' and 'O believers!' using the vocative يَا?",
        arabicPrompt: 'يَا + المُسْلِمُون = ? / يَا + المُؤْمِنُون = ?',
        answer: 'يَا أَيُّهَا المُسْلِمُون / يَا أَيُّهَا المُؤْمِنُون',
        explanation:
          "Because المُسْلِمُون and المُؤْمِنُون begin with ال, you cannot use يَا directly. Insert أَيُّهَا as a bridge: يَا أَيُّهَا المُسْلِمُون — 'O Muslims!'",
      },
    ],
    tip: "يَا أَيُّهَا الَّذِينَ آمَنُوا (O you who believe!) appears approximately 89 times in the Quran. The scholars say: whenever you hear this phrase, pay close attention — what follows is a direct instruction from Allah to the believers. The vocative يَا is a signal to listen!",
  },
]
