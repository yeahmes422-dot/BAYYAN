
import { useMemo, useState } from 'react'
import { supabase } from '../lib/supabase'
import './Dictionary.css'

const WORDS = {
  english: [
    { word: 'Hello', meaning: 'مرحبًا', pronunciation: 'هَلّو', type: 'تحية', example: 'Hello, how are you?', translation: 'مرحبًا، كيف حالك؟' },
    { word: 'Beautiful', meaning: 'جميل', pronunciation: 'بيوتيفُل', type: 'صفة', example: 'This is a beautiful day.', translation: 'إنه يوم جميل.' },
    { word: 'Learn', meaning: 'يتعلم', pronunciation: 'ليرن', type: 'فعل', example: 'I love to learn languages.', translation: 'أحب تعلم اللغات.' },
    { word: 'Friend', meaning: 'صديق', pronunciation: 'فريند', type: 'اسم', example: 'She is my best friend.', translation: 'هي صديقتي المفضلة.' },
    { word: 'Knowledge', meaning: 'معرفة', pronunciation: 'نوليدج', type: 'اسم', example: 'Knowledge is power.', translation: 'المعرفة قوة.' },
    { word: 'Adventure', meaning: 'مغامرة', pronunciation: 'أدفينتشر', type: 'اسم', example: 'Life is a great adventure.', translation: 'الحياة مغامرة عظيمة.' },
    { word: 'Dream', meaning: 'حلم', pronunciation: 'دريم', type: 'اسم / فعل', example: 'Never stop chasing your dream.', translation: 'لا تتوقف أبدًا عن السعي وراء حلمك.' },
    { word: 'Courage', meaning: 'شجاعة', pronunciation: 'كارِج', type: 'اسم', example: 'You need courage to try.', translation: 'تحتاج إلى الشجاعة لكي تحاول.' },
    { word: 'Success', meaning: 'نجاح', pronunciation: 'سَكسِس', type: 'اسم', example: 'Hard work leads to success.', translation: 'العمل الجاد يؤدي إلى النجاح.' },
    { word: 'Explore', meaning: 'يستكشف', pronunciation: 'إكسبلور', type: 'فعل', example: 'We explore new places.', translation: 'نستكشف أماكن جديدة.' },
  ],
  french: [
    { word: 'Bonjour', meaning: 'مرحبًا / صباح الخير', pronunciation: 'بونجور', type: 'تحية', example: 'Bonjour, comment allez-vous ?', translation: 'مرحبًا، كيف حالك؟' },
    { word: 'Merci', meaning: 'شكرًا', pronunciation: 'ميرسي', type: 'تعبير', example: 'Merci beaucoup !', translation: 'شكرًا جزيلًا!' },
    { word: 'Maison', meaning: 'منزل', pronunciation: 'ميزون', type: 'اسم', example: 'Ma maison est grande.', translation: 'منزلي كبير.' },
    { word: 'Amour', meaning: 'حب', pronunciation: 'أمور', type: 'اسم', example: "L'amour est magnifique.", translation: 'الحب رائع.' },
    { word: 'École', meaning: 'مدرسة', pronunciation: 'إيكول', type: 'اسم', example: "Je vais à l'école.", translation: 'أنا ذاهب إلى المدرسة.' },
    { word: 'Livre', meaning: 'كتاب', pronunciation: 'ليفر', type: 'اسم', example: 'Je lis un livre.', translation: 'أنا أقرأ كتابًا.' },
    { word: 'Ami', meaning: 'صديق', pronunciation: 'أمي', type: 'اسم', example: "C'est mon ami.", translation: 'هذا صديقي.' },
    { word: 'Voyage', meaning: 'رحلة / سفر', pronunciation: 'فواياج', type: 'اسم', example: "J'aime le voyage.", translation: 'أحب السفر.' },
    { word: 'Heureux', meaning: 'سعيد', pronunciation: 'أورو', type: 'صفة', example: 'Je suis heureux.', translation: 'أنا سعيد.' },
    { word: 'Apprendre', meaning: 'يتعلم', pronunciation: 'أبروندر', type: 'فعل', example: "Je veux apprendre le français.", translation: 'أريد تعلم الفرنسية.' },
  ],
  spanish: [
    { word: 'Hola', meaning: 'مرحبًا', pronunciation: 'أولا', type: 'تحية', example: 'Hola, ¿cómo estás?', translation: 'مرحبًا، كيف حالك؟' },
    { word: 'Gracias', meaning: 'شكرًا', pronunciation: 'جراثياس', type: 'تعبير', example: 'Muchas gracias.', translation: 'شكرًا جزيلًا.' },
    { word: 'Amigo', meaning: 'صديق', pronunciation: 'أميجو', type: 'اسم', example: 'Él es mi amigo.', translation: 'هو صديقي.' },
    { word: 'Casa', meaning: 'منزل', pronunciation: 'كاسا', type: 'اسم', example: 'Mi casa es bonita.', translation: 'منزلي جميل.' },
    { word: 'Agua', meaning: 'ماء', pronunciation: 'أجوا', type: 'اسم', example: 'Quiero agua, por favor.', translation: 'أريد ماءً من فضلك.' },
    { word: 'Familia', meaning: 'عائلة', pronunciation: 'فاميليا', type: 'اسم', example: 'Mi familia es grande.', translation: 'عائلتي كبيرة.' },
    { word: 'Feliz', meaning: 'سعيد', pronunciation: 'فيليس', type: 'صفة', example: 'Estoy muy feliz.', translation: 'أنا سعيد جدًا.' },
    { word: 'Escuela', meaning: 'مدرسة', pronunciation: 'إسكويلا', type: 'اسم', example: 'Voy a la escuela.', translation: 'أذهب إلى المدرسة.' },
    { word: 'Aprender', meaning: 'يتعلم', pronunciation: 'أبريندير', type: 'فعل', example: 'Quiero aprender español.', translation: 'أريد تعلم الإسبانية.' },
    { word: 'Sueño', meaning: 'حلم', pronunciation: 'سويِـنيو', type: 'اسم', example: 'Tengo un gran sueño.', translation: 'لدي حلم كبير.' },
  ],
  german: [
    { word: 'Hallo', meaning: 'مرحبًا', pronunciation: 'هالو', type: 'تحية', example: 'Hallo, wie geht es dir?', translation: 'مرحبًا، كيف حالك؟' },
    { word: 'Danke', meaning: 'شكرًا', pronunciation: 'دانكه', type: 'تعبير', example: 'Danke schön!', translation: 'شكرًا جزيلًا!' },
    { word: 'Haus', meaning: 'منزل', pronunciation: 'هاوس', type: 'اسم', example: 'Das Haus ist groß.', translation: 'المنزل كبير.' },
    { word: 'Freund', meaning: 'صديق', pronunciation: 'فرويند', type: 'اسم', example: 'Er ist mein Freund.', translation: 'هو صديقي.' },
    { word: 'Wasser', meaning: 'ماء', pronunciation: 'فاسر', type: 'اسم', example: 'Ich trinke Wasser.', translation: 'أنا أشرب الماء.' },
    { word: 'Schule', meaning: 'مدرسة', pronunciation: 'شوله', type: 'اسم', example: 'Die Schule ist hier.', translation: 'المدرسة هنا.' },
    { word: 'Liebe', meaning: 'حب', pronunciation: 'ليبه', type: 'اسم', example: 'Liebe ist wichtig.', translation: 'الحب مهم.' },
    { word: 'Lernen', meaning: 'يتعلم', pronunciation: 'ليرنن', type: 'فعل', example: 'Ich lerne Deutsch.', translation: 'أنا أتعلم الألمانية.' },
    { word: 'Schön', meaning: 'جميل', pronunciation: 'شون', type: 'صفة', example: 'Der Garten ist schön.', translation: 'الحديقة جميلة.' },
    { word: 'Glück', meaning: 'سعادة / حظ', pronunciation: 'جلوك', type: 'اسم', example: 'Ich wünsche dir Glück.', translation: 'أتمنى لك الحظ.' },
  ],
  italian: [
    { word: 'Ciao', meaning: 'مرحبًا / وداعًا', pronunciation: 'تشاو', type: 'تحية', example: 'Ciao, come stai?', translation: 'مرحبًا، كيف حالك؟' },
    { word: 'Grazie', meaning: 'شكرًا', pronunciation: 'جراتسيه', type: 'تعبير', example: 'Grazie mille!', translation: 'شكرًا جزيلًا!' },
    { word: 'Amico', meaning: 'صديق', pronunciation: 'أميكو', type: 'اسم', example: 'Lui è mio amico.', translation: 'هو صديقي.' },
    { word: 'Casa', meaning: 'منزل', pronunciation: 'كازا', type: 'اسم', example: 'La mia casa è bella.', translation: 'منزلي جميل.' },
    { word: 'Acqua', meaning: 'ماء', pronunciation: 'أكوا', type: 'اسم', example: "Vorrei dell'acqua.", translation: 'أريد بعض الماء.' },
    { word: 'Famiglia', meaning: 'عائلة', pronunciation: 'فاميليا', type: 'اسم', example: 'Amo la mia famiglia.', translation: 'أحب عائلتي.' },
    { word: 'Felice', meaning: 'سعيد', pronunciation: 'فيليتشي', type: 'صفة', example: 'Sono molto felice.', translation: 'أنا سعيد جدًا.' },
    { word: 'Scuola', meaning: 'مدرسة', pronunciation: 'سكولا', type: 'اسم', example: 'Vado a scuola.', translation: 'أذهب إلى المدرسة.' },
    { word: 'Imparare', meaning: 'يتعلم', pronunciation: 'إمباراري', type: 'فعل', example: "Voglio imparare l'italiano.", translation: 'أريد تعلم الإيطالية.' },
    { word: 'Sogno', meaning: 'حلم', pronunciation: 'سونيو', type: 'اسم', example: 'Ho un grande sogno.', translation: 'لدي حلم كبير.' },
  ],
}

