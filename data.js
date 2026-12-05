const ARABIC_LETTERS = [
  { char: 'أ', name: 'ألف', word: 'أسد', emoji: '🦁' },
  { char: 'ب', name: 'باء', word: 'بطة', emoji: '🦆' },
  { char: 'ت', name: 'تاء', word: 'تفاحة', emoji: '🍎' },
  { char: 'ث', name: 'ثاء', word: 'ثعلب', emoji: '🦊' },
  { char: 'ج', name: 'جيم', word: 'جمل', emoji: '🐪' },
  { char: 'ح', name: 'حاء', word: 'حصان', emoji: '🐴' },
  { char: 'خ', name: 'خاء', word: 'خروف', emoji: '🐑' },
  { char: 'د', name: 'دال', word: 'دب', emoji: '🐻' },
  { char: 'ذ', name: 'ذال', word: 'ذرة', emoji: '🌽' },
  { char: 'ر', name: 'راء', word: 'رمان', emoji: '🫐' },
  { char: 'ز', name: 'زاي', word: 'زرافة', emoji: '🦒' },
  { char: 'س', name: 'سين', word: 'سمكة', emoji: '🐟' },
  { char: 'ش', name: 'شين', word: 'شمس', emoji: '☀️' },
  { char: 'ص', name: 'صاد', word: 'صاروخ', emoji: '🚀' },
  { char: 'ض', name: 'ضاد', word: 'ضفدع', emoji: '🐸' },
  { char: 'ط', name: 'طاء', word: 'طائرة', emoji: '✈️' },
  { char: 'ظ', name: 'ظاء', word: 'ظرف', emoji: '✉️' },
  { char: 'ع', name: 'عين', word: 'عنب', emoji: '🍇' },
  { char: 'غ', name: 'غين', word: 'غزالة', emoji: '🦌' },
  { char: 'ف', name: 'فاء', word: 'فيل', emoji: '🐘' },
  { char: 'ق', name: 'قاف', word: 'قمر', emoji: '🌙' },
  { char: 'ك', name: 'كاف', word: 'كلب', emoji: '🐶' },
  { char: 'ل', name: 'لام', word: 'ليمون', emoji: '🍋' },
  { char: 'م', name: 'ميم', word: 'موز', emoji: '🍌' },
  { char: 'ن', name: 'نون', word: 'نحلة', emoji: '🐝' },
  { char: 'هـ', name: 'هاء', word: 'هدية', emoji: '🎁' },
  { char: 'و', name: 'واو', word: 'وردة', emoji: '🌹' },
  { char: 'ي', name: 'ياء', word: 'يد', emoji: '✋' }
];

// مقاطع من حرفين
const ARABIC_SYLLABLES = [
  { char: 'با', name: 'با', word: 'باب', emoji: '🚪' },
  { char: 'تا', name: 'تا', word: 'تاج', emoji: '👑' },
  { char: 'ما', name: 'ما', word: 'ماء', emoji: '💧' },
  { char: 'لا', name: 'لا', word: 'لالا', emoji: '🎵' },
  { char: 'في', name: 'في', word: 'فيل', emoji: '🐘' },
  { char: 'أب', name: 'أب', word: 'أب', emoji: '👨' },
  { char: 'أم', name: 'أم', word: 'أم', emoji: '👩' },
  { char: 'يد', name: 'يد', word: 'يد', emoji: '✋' }
];

// كلمات ثلاثية بسيطة
const ARABIC_3LETTER_WORDS = [
  { char: 'أسد', name: 'أسد', letters: ['أ', 'س', 'د'], emoji: '🦁' },
  { char: 'بطة', name: 'بطة', letters: ['ب', 'ط', 'ة'], emoji: '🦆' },
  { char: 'جمل', name: 'جمل', letters: ['ج', 'م', 'ل'], emoji: '🐪' },
  { char: 'شمس', name: 'شمس', letters: ['ش', 'م', 'س'], emoji: '☀️' },
  { char: 'قمر', name: 'قمر', letters: ['ق', 'م', 'ر'], emoji: '🌙' },
  { char: 'كلب', name: 'كلب', letters: ['ك', 'ل', 'ب'], emoji: '🐶' },
  { char: 'موز', name: 'موز', letters: ['م', 'و', 'ز'], emoji: '🍌' },
  { char: 'ورد', name: 'ورد', letters: ['و', 'ر', 'د'], emoji: '🌹' },
  { char: 'فيل', name: 'فيل', letters: ['ف', 'ي', 'ل'], emoji: '🐘' },
  { char: 'بيت', name: 'بيت', letters: ['ب', 'ي', 'ت'], emoji: '🏠' }
];

