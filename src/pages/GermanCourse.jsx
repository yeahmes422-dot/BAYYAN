import { useEffect, useMemo, useState } from 'react'
import { supabase } from '../lib/supabase'
import './SpanishCourse.css'
import './GermanCourse.css'

const defaultVocabulary = [
  { word: 'Hallo', meaning: 'مرحبًا', pronunciation: 'هالو', example: 'Hallo! Wie geht es dir?' },
  { word: 'Danke', meaning: 'شكرًا', pronunciation: 'دانكه', example: 'Danke schön!' },
  { word: 'Bitte', meaning: 'من فضلك / العفو', pronunciation: 'بيته', example: 'Einen Kaffee, bitte.' },
  { word: 'Tschüss', meaning: 'إلى اللقاء', pronunciation: 'تشوس', example: 'Tschüss, mein Freund!' },
  { word: 'Guten Morgen', meaning: 'صباح الخير', pronunciation: 'جوتن مورجن', example: 'Guten Morgen zusammen.' },
  { word: 'Guten Abend', meaning: 'مساء الخير', pronunciation: 'جوتن آبند', example: 'Guten Abend, Mama.' },
  { word: 'Freund', meaning: 'صديق', pronunciation: 'فروينت', example: 'Er ist mein Freund.' },
  { word: 'Wasser', meaning: 'ماء', pronunciation: 'فاسر', example: 'Ich möchte Wasser.' },
  { word: 'Haus', meaning: 'منزل', pronunciation: 'هاوس', example: 'Mein Haus ist schön.' },
  { word: 'Familie', meaning: 'عائلة', pronunciation: 'فاميليه', example: 'Meine Familie ist groß.' },
]

const defaultQuestions = [
  { question: 'ما معنى Hallo؟', options: ['شكرًا', 'مرحبًا', 'إلى اللقاء', 'من فضلك'], answer: 'مرحبًا' },
  { question: 'ما معنى Danke؟', options: ['صباح الخير', 'صديق', 'شكرًا', 'منزل'], answer: 'شكرًا' },
  { question: 'كيف تقول «من فضلك» بالألمانية؟', options: ['Bitte', 'Tschüss', 'Wasser', 'Hallo'], answer: 'Bitte' },
  { question: 'ما معنى Tschüss؟', options: ['مرحبًا', 'إلى اللقاء', 'عائلة', 'ماء'], answer: 'إلى اللقاء' },
  { question: 'ماذا تعني Guten Morgen؟', options: ['مساء الخير', 'شكرًا', 'صباح الخير', 'صديق'], answer: 'صباح الخير' },
  { question: 'ما معنى Freund؟', options: ['صديق', 'منزل', 'ماء', 'عائلة'], answer: 'صديق' },
  { question: 'كيف تقول «ماء» بالألمانية؟', options: ['Haus', 'Familie', 'Wasser', 'Hallo'], answer: 'Wasser' },
  { question: 'ما معنى Haus؟', options: ['عائلة', 'منزل', 'صباح الخير', 'شكرًا'], answer: 'منزل' },
  { question: 'ما معنى Familie؟', options: ['صديق', 'ماء', 'عائلة', 'إلى اللقاء'], answer: 'عائلة' },
  { question: 'كيف تقول «مساء الخير»؟', options: ['Guten Morgen', 'Guten Abend', 'Bitte', 'Danke'], answer: 'Guten Abend' },
]

const defaultConversation = [
  { speaker: 'بَيِّن', english: 'Hallo! Wie heißt du?', arabic: 'مرحبًا! ما اسمك؟' },
  { speaker: 'أنت', english: 'Ich heiße Yehia.', arabic: 'اسمي يحيى.' },
  { speaker: 'بَيِّن', english: 'Freut mich!', arabic: 'سعيد بلقائك!' },
  { speaker: 'أنت', english: 'Mich auch!', arabic: 'وأنا أيضًا!' },
]

const defaultSentenceWords = ['heiße', 'Ich', 'Yehia']
const correctSentence = ['Ich', 'heiße', 'Yehia']

const units = [
  ...[
    { title: 'البداية والتعارف', subtitle: 'قدّم نفسك وتعرّف على الآخرين', icon: '🌱', topics: ['التحيات والتوديع', 'تقديم نفسك والاسم', 'البلد واللغة والجنسية'] },
    { title: 'الأشخاص والعائلة', subtitle: 'تحدث عن عائلتك وأصدقائك', icon: '👨\u200d👩\u200d👧', topics: ['أفراد العائلة', 'وصف الأشخاص', 'العلاقات والصداقات'] },
    { title: 'الأرقام والوقت', subtitle: 'استخدم الأرقام واسأل عن الوقت', icon: '⏰', topics: ['الأرقام والعمر', 'أيام الأسبوع والتاريخ', 'الساعة والمواعيد'] },
    { title: 'الطعام والشراب', subtitle: 'اطلب الطعام وتحدث عن ذوقك', icon: '🍓', topics: ['الأطعمة والمشروبات', 'في المطعم والمقهى', 'التفضيلات والطلبات'] },
    { title: 'المنزل والحياة اليومية', subtitle: 'صف بيتك وروتينك', icon: '🏡', topics: ['الغرف والأثاث', 'الأعمال المنزلية', 'الروتين اليومي'] },
    { title: 'المدينة والاتجاهات', subtitle: 'تحرك في المدينة واسأل عن الأماكن', icon: '🗺️', topics: ['الأماكن في المدينة', 'الاتجاهات والمواصلات', 'السؤال عن الطريق'] },
    { title: 'التسوق والملابس', subtitle: 'اشترِ ما تحتاجه وتحدث عن الأسعار', icon: '🛍️', topics: ['الملابس والألوان', 'الأسعار والمقاسات', 'في المتجر والسوق'] },
    { title: 'الهوايات والرياضة', subtitle: 'تحدث عن وقت فراغك واهتماماتك', icon: '⚽', topics: ['الهوايات والأنشطة', 'الرياضات والألعاب', 'دعوة الأصدقاء والخطط'] },
    { title: 'الدراسة والعمل', subtitle: 'تحدث عن دراستك ومهنتك', icon: '📚', topics: ['المدرسة والجامعة', 'المهن وأماكن العمل', 'يوم العمل والدراسة'] },
    { title: 'السفر والإقامة', subtitle: 'خطط لرحلة وتعامل مع مواقف السفر', icon: '✈️', topics: ['وسائل النقل والسفر', 'المطار ومحطة القطار', 'الفندق والحجز'] },
    { title: 'وصف الماضي', subtitle: 'احكِ عن أحداث وتجارب سابقة', icon: '📖', topics: ['الماضي القريب', 'العطلات والذكريات', 'سرد أحداث بسيطة'] },
    { title: 'الصحة والجسم', subtitle: 'صف جسمك واحتياجاتك الصحية', icon: '🩺', topics: ['أجزاء الجسم', 'الأعراض والصحة', 'زيارة الطبيب والصيدلية'] },
    { title: 'الطقس والطبيعة', subtitle: 'صف الطقس والبيئة من حولك', icon: '🌦️', topics: ['حالة الطقس والفصول', 'الطبيعة والحيوانات', 'البيئة والحياة اليومية'] },
    { title: 'المناسبات والاحتفالات', subtitle: 'تحدث عن المناسبات والتقاليد', icon: '🎉', topics: ['أعياد الميلاد', 'الأعياد والتقاليد', 'الدعوات والتهاني'] },
    { title: 'المواقف الاجتماعية', subtitle: 'تواصل بثقة في المواقف اليومية', icon: '💬', topics: ['المحادثات القصيرة', 'إبداء الرأي البسيط', 'طلب المساعدة والاعتذار'] },
    { title: 'خطط المستقبل', subtitle: 'تحدث عن نواياك وأهدافك', icon: '🚀', topics: ['الخطط القريبة', 'الأهداف والطموحات', 'التوقعات والاحتمالات'] },
    { title: 'التجارب والخبرات', subtitle: 'شارك تجاربك وما تعلمته', icon: '🧭', topics: ['التجارب الشخصية', 'الإنجازات والتحديات', 'المقارنة بين التجارب'] },
    { title: 'التواصل في العمل', subtitle: 'استخدم الألمانية في بيئة العمل', icon: '💼', topics: ['اجتماعات العمل', 'الرسائل المهنية', 'المهام والتعاون'] },
    { title: 'الإعلام والتقنية', subtitle: 'ناقش الأخبار والتكنولوجيا', icon: '📱', topics: ['الأجهزة والتطبيقات', 'وسائل التواصل', 'الأخبار والمعلومات'] },
    { title: 'الثقافة والفنون', subtitle: 'اكتشف الثقافة والفنون الناطقة بالألمانية', icon: '🎨', topics: ['الموسيقى والسينما', 'الكتب والفنون', 'الثقافات والعادات'] },
    { title: 'الحياة المستقلة', subtitle: 'تعامل مع الخدمات والمهام اليومية', icon: '🏙️', topics: ['السكن والإيجار', 'البنوك والخدمات', 'المواعيد والإجراءات'] },
    { title: 'القصص والحكايات', subtitle: 'اقرأ واحكِ قصصًا أطول', icon: '📚', topics: ['ترتيب أحداث القصة', 'الشخصيات والأحداث', 'الحكايات والتفاصيل'] },
    { title: 'الآراء والنقاش', subtitle: 'عبّر عن رأيك وادعمه بأسباب', icon: '🗣️', topics: ['الموافقة والاختلاف', 'الأسباب والنتائج', 'النقاش باحترام'] },
    { title: 'القواعد في السياق', subtitle: 'طوّر دقتك في بناء الجمل', icon: '🧩', topics: ['الأزمنة الماضية', 'المستقبل والشرط', 'الضمائر والروابط'] },
    { title: 'حل المشكلات', subtitle: 'اشرح مشكلة واقترح حلولًا', icon: '🛠️', topics: ['شرح المشكلة', 'تقديم النصيحة', 'الحلول والبدائل'] },
    { title: 'السفر المتقدم', subtitle: 'تعامل مع مواقف سفر غير متوقعة', icon: '🌍', topics: ['تغيير الحجوزات', 'الشكاوى في السفر', 'التجارب الثقافية'] },
    { title: 'التعليم والتعلم', subtitle: 'ناقش أساليب الدراسة والتطوير', icon: '🎓', topics: ['طرق التعلم', 'الامتحانات والتقييم', 'التعلم مدى الحياة'] },
    { title: 'المال والاقتصاد', subtitle: 'تحدث عن المال والاستهلاك', icon: '💶', topics: ['الميزانية والمصروفات', 'الشراء الذكي', 'الاقتصاد في الحياة'] },
    { title: 'العلاقات والمجتمع', subtitle: 'ناقش العلاقات والقضايا الاجتماعية', icon: '🤝', topics: ['التواصل والعلاقات', 'المجتمع والتطوع', 'القيم والمسؤولية'] },
    { title: 'العلوم والاكتشاف', subtitle: 'اقرأ عن العلوم والابتكار', icon: '🔬', topics: ['الاختراعات', 'العلوم والتجارب', 'الابتكار والتغيير'] },
    { title: 'السرد المتقدم', subtitle: 'احكِ أحداثًا بتفاصيل وتسلسل واضح', icon: '🎬', topics: ['الحكاية من وجهات نظر', 'وصف المشاهد', 'التفاصيل والتشويق'] },
    { title: 'الإقناع والتأثير', subtitle: 'قدّم حججًا واضحة ومقنعة', icon: '🎯', topics: ['بناء الحجة', 'الأمثلة والأدلة', 'الرد على الاعتراضات'] },
    { title: 'اللغة الطبيعية', subtitle: 'استخدم تعبيرات شائعة بطلاقة أكبر', icon: '✨', topics: ['التعبيرات اليومية', 'الأفعال المركبة الشائعة', 'الفروق بين التعبيرات'] },
    { title: 'العمل والدراسة المتقدمة', subtitle: 'ناقش موضوعات مهنية وأكاديمية', icon: '🧑\u200d💻', topics: ['العروض التقديمية', 'المقابلات المهنية', 'النقاش الأكاديمي'] },
    { title: 'الإعلام والرأي العام', subtitle: 'حلل محتوى إعلاميًا وآراء مختلفة', icon: '📰', topics: ['قراءة المقالات', 'تحليل وجهات النظر', 'التحقق من المعلومات'] },
    { title: 'البيئة والمستقبل', subtitle: 'ناقش تحديات العالم المعاصر', icon: '🌱', topics: ['التغير المناخي', 'الاستدامة', 'حلول للمستقبل'] },
    { title: 'الأدب والثقافة', subtitle: 'تفاعل مع نصوص ثقافية متنوعة', icon: '📜', topics: ['الأدب الألماني', 'الرموز الثقافية', 'تحليل النصوص'] },
    { title: 'الدقة اللغوية', subtitle: 'حسّن أسلوبك وتجنب الأخطاء الشائعة', icon: '✍️', topics: ['تراكيب متقدمة', 'أخطاء شائعة', 'الترابط بين الجمل'] },
    { title: 'النقاشات المعقدة', subtitle: 'ناقش قضايا متعددة الجوانب', icon: '⚖️', topics: ['عرض وجهات نظر متعارضة', 'التفاوض والتسوية', 'النقاش المنظم'] },
    { title: 'التواصل الاحترافي', subtitle: 'اكتب وتحدث بأسلوب احترافي', icon: '🏢', topics: ['كتابة التقارير', 'المراسلات الرسمية', 'إدارة الحوار'] },
    { title: 'التحليل والتلخيص', subtitle: 'لخّص المعلومات واستنتج الأفكار', icon: '🧠', topics: ['تلخيص النصوص', 'استخلاص النتائج', 'المقارنة والتحليل'] },
    { title: 'الطلاقة في المواقف', subtitle: 'تحدث في مواقف متنوعة وعفوية', icon: '🎤', topics: ['المحادثات العفوية', 'التعامل مع سوء الفهم', 'إعادة الصياغة'] },
    { title: 'الألمانية في العالم', subtitle: 'تعرّف على تنوع الألمانية ولهجاتها', icon: '🌎', topics: ['ألمانيا والنمسا وسويسرا', 'اختلاف المفردات والتعبيرات', 'اللهجات والسياقات'] },
    { title: 'التفكير النقدي', subtitle: 'قيّم الأفكار والمصادر بوعي', icon: '🔍', topics: ['تمييز الحقيقة والرأي', 'تقييم المصادر', 'بناء استنتاج منطقي'] },
    { title: 'الكتابة المتقدمة', subtitle: 'اكتب نصوصًا مترابطة وواضحة', icon: '📝', topics: ['المقالات', 'النصوص الوصفية والحجاجية', 'مراجعة الأسلوب'] },
    { title: 'الاستماع المتقدم', subtitle: 'افهم كلامًا طبيعيًا متنوع السرعة', icon: '🎧', topics: ['التقاط الفكرة الرئيسية', 'التفاصيل والنبرة', 'المحادثات السريعة'] },
    { title: 'المحادثة المتقدمة', subtitle: 'شارك في حوارات طويلة ومعقدة', icon: '🗨️', topics: ['إدارة حوار طويل', 'التعبير الدقيق', 'التفاعل التلقائي'] },
    { title: 'مشروعات واقعية', subtitle: 'استخدم اللغة لإنجاز مهام كاملة', icon: '🧳', topics: ['التخطيط لمشروع', 'حل موقف واقعي', 'عرض مشروعك'] },
    { title: 'مراجعة شاملة', subtitle: 'اربط المهارات والقواعد والمفردات', icon: '🏅', topics: ['مراجعة المفردات', 'مراجعة القواعد', 'فهم وقراءة شاملة'] },
    { title: 'تحدي الطلاقة', subtitle: 'اختبر قدرتك على استخدام الألمانية', icon: '🔥', topics: ['تحدي المحادثة', 'تحدي الاستماع والقراءة', 'تقييم نهائي وخطة تالية'] },
  ].map((unit, index) => ({
    id: `unit-${index + 1}`,
    number: String(index + 1).padStart(2, '0'),
    title: unit.title,
    subtitle: unit.subtitle,
    icon: unit.icon,
    color: ['mint', 'blue', 'purple', 'gold', 'pink'][index % 5],
    lessons: unit.topics.map((topic, lessonIndex) => {
      const lessonNumber = index * 3 + lessonIndex + 1
      const legacyIds = ['de-lesson-1', 'de-lesson-2', 'de-lesson-3', 'de-lesson-4', 'de-lesson-5', 'de-lesson-6', 'de-lesson-7', 'de-lesson-8', 'de-lesson-9']
      return {
        id: legacyIds[lessonNumber - 1] || `de-u${String(index + 1).padStart(2, '0')}-l${String(lessonIndex + 1).padStart(2, '0')}`,
        title: topic,
        topic: `${topic} باللغة الألمانية`,
        description: `تعلّم ${topic} واستخدمها في مواقف واقعية.`,
        icon: ['📘', '✏️', '🎯'][lessonIndex],
        unitNumber: index + 1,
        lessonNumber: lessonIndex + 1,
        level: index < 10 ? 'A1-A2' : index < 25 ? 'A2-B1' : index < 40 ? 'B1-B2' : 'B2',
      }
    }),
  })),
]

