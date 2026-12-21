import { useEffect, useMemo, useState } from 'react'
import { supabase } from '../lib/supabase'
import './SpanishCourse.css'

const defaultVocabulary = [
  { word: 'Hola', meaning: 'مرحبًا', pronunciation: 'أولا', example: '¡Hola! ¿Cómo estás?' },
  { word: 'Gracias', meaning: 'شكرًا', pronunciation: 'جراسياس', example: 'Muchas gracias.' },
  { word: 'Por favor', meaning: 'من فضلك', pronunciation: 'بور فابور', example: 'Un café, por favor.' },
  { word: 'Adiós', meaning: 'إلى اللقاء', pronunciation: 'أديوس', example: '¡Adiós, amigo!' },
  { word: 'Buenos días', meaning: 'صباح الخير', pronunciation: 'بوينوس دياس', example: 'Buenos días a todos.' },
  { word: 'Buenas noches', meaning: 'مساء الخير', pronunciation: 'بويناس نوتشيس', example: 'Buenas noches, mamá.' },
  { word: 'Amigo', meaning: 'صديق', pronunciation: 'أميجو', example: 'Él es mi amigo.' },
  { word: 'Agua', meaning: 'ماء', pronunciation: 'أجوا', example: 'Quiero agua.' },
  { word: 'Casa', meaning: 'منزل', pronunciation: 'كاسا', example: 'Mi casa es bonita.' },
  { word: 'Familia', meaning: 'عائلة', pronunciation: 'فاميليا', example: 'Mi familia es grande.' },
]

const defaultQuestions = [
  { question: 'ما معنى Hola؟', options: ['شكرًا', 'مرحبًا', 'إلى اللقاء', 'من فضلك'], answer: 'مرحبًا' },
  { question: 'ما معنى Gracias؟', options: ['صباح الخير', 'صديق', 'شكرًا', 'منزل'], answer: 'شكرًا' },
  { question: 'كيف تقول "من فضلك" بالإسبانية؟', options: ['Por favor', 'Adiós', 'Agua', 'Hola'], answer: 'Por favor' },
  { question: 'ما معنى Adiós؟', options: ['مرحبًا', 'إلى اللقاء', 'عائلة', 'ماء'], answer: 'إلى اللقاء' },
  { question: 'ماذا تعني Buenos días؟', options: ['مساء الخير', 'شكرًا', 'صباح الخير', 'صديق'], answer: 'صباح الخير' },
  { question: 'ما معنى Amigo؟', options: ['صديق', 'منزل', 'ماء', 'عائلة'], answer: 'صديق' },
  { question: 'كيف تقول "ماء" بالإسبانية؟', options: ['Casa', 'Familia', 'Agua', 'Hola'], answer: 'Agua' },
  { question: 'ما معنى Casa؟', options: ['عائلة', 'منزل', 'صباح الخير', 'شكرًا'], answer: 'منزل' },
  { question: 'ما معنى Familia؟', options: ['صديق', 'ماء', 'عائلة', 'إلى اللقاء'], answer: 'عائلة' },
  { question: 'كيف تقول "مساء الخير" بالإسبانية؟', options: ['Buenos días', 'Buenas noches', 'Por favor', 'Gracias'], answer: 'Buenas noches' },
]

const defaultConversation = [
  { speaker: 'بَيِّن', spanish: '¡Hola! ¿Cómo te llamas?', arabic: 'مرحبًا! ما اسمك؟' },
  { speaker: 'أنت', spanish: 'Me llamo Yehia.', arabic: 'اسمي يحيى.' },
  { speaker: 'بَيِّن', spanish: '¡Mucho gusto!', arabic: 'سعيد بلقائك!' },
]

const defaultSentenceWords = ['llamo', 'Me', 'Yehia']
const correctSentence = ['Me', 'llamo', 'Yehia']