// كلمات أكبر للتكوين والكتابة
const ARABIC_FULL_WORDS = [
  { word: 'أسد', letters: ['أ', 'س', 'د'], emoji: '🦁' },
  { word: 'قمر', letters: ['ق', 'م', 'ر'], emoji: '🌙' },
  { word: 'شمس', letters: ['ش', 'م', 'س'], emoji: '☀️' },
  { word: 'جمل', letters: ['ج', 'م', 'ل'], emoji: '🐪' },
  { word: 'بيت', letters: ['ب', 'ي', 'ت'], emoji: '🏠' },
  { word: 'سمك', letters: ['س', 'م', 'ك'], emoji: '🐟' },
  { word: 'تفاح', letters: ['ت', 'ف', 'ا', 'ح'], emoji: '🍎' },
  { word: 'حصان', letters: ['ح', 'ص', 'ا', 'ن'], emoji: '🐴' },
  { word: 'خروف', letters: ['خ', 'ر', 'و', 'ف'], emoji: '🐑' },
  { word: 'زرافة', letters: ['ز', 'ر', 'ا', 'ف', 'ة'], emoji: '🦒' }
];

// جمل عربية بسيطة
const ARABIC_SENTENCES = [
  { sentence: 'أنا أحب أمي', words: ['أنا', 'أحب', 'أمي'], emoji: '❤️' },
  { sentence: 'هذا أسد كبير', words: ['هذا', 'أسد', 'كبير'], emoji: '🦁' },
  { sentence: 'الشمس ساطعة اليوم', words: ['الشمس', 'ساطعة', 'اليوم'], emoji: '☀️' },
  { sentence: 'القطة تشرب الحليب', words: ['القطة', 'تشرب', 'الحليب'], emoji: '🐱' },
  { sentence: 'أحمد يقرأ الكتاب', words: ['أحمد', 'يقرأ', 'الكتاب'], emoji: '📖' },
  { sentence: 'أحب التفاح الأحمر', words: ['أحب', 'التفاح', 'الأحمر'], emoji: '🍎' }
];

const ENGLISH_LETTERS = [
  { char: 'A', lower: 'a', word: 'Apple', emoji: '🍎' },
  { char: 'B', lower: 'b', word: 'Ball', emoji: '⚽' },
  { char: 'C', lower: 'c', word: 'Cat', emoji: '🐱' },
  { char: 'D', lower: 'd', word: 'Dog', emoji: '🐶' },
  { char: 'E', lower: 'e', word: 'Elephant', emoji: '🐘' },
  { char: 'F', lower: 'f', word: 'Fish', emoji: '🐟' },
  { char: 'G', lower: 'g', word: 'Grapes', emoji: '🍇' },
  { char: 'H', lower: 'h', word: 'House', emoji: '🏠' },
  { char: 'I', lower: 'i', word: 'Ice Cream', emoji: '🍦' },
  { char: 'J', lower: 'j', word: 'Juice', emoji: '🧃' },
  { char: 'K', lower: 'k', word: 'Kite', emoji: '🪁' },
  { char: 'L', lower: 'l', word: 'Lion', emoji: '🦁' },
  { char: 'M', lower: 'm', word: 'Monkey', emoji: '🐵' },
  { char: 'N', lower: 'n', word: 'Nest', emoji: '🪹' },
  { char: 'O', lower: 'o', word: 'Orange', emoji: '🍊' },
  { char: 'P', lower: 'p', word: 'Panda', emoji: '🐼' },
  { char: 'Q', lower: 'q', word: 'Queen', emoji: '👑' },
  { char: 'R', lower: 'r', word: 'Rabbit', emoji: '🐰' },
  { char: 'S', lower: 's', word: 'Sun', emoji: '☀️' },
  { char: 'T', lower: 't', word: 'Train', emoji: '🚂' },
  { char: 'U', lower: 'u', word: 'Umbrella', emoji: '☂️' },
  { char: 'V', lower: 'v', word: 'Van', emoji: '🚐' },
  { char: 'W', lower: 'w', word: 'Whale', emoji: '🐳' },
  { char: 'X', lower: 'x', word: 'Xylophone', emoji: '🎹' },
  { char: 'Y', lower: 'y', word: 'Yo-yo', emoji: '🪀' },
  { char: 'Z', lower: 'z', word: 'Zebra', emoji: '🦓' }
];