const puzzleBank = [
  { id: 'p1', type: 'choice', level: 'A1', title: 'معنى الكلمة', prompt: 'ما معنى كلمة «Apfel»؟', options: ['برتقالة', 'تفاحة', 'موزة', 'عنب'], answer: 'تفاحة', hint: 'فاكهة حمراء أو خضراء 🍎', explanation: 'Apfel تعني تفاحة.' },
  { id: 'p2', type: 'order', level: 'A1', title: 'رتّب الجملة', prompt: 'رتّب الكلمات لتقول: أنا أحب القهوة.', words: ['Kaffee', 'Ich', 'mag'], answer: ['Ich', 'mag', 'Kaffee'], hint: 'ابدأ بالفاعل Ich.', explanation: 'Ich mag Kaffee = أنا أحب القهوة.' },
  { id: 'p3', type: 'choice', level: 'A1', title: 'اختار الترجمة', prompt: 'كيف تقول «صباح الخير»؟', options: ['Gute Nacht', 'Guten Tag', 'Guten Morgen', 'Bis bald'], answer: 'Guten Morgen', hint: 'تُقال في بداية اليوم.', explanation: 'Guten Morgen تعني صباح الخير.' },
  { id: 'p4', type: 'fill', level: 'A2', title: 'كمّل الجملة', prompt: 'Ich ___ jeden Tag Deutsch. (أدرس)', options: ['lerne', 'lernt', 'lernen', 'gelernt'], answer: 'lerne', hint: 'مع Ich نستخدم تصريف الفعل المناسب للمتكلم.', explanation: 'Ich lerne = أنا أدرس.' },
  { id: 'p5', type: 'choice', level: 'A2', title: 'خمن الكلمة', prompt: 'شيء نشربه، وضروري للحياة. ما اسمه بالألمانية؟', options: ['Brot', 'Wasser', 'Milch', 'Saft'], answer: 'Wasser', hint: 'نحتاجه كل يوم 💧', explanation: 'Wasser تعني الماء.' },
  { id: 'p6', type: 'order', level: 'A2', title: 'رتّب السؤال', prompt: 'رتّب الكلمات لتسأل: أين الحمام؟', words: ['die', 'ist', 'Wo', 'Toilette', '?'], answer: ['Wo', 'ist', 'die', 'Toilette', '?'], hint: 'ابدأ بأداة السؤال Where.', explanation: 'Wo ist die Toilette? = أين الحمام؟' },
  { id: 'p7', type: 'fill', level: 'B1', title: 'اختار الفعل الصحيح', prompt: 'Gestern ___ wir ins Kino. (ذهبنا)', options: ['gehen', 'gingen', 'werden gehen', 'geht'], answer: 'gingen', hint: 'Gestern تعني أمس؛ نحتاج صيغة الماضي.', explanation: 'Gingen هو الماضي من gehen.' },
  { id: 'p8', type: 'choice', level: 'B1', title: 'افهم المعنى', prompt: '“Obwohl er müde war, arbeitete er weiter” تعني:', options: ['كان سعيدًا فتوقف عن العمل', 'رغم أنه كان متعبًا، واصل العمل', 'لم يكن يعمل', 'كان متعبًا لأنه عمل'], answer: 'رغم أنه كان متعبًا، واصل العمل', hint: 'Obwohl = رغم أن.', explanation: 'الجملة توضح أنه استمر رغم التعب.' },
  { id: 'p9', type: 'fill', level: 'B2', title: 'تحدي القواعد', prompt: 'Wenn ich mehr Zeit ___, würde ich reisen. (كان لدي)', options: ['habe', 'hatte', 'werde haben', 'haben'], answer: 'hatte', hint: 'هذا شرط افتراضي من النوع الثاني.', explanation: 'نستخدم had في جملة If الافتراضية.' },
  { id: 'p10', type: 'choice', level: 'B2', title: 'معنى التعبير', prompt: 'ما أقرب معنى لـ “Trotzdem”؟', options: ['بالإضافة إلى ذلك', 'على الرغم من ذلك', 'على سبيل المثال', 'بالتالي'], answer: 'على الرغم من ذلك', hint: 'تُستخدم للاستدراك.', explanation: 'Trotzdem تعني مع ذلك / على الرغم من ذلك.' },
  { id: 'p11', type: 'order', level: 'B1', title: 'كوّن جملة', prompt: 'رتّب الكلمات: إذا كان لدي وقت، سأدرس.', words: ['Zeit', 'Wenn', 'lerne', 'ich', 'habe,', 'ich.'], answer: ['Wenn', 'ich', 'Zeit', 'habe,', 'lerne', 'ich.'], hint: 'ابدأ بـ Wenn.', explanation: 'Wenn ich Zeit habe, lerne ich. = إذا كان لدي وقت، سأدرس.' },
  { id: 'p12', type: 'choice', level: 'A2', title: 'تحدي المفردات', prompt: 'ما معنى “Normalerweise”؟', options: ['نادرًا', 'غدًا', 'عادةً', 'أبدًا'], answer: 'عادةً', hint: 'تعبير عن التكرار.', explanation: 'Normalerweise تعني عادةً.' },
]

function readPuzzleProgress() {
  try { return JSON.parse(localStorage.getItem('bayyan-german-puzzles') || '{"completed":[],"best":0,"dailyDate":"","dailyCompleted":0}') }
  catch { return { completed: [], best: 0, dailyDate: '', dailyCompleted: 0 } }
}

const placementQuestionBank = {
  A1: [
    { id: 'de-a1-1', level: 'A1', skill: 'المفردات', question: 'ماذا تعني كلمة Hallo؟', options: ['شكرًا', 'مرحبًا', 'إلى اللقاء', 'من فضلك'], answer: 'مرحبًا' },
    { id: 'de-a1-2', level: 'A1', skill: 'القواعد', question: 'Wähle das richtige Wort: Ich ___ Yehia.', options: ['bist', 'bin', 'ist', 'sind'], answer: 'bin' },
    { id: 'de-a1-3', level: 'A1', skill: 'الفهم', question: 'Was bedeutet „Ich habe einen Hund“؟', options: ['عندي كلب', 'أريد ماء', 'أنا طالب', 'بيتي كبير'], answer: 'عندي كلب' },
  ],
  A2: [
    { id: 'de-a2-1', level: 'A2', skill: 'القواعد', question: 'Gestern ___ ich zum Markt.', options: ['gehe', 'ging', 'werde gehen', 'gehen'], answer: 'ging' },
    { id: 'de-a2-2', level: 'A2', skill: 'المفردات', question: 'ما معنى كلمة Trotzdem؟', options: ['لأن', 'مع ذلك', 'بعد ذلك', 'قبل'], answer: 'مع ذلك' },
    { id: 'de-a2-3', level: 'A2', skill: 'الفهم', question: 'Maria arbeitet jeden Tag außer Sonntag. An welchem Tag arbeitet sie nicht?', options: ['الاثنين', 'الجمعة', 'الأحد', 'كل الأيام'], answer: 'الأحد' },
  ],
  B1: [
    { id: 'de-b1-1', level: 'B1', skill: 'القواعد', question: 'Wenn ich mehr Zeit hätte, ___ ich jeden Tag.', options: ['werde lernen', 'würde lernen', 'lerne', 'lernte'], answer: 'würde lernen' },
    { id: 'de-b1-2', level: 'B1', skill: 'الفهم', question: 'Obwohl er müde war, machte er weiter. ما المقصود؟', options: ['كان متعبًا لكنه قرر الاستمرار', 'لم يكن متعبًا', 'قرر التوقف فورًا', 'كان سعيدًا جدًا'], answer: 'كان متعبًا لكنه قرر الاستمرار' },
    { id: 'de-b1-3', level: 'B1', skill: 'القواعد', question: 'Ich wünschte, ich ___ Deutsch sprechen.', options: ['kann', 'könnte', 'werde', 'bin'], answer: 'könnte' },
  ],
  B2: [
    { id: 'de-b2-1', level: 'B2', skill: 'القواعد', question: 'Ich glaube nicht, dass sie das Projekt schon ___ haben.', options: ['abgeschlossen', 'abschließt', 'abschließen', 'abschließend'], answer: 'abgeschlossen' },
    { id: 'de-b2-2', level: 'B2', skill: 'المفردات', question: 'ما أقرب معنى لكلمة Dennoch؟', options: ['بالإضافة إلى ذلك', 'على الرغم من ذلك', 'على سبيل المثال', 'بالتالي'], answer: 'على الرغم من ذلك' },
    { id: 'de-b2-3', level: 'B2', skill: 'الفهم', question: '„Hätte ich es gewusst, hätte ich geholfen.“ ما المعنى؟', options: ['عرفت وساعدت بالفعل', 'لم أكن لأساعد أبدًا', 'لو كنت أعلم، لكنت ساعدت', 'رفضت المساعدة'], answer: 'لو كنت أعلم، لكنت ساعدت' },
  ],
}
const placementLevels = ['A1', 'A2', 'B1', 'B2']

function shuffleArray(array) {
  const shuffled = [...array]
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
  }
  return shuffled
}

function readCompletedLessons() {
  try {
    const saved = JSON.parse(localStorage.getItem('bayyan-german-completed-lessons') || '[]')
    if (Array.isArray(saved)) return saved
  } catch {
    // Ignore invalid saved progress.
  }
  return localStorage.getItem('bayyan-german-lesson-1') === 'done'
    ? ['de-lesson-1']
    : []
}

function readPlacementResult() {
  try {
    const saved = localStorage.getItem('bayyan-german-placement-result')
    return saved ? JSON.parse(saved) : null
  } catch {
    return null
  }
}

function getCairoDate() {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Africa/Cairo',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date())
}

function readDailyQuestProgress() {
  const today = getCairoDate()
  try {
    const saved = JSON.parse(localStorage.getItem('bayyan-german-daily-quests') || 'null')
    if (saved?.date === today) {
      return {
        date: today,
        lessonsCompleted: Number(saved.lessonsCompleted || 0),
        xpEarned: Number(saved.xpEarned || 0),
        correctAnswers: Number(saved.correctAnswers || 0),
        bonusClaimed: Boolean(saved.bonusClaimed),
      }
    }
  } catch {
    // Ignore invalid local daily quest data.
  }
  return {
    date: today,
    lessonsCompleted: 0,
    xpEarned: 0,
    correctAnswers: 0,
    bonusClaimed: false,
  }
}