const units = [
  {
    id: 'unit-1', number: '01', title: 'البداية الجميلة',
    subtitle: 'أول خطواتك في الإسبانية', icon: '🌱', color: 'mint',
    lessons: [
      { id: 'es-lesson-1', title: 'مرحبًا بالعالم', topic: 'التحيات والتعارف', description: 'تعلم كيف تلقي التحية وتعرّف بنفسك.', icon: '👋' },
      { id: 'es-lesson-2', title: 'أصدقائي وعائلتي', topic: 'الأصدقاء والعائلة', description: 'تحدث عن أصدقائك وأفراد عائلتك.', icon: '👨‍👩‍👧' },
      { id: 'es-lesson-3', title: 'يومي الجميل', topic: 'الحياة اليومية والروتين', description: 'عبّر عن يومك والأنشطة اليومية.', icon: '☀️' },
    ],
  },
  {
    id: 'unit-2', number: '02', title: 'في حياتنا اليومية',
    subtitle: 'تعلم كلمات تستخدمها كل يوم', icon: '🌍', color: 'blue',
    lessons: [
      { id: 'es-lesson-4', title: 'الطعام والمشروبات', topic: 'الطعام والمشروبات في المطعم', description: 'اطلب طعامك ومشروبك بالإسبانية.', icon: '🍓' },
      { id: 'es-lesson-5', title: 'بيتي وغرفتي', topic: 'المنزل والغرف والأثاث', description: 'صف منزلك والأشياء الموجودة فيه.', icon: '🏡' },
      { id: 'es-lesson-6', title: 'الأرقام والألوان', topic: 'الأرقام والألوان والصفات', description: 'تعلم العد ووصف الأشياء.', icon: '🎨' },
    ],
  },
  {
    id: 'unit-3', number: '03', title: 'انطلق إلى العالم',
    subtitle: 'استخدم الإسبانية في مواقف حقيقية', icon: '🚀', color: 'purple',
    lessons: [
      { id: 'es-lesson-7', title: 'هيا نسافر', topic: 'السفر والمطار والفندق', description: 'تعلم العبارات المهمة أثناء السفر.', icon: '✈️' },
      { id: 'es-lesson-8', title: 'التسوق', topic: 'التسوق والأسعار والملابس', description: 'اسأل عن الأسعار واختر ما تريد.', icon: '🛍️' },
      { id: 'es-lesson-9', title: 'تحدث بثقة', topic: 'محادثات إسبانية من الحياة الواقعية', description: 'اجمع ما تعلمته في محادثة متكاملة.', icon: '💬' },
    ],
  },
]