const LANGUAGES = [
  { id: 'english', name: 'English', flag: '🇬🇧', native: 'الإنجليزية', speech: 'en-US' },
  { id: 'french', name: 'Français', flag: '🇫🇷', native: 'الفرنسية', speech: 'fr-FR' },
  { id: 'spanish', name: 'Español', flag: '🇪🇸', native: 'الإسبانية', speech: 'es-ES' },
  { id: 'german', name: 'Deutsch', flag: '🇩🇪', native: 'الألمانية', speech: 'de-DE' },
  { id: 'italian', name: 'Italiano', flag: '🇮🇹', native: 'الإيطالية', speech: 'it-IT' },
]

const FAVORITES_KEY = 'bayyan_dictionary_favorites_v1'
const HISTORY_KEY = 'bayyan_dictionary_history_v1'

function readStorage(key) {
  try {
    return JSON.parse(localStorage.getItem(key) || '[]')
  } catch {
    return []
  }
}

export default function Dictionary() {
  const [language, setLanguage] = useState('english')
  const [query, setQuery] = useState('')
  const [selectedWord, setSelectedWord] = useState(null)
  const [favorites, setFavorites] = useState(() => readStorage(FAVORITES_KEY))
  const [history, setHistory] = useState(() => readStorage(HISTORY_KEY))
  const [aiResult, setAiResult] = useState(null)
  const [aiLoading, setAiLoading] = useState(false)
  const [error, setError] = useState('')
  const [view, setView] = useState('all')

  const currentLanguage = LANGUAGES.find((item) => item.id === language)

  const filteredWords = useMemo(() => {
    const source = view === 'favorites'
      ? favorites.filter((item) => item.language === language)
      : view === 'history'
        ? history.filter((item) => item.language === language)
        : WORDS[language]

    const normalized = query.trim().toLowerCase()

    if (!normalized) return source

    return source.filter((item) =>
      [item.word, item.meaning, item.pronunciation, item.type]
        .some((value) => String(value || '').toLowerCase().includes(normalized))
    )
  }, [language, query, view, favorites, history])

  const saveFavorites = (next) => {
    setFavorites(next)
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(next))
  }

  const saveHistory = (next) => {
    setHistory(next)
    localStorage.setItem(HISTORY_KEY, JSON.stringify(next))
  }

  const selectWord = (word) => {
    setSelectedWord(word)
    setAiResult(null)
    setError('')

    const entry = { ...word, language }
    const next = [
      entry,
      ...history.filter((item) =>
        !(item.word === word.word && item.language === language)
      ),
    ].slice(0, 30)

    saveHistory(next)
  }

  const toggleFavorite = (word) => {
    const exists = favorites.some(
      (item) => item.word === word.word && item.language === language
    )

    if (exists) {
      saveFavorites(favorites.filter(
        (item) => !(item.word === word.word && item.language === language)
      ))
    } else {
      saveFavorites([{ ...word, language }, ...favorites])
    }
  }

  const speakWord = (word) => {
    if (!('speechSynthesis' in window)) {
      setError('متصفحك لا يدعم النطق الصوتي.')
      return
    }

    window.speechSynthesis.cancel()
    const utterance = new SpeechSynthesisUtterance(word)
    utterance.lang = currentLanguage.speech
    utterance.rate = 0.85
    window.speechSynthesis.speak(utterance)
  }

  const searchWithAI = async () => {
    if (!query.trim()) {
      setError('اكتب كلمة الأول عشان نبحث عنها.')
      return
    }

    setAiLoading(true)
    setError('')
    setAiResult(null)

    try {
      const prompt = `
أنت قاموس لغات تعليمي داخل تطبيق BAYYAN.
اشرح الكلمة التالية باللغة العربية:
الكلمة: ${query.trim()}
اللغة: ${currentLanguage.name}
أعد الإجابة بشكل واضح يحتوي على:
المعنى بالعربية، النطق بحروف عربية، نوع الكلمة، مثال باللغة الأصلية، وترجمة المثال بالعربية.
لا تضف مقدمات طويلة.
`
      const { data, error: functionError } = await supabase.functions.invoke(
        'bayyan-ai',
        { body: { prompt } }
      )

      if (functionError) throw functionError

      const answer =
        data?.answer ||
        data?.response ||
        data?.result ||
        data?.text ||
        data?.message

      if (!answer) {
        throw new Error('لم يصل رد واضح من مدرس BAYYAN AI.')
      }

      setAiResult(typeof answer === 'string' ? answer : JSON.stringify(answer))
    } catch (err) {
      console.error('Dictionary AI error:', err)
      setError(
        'تعذر الاتصال بالقاموس الذكي. تأكد من صيغة الطلب في bayyan-ai، أو اختر كلمة من الكلمات الموجودة.'
      )
    } finally {
      setAiLoading(false)
    }
  }

  const isFavorite = selectedWord && favorites.some(
    (item) => item.word === selectedWord.word && item.language === language
  )

  return (
    <main className="dictionary-page" dir="rtl">
      <div className="dictionary-container">
        <header className="dictionary-hero">
          <div className="dictionary-hero-content">
            <span className="dictionary-eyebrow">BAYYAN LANGUAGE LAB</span>
            <h1>قاموس <span>بيان</span> الذكي</h1>
            <p>كلمة جديدة كل يوم، وخطوة أقرب لإتقان لغة جديدة.</p>
            <div className="dictionary-hero-tags">
              <span>🌍 خمس لغات</span>
              <span>🔊 نطق الكلمات</span>
              <span>⭐ مفضلتك في مكان واحد</span>
            </div>
          </div>
          <div className="dictionary-hero-art">📖</div>
        </header>

        <section className="dictionary-language-section">
          <div className="dictionary-section-heading">
            <div>
              <h2>اختار اللغة</h2>
              <p>ابدأ البحث في قاموس اللغة التي تتعلمها.</p>
            </div>
            <span className="dictionary-count">05 LANGUAGES</span>
          </div>

          <div className="dictionary-language-grid">
            {LANGUAGES.map((item) => (
              <button
                key={item.id}
                className={`dictionary-language-card ${language === item.id ? 'active' : ''}`}
                onClick={() => {
                  setLanguage(item.id)
                  setSelectedWord(null)
                  setAiResult(null)
                  setQuery('')
                  setView('all')
                  setError('')
                }}
              >
                <span className="dictionary-flag">{item.flag}</span>
                <span className="dictionary-language-name">{item.name}</span>
                <span className="dictionary-language-native">{item.native}</span>
                {language === item.id && <span className="dictionary-selected-check">✓</span>}
              </button>
            ))}
          </div>
        </section>

        <section className="dictionary-search-section">
          <div className="dictionary-section-heading">
            <div>
              <h2>ابحث عن كلمة 🔎</h2>
              <p>اكتب الكلمة باللغة المختارة أو معناها بالعربي.</p>
            </div>
          </div>

          <div className="dictionary-search-box">
            <span className="dictionary-search-icon">⌕</span>
            <input
              value={query}
              onChange={(e) => {
                setQuery(e.target.value)
                setSelectedWord(null)
                setAiResult(null)
              }}
              onKeyDown={(e) => e.key === 'Enter' && searchWithAI()}
              placeholder={`ابحث في ${currentLanguage.native}...`}
            />
            {query && (
              <button
                className="dictionary-clear"
                onClick={() => {
                  setQuery('')
                  setAiResult(null)
                }}
              >
                ✕
              </button>
            )}
            <button
              className="dictionary-ai-button"
              onClick={searchWithAI}
              disabled={aiLoading}
            >
              {aiLoading ? 'جاري البحث...' : '✨ بحث AI'}
            </button>
          </div>

          {error && <p className="dictionary-error">{error}</p>}

          {aiResult && (
            <div className="dictionary-ai-result">
              <div className="dictionary-ai-result-title">
                <span>✨</span>
                <strong>نتيجة القاموس الذكي</strong>
              </div>
              <p>{aiResult}</p>
            </div>
          )}
        </section>

        <section className="dictionary-content-grid">
          <div className="dictionary-words-panel">
            <div className="dictionary-section-heading dictionary-words-heading">
              <div>
                <h2>
                  {view === 'favorites'
                    ? '⭐ الكلمات المفضلة'
                    : view === 'history'
                      ? '🕘 آخر عمليات البحث'
                      : '📚 اكتشف الكلمات'}
                </h2>
                <p>{filteredWords.length} كلمة متاحة</p>
              </div>
              <div className="dictionary-tabs">
                <button
                  className={view === 'all' ? 'active' : ''}
                  onClick={() => setView('all')}
                >
                  الكل
                </button>
                <button
                  className={view === 'favorites' ? 'active' : ''}
                  onClick={() => setView('favorites')}
                >
                  ⭐ المفضلة
                </button>
                <button
                  className={view === 'history' ? 'active' : ''}
                  onClick={() => setView('history')}
                >
                  🕘 السجل
                </button>
              </div>
            </div>

            <div className="dictionary-word-list">
              {filteredWords.length ? filteredWords.map((word, index) => (
                <button
                  className={`dictionary-word-row ${selectedWord?.word === word.word ? 'selected' : ''}`}
                  key={`${word.word}-${index}`}
                  onClick={() => selectWord(word)}
                >
                  <span className="dictionary-word-number">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <span className="dictionary-word-info">
                    <strong>{word.word}</strong>
                    <small>{word.meaning}</small>
                  </span>
                  <span className="dictionary-word-arrow">←</span>
                </button>
              )) : (
                <div className="dictionary-empty">
                  <span>🔎</span>
                  <strong>مفيش كلمات هنا لسه</strong>
                  <p>جرّب البحث أو أضف كلمات للمفضلة.</p>
                </div>
              )}
            </div>
          </div>

          <aside className="dictionary-details-panel">
            {selectedWord ? (
              <>
                <div className="dictionary-details-top">
                  <span className="dictionary-details-label">WORD DETAILS</span>
                  <button
                    className={`dictionary-favorite-button ${isFavorite ? 'saved' : ''}`}
                    onClick={() => toggleFavorite(selectedWord)}
                    title="إضافة للمفضلة"
                  >
                    {isFavorite ? '★' : '☆'}
                  </button>
                </div>

                <div className="dictionary-details-word">
                  <h2>{selectedWord.word}</h2>
                  <button
                    className="dictionary-speak-button"
                    onClick={() => speakWord(selectedWord.word)}
                  >
                    🔊 اسمع النطق
                  </button>
                </div>

                <div className="dictionary-meaning-card">
                  <span>المعنى بالعربية</span>
                  <strong>{selectedWord.meaning}</strong>
                </div>

                <div className="dictionary-detail-item">
                  <span>🗣️ النطق التقريبي</span>
                  <strong>{selectedWord.pronunciation}</strong>
                </div>

                <div className="dictionary-detail-item">
                  <span>📝 نوع الكلمة</span>
                  <strong>{selectedWord.type}</strong>
                </div>

                <div className="dictionary-example">
                  <span>💬 مثال في جملة</span>
                  <p dir="ltr">{selectedWord.example}</p>
                  <small>{selectedWord.translation}</small>
                  <button onClick={() => speakWord(selectedWord.example)}>
                    🔊 استمع للمثال
                  </button>
                </div>
              </>
            ) : (
              <div className="dictionary-details-empty">
                <span>📖</span>
                <h3>اختار كلمة</h3>
                <p>اضغط على أي كلمة من القائمة عشان تشوف معناها ونطقها ومثال عليها.</p>
              </div>
            )}
          </aside>
        </section>

        <section className="dictionary-tip">
          <span>💡</span>
          <div>
            <strong>نصيحة BAYYAN اليومية</strong>
            <p>احفظ الكلمات الجديدة في المفضلة، وراجعها كل يوم عشان تثبت في ذاكرتك.</p>
          </div>
        </section>

        <footer className="dictionary-footer">
          Made with 💚 by BAYYAN — Learn a word, open a world.
        </footer>
      </div>
    </main>
  )
}