function GermanCourse() {
  async function loadLeaderboard() {
  setActiveNav('leaderboard')
  setPhase('world')
  setShowMobileMenu(false)
  setLeaderboardLoading(true)
  setLeaderboardError('')

  const { data: { user }, error: userError } =
    await supabase.auth.getUser()

  if (userError || !user) {
    setLeaderboardError('سجّل الدخول أولًا لعرض المتصدرين.')
    setLeaderboardLoading(false)
    return
  }

  setCurrentUserId(user.id)

  const { data, error } = await supabase.rpc('get_leaderboard')

  if (error) {
    console.error('Leaderboard error:', error)
    setLeaderboardError('تعذر تحميل المتصدرين. حاول مرة أخرى.')
  } else {
    setLeaderboard(data || [])
  }

  setLeaderboardLoading(false)
}
  const [phase, setPhase] = useState(() =>
    localStorage.getItem('bayyan-german-placement-complete') === 'true' ? 'world' : 'placement'
  )
  const [placementLevelIndex, setPlacementLevelIndex] = useState(0)
  const [placementQuestion, setPlacementQuestion] = useState(placementQuestionBank.A1[0])
  const [placementAnswers, setPlacementAnswers] = useState([])
  const [placementAsked, setPlacementAsked] = useState(['de-a1-1'])
  const [placementSelected, setPlacementSelected] = useState('')
  const [placementFeedback, setPlacementFeedback] = useState('')
  const [placementSaving, setPlacementSaving] = useState(false)
  const [placementResult, setPlacementResult] = useState(readPlacementResult)

  const [xp, setXp] = useState(() => Number(localStorage.getItem('bayyan-german-xp') || 0))
  const [completedLessons, setCompletedLessons] = useState(readCompletedLessons)
  const [streak, setStreak] = useState(0)
  const [longestStreak, setLongestStreak] = useState(0)
  const [dailyQuest, setDailyQuest] = useState(readDailyQuestProgress)
  const [dailyQuestLoaded, setDailyQuestLoaded] = useState(false)
  const [activeLesson, setActiveLesson] = useState(units[0].lessons[0])
  const [lessonVocabulary, setLessonVocabulary] = useState(defaultVocabulary)
  const [questionPool, setQuestionPool] = useState(defaultQuestions)
  const [lessonQuestions, setLessonQuestions] = useState([])
  const [questionIndex, setQuestionIndex] = useState(0)
  const [selectedAnswer, setSelectedAnswer] = useState('')
  const [feedback, setFeedback] = useState('')
  const [selectedWords, setSelectedWords] = useState([])
  const [availableWords, setAvailableWords] = useState(defaultSentenceWords)
  const [conversation, setConversation] = useState(defaultConversation)
  const [conversationIndex, setConversationIndex] = useState(0)
  const [conversationRewarded, setConversationRewarded] = useState(false)
  const [aiTopic, setAiTopic] = useState('التحيات والتعارف')
  const [aiLoading, setAiLoading] = useState(false)
  const [aiMessage, setAiMessage] = useState('')
  const [lessonTitle, setLessonTitle] = useState('مرحبًا بالعالم')
  const [lessonRewarded, setLessonRewarded] = useState(false)
  const [activeNav, setActiveNav] = useState('learn')
  const [matchPairs, setMatchPairs] = useState([])
  const [matchWords, setMatchWords] = useState([])
  const [matchMeanings, setMatchMeanings] = useState([])
  const [matchSelectedWord, setMatchSelectedWord] = useState('')
  const [matchSelectedMeaning, setMatchSelectedMeaning] = useState('')
  const [matchFound, setMatchFound] = useState([])
  const [matchScore, setMatchScore] = useState(0)
  const [matchMessage, setMatchMessage] = useState('')
  const [matchRewarded, setMatchRewarded] = useState(false)

  const [showMobileMenu, setShowMobileMenu] = useState(false)
  const [leaderboard, setLeaderboard] = useState([])
  const [leaderboardLoading, setLeaderboardLoading] = useState(false)
  const [leaderboardError, setLeaderboardError] = useState('')
  const [currentUserId, setCurrentUserId] = useState(null)
  const [walletCoins, setWalletCoins] = useState(0)
  const [storeItems, setStoreItems] = useState([])
  const [ownedItems, setOwnedItems] = useState([])
  const [storeLoading, setStoreLoading] = useState(false)
  const [storeMessage, setStoreMessage] = useState('')
  const [storeCategory, setStoreCategory] = useState('all')
  const [purchasingItem, setPurchasingItem] = useState('')
  const [equippedItems, setEquippedItems] = useState({ theme: '', mascot: '', profile: '' })
const [equippingItem, setEquippingItem] = useState('')

  // Puzzle state: keep the selected mode as a string because the game modes
  // are 'all', 'daily', 'order', and the other puzzle types.
  const [puzzleMode, setPuzzleMode] = useState('all')
  const [puzzleRunId, setPuzzleRunId] = useState(0)
  const [puzzleStarted, setPuzzleStarted] = useState(false)
  const [puzzleTimed, setPuzzleTimed] = useState(false)
  const [puzzleFinished, setPuzzleFinished] = useState(false)
  const [puzzleSeconds, setPuzzleSeconds] = useState(0)
  const [puzzleIndex, setPuzzleIndex] = useState(0)
  const [puzzleSelected, setPuzzleSelected] = useState('')
  const [puzzleOrdered, setPuzzleOrdered] = useState([])
  const [puzzleFeedback, setPuzzleFeedback] = useState('')
  const [puzzleScore, setPuzzleScore] = useState(0)
  const [puzzleShowHint, setPuzzleShowHint] = useState(false)
  const [puzzleProgress, setPuzzleProgress] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('bayyan-german-puzzles') || 'null')
      return saved && typeof saved === 'object'
        ? { completed: Array.isArray(saved.completed) ? saved.completed : [], best: Number(saved.best || 0), dailyDate: saved.dailyDate || '', dailyCompleted: Number(saved.dailyCompleted || 0) }
        : { completed: [], best: 0, dailyDate: '', dailyCompleted: 0 }
    } catch {
      return { completed: [], best: 0, dailyDate: '', dailyCompleted: 0 }
    }
  })

  const allLessons = useMemo(() => units.flatMap(unit => unit.lessons), [])
  const completedCount = completedLessons.length
  const overallProgress = Math.round((completedCount / allLessons.length) * 100)
  const currentQuestion = lessonQuestions[questionIndex]
  const currentConversation = conversation[conversationIndex]
  const recommendedUnit = Math.max(1, Math.min(Number(placementResult?.recommendedUnit || 1), units.length))
  const recommendedStartIndex = (recommendedUnit - 1) * 3

  const puzzleQuestions = useMemo(() => {
    const filtered = puzzleMode === 'all' ? puzzleBank : puzzleMode === 'daily' ? puzzleBank.filter(q => q.level === 'A1' || q.level === 'A2' || q.level === 'B1') : puzzleBank.filter(q => q.type === puzzleMode)
    return shuffleArray(filtered).slice(0, puzzleMode === 'daily' ? 5 : 8)
  }, [puzzleMode, puzzleRunId])
  const currentPuzzle = puzzleQuestions[puzzleIndex]

  useEffect(() => {
    localStorage.setItem('bayyan-german-puzzles', JSON.stringify(puzzleProgress))
  }, [puzzleProgress])

  useEffect(() => {
    if (!puzzleTimed || puzzleFinished || activeNav !== 'puzzles') return
    if (puzzleSeconds <= 0) { setPuzzleFinished(true); setPuzzleFeedback('انتهى الوقت! جرّب مرة أخرى لتحسّن نتيجتك.'); return }
    const timer = window.setTimeout(() => setPuzzleSeconds(value => value - 1), 1000)
    return () => window.clearTimeout(timer)
  }, [puzzleTimed, puzzleFinished, puzzleSeconds, activeNav])

  function startPuzzleSession(mode = 'all', timed = false) {
    setPuzzleMode(mode)
    setPuzzleStarted(true)
    setPuzzleTimed(timed)
    setPuzzleIndex(0)
    setPuzzleSelected('')
    setPuzzleOrdered([])
    setPuzzleFeedback('')
    setPuzzleScore(0)
    setPuzzleFinished(false)
    setPuzzleShowHint(false)
    setPuzzleSeconds(timed ? 60 : 0)
    setPuzzleRunId(value => value + 1)
    setActiveNav('puzzles')
    setPhase('world')
    setShowMobileMenu(false)
  }

  function answerPuzzle() {
    if (!currentPuzzle || puzzleFeedback || puzzleFinished) return
    const correct = currentPuzzle.type === 'order'
      ? JSON.stringify(puzzleOrdered) === JSON.stringify(currentPuzzle.answer)
      : puzzleSelected === currentPuzzle.answer
    if (correct) {
      setPuzzleScore(value => value + 1)
      setPuzzleFeedback(`ممتاز! ${currentPuzzle.explanation}`)
    } else {
      setPuzzleFeedback(`مش مشكلة! الإجابة الصحيحة: ${Array.isArray(currentPuzzle.answer) ? currentPuzzle.answer.join(' ') : currentPuzzle.answer}. ${currentPuzzle.explanation}`)
    }
  }

  function advancePuzzle() {
    if (puzzleIndex + 1 >= puzzleQuestions.length) {
      const today = getCairoDate()
      const finalScore = puzzleScore
      const dailyCompleted = puzzleProgress.dailyDate === today ? puzzleProgress.dailyCompleted : 0
      const completed = [...new Set([...(puzzleProgress.completed || []), ...puzzleQuestions.map(q => q.id)])]
      setPuzzleProgress({ completed, best: Math.max(puzzleProgress.best || 0, finalScore), dailyDate: today, dailyCompleted: dailyCompleted + (puzzleMode === 'daily' ? 1 : 0) })
      if (finalScore > 0) addXp(finalScore * 5)
      setPuzzleFinished(true)
      return
    }
    setPuzzleIndex(value => value + 1)
    setPuzzleSelected('')
    setPuzzleOrdered([])
    setPuzzleFeedback('')
    setPuzzleShowHint(false)
  }

  function addPuzzleWord(word, index) {
    if (puzzleFeedback) return
    setPuzzleOrdered(value => [...value, word])
  }


  // Previous units remain available for review. The recommended starting lesson is unlocked,
  // then the learner continues sequentially from that point.
  const nextUnlockedLesson = allLessons.find((lesson, index) => {
    if (completedLessons.includes(lesson.id)) return false
    if (index < recommendedStartIndex) return false
    return index === recommendedStartIndex || completedLessons.includes(allLessons[index - 1]?.id)
  }) || allLessons.find((lesson, index) =>
    index < recommendedStartIndex && !completedLessons.includes(lesson.id)
  ) || null