const placementQuestionBank = {
  A1: [
    { id: 'a1-1', level: 'A1', skill: 'المفردات', question: 'ماذا تعني كلمة Hola؟', options: ['شكرًا', 'مرحبًا', 'إلى اللقاء', 'من فضلك'], answer: 'مرحبًا' },
    { id: 'a1-2', level: 'A1', skill: 'القواعد', question: 'اختر الكلمة المناسبة: Yo ___ Ahmed.', options: ['eres', 'soy', 'es', 'somos'], answer: 'soy' },
    { id: 'a1-3', level: 'A1', skill: 'الفهم', question: 'ماذا تعني الجملة: Tengo un perro؟', options: ['عندي كلب', 'أريد ماء', 'أنا طالب', 'بيتي كبير'], answer: 'عندي كلب' },
  ],
  A2: [
    { id: 'a2-1', level: 'A2', skill: 'القواعد', question: 'Ayer yo ___ al mercado.', options: ['voy', 'fui', 'iré', 'iba a ir'], answer: 'fui' },
    { id: 'a2-2', level: 'A2', skill: 'المفردات', question: 'ما معنى كلمة Aunque؟', options: ['لأن', 'رغم أن', 'بعد ذلك', 'قبل'], answer: 'رغم أن' },
    { id: 'a2-3', level: 'A2', skill: 'الفهم', question: 'Maria trabaja todos los días excepto el domingo. متى لا تعمل ماريا؟', options: ['الاثنين', 'الجمعة', 'الأحد', 'كل الأيام'], answer: 'الأحد' },
  ],
  B1: [
    { id: 'b1-1', level: 'B1', skill: 'القواعد', question: 'Si tuviera más tiempo, ___ español todos los días.', options: ['estudiaré', 'estudiaría', 'estudio', 'estudié'], answer: 'estudiaría' },
    { id: 'b1-2', level: 'B1', skill: 'الفهم', question: 'Aunque estaba cansado, decidió continuar. ما المقصود؟', options: ['كان متعبًا لكنه قرر الاستمرار', 'لم يكن متعبًا', 'قرر التوقف فورًا', 'كان سعيدًا جدًا'], answer: 'كان متعبًا لكنه قرر الاستمرار' },
    { id: 'b1-3', level: 'B1', skill: 'القواعد', question: 'Espero que tú ___ pronto.', options: ['vienes', 'vendrás', 'vengas', 'viniste'], answer: 'vengas' },
  ],
  B2: [
    { id: 'b2-1', level: 'B2', skill: 'القواعد', question: 'No creo que ellos ___ terminado el proyecto.', options: ['han', 'hayan', 'habían', 'hubieron'], answer: 'hayan' },
    { id: 'b2-2', level: 'B2', skill: 'المفردات', question: 'ما أقرب معنى لكلمة Sin embargo؟', options: ['بالإضافة إلى ذلك', 'على الرغم من ذلك', 'على سبيل المثال', 'بالتالي'], answer: 'على الرغم من ذلك' },
    { id: 'b2-3', level: 'B2', skill: 'الفهم', question: 'De no haber recibido ayuda, no habría podido terminar. ما المعنى؟', options: ['أنه أنهى العمل دون مساعدة', 'أنه لم يكن يحتاج إلى مساعدة', 'أنه لم يكن ليستطيع الإنهاء دون المساعدة', 'أنه رفض المساعدة'], answer: 'أنه لم يكن ليستطيع الإنهاء دون المساعدة' },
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
    const saved = JSON.parse(localStorage.getItem('bayyan-spanish-completed-lessons') || '[]')
    if (Array.isArray(saved)) return saved
  } catch {
    // Ignore invalid saved progress.
  }
  return localStorage.getItem('bayyan-spanish-lesson-1') === 'done'
    ? ['es-lesson-1']
    : []
}

function readPlacementResult() {
  try {
    const saved = localStorage.getItem('bayyan-spanish-placement-result')
    return saved ? JSON.parse(saved) : null
  } catch {
    return null
  }
}

