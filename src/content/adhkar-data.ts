import type { AdhkarCategory, AdhkarTheme } from '@/types'

export interface Dhikr {
  id: string
  category: AdhkarCategory
  // Content-layer browse filter — never tracked/synced. See AdhkarTheme.
  themes?: AdhkarTheme[]
  order: number
  arabic: string
  transliteration: string
  translation: string
  source: { text: string; grading: string }
  repetitions: number
  virtue: string
  // When/where to say it, one line — display-only, shown in DhikrCard's
  // expand panel. Deliberately one field, not several: nothing reads
  // occasion/timing/place separately.
  context?: string
  // Opt-in: this dua gets its own reminder copy instead of the generic
  // category nudge when it's still pending in its window. An object (not a
  // bare boolean) because the reminder needs a short display title/body
  // that nothing else on this interface can supply. Keep this set small —
  // see "Notification fatigue" in plans/feat-zikr-rich-supplications.md.
  keyDua?: { reminderTitle: string; reminderBody: string }
}

// Sayyid al-Istighfar ("the master of seeking forgiveness") — Sahih
// al-Bukhari 6306, narrated by Shaddad ibn Aws. The hadith itself gives two
// distinct recitation windows (day/night) with two distinct conditions, so
// it's two Dhikr entries below sharing this one content object — not a
// single entry needing a multi-category mechanism this app doesn't have.
const sayyidulIstighfar = {
  themes: ['forgiveness'] as AdhkarTheme[],
  arabic:
    'اللَّهُمَّ أَنْتَ رَبِّي لَا إِلَهَ إِلَّا أَنْتَ خَلَقْتَنِي وَأَنَا عَبْدُكَ وَأَنَا عَلَى عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ أَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ أَبُوءُ لَكَ بِنِعْمَتِكَ عَلَيَّ وَأَبُوءُ بِذَنْبِي فَاغْفِرْ لِي فَإِنَّهُ لَا يَغْفِرُ الذُّنُوبَ إِلَّا أَنْتَ',
  transliteration:
    "Allāhumma anta rabbī, lā ilāha illā anta, khalaqtanī wa ana ʿabduka, wa ana ʿalā ʿahdika wa waʿdika mastaṭaʿtu, aʿūdhu bika min sharri mā ṣanaʿtu, abūʾu laka bi-niʿmatika ʿalayya, wa abūʾu bi-dhanbī, faghfir lī fa-innahu lā yaghfiru-dh-dhunūba illā anta.",
  translation:
    'O Allah, You are my Lord, none has the right to be worshipped but You. You created me and I am Your servant, and I abide by Your covenant and promise as best I can. I seek refuge in You from the evil of what I have done. I acknowledge Your favor upon me, and I acknowledge my sin, so forgive me, for none forgives sins except You.',
  source: { text: 'Bukhari 6306', grading: 'Sahih' },
  repetitions: 1,
  virtue:
    'Called "Sayyid al-Istighfar" (the master of seeking forgiveness) by the Prophet ﷺ himself: whoever recites it during the day with certainty of faith and dies that day before evening is among the people of Paradise; whoever recites it at night with certainty and dies before morning is among the people of Paradise.',
}