useEffect(() => {
  localStorage.setItem('bayyan-german-xp', String(xp))

  let active = true

  async function syncXP() {
    const { data: { user }, error: userError } =
      await supabase.auth.getUser()

    if (userError || !user || !active) return

    setCurrentUserId(user.id)

    const { error } = await supabase.rpc('sync_my_xp', {
      p_total_xp: xp,
    })

    if (error) {
      console.error('XP sync failed:', error)
    }
  }

  syncXP()

  return () => {
    active = false
  }
}, [xp])

  useEffect(() => {
    localStorage.setItem('bayyan-german-completed-lessons', JSON.stringify(completedLessons))
    localStorage.setItem('bayyan-german-lesson-1', completedLessons.includes('de-lesson-1') ? 'done' : 'not-done')
  }, [completedLessons])

  useEffect(() => {
    let active = true

    async function loadDailyStreak() {
      const { data: { user }, error: userError } = await supabase.auth.getUser()
      if (userError || !user || !active) return

      const { data, error } = await supabase
        .from('student_profiles')
        .select('daily_streak, longest_streak')
        .eq('user_id', user.id)
        .maybeSingle()

      if (error) {
        console.error('Could not load daily streak:', error)
        return
      }

      if (active) {
        setStreak(data?.daily_streak || 0)
        setLongestStreak(data?.longest_streak || 0)
      }
    }

    loadDailyStreak()
    return () => { active = false }
  }, [])

  useEffect(() => {
    let active = true

    async function loadDailyQuests() {
      const { data: { user }, error: userError } = await supabase.auth.getUser()
      if (userError || !user || !active) {
        setDailyQuestLoaded(true)
        return
      }

      const today = getCairoDate()
      const { data, error } = await supabase
        .from('daily_quest_progress')
        .select('lessons_completed, xp_earned, correct_answers, bonus_claimed')
        .eq('user_id', user.id)
        .eq('quest_date', today)
        .maybeSingle()

      if (error) {
        console.error('Daily quests load failed:', error)
      } else if (data && active) {
        setDailyQuest({
          date: today,
          lessonsCompleted: data.lessons_completed || 0,
          xpEarned: data.xp_earned || 0,
          correctAnswers: data.correct_answers || 0,
          bonusClaimed: Boolean(data.bonus_claimed),
        })
      } else if (active) {
        setDailyQuest(current => current.date === today ? current : readDailyQuestProgress())
      }

      if (active) setDailyQuestLoaded(true)
    }

    loadDailyQuests()
    return () => { active = false }
  }, [])

  useEffect(() => {
    localStorage.setItem('bayyan-german-daily-quests', JSON.stringify(dailyQuest))
    if (!dailyQuestLoaded) return

    let active = true
    async function saveDailyQuests() {
      const { data: { user }, error: userError } = await supabase.auth.getUser()
      if (userError || !user || !active) return

      const { error } = await supabase
        .from('daily_quest_progress')
        .upsert({
          user_id: user.id,
          quest_date: dailyQuest.date,
          lessons_completed: dailyQuest.lessonsCompleted,
          xp_earned: dailyQuest.xpEarned,
          correct_answers: dailyQuest.correctAnswers,
          bonus_claimed: dailyQuest.bonusClaimed,
        }, { onConflict: 'user_id,quest_date' })

      if (error) console.error('Daily quests save failed:', error)
    }

    saveDailyQuests()
    return () => { active = false }
  }, [dailyQuest, dailyQuestLoaded])

  useEffect(() => {
    let active = true
    async function loadEquippedCosmetics() {
      const { data: { user }, error: authError } = await supabase.auth.getUser()
      if (authError || !user) return
      const { data, error } = await supabase.from('student_profiles')
        .select('equipped_theme,equipped_mascot,equipped_profile')
        .eq('user_id', user.id).maybeSingle()
      if (error) {
        console.error('Could not load equipped cosmetics:', error)
        return
      }
      if (active) setEquippedItems({
        theme: data?.equipped_theme || '',
        mascot: data?.equipped_mascot || '',
        profile: data?.equipped_profile || '',
      })
    }
    loadEquippedCosmetics()
    return () => { active = false }
  }, [])

  useEffect(() => {
    if (activeNav !== 'store') return
    let active = true

    async function loadStore() {
      setStoreLoading(true)
      setStoreMessage('')
      const { data: { user }, error: authError } = await supabase.auth.getUser()
      if (authError || !user) {
        if (active) {
          setStoreMessage('سجّل الدخول أو ادخل كضيف لفتح المتجر.')
          setStoreLoading(false)
        }
        return
      }

      const [walletResult, itemsResult, inventoryResult, profileResult] = await Promise.all([
        supabase.from('student_wallets').select('coins').eq('user_id', user.id).maybeSingle(),
        supabase.from('store_items').select('item_key,name,description,category,price,icon').eq('active', true).order('price'),
        supabase.from('student_inventory').select('item_key').eq('user_id', user.id),
        supabase.from('student_profiles').select('equipped_theme,equipped_mascot,equipped_profile').eq('user_id', user.id).maybeSingle(),
      ])

      if (!active) return
      const loadError = walletResult.error || itemsResult.error || inventoryResult.error || profileResult.error
      if (loadError) {
        console.error('Store load failed:', loadError)
        setStoreMessage('تعذر تحميل المتجر. تأكد من تشغيل SQL الخاص بالمتجر.')
      } else {
        setWalletCoins(walletResult.data?.coins || 0)
        setStoreItems(itemsResult.data || [])
        setOwnedItems((inventoryResult.data || []).map(item => item.item_key))
        setEquippedItems({
          theme: profileResult.data?.equipped_theme || '',
          mascot: profileResult.data?.equipped_mascot || '',
          profile: profileResult.data?.equipped_profile || '',
        })
      }
      setStoreLoading(false)
    }

    loadStore()
    return () => { active = false }
  }, [activeNav])

  async function buyStoreItem(item) {
    if (!item || purchasingItem) return
    setPurchasingItem(item.item_key)
    setStoreMessage('')
    const { data, error } = await supabase.rpc('purchase_store_item', {
      p_item_key: item.item_key,
    })

    if (error) {
      console.error('Store purchase failed:', error)
      const message = error.message || ''
      setStoreMessage(
        message.includes('Not enough coins')
          ? 'رصيدك من العملات مش كفاية لشراء العنصر ده.'
          : message.includes('already own')
            ? 'أنت تمتلك العنصر ده بالفعل.'
            : 'حصلت مشكلة أثناء الشراء. جرّب مرة تانية.'
      )
    } else {
      const result = Array.isArray(data) ? data[0] : data
      setWalletCoins(result?.coins_balance ?? Math.max(0, walletCoins - item.price))
      setOwnedItems(current => current.includes(item.item_key) ? current : [...current, item.item_key])
      setStoreMessage(`مبروك! اشتريت ${item.name} بنجاح 🎉`)
    }
    setPurchasingItem('')
  }

  async function equipStoreItem(item) {
    if (!item || !ownedItems.includes(item.item_key) || equippingItem) return
    const column = item.category === 'themes' ? 'equipped_theme'
      : item.category === 'mascots' ? 'equipped_mascot'
      : item.category === 'profile' ? 'equipped_profile' : null
    const stateKey = item.category === 'themes' ? 'theme'
      : item.category === 'mascots' ? 'mascot' : 'profile'
    if (!column) return
    setEquippingItem(item.item_key)
    setStoreMessage('')
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      setStoreMessage('سجّل الدخول لتفعيل العنصر.')
      setEquippingItem('')
      return
    }
    const { error } = await supabase.from('student_profiles')
      .update({ [column]: item.item_key })
      .eq('user_id', user.id)
    if (error) {
      console.error('Equip store item failed:', error)
      setStoreMessage('تعذر تفعيل العنصر. تأكد من تشغيل تحديث قاعدة البيانات.')
    } else {
      setEquippedItems(current => ({ ...current, [stateKey]: item.item_key }))
      setStoreMessage(`تم تفعيل ${item.name} بنجاح ✨`)
    }
    setEquippingItem('')
  }

  function renderStore() {
    const categories = [
      { key: 'all', label: 'الكل' },
      { key: 'themes', label: '🎨 الثيمات' },
      { key: 'mascots', label: '🦊 الشخصيات' },
      { key: 'profile', label: '✨ الملف الشخصي' },
    ]
    const visibleItems = storeItems.filter(item =>
      storeCategory === 'all' || item.category === storeCategory
    )

    return (
      <section className="sp-store-page">
        <div className="sp-store-hero">
          <div>
            <span className="sp-kicker">BAYYAN REWARDS</span>
            <h1>متجر بَيِّن 🛍️</h1>
            <p>حوّل إنجازاتك إلى لمسات مميزة في رحلتك التعليمية.</p>
          </div>
          <div className="sp-store-wallet">
            <span>🪙</span>
            <div><small>رصيدك الحالي</small><strong>{walletCoins} Coins</strong></div>
          </div>
        </div>

        <div className="sp-store-intro">
          <span>🎁</span>
          <div><strong>كل درس مكتمل = 10 Coins</strong><small>اجمع العملات بالتعلم واستخدمها لفتح مكافآت جديدة.</small></div>
        </div>

        <div className="sp-store-categories">
          {categories.map(category => (
            <button key={category.key}
              className={storeCategory === category.key ? 'active' : ''}
              onClick={() => setStoreCategory(category.key)}>
              {category.label}
            </button>
          ))}
        </div>

        {storeMessage && <p className="sp-store-message" role="status">{storeMessage}</p>}
        {storeLoading ? (
          <div className="sp-store-empty"><div>⏳</div><h2>بنجهز المتجر...</h2></div>
        ) : visibleItems.length === 0 ? (
          <div className="sp-store-empty"><div>🎁</div><h2>مفيش عناصر في القسم ده حاليًا</h2></div>
        ) : (
          <div className="sp-store-grid">
            {visibleItems.map(item => {
              const owned = ownedItems.includes(item.item_key)
              const busy = purchasingItem === item.item_key
              const affordable = walletCoins >= item.price
              return (
                <article className={`sp-store-item ${owned ? 'owned' : ''}`} key={item.item_key}>
                  <div className="sp-store-item-art"><span>{item.icon}</span>{owned && <b>{equippedItems[item.category === 'themes' ? 'theme' : item.category === 'mascots' ? 'mascot' : 'profile'] === item.item_key ? 'مفعّل ✓' : 'مملوك ✓'}</b>}</div>
                  <div className="sp-store-item-copy">
                    <small>{item.category === 'themes' ? 'ثيم' : item.category === 'mascots' ? 'شخصية' : 'ملف شخصي'}</small>
                    <h3>{item.name}</h3><p>{item.description}</p>
                  </div>
                  <div className="sp-store-item-footer">
                    <strong>🪙 {item.price}</strong>
                    <button className="sp-button sp-button-primary"
                      disabled={busy || Boolean(purchasingItem) || Boolean(equippingItem) || (!owned && !affordable)}
                      onClick={() => owned ? equipStoreItem(item) : buyStoreItem(item)}>
                      {busy ? 'جاري الشراء...' : equippingItem === item.item_key ? 'جاري التفعيل...' : owned ? (equippedItems[item.category === 'themes' ? 'theme' : item.category === 'mascots' ? 'mascot' : 'profile'] === item.item_key ? 'مفعّل ✓' : 'تفعيل') : affordable ? 'شراء' : 'عملات غير كافية'}
                    </button>
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </section>
    )
  }

  function speak(text) {
    if (!('speechSynthesis' in window)) {
      setFeedback('المتصفح لا يدعم تشغيل النطق الصوتي.')
      return
    }
    window.speechSynthesis.cancel()
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.lang = 'de-DE'
    utterance.rate = 0.85
    window.speechSynthesis.speak(utterance)
  }

  function addXp(amount) {
    setXp(current => current + amount)
    setDailyQuest(current => {
      const today = getCairoDate()
      const base = current.date === today ? current : readDailyQuestProgress()
      return { ...base, xpEarned: base.xpEarned + amount }
    })
  }

  function awardCorrectAnswer() {
    addXp(10)
    setDailyQuest(current => {
      const today = getCairoDate()
      const base = current.date === today ? current : readDailyQuestProgress()
      return { ...base, correctAnswers: base.correctAnswers + 1 }
    })
  }

  function claimDailyBonus() {
    const allDone = dailyQuest.lessonsCompleted >= 1 &&
      dailyQuest.xpEarned >= 50 &&
      dailyQuest.correctAnswers >= 3

    if (!allDone || dailyQuest.bonusClaimed) return
    setDailyQuest(current => ({ ...current, bonusClaimed: true }))
    addXp(30)
  }

  function resetLessonActivities() {
    setQuestionPool(defaultQuestions)
    setLessonVocabulary(defaultVocabulary)
    setLessonQuestions([])
    setQuestionIndex(0)
    setSelectedAnswer('')
    setFeedback('')
    setSelectedWords([])
    setAvailableWords(shuffleArray(defaultSentenceWords))
    setConversation(defaultConversation)
    setConversationIndex(0)
    setConversationRewarded(false)
    setLessonRewarded(false)
  }

  async function generateNewLesson(topicOverride) {
    const topic = (topicOverride || aiTopic).trim()
    if (!topic) {
      setAiMessage('اكتب موضوع الدرس الأول.')
      return
    }

    setAiLoading(true)
    setAiMessage('جاري إعداد مغامرتك الألمانية...')
    try {
      const { data, error } = await supabase.functions.invoke('bayyan-ai', {
        body: {
          mode: 'lesson', topic, language: 'German',
          estimatedLevel: placementResult?.estimatedLevel || 'A1',
          unitNumber: activeLesson?.unitNumber || 1,
          lessonNumber: activeLesson?.lessonNumber || 1,
          learningPathSize: 50,
        },
      })
      if (error) throw error

      const rawLesson = data?.result ?? data?.lesson ?? data
      const lesson = typeof rawLesson === 'string' ? JSON.parse(rawLesson) : rawLesson
      if (!lesson || !Array.isArray(lesson.questions) || !Array.isArray(lesson.vocabulary) ||
        lesson.questions.length === 0 || lesson.vocabulary.length === 0) {
        throw new Error('الدرس الذي وصلنا غير مكتمل.')
      }

      const validQuestions = lesson.questions.filter(item =>
        item.question && Array.isArray(item.options) && item.answer && item.options.includes(item.answer)
      )
      const validVocabulary = lesson.vocabulary
        .filter(item => item.word && item.meaning)
        .map(item => ({
          word: item.word,
          meaning: item.meaning,
          pronunciation: item.pronunciation || '',
          example: item.example || '',
        }))
      if (!validQuestions.length || !validVocabulary.length) {
        throw new Error('لم يتم إنشاء محتوى صالح للدرس.')
      }

      setQuestionPool(validQuestions)
      setLessonVocabulary(validVocabulary)
      setLessonTitle(lesson.title || `درس: ${topic}`)
      setConversation(Array.isArray(lesson.conversation) && lesson.conversation.length
        ? lesson.conversation : defaultConversation)
      setConversationIndex(0)
      setConversationRewarded(false)
      setLessonRewarded(false)
      setAiMessage('تم إنشاء الدرس بنجاح! استعد للمغامرة.')
      setPhase('learn')
    } catch (error) {
      console.error('German AI lesson error:', error)
      if (error?.context) {
        try {
          console.error('GERMAN AI SERVER DETAILS:', await error.context.clone().json())
        } catch {
          console.error('Could not read server error details')
        }
      }
      setAiMessage('لم نتمكن من إنشاء الدرس الآن. تأكد من إعداد خدمة bayyan-ai في Supabase.')
      setPhase('world')
    } finally {
      setAiLoading(false)
    }
  }

  async function finishPlacementTest(finalAnswers) {
    setPlacementSaving(true)
    setPlacementFeedback('')
    try {
      const total = finalAnswers.length
      const correct = finalAnswers.filter(item => item.is_correct).length
      const accuracy = total ? Math.round((correct / total) * 100) : 0
      const byLevel = {
        A1: { total: 0, correct: 0 },
        A2: { total: 0, correct: 0 },
        B1: { total: 0, correct: 0 },
        B2: { total: 0, correct: 0 },
      }
      const bySkill = {}

      finalAnswers.forEach(item => {
        if (byLevel[item.level]) {
          byLevel[item.level].total += 1
          if (item.is_correct) byLevel[item.level].correct += 1
        }
        if (!bySkill[item.skill]) bySkill[item.skill] = { total: 0, correct: 0 }
        bySkill[item.skill].total += 1
        if (item.is_correct) bySkill[item.skill].correct += 1
      })

      let estimatedLevel = 'A1'
      if (byLevel.A2.correct >= 1 && accuracy >= 50) estimatedLevel = 'A2'
      if (byLevel.B1.correct >= 1 && byLevel.A2.correct >= 1 && accuracy >= 60) estimatedLevel = 'B1'
      if (byLevel.B2.correct >= 2 && byLevel.B1.correct >= 1 && accuracy >= 75) estimatedLevel = 'B2'

      // A practical starting point within this 50-unit learning path; this is an estimate, not an official CEFR certification.
      const unitByLevel = { A1: 1, A2: 11, B1: 26, B2: 36 }
      const result = {
        estimatedLevel,
        recommendedUnit: Math.min(unitByLevel[estimatedLevel], units.length),
        total,
        correct,
        accuracy,
        bySkill,
        byLevel,
      }

      const { data: { user }, error: userError } = await supabase.auth.getUser()
      if (userError) throw userError
      if (!user) throw new Error('سجّل كضيف أو ادخل لحسابك لحفظ النتيجة.')

      const { error: saveError } = await supabase.from('placement_tests').insert({
        user_id: user.id,
        language: 'German',
        estimated_level: estimatedLevel,
        recommended_unit: result.recommendedUnit,
        answers: finalAnswers,
        skill_analysis: result,
        completed: true,
      })
      if (saveError) throw saveError

      localStorage.setItem('bayyan-german-placement-result', JSON.stringify(result))
      localStorage.setItem('bayyan-german-placement-complete', 'true')
      setPlacementResult(result)
      setPhase('placement-result')
    } catch (error) {
      console.error('Placement test error:', error)
      setPlacementFeedback(error.message || 'حصل خطأ أثناء حفظ النتيجة.')
    } finally {
      setPlacementSaving(false)
    }
  }

  function handlePlacementAnswer(selectedAnswer) {
    if (!selectedAnswer || placementSaving || placementSelected) return
    const isCorrect = selectedAnswer === placementQuestion.answer
    const currentAnswer = {
      question_id: placementQuestion.id,
      level: placementQuestion.level,
      skill: placementQuestion.skill,
      question: placementQuestion.question,
      selected_answer: selectedAnswer,
      correct_answer: placementQuestion.answer,
      is_correct: isCorrect,
    }
    const updatedAnswers = [...placementAnswers, currentAnswer]
    const asked = [...placementAsked, placementQuestion.id]
    setPlacementAnswers(updatedAnswers)
    setPlacementSelected(selectedAnswer)
    setPlacementFeedback('')

    const nextLevelIndex = isCorrect
      ? Math.min(placementLevelIndex + 1, placementLevels.length - 1)
      : Math.max(placementLevelIndex - 1, 0)
    const availableQuestions = placementLevels
      .flatMap(level => placementQuestionBank[level])
      .filter(question => !asked.includes(question.id))

    if (updatedAnswers.length >= 8 || availableQuestions.length === 0) {
      finishPlacementTest(updatedAnswers)
      return
    }

    const targetLevel = placementLevels[nextLevelIndex]
    const nextQuestion = placementQuestionBank[targetLevel].find(question => !asked.includes(question.id))
      || availableQuestions[0]
    setPlacementLevelIndex(placementLevels.indexOf(nextQuestion.level))
    setPlacementAsked(asked)
    setPlacementQuestion(nextQuestion)
    setPlacementSelected('')
  }

  function startPathLesson(lesson) {
    if (aiLoading) return
    const lessonIndex = allLessons.findIndex(item => item.id === lesson.id)
    const isCompleted = completedLessons.includes(lesson.id)
    const isUnlocked = lessonIndex <= recommendedStartIndex ||
      completedLessons.includes(allLessons[lessonIndex - 1]?.id)
    if (!isUnlocked) {
      setAiMessage('🔒 أكمل الدرس السابق أولًا لفتح هذا الدرس.')
      return
    }
    setActiveLesson(lesson)
    setAiTopic(lesson.topic)
    setLessonTitle(lesson.title)
    setAiMessage('')
    resetLessonActivities()
    setPhase('loading')
    generateNewLesson(lesson.topic)
  }

  function startCustomLesson() {
    if (aiLoading) return
    if (!nextUnlockedLesson) {
      setAiMessage('🎉 أكملت كل دروس المسار المكوّن من 50 وحدة! أحسنت يا بطل.')
      return
    }
    const topic = aiTopic.trim()
    if (!topic) {
      setAiMessage('اكتب موضوع الدرس الذي تحب تعلمه.')
      return
    }
    setActiveLesson(nextUnlockedLesson)
    resetLessonActivities()
    setPhase('loading')
    generateNewLesson(topic)
  }

  function openPhase(nextPhase) {
    const order = ['learn', 'listen', 'quiz', 'build', 'conversation']
    const currentIndex = order.indexOf(phase)
    const nextIndex = order.indexOf(nextPhase)
    if (nextIndex === -1 || nextIndex > currentIndex + 1) return
    setFeedback('')
    setSelectedAnswer('')
    setPhase(nextPhase)
    setActiveNav('learn')
    if (nextPhase === 'build') {
      setSelectedWords([])
      setAvailableWords(shuffleArray(defaultSentenceWords))
    }
  }

  function startQuiz() {
    const uniqueQuestions = questionPool.filter((question, index, array) =>
      array.findIndex(item => item.question.trim().toLowerCase() === question.question.trim().toLowerCase()) === index
    )
    const selectedQuestions = shuffleArray(uniqueQuestions).slice(0, Math.min(5, uniqueQuestions.length))
    setLessonQuestions(selectedQuestions)
    setQuestionIndex(0)
    setSelectedAnswer('')
    setFeedback('')
    setPhase('quiz')
  }

  function checkAnswer() {
    if (!selectedAnswer || !currentQuestion || feedback) return
    if (selectedAnswer === currentQuestion.answer) {
      setFeedback('correct')
      awardCorrectAnswer()
    } else {
      setFeedback('wrong')
    }
  }

  function nextQuestion() {
    if (questionIndex < lessonQuestions.length - 1) {
      setQuestionIndex(current => current + 1)
      setSelectedAnswer('')
      setFeedback('')
    } else {
      setSelectedWords([])
      setAvailableWords(shuffleArray(defaultSentenceWords))
      setFeedback('')
      setPhase('build')
    }
  }

  function selectWord(word, index) {
    setSelectedWords(current => [...current, word])
    setAvailableWords(current => current.filter((_, i) => i !== index))
  }

  function removeWord(word, index) {
    setSelectedWords(current => current.filter((_, i) => i !== index))
    setAvailableWords(current => [...current, word])
  }

function checkSentence() {
  const userSentence = selectedWords.join(' ').trim()
  const expectedSentence = correctSentence.join(' ').trim()

  if (userSentence === expectedSentence) {
    setFeedback('correct')
    awardCorrectAnswer()
  } else {
    setFeedback('wrong')
  }
}

  function nextFromBuilder() {
    if (feedback !== 'correct') return
    setConversationIndex(0)
    setFeedback('')
    setPhase('conversation')
  }

  async function finishLesson() {
    const alreadyCompleted = completedLessons.includes(activeLesson.id)
    if (!alreadyCompleted) {
      setCompletedLessons(current => current.includes(activeLesson.id) ? current : [...current, activeLesson.id])
      const { data: coinData, error: coinError } = await supabase.rpc('claim_lesson_coins', {
        p_lesson_id: activeLesson.id,
      })
      if (coinError) {
        console.error('Lesson coin reward failed:', coinError)
      } else {
        const coinResult = Array.isArray(coinData) ? coinData[0] : coinData
        if (coinResult) setWalletCoins(coinResult.coins_balance || 0)
      }
      setDailyQuest(current => {
        const today = getCairoDate()
        const base = current.date === today ? current : readDailyQuestProgress()
        return { ...base, lessonsCompleted: base.lessonsCompleted + 1 }
      })
    }
    if (!lessonRewarded && !alreadyCompleted) {
      addXp(25)
      setLessonRewarded(true)
    }

    const { data, error } = await supabase.rpc('record_daily_study')
    if (error) {
      console.error('Daily streak update failed:', error)
      setAiMessage('تم إنهاء الدرس، لكن تعذر تحديث سلسلة الأيام. حاول تحديث الصفحة.')
    } else {
      const stats = Array.isArray(data) ? data[0] : data
      if (stats) {
        setStreak(stats.current_streak || 0)
        setLongestStreak(stats.best_streak || 0)
      }
    }

    setPhase('result')
  }

  function nextConversation() {
    if (conversationIndex < conversation.length - 1) {
      setConversationIndex(current => current + 1)
      return
    }
    if (!conversationRewarded) {
      addXp(15)
      setConversationRewarded(true)
    }
    finishLesson()
  }

  function restartLesson() {
    setPhase('world')
    setQuestionIndex(0)
    setLessonQuestions([])
    setSelectedAnswer('')
    setFeedback('')
    setSelectedWords([])
    setAvailableWords(shuffleArray(defaultSentenceWords))
    setConversationIndex(0)
    setConversationRewarded(false)
    setLessonRewarded(false)
    setActiveNav('learn')
  }

  function renderPlacement() {
    const progress = Math.min(100, Math.round((placementAnswers.length / 8) * 100))
    return (
      <div className="sp-placement">
        <div className="sp-placement-header">
          <span className="sp-placement-logo">BAYYAN</span>
          <span>اختبار تحديد المستوى</span>
          <button className="sp-placement-exit" onClick={() => setPhase('world')}>✕</button>
        </div>
        <div className="sp-placement-content">
          <div className="sp-placement-progress">
            <div className="sp-placement-progress-track"><div style={{ width: `${progress}%` }} /></div>
            <span>{Math.min(placementAnswers.length + 1, 8)} / 8</span>
          </div>
          <div className="sp-placement-level">المستوى الحالي: {placementQuestion.level}</div>
          <div className="sp-placement-card">
            <span className="sp-placement-skill">{placementQuestion.skill}</span>
            <h2>{placementQuestion.question}</h2>
            <div className="sp-placement-options">
              {placementQuestion.options.map((option, index) => (
                <button
                  key={`${placementQuestion.id}-${index}`}
                  className={`sp-placement-option ${placementSelected === option ? 'selected' : ''}`}
                  disabled={placementSaving || Boolean(placementSelected)}
                  onClick={() => handlePlacementAnswer(option)}
                >
                  <span>{String.fromCharCode(65 + index)}</span>{option}
                </button>
              ))}
            </div>
            {placementSaving && <p className="sp-placement-message">بنحسب مستواك وبنحفظ نتيجتك...</p>}
            {placementFeedback && (
              <>
                <p className="sp-placement-error">{placementFeedback}</p>
                {placementAnswers.length >= 8 && (
                  <button className="sp-button sp-button-primary" onClick={() => finishPlacementTest(placementAnswers)} disabled={placementSaving}>
                    حاول حفظ النتيجة مرة أخرى
                  </button>
                )}
              </>
            )}
          </div>
          <p className="sp-placement-note">جاوب على قد مستواك الحقيقي. الأسئلة هتتغير حسب إجاباتك.</p>
        </div>
      </div>
    )
  }

  function renderPlacementResult() {
    const levelDescriptions = {
      A1: 'مبتدئ — هتبدأ بتعلم الأساسيات.',
      A2: 'أساسي — عندك معرفة أولية بالألمانية.',
      B1: 'متوسط — تقدر تفهم وتتواصل في مواقف كثيرة.',
      B2: 'فوق المتوسط — عندك قدرة جيدة على استخدام اللغة.',
    }
    return (
      <div className="sp-placement sp-placement-result">
        <div className="sp-placement-header">
          <span className="sp-placement-logo">BAYYAN</span><span>نتيجة تحديد المستوى</span>
        </div>
        <div className="sp-placement-result-card">
          <div className="sp-placement-trophy">🏆</div>
          <p>مستواك التقديري في الألمانية</p>
          <h1>{placementResult.estimatedLevel}</h1>
          <h3>{levelDescriptions[placementResult.estimatedLevel]}</h3>
          <div className="sp-placement-stats">
            <div><strong>{placementResult.correct}/{placementResult.total}</strong><span>إجابات صحيحة</span></div>
            <div><strong>{placementResult.accuracy}%</strong><span>دقة الإجابات</span></div>
            <div><strong>{placementResult.recommendedUnit}</strong><span>وحدة البداية المقترحة</span></div>
          </div>
          <div className="sp-placement-skills">
            <h3>تحليل مهاراتك</h3>
            {Object.entries(placementResult.bySkill || {}).map(([skill, data]) => (
              <div className="sp-placement-skill-row" key={skill}>
                <span>{skill}</span><strong>{data.correct}/{data.total}</strong>
              </div>
            ))}
          </div>
          <button className="sp-placement-start" onClick={() => setPhase('world')}>ابدأ رحلة التعلم ←</button>
          <p className="sp-placement-note">النتيجة تقديرية لأغراض التعلم وليست شهادة CEFR معتمدة.</p>
        </div>
      </div>
    )
  }


  function shuffleMatchItems(items) {
    const copy = [...items]
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[copy[i], copy[j]] = [copy[j], copy[i]]
    }
    return copy
  }

  function startMatches() {
    const source = (Array.isArray(lessonVocabulary) ? lessonVocabulary : [])
      .filter(item => item?.word && item?.meaning)
    const selected = shuffleMatchItems(source).slice(0, 6).map((item, index) => ({
      id: `${index}-${String(item.word)}-${String(item.meaning)}`,
      word: String(item.word),
      meaning: String(item.meaning),
    }))
    setMatchPairs(selected)
    setMatchWords(shuffleMatchItems(selected))
    setMatchMeanings(shuffleMatchItems(selected))
    setMatchSelectedWord('')
    setMatchSelectedMeaning('')
    setMatchFound([])
    setMatchScore(0)
    setMatchMessage(selected.length ? 'اختار كلمة، وبعدها اختار معناها الصحيح.' : 'افتح درسًا وحمّل مفرداته أولًا، ثم ارجع للعبة.')
    setMatchRewarded(false)
    setActiveNav('matches')
    setShowMobileMenu(false)
  }

  function chooseMatch(side, id) {
    if (matchFound.includes(id)) return
    const other = side === 'word' ? matchSelectedMeaning : matchSelectedWord
    if (!other) {
      side === 'word' ? setMatchSelectedWord(id) : setMatchSelectedMeaning(id)
      setMatchMessage('اختيار جيد! اختار الطرف المطابق.')
      return
    }
    if (other === id) {
      const nextFound = [...matchFound, id]
      setMatchFound(nextFound)
      setMatchScore(score => score + 1)
      setMatchMessage('إجابة صحيحة! ممتاز 🎉')
      if (nextFound.length === matchPairs.length && matchPairs.length > 0 && !matchRewarded) {
        setXp(current => current + 30)
        setMatchRewarded(true)
        setMatchMessage('كل المطابقات صحيحة! حصلت على +30 XP 🏆')
      }
    } else {
      setMatchMessage('مش دي المطابقة الصحيحة، جرّب تاني 💪')
    }
    setMatchSelectedWord('')
    setMatchSelectedMeaning('')
  }

  function renderMatchesPage() {
    const finished = matchPairs.length > 0 && matchFound.length === matchPairs.length
    const tileStyle = (selected, matched) => ({
      minHeight: 64, width: '100%', padding: '14px 16px', borderRadius: 15,
      border: `2px solid ${matched ? '#35a879' : selected ? 'var(--sp-primary, #6576c5)' : 'var(--sp-border, #e2e5f2)'}`,
      background: matched ? 'rgba(53,168,121,.12)' : selected ? 'rgba(101,118,197,.12)' : 'var(--sp-card, #fff)',
      color: 'var(--sp-text, #343a58)', fontWeight: 800, cursor: matched ? 'default' : 'pointer',
      textAlign: 'center', opacity: matched ? .72 : 1,
    })
    return (
      <section className="sp-content-section" style={{ width: '100%', maxWidth: 980, margin: '0 auto', gap: 20 }}>
        <div className="sp-welcome-banner" style={{ alignItems: 'center' }}>
          <div className="sp-welcome-copy">
            <span className="sp-kicker">BAYYAN MATCH GAME · 🇩🇪</span>
            <h1>لعبة المطابقة <span>Matches</span></h1>
            <p>وصّل كل كلمة بمعناها الصحيح في {lessonTitle}، واجمع النقاط!</p>
          </div>
          <div style={{ fontSize: 54 }} aria-hidden="true">🧩</div>
        </div>
        <div className="sp-puzzle-hero-stats" style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
          <div><strong>{matchScore}/{matchPairs.length}</strong><small>مطابقات صحيحة</small></div>
          <div><strong>{matchPairs.length ? Math.round(matchFound.length / matchPairs.length * 100) : 0}%</strong><small>التقدم</small></div>
          <div><strong>+30</strong><small>XP عند الإكمال</small></div>
        </div>
        <div className="sp-activity-section" style={{ padding: 'clamp(18px, 3vw, 30px)', borderRadius: 20 }}>
          {matchPairs.length === 0 ? (
            <div style={{ textAlign: 'center', padding: 24 }}>
              <div style={{ fontSize: 48 }}>🎯</div>
              <h2>جاهز لتحدي المطابقة؟</h2>
              <p>هنستخدم كلمات ومعاني من مفردات الدرس الحالي.</p>
              <button className="sp-button sp-button-primary" onClick={startMatches}>ابدأ الجولة</button>
            </div>
          ) : (
            <>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 14 }}>
                <div style={{ display: 'grid', gap: 10 }}>
                  <h3 style={{ textAlign: 'center', margin: '0 0 6px' }}>الكلمات</h3>
                  {matchWords.map(item => <button key={`w-${item.id}`} type="button" disabled={matchFound.includes(item.id)} onClick={() => chooseMatch('word', item.id)} style={tileStyle(matchSelectedWord === item.id, matchFound.includes(item.id))}>{item.word}{matchFound.includes(item.id) ? ' ✓' : ''}</button>)}
                </div>
                <div style={{ display: 'grid', gap: 10 }}>
                  <h3 style={{ textAlign: 'center', margin: '0 0 6px' }}>المعاني</h3>
                  {matchMeanings.map(item => <button key={`m-${item.id}`} type="button" disabled={matchFound.includes(item.id)} onClick={() => chooseMatch('meaning', item.id)} style={tileStyle(matchSelectedMeaning === item.id, matchFound.includes(item.id))}>{item.meaning}{matchFound.includes(item.id) ? ' ✓' : ''}</button>)}
                </div>
              </div>
              <p role="status" aria-live="polite" style={{ textAlign: 'center', fontWeight: 800, marginTop: 18 }}>{finished ? '🏆 أحسنت! أنهيت الجولة بنجاح.' : matchMessage}</p>
              <div style={{ display: 'flex', justifyContent: 'center', gap: 10, flexWrap: 'wrap' }}>
                <button className="sp-button sp-button-ghost" onClick={startMatches}>إعادة الجولة ↻</button>
                <button className="sp-button sp-button-primary" onClick={() => { setActiveNav('learn'); setPhase('world') }}>العودة للتعلم</button>
              </div>
            </>
          )}
        </div>
      </section>
    )
  }

  function renderLessonContent() {
    if (phase === 'placement') return renderPlacement()
    if (phase === 'placement-result' && placementResult) return renderPlacementResult()

    if (phase === 'loading') {
      return (
        <section className="sp-loading-screen">
          <div className="sp-loading-mascot">🦊</div><div className="sp-loading-spinner" />
          <h1>بَيِّن بيجهز مغامرتك!</h1><p>بنحضّر الكلمات والأسئلة والمحادثة...</p>
        </section>
      )
    }

    if (phase === 'learn') {
      return (
        <section className="sp-content-section">
          <div className="sp-lesson-unit-label">📍 {activeLesson.title}</div>
          <div className="sp-section-title">
            <span className="sp-kicker">المرحلة الأولى · الكلمات</span>
            <h1>{lessonTitle}</h1><p>تعرّف على الكلمات الجديدة واستمع إلى نطقها.</p>
          </div>
          <div className="sp-vocabulary-grid">
            {lessonVocabulary.map((item, index) => (
              <article className="sp-word-card" key={`${item.word}-${index}`}>
                <span className="sp-word-index">{String(index + 1).padStart(2, '0')}</span>
                <h2>{item.word}</h2>
                {item.pronunciation && <span className="sp-pronunciation">{item.pronunciation}</span>}
                <strong>{item.meaning}</strong>
                {item.example && <p>{item.example}</p>}
                <button className="sp-sound-button" onClick={() => speak(item.word)}>🔊 استمع للنطق</button>
              </article>
            ))}
          </div>
          <div className="sp-action-row">
            <button className="sp-button sp-button-ghost" onClick={() => setPhase('world')}>رجوع للخريطة</button>
            <button className="sp-button sp-button-primary" onClick={() => openPhase('listen')}>التالي: الاستماع ←</button>
          </div>
        </section>
      )
    }

    if (phase === 'listen') {
      return (
        <section className="sp-content-section sp-activity-section">
          <span className="sp-kicker">المرحلة الثانية · الاستماع</span>
          <h1>افتح أذنك للألمانية 🎧</h1><p>استمع إلى الكلمات أكثر من مرة، وحاول تكرارها بصوت عالٍ.</p>
          <div className="sp-listen-card">
            <div className="sp-big-emoji">🎧</div><h2>تدريب النطق والاستماع</h2>
            <div className="sp-listen-list">
              {lessonVocabulary.slice(0, 6).map(item => (
                <button key={item.word} onClick={() => speak(item.word)}>
                  <span>🔊</span><strong>{item.word}</strong><small>{item.meaning}</small>
                </button>
              ))}
            </div>
          </div>
          <button className="sp-button sp-button-primary" onClick={startQuiz}>أنا مستعد للاختبار ←</button>
        </section>
      )
    }

    if (phase === 'quiz') {
      return (
        <section className="sp-content-section sp-activity-section">
          <span className="sp-kicker">المرحلة الثالثة · الاختبار</span><h1>حان وقت التحدي ⭐</h1>
          {currentQuestion ? (
            <div className="sp-quiz-card">
              <div className="sp-quiz-progress">
                <span>السؤال {questionIndex + 1} من {lessonQuestions.length}</span>
                <div><span style={{ width: `${((questionIndex + 1) / lessonQuestions.length) * 100}%` }} /></div>
              </div>
              <div className="sp-big-emoji">🤔</div><h2>{currentQuestion.question}</h2>
              <div className="sp-options-grid">
                {currentQuestion.options.map(option => (
                  <button key={option} className={`sp-option ${selectedAnswer === option ? 'selected' : ''}`}
                    disabled={!!feedback} onClick={() => setSelectedAnswer(option)}>{option}</button>
                ))}
              </div>
              {feedback === 'correct' && <div className="sp-feedback success">إجابة صحيحة! رائع جدًا 🎉 +10 XP</div>}
              {feedback === 'wrong' && <div className="sp-feedback error">مش مشكلة، حاول تاني! الإجابة الصحيحة: {currentQuestion.answer}</div>}
              <button className="sp-button sp-button-primary sp-wide-button"
                disabled={!selectedAnswer && !feedback} onClick={feedback ? nextQuestion : checkAnswer}>
                {feedback ? (questionIndex < lessonQuestions.length - 1 ? 'السؤال التالي ←' : 'إلى تركيب الجمل ←') : 'تأكيد الإجابة'}
              </button>
            </div>
          ) : (
            <div className="sp-quiz-card"><h2>لا توجد أسئلة متاحة حاليًا.</h2>
              <button className="sp-button sp-button-primary" onClick={startQuiz}>حاول مرة أخرى</button></div>
          )}
        </section>
      )
    }

    if (phase === 'build') {
      return (
        <section className="sp-content-section sp-activity-section">
          <span className="sp-kicker">المرحلة الرابعة · تركيب الجمل</span>
          <h1>رتّب الكلمات وابنِ الجملة 🧩</h1><p>كوّن الجملة الألمانية الصحيحة باستخدام الكلمات المتاحة.</p>
          <div className="sp-quiz-card sp-builder-card">
            <div className="sp-builder-prompt">كيف تقول: «اسمي يحيى»؟</div>
            <div className="sp-selected-words">
              {selectedWords.length === 0 && <span>اختار الكلمات بالترتيب هنا</span>}
              {selectedWords.map((word, index) => (
                <button key={`${word}-${index}`} onClick={() => removeWord(word, index)}>{word}</button>
              ))}
            </div>
            <div className="sp-word-bank">
              {availableWords.map((word, index) => (
                <button key={`${word}-${index}`} onClick={() => selectWord(word, index)}>{word}</button>
              ))}
            </div>
            {feedback === 'correct' && <div className="sp-feedback success">ممتاز! Ich heiße Yehia 🎉</div>}
            {feedback === 'wrong' && <div className="sp-feedback error">الترتيب مش صحيح. حاول مرة تانية.</div>}
            <button className="sp-button sp-button-primary sp-wide-button"
              disabled={selectedWords.length !== correctSentence.length}
              onClick={feedback === 'correct' ? nextFromBuilder : checkSentence}>
              {feedback === 'correct' ? 'إلى المحادثة ←' : 'تحقق من الجملة'}
            </button>
          </div>
        </section>
      )
    }

    if (phase === 'conversation') {
      return (
        <section className="sp-content-section sp-activity-section">
          <span className="sp-kicker">المرحلة الخامسة · المحادثة</span>
          <h1>اتكلم بالألماني مع بَيِّن 🗣️</h1><p>اقرأ الحوار واستمع للجمل، وتعلّم كيف تستخدم اللغة.</p>
          <div className="sp-chat-card">
            <div className="sp-chat-header">
              <div className="sp-mascot-small">🦊</div>
              <div><strong>بَيِّن</strong><small>مرشدك اللغوي · متصل الآن</small></div><span className="sp-online-dot" />
            </div>
            <div className="sp-chat-messages">
              {conversation.slice(0, conversationIndex + 1).map((message, index) => (
                <div key={index} className={`sp-chat-message ${message.speaker === 'أنت' ? 'mine' : ''}`}>
                  <strong>{message.speaker}</strong><p>{message.english}</p><small>{message.arabic}</small>
                  <button onClick={() => speak(message.english)}>🔊</button>
                </div>
              ))}
            </div>
            <div className="sp-chat-footer">
              <span>{conversationIndex + 1} / {conversation.length}</span>
              <button className="sp-button sp-button-primary" onClick={nextConversation}>
                {conversationIndex < conversation.length - 1 ? 'التالي ←' : 'إنهاء الدرس'}
              </button>
            </div>
          </div>
        </section>
      )
    }

    if (phase === 'result') {
      const lessonWasCompleted = completedLessons.includes(activeLesson.id)
      return (
        <section className="sp-result-section">
          <div className="sp-result-trophy">🏆</div><span className="sp-kicker">Ausgezeichnet!</span>
          <h1>{lessonWasCompleted ? 'أحسنت! أنهيت مغامرتك' : 'رائع! أنهيت الدرس'}</h1>
          <p>كل خطوة صغيرة بتقربك من إتقان الألمانية. استمر!</p>
          <div className="sp-result-stats">
            <div><span>⭐</span><strong>{xp}</strong><small>إجمالي XP</small></div>
            <div><span>📚</span><strong>{completedLessons.length}</strong><small>دروس مكتملة</small></div>
            <div><span>🔥</span><strong>{streak}</strong><small>أيام متتالية</small></div>
            <div><span>🏆</span><strong>{longestStreak}</strong><small>أفضل سلسلة</small></div>
          </div>
          <div className="sp-result-next">{nextUnlockedLesson
            ? `الدرس التالي جاهز: ${nextUnlockedLesson.title} 🔓` : 'يا بطل! أكملت كل وحدات المسار 🎉'}</div>
          <div className="sp-result-actions">
            <button className="sp-button sp-button-ghost" onClick={restartLesson}>خريطة التعلم</button>
            {nextUnlockedLesson && <button className="sp-button sp-button-primary" onClick={() => startPathLesson(nextUnlockedLesson)}>الدرس التالي ←</button>}
          </div>
        </section>
      )
    }
    return null
  }

  return (
    <div className={`spanish-course german-course sp-app ${equippedItems.theme === 'theme-ocean' ? 'sp-theme-ocean' : equippedItems.theme === 'theme-sunset' ? 'sp-theme-sunset' : equippedItems.theme === 'theme-lavender' ? 'sp-theme-lavender' : ''}`} dir="rtl">
      <header className="sp-topbar">
        <button className="sp-mobile-menu" onClick={() => setShowMobileMenu(value => !value)} aria-label="فتح القائمة">☰</button>
        <a href="/" className="sp-brand"><span className="sp-brand-mark">ب</span><span><strong>BAYYAN</strong><small>لغتك عالمك</small></span></a>
        <div className="sp-course-label"><span>🇩🇪</span><strong>الألمانية</strong><small>المستوى {placementResult?.estimatedLevel || 'المبتدئ'}</small></div>
        <div className="sp-top-stats">
          <div className="sp-top-stat streak"><span>🔥</span><strong>{streak}</strong></div>
          <div className="sp-top-stat gems"><span>🪙</span><strong>{walletCoins}</strong></div>
          <div className="sp-top-stat xp"><span>⭐</span><strong>{xp} XP</strong></div>
        </div>
        <a href="/" className="sp-home-link">الرئيسية</a>
      </header>

      <div className="sp-layout">
        <aside className={`sp-sidebar ${showMobileMenu ? 'open' : ''}`}>
          <div className="sp-sidebar-heading">مساحة التعلم</div>
          <button className={`sp-nav-item ${activeNav === 'learn' ? 'active' : ''}`}
            onClick={() => { setPhase('world'); setActiveNav('learn'); setShowMobileMenu(false) }}><span>🧭</span> تعلم</button>
          <button className={`sp-nav-item ${activeNav === 'matches' ? 'active' : ''}`} onClick={startMatches}><span>⚔️</span> المباريات</button>
          <button className={`sp-nav-item ${activeNav === 'puzzles' ? 'active' : ''}`} onClick={() => startPuzzleSession('all', false)}><span>🧩</span> الألغاز اليومية</button>
          <button
            className={`sp-nav-item ${activeNav === 'leaderboard' ? 'active' : ''}`}
            onClick={loadLeaderboard}
          >
            <span>🏆</span> المتصدرون
          </button>
          <button
            className={`sp-nav-item ${activeNav === 'tasks' ? 'active' : ''}`}
            onClick={() => { setActiveNav('tasks'); setPhase('world'); setShowMobileMenu(false) }}
          ><span>🎯</span> المهام</button>
          <button
            className={`sp-nav-item ${activeNav === 'store' ? 'active' : ''}`}
            onClick={() => { setActiveNav('store'); setShowMobileMenu(false) }}
          >
            <span>🛍️</span> المتجر
          </button>
          <div className="sp-sidebar-divider" /><div className="sp-sidebar-heading">حسابك</div>
          <button
            className={`sp-nav-item ${activeNav === 'profile' ? 'active' : ''}`}
            onClick={() => { setActiveNav('profile'); setPhase('world'); setShowMobileMenu(false) }}
          ><span>👤</span> ملفي وإنجازاتي</button>
          <div className={`sp-sidebar-promo ${equippedItems.profile ? `sp-profile-${equippedItems.profile.replace('profile-', '')}` : ''}`}><div>{equippedItems.mascot === 'mascot-owl' ? '🦉' : '🦊'}{equippedItems.profile === 'profile-crown' ? ' 👑' : equippedItems.profile === 'profile-sparkle' ? ' ✨' : ''}</div><strong>واصل رحلتك!</strong><p>كل يوم تتعلم فيه، أنت أقرب لهدفك.</p></div>
        </aside>

        <main className="sp-main">
          {activeNav === 'matches' ? renderMatchesPage() : activeNav === 'puzzles' ? (
            <section className="sp-puzzles-page">
              <div className="sp-puzzles-hero">
                <div><span className="sp-kicker">BAYYAN BRAIN GAMES</span><h1>وقت الألغاز! 🧩</h1><p>درّب ذاكرتك وطوّر الألمانية باللعب، واجمع 5 XP عن كل إجابة صحيحة.</p></div>
                <div className="sp-puzzle-hero-stats"><div><strong>{puzzleProgress.completed?.length || 0}</strong><small>ألغاز تم حلها</small></div><div><strong>{puzzleProgress.best || 0}</strong><small>أفضل نتيجة</small></div><div><strong>{xp}</strong><small>إجمالي XP</small></div></div>
              </div>
              {!puzzleStarted ? (
                <div className="sp-puzzle-mode-grid">
                  <button className="sp-puzzle-mode-card" onClick={() => startPuzzleSession('all', false)}><span>🧩</span><strong>جولة متنوعة</strong><small>8 ألغاز من كل الأنواع</small><b>ابدأ اللعب ←</b></button>
                  <button className="sp-puzzle-mode-card" onClick={() => startPuzzleSession('daily', false)}><span>📅</span><strong>تحدي اليوم</strong><small>5 ألغاز مختارة لمستويات مختلفة</small><b>ابدأ التحدي ←</b></button>
                  <button className="sp-puzzle-mode-card" onClick={() => startPuzzleSession('order', false)}><span>🔤</span><strong>ترتيب الجمل</strong><small>كوّن جملًا ألمانية صحيحة</small><b>ابدأ التحدي ←</b></button>
                  <button className="sp-puzzle-mode-card" onClick={() => startPuzzleSession('fill', false)}><span>✍️</span><strong>أكمل الجملة</strong><small>اختار الكلمة الناقصة</small><b>ابدأ التحدي ←</b></button>
                  <button className="sp-puzzle-mode-card" onClick={() => startPuzzleSession('choice', false)}><span>🎯</span><strong>خمن المعنى</strong><small>مفردات وترجمة وفهم</small><b>ابدأ التحدي ←</b></button>
                  <button className="sp-puzzle-mode-card sp-puzzle-timed" onClick={() => startPuzzleSession('all', true)}><span>⚡</span><strong>تحدي السرعة</strong><small>حل أكبر عدد خلال 60 ثانية</small><b>ابدأ التحدي ←</b></button>
                </div>
              ) : puzzleFinished ? (
                <div className="sp-puzzle-result"><div className="sp-puzzle-result-icon">{puzzleScore >= puzzleQuestions.length * .7 ? '🏆' : '💪'}</div><span className="sp-kicker">ROUND COMPLETE</span><h2>{puzzleTimed && puzzleSeconds <= 0 ? 'انتهى الوقت!' : 'أحسنت يا بطل!'}</h2><div className="sp-puzzle-score">{puzzleScore} <small>/ {puzzleQuestions.length}</small></div><p>جمعت {puzzleScore * 5} XP في الجولة دي.</p><div className="sp-puzzle-result-actions"><button className="sp-button sp-button-primary" onClick={() => startPuzzleSession(puzzleMode, puzzleTimed)}>العب مرة تانية</button><button className="sp-button sp-button-ghost" onClick={() => { setPuzzleFinished(false); setPuzzleStarted(false); setPuzzleScore(0); setPuzzleFeedback(''); setPuzzleIndex(0) }}>كل الألعاب</button></div></div>
              ) : currentPuzzle ? (
                <div className="sp-puzzle-play-card">
                  <div className="sp-puzzle-play-top"><button className="sp-back-map" onClick={() => { setPuzzleFinished(false); setPuzzleStarted(false); setPuzzleFeedback(''); setPuzzleScore(0); setPuzzleIndex(0) }}>← كل الألغاز</button><span>{puzzleIndex + 1} / {puzzleQuestions.length}</span>{puzzleTimed && <strong className={puzzleSeconds <= 15 ? 'urgent' : ''}>⏱️ {puzzleSeconds}s</strong>}</div>
                  <div className="sp-puzzle-progress"><i style={{ width: `${((puzzleIndex + 1) / puzzleQuestions.length) * 100}%` }} /></div>
                  <div className="sp-puzzle-type"><span>{currentPuzzle.type === 'order' ? '🔤' : currentPuzzle.type === 'fill' ? '✍️' : '🧠'}</span>{currentPuzzle.title}<small>{currentPuzzle.level}</small></div>
                  <h2>{currentPuzzle.prompt}</h2>
                  {currentPuzzle.type === 'order' ? (
                    <><div className="sp-puzzle-answer-zone">{puzzleOrdered.length ? puzzleOrdered.map((word, index) => <button key={`${word}-${index}`} disabled={Boolean(puzzleFeedback)} onClick={() => setPuzzleOrdered(items => items.filter((_, i) => i !== index))}>{word} ×</button>) : <span>اضغط الكلمات بالترتيب الصحيح</span>}</div><div className="sp-puzzle-word-bank">{currentPuzzle.words.filter((word, index) => puzzleOrdered.filter(item => item === word).length < currentPuzzle.words.slice(0, index + 1).filter(item => item === word).length).map((word, index) => <button key={`${word}-${index}`} disabled={Boolean(puzzleFeedback)} onClick={() => addPuzzleWord(word, index)}>{word}</button>)}</div></>
                  ) : (
                    <div className="sp-puzzle-options">{currentPuzzle.options.map(option => <button key={option} className={puzzleSelected === option ? 'selected' : ''} disabled={Boolean(puzzleFeedback)} onClick={() => setPuzzleSelected(option)}>{option}</button>)}</div>
                  )}
                  {!puzzleFeedback && <button className="sp-puzzle-hint" onClick={() => setPuzzleShowHint(value => !value)}>💡 {puzzleShowHint ? currentPuzzle.hint : 'اعرض تلميحًا'}</button>}
                  {puzzleFeedback && <div className={`sp-puzzle-feedback ${puzzleFeedback.startsWith('ممتاز') ? 'correct' : 'incorrect'}`}>{puzzleFeedback}</div>}
                  <div className="sp-puzzle-actions">{!puzzleFeedback ? <button className="sp-button sp-button-primary" disabled={currentPuzzle.type === 'order' ? puzzleOrdered.length !== currentPuzzle.answer.length : !puzzleSelected} onClick={answerPuzzle}>تحقق من الإجابة</button> : <button className="sp-button sp-button-primary" onClick={advancePuzzle}>{puzzleIndex + 1 === puzzleQuestions.length ? 'عرض النتيجة' : 'السؤال التالي ←'}</button>}</div>
                </div>
              ) : null}
            </section>
          ) : activeNav === 'profile' ? (
            <section className="sp-profile-page">
              <div className="sp-profile-hero">
                <div className="sp-profile-avatar-wrap">
                  <div className="sp-profile-avatar">{equippedItems.mascot === 'mascot-owl' ? '🦉' : equippedItems.mascot === 'mascot-fox' ? '🦊' : '👤'}</div>
                  {equippedItems.profile && <span className="sp-profile-avatar-effect">{equippedItems.profile === 'profile-crown' ? '👑' : '✨'}</span>}
                </div>
                <div className="sp-profile-hero-copy">
                  <span className="sp-kicker">BAYYAN LEARNER PROFILE</span>
                  <h1>رحلتك تستحق الاحتفال! 🎉</h1>
                  <p>كل درس بتكمله بيقرّبك خطوة من الطلاقة.</p>
                  <span className="sp-profile-level">المستوى {Math.floor(xp / 100) + 1} · {xp % 100}/100 XP للمستوى التالي</span>
                </div>
                <button className="sp-button sp-button-ghost" onClick={() => setActiveNav('learn')}>← العودة للتعلم</button>
              </div>

              <div className="sp-profile-stats-grid">
                <article className="sp-profile-stat"><span>⭐</span><strong>{xp.toLocaleString('ar-EG')}</strong><small>إجمالي XP</small></article>
                <article className="sp-profile-stat"><span>📚</span><strong>{completedCount}</strong><small>دروس مكتملة</small></article>
                <article className="sp-profile-stat"><span>🔥</span><strong>{streak}</strong><small>أيام متتالية</small></article>
                <article className="sp-profile-stat"><span>🏅</span><strong>{overallProgress}%</strong><small>إنجاز المسار</small></article>
              </div>

              <div className="sp-profile-content-grid">
                <section className="sp-profile-panel sp-profile-progress-panel">
                  <div className="sp-profile-section-heading"><div><span>📈</span><h2>تقدمك في الألمانية</h2></div><strong>{overallProgress}%</strong></div>
                  <div className="sp-progress-track"><span style={{ width: `${overallProgress}%` }} /></div>
                  <p>أكملت {completedCount} من {allLessons.length} درسًا في رحلتك.</p>
                  <div className="sp-profile-milestones">
                    <div><strong>{streak}</strong><small>التتابع الحالي</small></div>
                    <div><strong>{longestStreak}</strong><small>أطول تتابع</small></div>
                    <div><strong>{walletCoins}</strong><small>عملاتك</small></div>
                  </div>
                </section>
                <section className="sp-profile-panel">
                  <div className="sp-profile-section-heading"><div><span>🎨</span><h2>مظهرك الحالي</h2></div></div>
                  <div className="sp-profile-cosmetics">
                    <div><span>{equippedItems.mascot === 'mascot-owl' ? '🦉' : equippedItems.mascot === 'mascot-fox' ? '🦊' : '🙂'}</span><small>الشخصية</small><strong>{equippedItems.mascot ? 'مفعّلة' : 'الافتراضية'}</strong></div>
                    <div><span>🎨</span><small>الثيم</small><strong>{equippedItems.theme ? 'مفعّل' : 'الافتراضي'}</strong></div>
                    <div><span>{equippedItems.profile === 'profile-crown' ? '👑' : equippedItems.profile === 'profile-sparkle' ? '✨' : '🪪'}</span><small>إطار البروفايل</small><strong>{equippedItems.profile ? 'مفعّل' : 'الافتراضي'}</strong></div>
                  </div>
                  <button className="sp-button sp-button-primary" onClick={() => setActiveNav('store')}>افتح المتجر 🛍️</button>
                </section>
              </div>

              <section className="sp-profile-panel sp-achievements-panel">
                <div className="sp-profile-section-heading"><div><span>🏆</span><h2>كؤوس وإنجازاتك</h2></div><small>تُفتح تلقائيًا مع تقدمك</small></div>
                <div className="sp-achievements-grid">
                  {[
                    { id: 'first-step', icon: '🌱', title: 'أول خطوة', detail: 'أكمل أول درس', unlocked: completedCount >= 1 },
                    { id: 'five-lessons', icon: '📚', title: 'قارئ نهم', detail: 'أكمل 5 دروس', unlocked: completedCount >= 5 },
                    { id: 'ten-lessons', icon: '🎓', title: 'طالب مجتهد', detail: 'أكمل 10 دروس', unlocked: completedCount >= 10 },
                    { id: 'fifty-lessons', icon: '🧠', title: 'نصف الطريق', detail: 'أكمل 50 درسًا', unlocked: completedCount >= 50 },
                    { id: 'hundred-xp', icon: '⭐', title: 'جامع النجوم', detail: 'اجمع 100 XP', unlocked: xp >= 100 },
                    { id: 'five-hundred-xp', icon: '💫', title: 'نجم BAYYAN', detail: 'اجمع 500 XP', unlocked: xp >= 500 },
                    { id: 'streak-three', icon: '🔥', title: 'بداية عادة', detail: 'حافظ على 3 أيام متتالية', unlocked: longestStreak >= 3 },
                    { id: 'streak-seven', icon: '🚀', title: 'أسبوع من التميز', detail: 'حافظ على 7 أيام متتالية', unlocked: longestStreak >= 7 },
                    { id: 'path-complete', icon: '👑', title: 'أسطورة اللغات', detail: 'أكمل كل دروس المسار', unlocked: completedCount >= allLessons.length },
                  ].map(badge => (
                    <article className={`sp-achievement ${badge.unlocked ? 'unlocked' : 'locked'}`} key={badge.id}>
                      <div className="sp-achievement-icon">{badge.unlocked ? badge.icon : '🔒'}</div>
                      <div><strong>{badge.title}</strong><small>{badge.detail}</small></div>
                      <span>{badge.unlocked ? 'تم الفتح ✓' : 'مقفولة'}</span>
                    </article>
                  ))}
                </div>
              </section>
            </section>
          ) : activeNav === 'tasks' ? (
            <section className="sp-tasks-page">
              <div className="sp-tasks-hero">
                <span>🎯 BAYYAN DAILY CHALLENGES</span>
                <h1>مهامك اليومية</h1>
                <p>أنجز التحديات واجمع المكافآت وحافظ على حماسك كل يوم.</p>
                <div className="sp-tasks-summary">
                  <strong>{dailyQuest.lessonsCompleted >= 1 ? '1' : '0'}/1</strong><small>درس مكتمل</small>
                  <strong>{dailyQuest.xpEarned}/50</strong><small>XP مجمعة</small>
                  <strong>{dailyQuest.correctAnswers}/3</strong><small>إجابات صحيحة</small>
                </div>
              </div>
              <div className="sp-panel-card sp-daily-card sp-tasks-card">
                <div className="sp-panel-title">
                  <h3>🎯 تحديات اليوم</h3>
                  <span>{dailyQuest.date}</span>
                </div>
                {[
                  { id: 'lesson', icon: '📖', title: 'أكمل درسًا', detail: 'أنهِ مغامرة تعليمية كاملة', value: Math.min(dailyQuest.lessonsCompleted, 1), target: 1 },
                  { id: 'xp', icon: '⭐', title: 'اجمع 50 XP', detail: 'اجمع النقاط من التحديات والدروس', value: Math.min(dailyQuest.xpEarned, 50), target: 50 },
                  { id: 'answers', icon: '🧠', title: 'أجب عن 3 أسئلة', detail: 'جاوب إجابات صحيحة أثناء التعلم', value: Math.min(dailyQuest.correctAnswers, 3), target: 3 },
                ].map(task => {
                  const done = task.value >= task.target
                  return (
                    <div className={`sp-daily-task ${done ? 'completed' : ''}`} key={task.id}>
                      <span className="sp-task-icon">{done ? '✅' : task.icon}</span>
                      <div>
                        <strong>{task.title}</strong>
                        <small>{task.detail}</small>
                        <div className="sp-mini-progress"><i style={{ width: `${Math.min((task.value / task.target) * 100, 100)}%` }} /></div>
                      </div>
                      <b>{task.value}/{task.target}</b>
                    </div>
                  )
                })}
                <div className="sp-daily-bonus">
                  <div>
                    <strong>🎁 مكافأة إكمال المهام</strong>
                    <small>{dailyQuest.bonusClaimed ? 'استلمت مكافأتك اليوم!' : 'أكمل المهام الثلاث لتحصل على 30 XP إضافية.'}</small>
                  </div>
                  <button
                    className="sp-button sp-button-primary"
                    onClick={claimDailyBonus}
                    disabled={dailyQuest.bonusClaimed || dailyQuest.lessonsCompleted < 1 || dailyQuest.xpEarned < 50 || dailyQuest.correctAnswers < 3}
                  >{dailyQuest.bonusClaimed ? 'تم الاستلام ✓' : 'استلام +30 XP'}</button>
                </div>
              </div>
              <button className="sp-button sp-button-ghost" onClick={() => setActiveNav('learn')}>← العودة للتعلم</button>
            </section>
          ) : activeNav === 'store' ? (
            renderStore()
          ) : activeNav === 'leaderboard' ? (
            <section className="sp-leaderboard">
              <div className="sp-leaderboard-header">
                <span>🏆 BAYYAN CHAMPIONS</span>
                <h1>أبطال بَيِّن</h1>
                <p>نافس المتعلمين واجمع النقاط واصعد للقمة!</p>
                <button
                  className="sp-button sp-button-ghost"
                  onClick={() => {
                    setActiveNav('learn')
                    setLeaderboardError('')
                  }}
                >
                  ← العودة للتعلم
                </button>
              </div>

              {leaderboardLoading ? (
                <p className="sp-leaderboard-message">جاري تحميل الأبطال...</p>
              ) : leaderboardError ? (
                <p className="sp-leaderboard-error">{leaderboardError}</p>
              ) : leaderboard.length === 0 ? (
                <div className="sp-leaderboard-empty">
                  <div>🌟</div>
                  <h2>المنافسة لسه بتبدأ!</h2>
                  <p>اجمع XP وأنهِ الدروس لتظهر هنا.</p>
                </div>
              ) : (
                <div className="sp-leaderboard-list">
                  {leaderboard.map((student, index) => (
                    <div
                      className={`sp-leaderboard-row ${student.user_id === currentUserId ? 'is-me' : ''} ${index < 3 ? `rank-${index + 1}` : ''}`}
                      key={student.user_id}
                    >
                      <strong className="sp-leaderboard-rank">
                        {index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : `#${index + 1}`}
                      </strong>
                      <div className="sp-leaderboard-avatar">👤</div>
                      <div className="sp-leaderboard-student">
                        <strong>{student.user_id === currentUserId ? 'أنت' : student.display_name}</strong>
                        {student.user_id === currentUserId && <small>حسابك</small>}
                      </div>
                      <strong className="sp-leaderboard-xp">⭐ {student.total_xp} XP</strong>
                    </div>
                  ))}
                </div>
              )}
            </section>
          ) : phase === 'world' ? (
            <div className="sp-world-layout">
              <section className="sp-learning-column">
                <div className="sp-welcome-banner">
                  <div className="sp-welcome-copy">
                    <span className="sp-kicker">HALLO, FREUND!</span>
                    <h1>رحلتك في الألمانية <span>تبدأ من هنا</span></h1>
                    <p>خطوة صغيرة كل يوم، ونتيجة كبيرة مع الوقت. هيا نتعلم مع بَيِّن!</p>
                    <button className="sp-button sp-button-primary"
                      onClick={() => nextUnlockedLesson && startPathLesson(nextUnlockedLesson)}
                      disabled={!nextUnlockedLesson || aiLoading}>
                      {nextUnlockedLesson ? 'تابع رحلتك' : 'أكملت المسار!'} <span>←</span>
                    </button>
                  </div>
                  <div className="sp-welcome-art">
                    <span className="sp-art-sun">☀</span><div className="sp-flag"><i /><i /><i /></div>
                    <div className="sp-fox">🦊</div><div className="sp-speech-bubble">Los geht's! ✨</div>
                  </div>
                </div>

                {aiMessage && <p className="sp-ai-message">{aiMessage}</p>}
                <div className="sp-path-heading">
                  <div><span className="sp-kicker">رحلتك خطوة بخطوة</span><h2>خريطة تعلم الألمانية</h2></div>
                  <span className="sp-unit-pill">{completedCount} / {allLessons.length} دروس مكتملة</span>
                </div>
                <div className="sp-path-card sp-units-card">
                  <div className="sp-path-progress">
                    <div><strong>تقدمك في رحلتك التعليمية</strong><span>{overallProgress}% مكتمل</span></div>
                    <div className="sp-progress-track"><span style={{ width: `${overallProgress}%` }} /></div>
                  </div>
                  <div className="sp-units-list">
                    {units.map((unit, unitIndex) => {
                      const unitCompleted = unit.lessons.filter(lesson => completedLessons.includes(lesson.id)).length
                      const unitUnlocked = unitIndex < recommendedUnit ||
                        unitIndex === recommendedUnit - 1 ||
                        (unitIndex > recommendedUnit - 1 &&
                          units[unitIndex - 1].lessons.every(lesson => completedLessons.includes(lesson.id)))
                      const unitFinished = unitCompleted === unit.lessons.length
                      return (
                        <section className={`sp-unit-block ${unit.color} ${unitUnlocked ? 'unlocked' : 'locked'} ${unitFinished ? 'finished' : ''}`} key={unit.id}>
                          <div className="sp-unit-header">
                            <div className="sp-unit-icon">{unit.icon}</div>
                            <div className="sp-unit-heading-copy"><span>الوحدة {unit.number}</span><h3>{unit.title}</h3><p>{unit.subtitle}</p></div>
                            <div className="sp-unit-count">{unitUnlocked ? `${unitCompleted}/${unit.lessons.length}` : '🔒'}</div>
                          </div>
                          <div className="sp-unit-progress"><div><span style={{ width: `${(unitCompleted / unit.lessons.length) * 100}%` }} /></div></div>
                          <div className="sp-unit-lessons">
                            {unit.lessons.map(lesson => {
                              const globalIndex = allLessons.findIndex(item => item.id === lesson.id)
                              const isDone = completedLessons.includes(lesson.id)
                              const isUnlocked = globalIndex <= recommendedStartIndex ||
                                completedLessons.includes(allLessons[globalIndex - 1]?.id)
                              const isCurrent = isUnlocked && !isDone && globalIndex >= recommendedStartIndex
                              return (
                                <div className={`sp-unit-lesson ${isDone ? 'done' : ''} ${isCurrent ? 'current' : ''} ${!isUnlocked ? 'locked' : ''}`} key={lesson.id}>
                                  <button className="sp-unit-lesson-node" disabled={!isUnlocked || aiLoading}
                                    onClick={() => startPathLesson(lesson)} aria-label={`${lesson.title}${!isUnlocked ? ' - مقفول' : ''}`}>
                                    {isDone ? '✓' : isUnlocked ? lesson.icon : '🔒'}
                                  </button>
                                  <div className="sp-unit-lesson-info"><strong>{lesson.title}</strong><small>{lesson.description}</small></div>
                                  {isDone && <span className="sp-lesson-status">مكتمل ⭐</span>}
                                  {isCurrent && <span className="sp-lesson-status current-label">ابدأ الآن</span>}
                                  {!isUnlocked && <span className="sp-lesson-status locked-label">مقفل</span>}
                                </div>
                              )
                            })}
                          </div>
                          {unitFinished && <div className="sp-unit-complete-message">🏆 أحسنت! أكملت هذه الوحدة بالكامل.</div>}
                          {!unitUnlocked && <div className="sp-unit-lock-note">🔒 أكمل الوحدة السابقة لفتح هذه الوحدة.</div>}
                        </section>
                      )
                    })}
                  </div>
                  <div className="sp-path-chest">
                    <span>🎁</span><div><strong>مكافأة إكمال المسار</strong><small>أكمل الوحدات الخمسين وافتح إنجازك الكبير!</small></div>
                    <span className="sp-chest-lock">{completedCount === allLessons.length ? '🎉' : '🔒'}</span>
                  </div>
                </div>

                <div className="sp-ai-creator">
                  <div className="sp-ai-sparkle">✦</div>
                  <div className="sp-ai-copy">
                    <span className="sp-kicker">BAYYAN AI STUDIO</span><h2>اصنع درسًا على مزاجك</h2>
                    <p>اكتب موضوعًا تحبه، وبَيِّن هيجهز لك درس ألماني. الدرس هيتسجل في مكان الدرس المفتوح التالي.</p>
                    <div className="sp-ai-form">
                      <input value={aiTopic} onChange={event => setAiTopic(event.target.value)}
                        onKeyDown={event => { if (event.key === 'Enter' && !aiLoading) startCustomLesson() }}
                        placeholder="مثال: السفر، الطعام، العمل، كرة القدم..." />
                      <button className="sp-button sp-button-primary" onClick={startCustomLesson}
                        disabled={aiLoading || !nextUnlockedLesson}>{aiLoading ? 'جاري الإنشاء...' : 'أنشئ درسي ✨'}</button>
                    </div>
                    {aiMessage && <p className="sp-ai-message">{aiMessage}</p>}
                  </div>
                </div>
              </section>

              <aside className="sp-right-panel">
                <div className="sp-panel-card sp-daily-card">
                  <div className="sp-panel-title">
                    <h3>🎯 مهامك اليومية</h3>
                    <span>{dailyQuest.date}</span>
                  </div>
                  {[
                    {
                      id: 'lesson',
                      icon: '📖',
                      title: 'أكمل درسًا',
                      detail: 'أنهِ مغامرة تعليمية كاملة',
                      value: Math.min(dailyQuest.lessonsCompleted, 1),
                      target: 1,
                    },
                    {
                      id: 'xp',
                      icon: '⭐',
                      title: 'اجمع 50 XP',
                      detail: 'اجمع النقاط من التحديات والدروس',
                      value: Math.min(dailyQuest.xpEarned, 50),
                      target: 50,
                    },
                    {
                      id: 'answers',
                      icon: '🧠',
                      title: 'أجب عن 3 أسئلة',
                      detail: 'جاوب إجابات صحيحة أثناء التعلم',
                      value: Math.min(dailyQuest.correctAnswers, 3),
                      target: 3,
                    },
                  ].map(task => {
                    const done = task.value >= task.target
                    return (
                      <div className={`sp-daily-task ${done ? 'completed' : ''}`} key={task.id}>
                        <span className="sp-task-icon">{done ? '✅' : task.icon}</span>
                        <div>
                          <strong>{task.title}</strong>
                          <small>{task.detail}</small>
                          <div className="sp-mini-progress">
                            <i style={{ width: `${Math.min((task.value / task.target) * 100, 100)}%` }} />
                          </div>
                        </div>
                        <b>{task.value}/{task.target}</b>
                      </div>
                    )
                  })}
                  <div className="sp-daily-bonus">
                    <div>
                      <strong>🎁 مكافأة إكمال المهام</strong>
                      <small>{dailyQuest.bonusClaimed ? 'استلمت مكافأتك اليوم!' : 'أكمل المهام الثلاث لتحصل على 30 XP إضافية.'}</small>
                    </div>
                    <button
                      className="sp-button sp-button-primary"
                      onClick={claimDailyBonus}
                      disabled={dailyQuest.bonusClaimed || dailyQuest.lessonsCompleted < 1 || dailyQuest.xpEarned < 50 || dailyQuest.correctAnswers < 3}
                    >
                      {dailyQuest.bonusClaimed ? 'تم الاستلام ✓' : 'استلام +30 XP'}
                    </button>
                  </div>
                </div>
                <div className="sp-panel-card sp-streak-card"><div className="sp-streak-emoji">🔥</div><div><strong>{streak} أيام</strong><p>تتابعك الحالي</p></div><span>حافظ على حماسك!</span></div>
                <div className="sp-panel-card sp-progress-card">
                  <div className="sp-panel-title"><h3>📊 إنجازاتك</h3></div>
                  <div className="sp-progress-number">{xp}<small> XP</small></div><p>إجمالي النقاط التي جمعتها</p>
                  <div className="sp-progress-track"><span style={{ width: `${Math.min((xp % 100), 100)}%` }} /></div>
                  <small>{100 - (xp % 100)} XP للمستوى التالي</small>
                </div>
                <div className="sp-panel-card sp-progress-card">
                  <div className="sp-panel-title"><h3>🗺️ تقدم المسار</h3></div>
                  <div className="sp-progress-number">{overallProgress}<small>%</small></div><p>من إجمالي دروس الألمانية</p>
                  <div className="sp-progress-track"><span style={{ width: `${overallProgress}%` }} /></div>
                  <small>{allLessons.length - completedCount} دروس متبقية</small>
                </div>
                <div className="sp-panel-mascot"><div>🦊</div><p>«أنا فخور بتقدمك! خلّص درس وافتح اللي بعده. يلا نكمل الرحلة سوا!»</p><strong>— بَيِّن</strong></div>
              </aside>
            </div>
          ) : (
            <div className="sp-lesson-layout">
              <div className="sp-lesson-topline">
                <button className="sp-back-map" onClick={() => setPhase('world')}>→ العودة إلى الخريطة</button>
                <div className="sp-lesson-xp">⭐ {xp} XP</div>
              </div>
              {renderLessonContent()}
            </div>
          )}
        </main>
      </div>
      <footer className="sp-footer"><span>🇩🇪</span> BAYYAN · لغتك عالمك</footer>
    </div>
  )
}

export default GermanCourse