const ENGLISH_WORDS_EASY = [
  { char: 'CAT', word: 'Cat', letters: ['C', 'A', 'T'], emoji: '🐱' },
  { char: 'DOG', word: 'Dog', letters: ['D', 'O', 'G'], emoji: '🐶' },
  { char: 'SUN', word: 'Sun', letters: ['S', 'U', 'N'], emoji: '☀️' },
  { char: 'BUS', word: 'Bus', letters: ['B', 'U', 'S'], emoji: '🚌' },
  { char: 'HAT', word: 'Hat', letters: ['H', 'A', 'T'], emoji: '🎩' },
  { char: 'CUP', word: 'Cup', letters: ['C', 'U', 'P'], emoji: '🥤' },
  { char: 'BOX', word: 'Box', letters: ['B', 'O', 'X'], emoji: '📦' },
  { char: 'BED', word: 'Bed', letters: ['B', 'E', 'D'], emoji: '🛏️' }
];

const ENGLISH_WORDS_MORE = [
  { char: 'LION', word: 'Lion', letters: ['L', 'I', 'O', 'N'], emoji: '🦁' },
  { char: 'FISH', word: 'Fish', letters: ['F', 'I', 'S', 'H'], emoji: '🐟' },
  { char: 'STAR', word: 'Star', letters: ['S', 'T', 'A', 'R'], emoji: '⭐' },
  { char: 'TREE', word: 'Tree', letters: ['T', 'R', 'E', 'E'], emoji: '🌳' },
  { char: 'APPLE', word: 'Apple', letters: ['A', 'P', 'P', 'L', 'E'], emoji: '🍎' },
  { char: 'HOUSE', word: 'House', letters: ['H', 'O', 'U', 'S', 'E'], emoji: '🏠' },
  { char: 'TRAIN', word: 'Train', letters: ['T', 'R', 'A', 'I', 'N'], emoji: '🚂' },
  { char: 'WATER', word: 'Water', letters: ['W', 'A', 'T', 'E', 'R'], emoji: '💧' }
];

const ENGLISH_SENTENCES = [
  { sentence: 'I LOVE MOM', words: ['I', 'LOVE', 'MOM'], emoji: '❤️' },
  { sentence: 'THE CAT RUNS', words: ['THE', 'CAT', 'RUNS'], emoji: '🐱' },
  { sentence: 'IT IS SUNNY', words: ['IT', 'IS', 'SUNNY'], emoji: '☀️' },
  { sentence: 'I SEE A DOG', words: ['I', 'SEE', 'A', 'DOG'], emoji: '🐶' },
  { sentence: 'THIS IS MY BOOK', words: ['THIS', 'IS', 'MY', 'BOOK'], emoji: '📖' }
];

const MATH_EMOJIS = ['🍎', '⭐', '🎈', '🍓', '🐥', '🚗', '🍪'];