export const ADHKAR_DATA: Dhikr[] = [
  // ============================================================
  // MORNING ADHKAR (أذكار الصباح)
  // ============================================================
  {
    id: 'morning-sayyidul-istighfar',
    category: 'morning',
    order: 0,
    ...sayyidulIstighfar,
    context: 'Once after Fajr, in the morning.',
    keyDua: {
      reminderTitle: 'Have you said Sayyidul Istighfar this morning?',
      reminderBody: 'The Prophet ﷺ called this the master of seeking forgiveness.',
    },
  },
  {
    id: 'morning-01',
    category: 'morning',
    themes: ['gratitude'],
    order: 1,
    arabic: 'أَصْبَحْنَا وَأَصْبَحَ الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لاَ إِلَـهَ إِلاَّ اللهُ وَحْدَهُ لاَ شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ',
    transliteration: "Asbahnā wa asbahal-mulku lillāh, walhamdu lillāh, lā ilāha illallāhu wahdahu lā sharīka lah, lahul-mulku wa lahul-hamd, wa huwa 'alā kulli shay'in qadīr",
    translation: 'We have entered a new day and with it all dominion belongs to Allah. Praise is to Allah. None has the right to be worshipped but Allah alone, with no partner. To Him belongs the dominion, and to Him is the praise, and He is Able to do all things.',
    source: { text: 'Muslim 2723', grading: 'Sahih' },
    repetitions: 1,
    virtue: 'Starting the day with remembrance of Allah',
  },
  {
    id: 'morning-02',
    category: 'morning',
    themes: ['guidance'],
    order: 2,
    arabic: 'اللَّهُمَّ بِكَ أَصْبَحْنَا، وَبِكَ أَمْسَيْنَا، وَبِكَ نَحْيَا، وَبِكَ نَمُوتُ وَإِلَيْكَ النُّشُورُ',
    transliteration: 'Allāhumma bika aṣbaḥnā, wa bika amsaynā, wa bika naḥyā, wa bika namūtu wa ilaykan-nushūr',
    translation: 'O Allah, by You we enter the morning, and by You we enter the evening, by You we live and by You we die, and to You is the resurrection.',
    source: { text: 'At-Tirmidhi 3391', grading: 'Sahih' },
    repetitions: 1,
    virtue: 'Acknowledging Allah as the source of life and death',
  },
  {
    id: 'morning-03',
    category: 'morning',
    themes: ['forgiveness'],
    order: 3,
    arabic: 'سُبْحَانَ اللهِ وَبِحَمْدِهِ',
    transliteration: 'Subḥānallāhi wa biḥamdih',
    translation: 'Glory is to Allah and praise is to Him.',
    source: { text: 'Muslim 2692', grading: 'Sahih' },
    repetitions: 100,
    virtue: 'Sins forgiven even if they are like the foam of the sea',
  },
  {
    id: 'morning-04',
    category: 'morning',
    themes: ['guidance'],
    order: 4,
    arabic: 'لاَ إِلَـهَ إِلاَّ اللهُ وَحْدَهُ لاَ شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ',
    transliteration: 'Lā ilāha illallāhu waḥdahu lā sharīka lah, lahul-mulku wa lahul-ḥamd, wa huwa ʿalā kulli shayʾin qadīr',
    translation: 'None has the right to be worshipped but Allah alone, with no partner. To Him belongs the dominion, and to Him is the praise, and He is Able to do all things.',
    source: { text: 'Al-Bukhari 3293, Muslim 2691', grading: 'Sahih' },
    repetitions: 10,
    virtue: 'Equal to freeing four slaves from the children of Ismail',
  },
  {
    id: 'morning-05',
    category: 'morning',
    themes: ['forgiveness', 'protection', 'provision'],
    order: 5,
    arabic: 'اللَّهُمَّ إِنِّي أَسْأَلُكَ الْعَافِيَةَ فِي الدُّنْيَا وَالآخِرَةِ، اللَّهُمَّ إِنِّي أَسْأَلُكَ الْعَفْوَ وَالْعَافِيَةَ فِي دِينِي وَدُنْيَايَ وَأَهْلِي وَمَالِي',
    transliteration: "Allāhumma innī as'alukal-'āfiyata fid-dunyā wal-ākhirah. Allāhumma innī as'alukal-'afwa wal-'āfiyata fī dīnī wa dunyāya wa ahlī wa mālī",
    translation: "O Allah, I ask You for well-being in this world and the next. O Allah, I ask You for forgiveness and well-being in my religion, my worldly affairs, my family and my wealth.",
    source: { text: 'Abu Dawud 5074', grading: 'Sahih' },
    repetitions: 1,
    virtue: 'Comprehensive protection for all aspects of life',
  },
  {
    id: 'morning-06',
    category: 'morning',
    themes: ['protection'],
    order: 6,
    arabic: 'بِسْمِ اللَّهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ وَهُوَ السَّمِيعُ الْعَلِيمُ',
    transliteration: "Bismillāhilladhī lā yaḍurru ma'asmihi shay'un fil-arḍi wa lā fis-samā'i wa huwas-samī'ul-'alīm",
    translation: 'In the Name of Allah, with Whose Name nothing on earth or in heaven can cause harm, and He is the All-Hearing, the All-Knowing.',
    source: { text: 'At-Tirmidhi 3388', grading: 'Sahih' },
    repetitions: 3,
    virtue: 'Nothing will harm you that day',
  },

  // ============================================================
  // EVENING ADHKAR (أذكار المساء)
  // ============================================================
  {
    id: 'evening-sayyidul-istighfar',
    category: 'evening',
    order: 0,
    ...sayyidulIstighfar,
    context: 'Once after Asr, in the evening.',
    keyDua: {
      reminderTitle: 'Have you said Sayyidul Istighfar this evening?',
      reminderBody: 'The Prophet ﷺ called this the master of seeking forgiveness.',
    },
  },
  {
    id: 'evening-01',
    category: 'evening',
    themes: ['gratitude'],
    order: 1,
    arabic: 'أَمْسَيْنَا وَأَمْسَى الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لاَ إِلَـهَ إِلاَّ اللهُ وَحْدَهُ لاَ شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ',
    transliteration: "Amsaynā wa amsal-mulku lillāh, walḥamdu lillāh, lā ilāha illallāhu waḥdahu lā sharīka lah, lahul-mulku wa lahul-ḥamd, wa huwa 'alā kulli shay'in qadīr",
    translation: 'We have ended another day and with it all dominion belongs to Allah. Praise is to Allah. None has the right to be worshipped but Allah alone, with no partner.',
    source: { text: 'Muslim 2723', grading: 'Sahih' },
    repetitions: 1,
    virtue: 'Ending the day with remembrance of Allah',
  },
  {
    id: 'evening-02',
    category: 'evening',
    themes: ['guidance'],
    order: 2,
    arabic: 'اللَّهُمَّ بِكَ أَمْسَيْنَا، وَبِكَ أَصْبَحْنَا، وَبِكَ نَحْيَا، وَبِكَ نَمُوتُ وَإِلَيْكَ الْمَصِيرُ',
    transliteration: 'Allāhumma bika amsaynā, wa bika aṣbaḥnā, wa bika naḥyā, wa bika namūtu wa ilaykal-maṣīr',
    translation: 'O Allah, by You we enter the evening, and by You we enter the morning, by You we live and by You we die, and to You is the final return.',
    source: { text: 'At-Tirmidhi 3391', grading: 'Sahih' },
    repetitions: 1,
    virtue: 'Placing trust in Allah at the end of the day',
  },
  {
    id: 'evening-03',
    category: 'evening',
    themes: ['protection'],
    order: 3,
    arabic: 'أَعُوذُ بِكَلِمَاتِ اللهِ التَّامَّاتِ مِنْ شَرِّ مَا خَلَقَ',
    transliteration: "A'ūdhu bikalimātillāhit-tāmmāti min sharri mā khalaq",
    translation: 'I seek refuge in the Perfect Words of Allah from the evil of what He has created.',
    source: { text: 'Muslim 2708', grading: 'Sahih' },
    repetitions: 3,
    virtue: 'Protection from harm during the night',
  },
  {
    id: 'evening-04',
    category: 'evening',
    themes: ['forgiveness'],
    order: 4,
    arabic: 'سُبْحَانَ اللهِ وَبِحَمْدِهِ',
    transliteration: 'Subḥānallāhi wa biḥamdih',
    translation: 'Glory is to Allah and praise is to Him.',
    source: { text: 'Muslim 2692', grading: 'Sahih' },
    repetitions: 100,
    virtue: 'Sins forgiven even if they are like the foam of the sea',
  },
  {
    id: 'evening-05',
    category: 'evening',
    themes: ['protection'],
    order: 5,
    arabic: 'بِسْمِ اللَّهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ وَهُوَ السَّمِيعُ الْعَلِيمُ',
    transliteration: "Bismillāhilladhī lā yaḍurru ma'asmihi shay'un fil-arḍi wa lā fis-samā'i wa huwas-samī'ul-'alīm",
    translation: 'In the Name of Allah, with Whose Name nothing on earth or in heaven can cause harm, and He is the All-Hearing, the All-Knowing.',
    source: { text: 'At-Tirmidhi 3388', grading: 'Sahih' },
    repetitions: 3,
    virtue: 'Nothing will harm you that night',
  },

  // ============================================================
  // AFTER PRAYER ADHKAR (أذكار بعد الصلاة)
  // ============================================================
  {
    id: 'after_prayer-01',
    category: 'after_prayer',
    themes: ['forgiveness'],
    order: 1,
    arabic: 'أَسْتَغْفِرُ اللَّهَ',
    transliteration: 'Astaghfirullāh',
    translation: 'I seek the forgiveness of Allah.',
    source: { text: 'Muslim 591', grading: 'Sahih' },
    repetitions: 3,
    virtue: 'Seeking forgiveness immediately after prayer',
  },
  {
    id: 'after_prayer-02',
    category: 'after_prayer',
    themes: ['guidance'],
    order: 2,
    arabic: 'اللَّهُمَّ أَنْتَ السَّلاَمُ، وَمِنْكَ السَّلاَمُ، تَبَارَكْتَ يَا ذَا الْجَلاَلِ وَالإِكْرَامِ',
    transliteration: "Allāhumma antas-salām, wa minkas-salām, tabārakta yā dhal-jalāli wal-ikrām",
    translation: 'O Allah, You are Peace and from You comes peace. Blessed are You, O Owner of Majesty and Honour.',
    source: { text: 'Muslim 591', grading: 'Sahih' },
    repetitions: 1,
    virtue: 'The Prophet would say this before turning to face the people',
  },
  {
    id: 'after_prayer-03',
    category: 'after_prayer',
    themes: ['gratitude'],
    order: 3,
    arabic: 'سُبْحَانَ اللهِ',
    transliteration: 'Subḥānallāh',
    translation: 'Glory is to Allah.',
    source: { text: 'Muslim 595', grading: 'Sahih' },
    repetitions: 33,
    virtue: 'Part of the tasbih after prayer',
  },
  {
    id: 'after_prayer-04',
    category: 'after_prayer',
    themes: ['gratitude'],
    order: 4,
    arabic: 'الْحَمْدُ لِلَّهِ',
    transliteration: 'Alḥamdulillāh',
    translation: 'Praise is to Allah.',
    source: { text: 'Muslim 595', grading: 'Sahih' },
    repetitions: 33,
    virtue: 'Part of the tasbih after prayer',
  },
  {
    id: 'after_prayer-05',
    category: 'after_prayer',
    themes: ['gratitude'],
    order: 5,
    arabic: 'اللهُ أَكْبَرُ',
    transliteration: 'Allāhu Akbar',
    translation: 'Allah is the Greatest.',
    source: { text: 'Muslim 595', grading: 'Sahih' },
    repetitions: 33,
    virtue: 'Part of the tasbih after prayer',
  },
  {
    id: 'after_prayer-06',
    category: 'after_prayer',
    themes: ['guidance'],
    order: 6,
    arabic: 'لاَ إِلَـهَ إِلاَّ اللهُ وَحْدَهُ لاَ شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ',
    transliteration: "Lā ilāha illallāhu waḥdahu lā sharīka lah, lahul-mulku wa lahul-ḥamd, wa huwa 'alā kulli shay'in qadīr",
    translation: 'None has the right to be worshipped but Allah alone, with no partner. To Him belongs the dominion, and to Him is the praise, and He is Able to do all things.',
    source: { text: 'Muslim 593', grading: 'Sahih' },
    repetitions: 1,
    virtue: 'Said after completing the tasbih to reach 100',
  },

  // ============================================================
  // BEFORE SLEEP ADHKAR (أذكار النوم)
  // ============================================================
  {
    id: 'before_sleep-01',
    category: 'before_sleep',
    themes: ['guidance'],
    order: 1,
    arabic: 'بِاسْمِكَ اللَّهُمَّ أَمُوتُ وَأَحْيَا',
    transliteration: 'Bismikallāhumma amūtu wa aḥyā',
    translation: 'In Your Name, O Allah, I die and I live.',
    source: { text: 'Al-Bukhari 6324', grading: 'Sahih' },
    repetitions: 1,
    virtue: 'The Prophet would say this when going to bed',
  },
  {
    id: 'before_sleep-02',
    category: 'before_sleep',
    themes: ['gratitude'],
    order: 2,
    arabic: 'سُبْحَانَ اللهِ',
    transliteration: 'Subḥānallāh',
    translation: 'Glory is to Allah.',
    source: { text: 'Al-Bukhari 5362, Muslim 2727', grading: 'Sahih' },
    repetitions: 33,
    virtue: 'The Prophet advised Ali and Fatimah to say this before sleep',
  },
  {
    id: 'before_sleep-03',
    category: 'before_sleep',
    themes: ['gratitude'],
    order: 3,
    arabic: 'الْحَمْدُ لِلَّهِ',
    transliteration: 'Alḥamdulillāh',
    translation: 'Praise is to Allah.',
    source: { text: 'Al-Bukhari 5362, Muslim 2727', grading: 'Sahih' },
    repetitions: 33,
    virtue: 'Better than having a servant to help you',
  },
  {
    id: 'before_sleep-04',
    category: 'before_sleep',
    themes: ['gratitude'],
    order: 4,
    arabic: 'اللهُ أَكْبَرُ',
    transliteration: 'Allāhu Akbar',
    translation: 'Allah is the Greatest.',
    source: { text: 'Al-Bukhari 5362, Muslim 2727', grading: 'Sahih' },
    repetitions: 34,
    virtue: 'Complete the count of 100 with this',
  },
  {
    id: 'before_sleep-05',
    category: 'before_sleep',
    themes: ['protection'],
    order: 5,
    arabic: 'اللَّهُمَّ قِنِي عَذَابَكَ يَوْمَ تَبْعَثُ عِبَادَكَ',
    transliteration: "Allāhumma qinī 'adhābaka yawma tab'athu 'ibādak",
    translation: "O Allah, save me from Your punishment on the Day when You resurrect Your servants.",
    source: { text: 'Abu Dawud 5045', grading: 'Sahih' },
    repetitions: 1,
    virtue: 'Protection from punishment on the Day of Judgment',
  },

  // ============================================================
  // ANXIETY & STRESS ADHKAR (أذكار القلق والتوتر)
  // ============================================================
  {
    id: 'anxiety-01',
    category: 'anxiety',
    themes: ['protection', 'health'],
    order: 1,
    arabic: 'لاَ إِلَهَ إِلاَّ اللهُ الْعَظِيمُ الْحَلِيمُ، لاَ إِلَهَ إِلاَّ اللهُ رَبُّ الْعَرْشِ الْعَظِيمِ، لاَ إِلَهَ إِلاَّ اللهُ رَبُّ السَّمَوَاتِ وَرَبُّ الأَرْضِ وَرَبُّ الْعَرْشِ الْكَرِيمِ',
    transliteration: "Lā ilāha illallāhul-'aẓīmul-ḥalīm. Lā ilāha illallāhu rabbul-'arshil-'aẓīm. Lā ilāha illallāhu rabbus-samāwāti wa rabbul-arḍi wa rabbul-'arshil-karīm",
    translation: 'There is no deity but Allah, the Magnificent, the Tolerant. There is no deity but Allah, Lord of the Magnificent Throne. There is no deity but Allah, Lord of the heavens, Lord of the earth, and Lord of the Noble Throne.',
    source: { text: 'Al-Bukhari 6346, Muslim 2730', grading: 'Sahih' },
    repetitions: 1,
    virtue: "The Prophet's supplication in times of distress",
  },
  {
    id: 'anxiety-02',
    category: 'anxiety',
    themes: ['protection', 'guidance'],
    order: 2,
    arabic: 'اللَّهُمَّ رَحْمَتَكَ أَرْجُو فَلاَ تَكِلْنِي إِلَى نَفْسِي طَرْفَةَ عَيْنٍ، وَأَصْلِحْ لِي شَأْنِي كُلَّهُ، لاَ إِلَهَ إِلاَّ أَنْتَ',
    transliteration: "Allāhumma raḥmataka arjū, falā takilnī ilā nafsī ṭarfata 'ayn, wa aṣliḥ lī sha'nī kullah, lā ilāha illā ant",
    translation: 'O Allah, it is Your mercy that I hope for, so do not leave me in charge of my affairs even for the blink of an eye, and rectify all of my affairs. There is no deity but You.',
    source: { text: 'Abu Dawud 5090', grading: 'Hasan' },
    repetitions: 1,
    virtue: 'Asking Allah to handle your affairs when overwhelmed',
  },
  {
    id: 'anxiety-03',
    category: 'anxiety',
    themes: ['protection', 'forgiveness'],
    order: 3,
    arabic: 'لاَ إِلَهَ إِلاَّ أَنْتَ سُبْحَانَكَ إِنِّي كُنْتُ مِنَ الظَّالِمِينَ',
    transliteration: 'Lā ilāha illā anta subḥānaka innī kuntu minaẓ-ẓālimīn',
    translation: 'There is no deity but You. Glory is to You. Indeed, I have been of the wrongdoers.',
    source: { text: "Al-Anbiya' 21:87, At-Tirmidhi 3505", grading: 'Sahih' },
    repetitions: 1,
    virtue: "The supplication of Prophet Yunus — no Muslim makes this du'a for anything except that Allah answers it",
  },
  {
    id: 'anxiety-04',
    category: 'anxiety',
    themes: ['protection'],
    order: 4,
    arabic: 'حَسْبُنَا اللهُ وَنِعْمَ الْوَكِيلُ',
    transliteration: "Ḥasbunallāhu wa ni'mal-wakīl",
    translation: 'Allah is sufficient for us and He is the best Disposer of affairs.',
    source: { text: 'Al-Bukhari 4563', grading: 'Sahih' },
    repetitions: 7,
    virtue: 'Said by Ibrahim when thrown into the fire, and by the Prophet when told of the enemy gathering',
  },
  {
    id: 'anxiety-05',
    category: 'anxiety',
    themes: ['protection', 'health'],
    order: 5,
    arabic: 'اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْهَمِّ وَالْحَزَنِ، وَأَعُوذُ بِكَ مِنَ الْعَجْزِ وَالْكَسَلِ، وَأَعُوذُ بِكَ مِنَ الْجُبْنِ وَالْبُخْلِ، وَأَعُوذُ بِكَ مِن غَلَبَةِ الدَّيْنِ وَقَهْرِ الرِّجَالِ',
    transliteration: "Allāhumma innī a'ūdhu bika minal-hammi wal-ḥazan, wa a'ūdhu bika minal-'ajzi wal-kasal, wa a'ūdhu bika minal-jubni wal-bukhl, wa a'ūdhu bika min ghalabatid-dayni wa qahrir-rijāl",
    translation: "O Allah, I seek refuge in You from worry and grief, from weakness and laziness, from cowardice and miserliness, from being overcome by debt and overpowered by men.",
    source: { text: 'Al-Bukhari 6369', grading: 'Sahih' },
    repetitions: 1,
    virtue: 'Comprehensive protection against anxiety, weakness, and oppression',
  },

  // ============================================================
  // EATING ADHKAR — SUHOOR & IFTAR (أذكار الطعام)
  // ============================================================
  {
    id: 'eating-01',
    category: 'eating',
    themes: ['provision'],
    order: 1,
    arabic: 'بِسْمِ اللهِ',
    transliteration: 'Bismillāh',
    translation: 'In the name of Allah.',
    source: { text: 'Abu Dawud 3767', grading: 'Sahih' },
    repetitions: 1,
    virtue: 'Said before eating — the Prophet ﷺ taught this to a young boy eating with his left hand',
  },
  {
    id: 'eating-02',
    category: 'eating',
    themes: ['provision'],
    order: 2,
    arabic: 'اللَّهُمَّ بَارِكْ لَنَا فِيهِ وَأَطْعِمْنَا خَيْرًا مِنْهُ',
    transliteration: "Allāhumma bārik lanā fīhi wa aṭ'imnā khayran minh",
    translation: 'O Allah, bless it for us and feed us with something better than it.',
    source: { text: 'At-Tirmidhi 3455', grading: 'Hasan' },
    repetitions: 1,
    virtue: 'Said when given milk to drink',
  },
  {
    id: 'eating-03',
    category: 'eating',
    themes: ['provision'],
    order: 3,
    arabic: 'اللَّهُمَّ لَكَ صُمْتُ وَعَلَى رِزْقِكَ أَفْطَرْتُ',
    transliteration: 'Allāhumma laka ṣumtu wa ʿalā rizqika afṭart',
    translation: 'O Allah, for You I fasted and upon Your provision I break my fast.',
    source: { text: 'Abu Dawud 2358', grading: 'Mursal — widely acted upon' },
    repetitions: 1,
    virtue: 'The iftar du\'a — said when breaking the fast at the moment of iftar',
  },
  {
    id: 'eating-04',
    category: 'eating',
    themes: ['provision', 'gratitude'],
    order: 4,
    arabic: 'ذَهَبَ الظَّمَأُ وَابْتَلَّتِ الْعُرُوقُ وَثَبَتَ الأَجْرُ إِنْ شَاءَ اللَّهُ',
    transliteration: "Dhahaba aẓ-ẓama'u wabtallatil-'urūqu wa thabatal-ajru in shā'allāh",
    translation: 'The thirst has gone, the veins are moistened, and the reward is confirmed, if Allah wills.',
    source: { text: 'Abu Dawud 2357', grading: 'Hasan' },
    repetitions: 1,
    virtue: 'Said by the Prophet ﷺ after breaking his fast',
  },
  {
    id: 'eating-05',
    category: 'eating',
    themes: ['gratitude', 'provision'],
    order: 5,
    arabic: 'الْحَمْدُ لِلَّهِ الَّذِي أَطْعَمَنِي هَذَا وَرَزَقَنِيهِ مِنْ غَيْرِ حَوْلٍ مِنِّي وَلاَ قُوَّةٍ',
    transliteration: "Alḥamdulillāhilladhī aṭ'amanī hādhā wa razaqanīhi min ghayri ḥawlin minnī wa lā quwwah",
    translation: 'Praise is to Allah Who has given me this food and provided it for me without any strength or power on my part.',
    source: { text: 'At-Tirmidhi 3458', grading: 'Hasan' },
    repetitions: 1,
    virtue: 'His past sins are forgiven when he says this after eating',
  },

  // ============================================================
  // HOME ADHKAR — LEAVING & ENTERING (أذكار البيت)
  // ============================================================
  {
    id: 'home-01',
    category: 'home',
    themes: ['protection'],
    order: 1,
    arabic: 'بِسْمِ اللهِ تَوَكَّلْتُ عَلَى اللهِ، وَلاَ حَوْلَ وَلاَ قُوَّةَ إِلاَّ بِاللهِ',
    transliteration: 'Bismillāhi tawakkaltu ʿalallāh, wa lā ḥawla wa lā quwwata illā billāh',
    translation: 'In the name of Allah, I place my trust in Allah, and there is no might nor power except with Allah.',
    source: { text: 'Abu Dawud 5095', grading: 'Sahih' },
    repetitions: 1,
    virtue: 'Said when leaving the house — it is said to him: you are guided, defended, and protected, and the devil stays away',
  },
  {
    id: 'home-02',
    category: 'home',
    themes: ['protection', 'guidance'],
    order: 2,
    arabic: 'اللَّهُمَّ إِنِّي أَعُوذُ بِكَ أَنْ أَضِلَّ أَوْ أُضَلَّ، أَوْ أَزِلَّ أَوْ أُزَلَّ، أَوْ أَظْلِمَ أَوْ أُظْلَمَ، أَوْ أَجْهَلَ أَوْ يُجْهَلَ عَلَيَّ',
    transliteration: "Allāhumma innī a'ūdhu bika an aḍilla aw uḍall, aw azilla aw uzall, aw aẓlima aw uẓlam, aw ajhala aw yujhala 'alayy",
    translation: 'O Allah, I seek refuge in You lest I stray or be led astray, or slip or be caused to slip, or oppress or be oppressed, or behave ignorantly or be treated ignorantly.',
    source: { text: 'Abu Dawud 5094', grading: 'Sahih' },
    repetitions: 1,
    virtue: 'Said when leaving the house — comprehensive protection from harm and wrongdoing',
  },
  {
    id: 'home-03',
    category: 'home',
    themes: ['protection'],
    order: 3,
    arabic: 'بِسْمِ اللهِ وَلَجْنَا، وَبِسْمِ اللهِ خَرَجْنَا، وَعَلَى اللهِ رَبِّنَا تَوَكَّلْنَا',
    transliteration: 'Bismillāhi walajna, wa bismillāhi kharajnā, wa ʿalallāhi rabbinā tawakkalnā',
    translation: 'In the name of Allah we enter, in the name of Allah we leave, and upon Allah our Lord we place our trust.',
    source: { text: 'Abu Dawud 5096', grading: 'Hasan' },
    repetitions: 1,
    virtue: 'Said when entering the home — then greet your family with salam',
  },
  {
    id: 'home-04',
    category: 'home',
    themes: ['protection', 'guidance'],
    order: 4,
    arabic: 'اللَّهُمَّ إِنِّي أَسْأَلُكَ خَيْرَ الْمَوْلَجِ وَخَيْرَ الْمَخْرَجِ، بِسْمِ اللهِ وَلَجْنَا وَبِسْمِ اللهِ خَرَجْنَا وَعَلَى اللهِ رَبِّنَا تَوَكَّلْنَا',
    transliteration: "Allāhumma innī as'aluka khayral-mawlaji wa khayral-makhraji, bismillāhi walajna wa bismillāhi kharajnā wa 'alallāhi rabbinā tawakkalnā",
    translation: 'O Allah, I ask You for the best entry and the best exit. In the name of Allah we enter and in the name of Allah we leave, and upon Allah our Lord we place our trust.',
    source: { text: 'Abu Dawud 5096', grading: 'Hasan' },
    repetitions: 1,
    virtue: 'Greeting said upon entering the home',
  },

  // ============================================================
  // DU'AS FROM THE QURAN (أدعية من القرآن الكريم)
  // ============================================================
  {
    id: 'quran_dua-01',
    category: 'quran_dua',
    themes: ['protection', 'provision'],
    order: 1,
    arabic: 'رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ',
    transliteration: "Rabbanā ātinā fid-dunyā ḥasanatan wa fil-ākhirati ḥasanatan wa qinā 'adhābannār",
    translation: 'Our Lord, give us good in this world and good in the Hereafter, and protect us from the punishment of the Fire.',
    source: { text: 'Al-Baqarah 2:201', grading: 'Quran' },
    repetitions: 1,
    virtue: 'The most comprehensive du\'a — the Prophet ﷺ made this du\'a more than any other',
  },
  {
    id: 'quran_dua-02',
    category: 'quran_dua',
    themes: ['guidance'],
    order: 2,
    arabic: 'رَبَّنَا لَا تُزِغْ قُلُوبَنَا بَعْدَ إِذْ هَدَيْتَنَا وَهَبْ لَنَا مِن لَّدُنكَ رَحْمَةً إِنَّكَ أَنتَ الْوَهَّابُ',
    transliteration: 'Rabbanā lā tuzigh qulūbanā baʿda idh hadaytanā wa hab lanā min ladunka raḥmah, innaka antal-wahhāb',
    translation: 'Our Lord, do not let our hearts deviate after You have guided us. Grant us mercy from Your presence. You are the Giver of all things.',
    source: { text: 'Aal Imran 3:8', grading: 'Quran' },
    repetitions: 1,
    virtue: 'The du\'a of those firmly grounded in knowledge — asking Allah to keep the heart steadfast',
  },
  {
    id: 'quran_dua-03',
    category: 'quran_dua',
    themes: ['guidance'],
    order: 3,
    arabic: 'رَبِّ اشْرَحْ لِي صَدْرِي وَيَسِّرْ لِي أَمْرِي وَاحْلُلْ عُقْدَةً مِّن لِّسَانِي يَفْقَهُوا قَوْلِي',
    transliteration: "Rabbish-raḥ lī ṣadrī, wa yassir lī amrī, waḥlul 'uqdatan min lisānī yafqahū qawlī",
    translation: 'My Lord, expand my chest, ease my task for me, and remove the impediment from my speech so that they may understand what I say.',
    source: { text: 'Ta-Ha 20:25–28', grading: 'Quran' },
    repetitions: 1,
    virtue: 'The du\'a of Prophet Musa before facing Pharaoh — for clarity, ease, and eloquence',
  },
  {
    id: 'quran_dua-04',
    category: 'quran_dua',
    themes: ['provision'],
    order: 4,
    arabic: 'رَبِّ إِنِّي لِمَا أَنزَلْتَ إِلَيَّ مِنْ خَيْرٍ فَقِيرٌ',
    transliteration: "Rabbi innī limā anzalta ilayya min khayrin faqīr",
    translation: 'My Lord, I am in absolute need of the good You send me.',
    source: { text: 'Al-Qasas 28:24', grading: 'Quran' },
    repetitions: 1,
    virtue: 'The du\'a of Prophet Musa after helping the two women at the well — said in complete humility',
  },
  {
    id: 'quran_dua-05',
    category: 'quran_dua',
    themes: ['guidance'],
    order: 5,
    arabic: 'رَبَّنَا تَقَبَّلْ مِنَّا إِنَّكَ أَنتَ السَّمِيعُ الْعَلِيمُ',
    transliteration: "Rabbanā taqabbal minnā innaka antas-samī'ul-'alīm",
    translation: 'Our Lord, accept this from us. You are the All-Hearing, the All-Knowing.',
    source: { text: 'Al-Baqarah 2:127', grading: 'Quran' },
    repetitions: 1,
    virtue: 'The du\'a of Ibrahim and Ismail as they raised the foundations of the Ka\'bah',
  },
  {
    id: 'quran_dua-06',
    category: 'quran_dua',
    themes: ['gratitude'],
    order: 6,
    arabic: 'رَبِّ أَوْزِعْنِي أَنْ أَشْكُرَ نِعْمَتَكَ الَّتِي أَنْعَمْتَ عَلَيَّ وَعَلَىٰ وَالِدَيَّ وَأَنْ أَعْمَلَ صَالِحًا تَرْضَاهُ وَأَدْخِلْنِي بِرَحْمَتِكَ فِي عِبَادِكَ الصَّالِحِينَ',
    transliteration: "Rabbi awziʿnī an ashkura niʿmatakallatī anʿamta ʿalayya wa ʿalā wālidayya wa an aʿmala ṣāliḥan tarḍāhu wa adkhilnī biraḥmatika fī ʿibādikaṣ-ṣāliḥīn",
    translation: 'My Lord, enable me to be grateful for Your favour which You have bestowed upon me and upon my parents, and to do good deeds that please You, and admit me by Your mercy among Your righteous servants.',
    source: { text: 'An-Naml 27:19', grading: 'Quran' },
    repetitions: 1,
    virtue: 'The du\'a of Prophet Sulayman — for gratitude, righteous deeds, and entering among the righteous',
  },
  {
    id: 'quran_dua-07',
    category: 'quran_dua',
    themes: ['forgiveness'],
    order: 7,
    arabic: 'رَبَّنَا اغْفِرْ لَنَا وَلِإِخْوَانِنَا الَّذِينَ سَبَقُونَا بِالْإِيمَانِ وَلَا تَجْعَلْ فِي قُلُوبِنَا غِلًّا لِّلَّذِينَ آمَنُوا رَبَّنَا إِنَّكَ رَءُوفٌ رَّحِيمٌ',
    transliteration: "Rabbanāghfir lanā wa li-ikhwāninālladhīna sabaqūnā bil-īmāni wa lā tajʿal fī qulūbinā ghillan lilladhīna āmanū rabbanā innaka raʾūfun raḥīm",
    translation: 'Our Lord, forgive us and our brothers who preceded us in faith, and do not put in our hearts any resentment toward those who have believed. Our Lord, You are Kind and Merciful.',
    source: { text: 'Al-Hashr 59:10', grading: 'Quran' },
    repetitions: 1,
    virtue: 'For forgiveness for yourself, your parents, and all the believers — removing any ill-feeling from the heart',
  },
]