function SpanishCourse() {
  const [phase, setPhase] = useState(() =>
    localStorage.getItem('bayyan-spanish-placement-complete') === 'true' ? 'world' : 'placement'
  )
  const [placementLevelIndex, setPlacementLevelIndex] = useState(0)
  const [placementQuestion, setPlacementQuestion] = useState(placementQuestionBank.A1[0])
  const [placementAnswers, setPlacementAnswers] = useState([])
  const [placementAsked, setPlacementAsked] = useState(['a1-1'])
  const [placementSelected, setPlacementSelected] = useState('')
  const [placementFeedback, setPlacementFeedback] = useState('')
  const [placementSaving, setPlacementSaving] = useState(false)
  const [placementResult, setPlacementResult] = useState(readPlacementResult)

  const [xp, setXp] = useState(() => Number(localStorage.getItem('bayyan-spanish-xp') || 0))
  const [completedLessons, setCompletedLessons] = useState(readCompletedLessons)
  const [streak, setStreak] = useState(0)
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

  const allLessons = useMemo(() => units.flatMap(unit => unit.lessons), [])
  const completedCount = completedLessons.length
  const overallProgress = Math.round((completedCount / allLessons.length) * 100)
  const currentQuestion = lessonQuestions[questionIndex]
  const currentConversation = conversation[conversationIndex]
  const recommendedUnit = Math.max(1, Math.min(Number(placementResult?.recommendedUnit || 1), units.length))
  const recommendedStartIndex = (recommendedUnit - 1) * 3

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
    localStorage.setItem('bayyan-spanish-xp', String(xp))
  }, [xp])

  useEffect(() => {
    localStorage.setItem('bayyan-spanish-completed-lessons', JSON.stringify(completedLessons))
    localStorage.setItem('bayyan-spanish-lesson-1', completedLessons.includes('es-lesson-1') ? 'done' : 'not-done')
  }, [completedLessons])

  function speak(text) {
    if (!('speechSynthesis' in window)) {
      setFeedback('المتصفح لا يدعم تشغيل النطق الصوتي.')
      return
    }
    window.speechSynthesis.cancel()
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.lang = 'es-ES'
    utterance.rate = 0.85
    window.speechSynthesis.speak(utterance)
  }

  function awardCorrectAnswer() {
    setXp(current => current + 10)
    setStreak(current => {
      const next = current + 1
      if (next % 3 === 0) setXp(old => old + 5)
      return next
    })
  }

  function resetStreak() {
    setStreak(0)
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
    setStreak(0)
  }

  async function generateNewLesson(topicOverride) {
    const topic = (topicOverride || aiTopic).trim()
    if (!topic) {
      setAiMessage('اكتب موضوع الدرس الأول.')
      return
    }

    setAiLoading(true)
    setAiMessage('جاري إعداد مغامرتك الإسبانية...')
    try {
      const { data, error } = await supabase.functions.invoke('bayyan-ai', {
        body: { mode: 'lesson', topic, language: 'Spanish' },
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
      console.error('Spanish AI lesson error:', error)
      if (error?.context) {
        try {
          console.error('SPANISH AI SERVER DETAILS:', await error.context.clone().json())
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

      const unitByLevel = { A1: 1, A2: 2, B1: 3, B2: 3 }
      const result = {
        estimatedLevel,
        recommendedUnit: Math.min(unitByLevel[estimatedLevel], units.length),
        total,
        correct,
        accuracy,
        bySkill,
        byLevel,
      }

      // Keep the placement result locally first, so an expired/missing auth session
      // never destroys the learner's completed test.
      localStorage.setItem('bayyan-spanish-placement-result', JSON.stringify(result))
      localStorage.setItem('bayyan-spanish-placement-complete', 'true')
      setPlacementResult(result)
      setPhase('placement-result')

      // getSession() reads the current session safely; getUser() can throw
      // AuthSessionMissingError when the visitor is not signed in.
      const { data: { session }, error: sessionError } = await supabase.auth.getSession()
      if (sessionError) throw sessionError

      if (!session?.user?.id) {
        setPlacementFeedback('تم حفظ نتيجتك على هذا الجهاز. سجّل الدخول لمزامنتها مع حسابك.')
        return
      }

      const { error: saveError } = await supabase.from('placement_tests').insert({
        user_id: session.user.id,
        language: 'Spanish',
        estimated_level: estimatedLevel,
        recommended_unit: result.recommendedUnit,
        answers: finalAnswers,
        skill_analysis: result,
        completed: true,
      })
      if (saveError) throw saveError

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
      setAiMessage('🎉 أكملت كل الدروس! أحسنت يا بطل.')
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
      resetStreak()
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
    if (feedback) return
    const isCorrect = selectedWords.length === correctSentence.length &&
      selectedWords.every((word, index) => word === correctSentence[index])
    if (isCorrect) {
      setFeedback('correct')
      awardCorrectAnswer()
    } else {
      setFeedback('wrong')
      resetStreak()
    }
  }

  function nextFromBuilder() {
    if (feedback !== 'correct') return
    setConversationIndex(0)
    setFeedback('')
    setPhase('conversation')
  }

  function finishLesson() {
    const alreadyCompleted = completedLessons.includes(activeLesson.id)
    if (!alreadyCompleted) {
      setCompletedLessons(current => current.includes(activeLesson.id) ? current : [...current, activeLesson.id])
    }
    if (!lessonRewarded && !alreadyCompleted) {
      setXp(current => current + 25)
      setLessonRewarded(true)
    }
    setPhase('result')
  }

  function nextConversation() {
    if (conversationIndex < conversation.length - 1) {
      setConversationIndex(current => current + 1)
      return
    }
    if (!conversationRewarded) {
      setXp(current => current + 15)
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
    setStreak(0)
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
      A2: 'أساسي — عندك معرفة أولية بالإسبانية.',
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
          <p>مستواك التقديري في الإسبانية</p>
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
            <span className="sp-kicker">BAYYAN MATCH GAME · 🇪🇸</span>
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
          <h1>افتح أذنك للإسبانية 🎧</h1><p>استمع إلى الكلمات أكثر من مرة، وحاول تكرارها بصوت عالٍ.</p>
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
          <h1>رتّب الكلمات وابنِ الجملة 🧩</h1><p>كوّن الجملة الإسبانية الصحيحة باستخدام الكلمات المتاحة.</p>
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
            {feedback === 'correct' && <div className="sp-feedback success">ممتاز! Me llamo Yehia 🎉</div>}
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
          <h1>اتكلم بالإسباني مع بَيِّن 🗣️</h1><p>اقرأ الحوار واستمع للجمل، وتعلّم كيف تستخدم اللغة.</p>
          <div className="sp-chat-card">
            <div className="sp-chat-header">
              <div className="sp-mascot-small">🦊</div>
              <div><strong>بَيِّن</strong><small>مرشدك اللغوي · متصل الآن</small></div><span className="sp-online-dot" />
            </div>
            <div className="sp-chat-messages">
              {conversation.slice(0, conversationIndex + 1).map((message, index) => (
                <div key={index} className={`sp-chat-message ${message.speaker === 'أنت' ? 'mine' : ''}`}>
                  <strong>{message.speaker}</strong><p>{message.spanish}</p><small>{message.arabic}</small>
                  <button onClick={() => speak(message.spanish)}>🔊</button>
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
          <div className="sp-result-trophy">🏆</div><span className="sp-kicker">¡Excelente!</span>
          <h1>{lessonWasCompleted ? 'أحسنت! أنهيت مغامرتك' : 'رائع! أنهيت الدرس'}</h1>
          <p>كل خطوة صغيرة بتقربك من إتقان الإسبانية. استمر!</p>
          <div className="sp-result-stats">
            <div><span>⭐</span><strong>{xp}</strong><small>إجمالي XP</small></div>
            <div><span>📚</span><strong>{completedLessons.length}</strong><small>دروس مكتملة</small></div>
            <div><span>🔥</span><strong>{streak}</strong><small>التتابع الحالي</small></div>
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
    <div className="spanish-course sp-app" dir="rtl">
      <header className="sp-topbar">
        <button className="sp-mobile-menu" onClick={() => setShowMobileMenu(value => !value)} aria-label="فتح القائمة">☰</button>
        <a href="/" className="sp-brand"><span className="sp-brand-mark">ب</span><span><strong>BAYYAN</strong><small>لغتك عالمك</small></span></a>
        <div className="sp-course-label"><span>🇪🇸</span><strong>الإسبانية</strong><small>المستوى {placementResult?.estimatedLevel || 'المبتدئ'}</small></div>
        <div className="sp-top-stats">
          <div className="sp-top-stat streak"><span>🔥</span><strong>{streak}</strong></div>
          <div className="sp-top-stat gems"><span>💎</span><strong>{Math.floor(xp / 10)}</strong></div>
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
          <button className="sp-nav-item" onClick={() => setAiMessage('قريبًا: ألغاز يومية جديدة!')}><span>🧩</span> الألغاز اليومية</button>
          <button className="sp-nav-item" onClick={() => setAiMessage('قريبًا: لوحة المتصدرين!')}><span>🏆</span> المتصدرون</button>
          <button className="sp-nav-item" onClick={() => setAiMessage('قريبًا: مهام أسبوعية ومكافآت!')}><span>🎯</span> المهام</button>
          <button className="sp-nav-item" onClick={() => setAiMessage('قريبًا: متجر BAYYAN!')}><span>🛍️</span> المتجر</button>
          <div className="sp-sidebar-divider" /><div className="sp-sidebar-heading">حسابك</div>
          <button className="sp-nav-item" onClick={() => setAiMessage('ملفك الشخصي قيد التطوير.')}><span>👤</span> الملف الشخصي</button>
          <div className="sp-sidebar-promo"><div>🦊</div><strong>واصل رحلتك!</strong><p>كل يوم تتعلم فيه، أنت أقرب لهدفك.</p></div>
        </aside>

        <main className="sp-main">
          {activeNav === 'matches' ? renderMatchesPage() : phase === 'world' ? (
            <div className="sp-world-layout">
              <section className="sp-learning-column">
                <div className="sp-welcome-banner">
                  <div className="sp-welcome-copy">
                    <span className="sp-kicker">¡HOLA, AMIGO!</span>
                    <h1>رحلتك في الإسبانية <span>تبدأ من هنا</span></h1>
                    <p>خطوة صغيرة كل يوم، ونتيجة كبيرة مع الوقت. هيا نتعلم مع بَيِّن!</p>
                    <button className="sp-button sp-button-primary"
                      onClick={() => nextUnlockedLesson && startPathLesson(nextUnlockedLesson)}
                      disabled={!nextUnlockedLesson || aiLoading}>
                      {nextUnlockedLesson ? 'تابع رحلتك' : 'أكملت المسار!'} <span>←</span>
                    </button>
                  </div>
                  <div className="sp-welcome-art">
                    <span className="sp-art-sun">☀</span><div className="sp-flag"><i /><i /><i /></div>
                    <div className="sp-fox">🦊</div><div className="sp-speech-bubble">¡Vamos! ✨</div>
                  </div>
                </div>

                {aiMessage && <p className="sp-ai-message">{aiMessage}</p>}
                <div className="sp-path-heading">
                  <div><span className="sp-kicker">رحلتك خطوة بخطوة</span><h2>خريطة تعلم الإسبانية</h2></div>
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
                    <span>🎁</span><div><strong>مكافأة إكمال المسار</strong><small>أكمل الوحدات التسع وافتح إنجازك الكبير!</small></div>
                    <span className="sp-chest-lock">{completedCount === allLessons.length ? '🎉' : '🔒'}</span>
                  </div>
                </div>

                <div className="sp-ai-creator">
                  <div className="sp-ai-sparkle">✦</div>
                  <div className="sp-ai-copy">
                    <span className="sp-kicker">BAYYAN AI STUDIO</span><h2>اصنع درسًا على مزاجك</h2>
                    <p>اكتب موضوعًا تحبه، وبَيِّن هيجهز لك درس إسباني. الدرس هيتسجل في مكان الدرس المفتوح التالي.</p>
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
                  <div className="sp-panel-title"><h3>🎯 مهامك اليومية</h3><span>اليوم</span></div>
                  <div className="sp-daily-task"><span className="sp-task-icon">📖</span>
                    <div><strong>تعلّم درسًا</strong><small>أكمل مغامرة تعليمية</small><div className="sp-mini-progress"><i style={{ width: completedCount ? '100%' : '0%' }} /></div></div>
                    <b>{completedCount ? '1/1' : '0/1'}</b>
                  </div>
                  <div className="sp-daily-task"><span className="sp-task-icon">⭐</span>
                    <div><strong>اجمع 50 XP</strong><small>استمر في حل التحديات</small><div className="sp-mini-progress"><i style={{ width: `${Math.min((xp / 50) * 100, 100)}%` }} /></div></div>
                    <b>{Math.min(xp, 50)}/50</b>
                  </div>
                  <div className="sp-daily-task"><span className="sp-task-icon">🔥</span>
                    <div><strong>حافظ على التتابع</strong><small>واصل الإجابة الصحيحة</small><div className="sp-mini-progress"><i style={{ width: `${Math.min((streak / 3) * 100, 100)}%` }} /></div></div>
                    <b>{Math.min(streak, 3)}/3</b>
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
                  <div className="sp-progress-number">{overallProgress}<small>%</small></div><p>من إجمالي دروس الإسبانية</p>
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
      <footer className="sp-footer"><span>🇪🇸</span> BAYYAN · لغتك عالمك</footer>
    </div>
  )
}

export default SpanishCourse