const GAME_LEVELS = {
  arabic: [
    { id: 'ar-1', mode: 'letter', title: 'المستوى 1', desc: 'أ - ب - ت - ث', items: ARABIC_LETTERS.slice(0, 4), questionCount: 5 },
    { id: 'ar-2', mode: 'letter', title: 'المستوى 2', desc: 'ج - ح - خ - د', items: ARABIC_LETTERS.slice(4, 8), questionCount: 5 },
    { id: 'ar-3', mode: 'letter', title: 'المستوى 3', desc: 'ذ - ر - ز - س', items: ARABIC_LETTERS.slice(8, 12), questionCount: 5 },
    { id: 'ar-4', mode: 'letter', title: 'المستوى 4', desc: 'ش - ص - ض - ط', items: ARABIC_LETTERS.slice(12, 16), questionCount: 5 },
    { id: 'ar-5', mode: 'letter', title: 'المستوى 5', desc: 'ظ - ع - غ - ف', items: ARABIC_LETTERS.slice(16, 20), questionCount: 5 },
    { id: 'ar-6', mode: 'letter', title: 'المستوى 6', desc: 'ق - ك - ل - م', items: ARABIC_LETTERS.slice(20, 24), questionCount: 5 },
    { id: 'ar-7', mode: 'letter', title: 'المستوى 7', desc: 'ن - هـ - و - ي', items: ARABIC_LETTERS.slice(24, 28), questionCount: 5 },
    { id: 'ar-8', mode: 'letter', title: 'مراجعة الحروف', desc: 'كل الحروف (أ - ي)', items: ARABIC_LETTERS, isReview: true, questionCount: 8 },
    { id: 'ar-9', mode: 'syllable', title: 'نطق حرفين', desc: 'مقاطع: با - تا - ما - في', items: ARABIC_SYLLABLES, questionCount: 6 },
    { id: 'ar-10', mode: 'word3', title: 'نطق 3 حروف', desc: 'كلمات: أسد - شمس - قمر', items: ARABIC_3LETTER_WORDS, questionCount: 6 },
    { id: 'ar-11', mode: 'build_word', title: 'تكوين كلمة', desc: 'رتّب الحروف لتكوين كلمة', items: ARABIC_FULL_WORDS, questionCount: 5 },
    { id: 'ar-12', mode: 'type_word', title: 'كتابة كلمة', desc: 'اكتب الكلمة كاملة بنفسك', items: ARABIC_FULL_WORDS, questionCount: 5 },
    { id: 'ar-13', mode: 'build_sentence', title: 'تكوين وكتابة جملة', desc: 'رتّب واكتب جملة مفيدة', items: ARABIC_SENTENCES, questionCount: 5 }
  ],
  english: [
    { id: 'en-1', mode: 'letter', title: 'Level 1', desc: 'A - B - C - D', items: ENGLISH_LETTERS.slice(0, 4), questionCount: 5 },
    { id: 'en-2', mode: 'letter', title: 'Level 2', desc: 'E - F - G - H', items: ENGLISH_LETTERS.slice(4, 8), questionCount: 5 },
    { id: 'en-3', mode: 'letter', title: 'Level 3', desc: 'I - J - K - L', items: ENGLISH_LETTERS.slice(8, 12), questionCount: 5 },
    { id: 'en-4', mode: 'letter', title: 'Level 4', desc: 'M - N - O - P - Q', items: ENGLISH_LETTERS.slice(12, 17), questionCount: 5 },
    { id: 'en-5', mode: 'letter', title: 'Level 5', desc: 'R - S - T - U - V', items: ENGLISH_LETTERS.slice(17, 22), questionCount: 5 },
    { id: 'en-6', mode: 'letter', title: 'Level 6', desc: 'W - X - Y - Z', items: ENGLISH_LETTERS.slice(22, 26), questionCount: 5 },
    { id: 'en-7', mode: 'letter', title: 'All Letters', desc: 'مراجعة كل الحروف A - Z', items: ENGLISH_LETTERS, isReview: true, questionCount: 8 },
    { id: 'en-8', mode: 'word_choice', title: 'Easy Words', desc: 'كلمات بسيطة: CAT, DOG, SUN', items: ENGLISH_WORDS_EASY, questionCount: 6 },
    { id: 'en-9', mode: 'build_word', title: 'Build Words', desc: 'كوّن الكلمة: LION, APPLE', items: [...ENGLISH_WORDS_EASY, ...ENGLISH_WORDS_MORE], questionCount: 6 },
    { id: 'en-10', mode: 'type_word', title: 'Type Words', desc: 'اكتب الكلمة بالإنجليزية', items: [...ENGLISH_WORDS_EASY, ...ENGLISH_WORDS_MORE], questionCount: 5 },
    { id: 'en-11', mode: 'build_sentence', title: 'Sentences', desc: 'كوّن جملة إنجليزية بسيطة', items: ENGLISH_SENTENCES, questionCount: 5 }
  ],
  math: [
    { id: 'math-1', title: 'المستوى 1', desc: 'جمع بالصور (1 - 5)', ops: ['+'], minVal: 1, maxVal: 5, visual: true, questionCount: 5 },
    { id: 'math-2', title: 'المستوى 2', desc: 'طرح بالصور (1 - 5)', ops: ['-'], minVal: 1, maxVal: 5, visual: true, questionCount: 5 },
    { id: 'math-3', title: 'المستوى 3', desc: 'جمع وطرح بالصور (1 - 10)', ops: ['+', '-'], minVal: 1, maxVal: 10, visual: true, questionCount: 6 },
    { id: 'math-4', title: 'المستوى 4', desc: 'جمع وطرح بالأرقام (1 - 10)', ops: ['+', '-'], minVal: 1, maxVal: 10, visual: false, questionCount: 6 },
    { id: 'math-5', title: 'المستوى 5', desc: 'الجمع بعد الـ 10 (حتى 20)', ops: ['+'], minVal: 5, maxVal: 20, visual: false, questionCount: 6 },
    { id: 'math-6', title: 'المستوى 6', desc: 'الطرح بعد الـ 10 (حتى 20)', ops: ['-'], minVal: 5, maxVal: 20, visual: false, questionCount: 6 },
    { id: 'math-7', title: 'المستوى 7', desc: 'جمع وطرح حتى 30', ops: ['+', '-'], minVal: 8, maxVal: 30, visual: false, questionCount: 7 },
    { id: 'math-8', title: 'تحدي العباقرة', desc: 'جمع وطرح حتى 50', ops: ['+', '-'], minVal: 10, maxVal: 50, visual: false, questionCount: 8 }
  ]
};