export function getAdhkarByCategory(category: AdhkarCategory): Dhikr[] {
  return ADHKAR_DATA.filter((d) => d.category === category).sort((a, b) => a.order - b.order)
}

/** The first (by `order`) keyDua entry in this category still below its
 *  repetitions target, or null if none/all done. Mirrored by hand in
 *  supabase/functions/send-reminder-push/index.ts's findPendingKeyDuaReminder
 *  — see the shared fixture in src/lib/__tests__/key-dua-fixture.ts. */
export function findPendingKeyDua(
  category: AdhkarCategory,
  counts: Record<string, number>,
): { reminderTitle: string; reminderBody: string } | null {
  const pending = getAdhkarByCategory(category).find(
    (dhikr) => dhikr.keyDua && (counts[dhikr.id] ?? 0) < dhikr.repetitions,
  )
  return pending?.keyDua ?? null
}

// Read-only browse filter across categories — see AdhkarTheme.
export function getAdhkarByTheme(theme: AdhkarTheme): Dhikr[] {
  return ADHKAR_DATA.filter((d) => d.themes?.includes(theme))
}

export const CATEGORIES: { id: AdhkarCategory; label: string; labelAr: string; icon: string }[] = [
  { id: 'morning', label: 'Morning', labelAr: 'أذكار الصباح', icon: '🌅' },
  { id: 'evening', label: 'Evening', labelAr: 'أذكار المساء', icon: '🌙' },
  { id: 'after_prayer', label: 'After Prayer', labelAr: 'أذكار بعد الصلاة', icon: '🕌' },
  { id: 'before_sleep', label: 'Before Sleep', labelAr: 'أذكار النوم', icon: '😴' },
  { id: 'eating', label: 'Eating & Iftar', labelAr: 'أذكار الطعام والإفطار', icon: '🍽️' },
  { id: 'home', label: 'Home & Travel', labelAr: 'أذكار البيت والسفر', icon: '🏡' },
  { id: 'quran_dua', label: "Du'as from the Quran", labelAr: 'أدعية من القرآن الكريم', icon: '📖' },
  { id: 'anxiety', label: 'Anxiety & Stress', labelAr: 'أذكار القلق والتوتر', icon: '🤲' },
]

export const THEMES: { id: AdhkarTheme; label: string }[] = [
  { id: 'forgiveness', label: 'Forgiveness' },
  { id: 'gratitude', label: 'Gratitude' },
  { id: 'protection', label: 'Protection' },
  { id: 'provision', label: 'Provision' },
  { id: 'health', label: 'Health' },
  { id: 'guidance', label: 'Guidance' },
]
