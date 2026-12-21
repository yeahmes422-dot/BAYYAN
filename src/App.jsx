
import { useState, useEffect } from 'react'
import { supabase } from './lib/supabase'
import './App.css'
import ArabicLabVoice from './components/ArabicLabVoice.jsx'
import { useNavigate } from 'react-router-dom'

const features = [
  {
    icon: '📚',
    title: 'مختبر اللغة العربية',
    description: 'اكتشف جذور الكلمات والأفعال وقواعد اللغة العربية.',
    color: 'mint',
    tag: 'اللغة العربية',
  },
  {
    icon: '🌍',
    title: 'القاموس الذكي',
    description: 'تعلم وترجم الكلمات بين العربية والإنجليزية والفرنسية.',
    color: 'blue',
    tag: 'تعدد اللغات',
  },
  {
    icon: '🎯',
    title: 'تحديات اللغة',
    description: 'اختبر معلوماتك واكتسب مهارات جديدة بطريقة ممتعة.',
    color: 'orange',
    tag: 'التعلم باللعب',
  },
  {
    icon: '✍️',
    title: 'استوديو الإبداع',
    description: 'اكتب وأبدع وطوّر مهارات التعبير والكتابة.',
    color: 'purple',
    tag: 'الإبداع',
  },
]

const languages = [
  {
    id: 'en',
    flag: '🇬🇧',
    name: 'الإنجليزية',
    englishName: 'English',
    description: 'ابدأ رحلتك وتعلم الإنجليزية خطوة بخطوة.',
    status: 'متاحة الآن',
    available: true,
    color: 'language-green',
  },
  {
    id: 'fr',
    flag: '🇫🇷',
    name: 'الفرنسية',
    englishName: 'Français',
    description: 'اكتشف لغة الثقافة والفن والتواصل.',
    status: 'متاحة الآن',
    available: true,
    color: 'language-blue',
  },
  {
    id: 'es',
    flag: '🇪🇸',
    name: 'الإسبانية',
    englishName: 'Español',
    description: 'تعلم لغة يتحدث بها ملايين الأشخاص.',
    status: 'متاحة الآن',
    available: true,
    color: 'language-orange',
  },
  {
    id: 'de',
    flag: '🇩🇪',
    name: 'الألمانية',
    englishName: 'Deutsch',
    description: 'ابدأ اكتشاف اللغة الألمانية ومفرداتها.',
    status: 'متاحة الآن',
    available: true,
    color: 'language-dark',
  },
  {
    id: 'it',
    flag: '🇮🇹',
    name: 'الإيطالية',
    englishName: 'Italiano',
    description: 'افتح لنفسك بابًا جديدًا للتعلم والتواصل.',
    status: 'متاحة الآن',
    available: true,
    color: 'language-purple',
  },
]

const levels = [
  {
    icon: '🌱',
    name: 'المستكشف الصغير',
    age: 'الأطفال',
    desc: 'تعلم ممتع وبسيط',
  },
  {
    icon: '🚀',
    name: 'صانع المعرفة',
    age: 'المراهقون',
    desc: 'اكتشف وطوّر مهاراتك',
  },
  {
    icon: '🎓',
    name: 'المتعلم المتقدم',
    age: 'الشباب',
    desc: 'أتقن اللغة والتواصل',
  },
  {
    icon: '💡',
    name: 'المتعلم المستمر',
    age: 'الكبار',
    desc: 'تعلم بلا حدود',
  },
]

function App() {
  const navigate = useNavigate()

  const [activeTab, setActiveTab] = useState('الرئيسية')
  const [selectedLevel, setSelectedLevel] = useState(null)
  const [words, setWords] = useState([])
  const [searchTerm, setSearchTerm] = useState('')

  const [savedWords, setSavedWords] = useState(() => {
    try {
      return JSON.parse(
        localStorage.getItem('bayyan-saved-words') || '[]'
      )
    } catch {
      return []
    }
  })

  useEffect(() => {
    async function loadWords() {
      const { data, error } = await supabase
        .from('dictionary')
        .select('*')

      if (error) {
        console.error('Dictionary loading error:', error)
        return
      }

      setWords(data ?? [])
    }

    loadWords()
  }, [])

  useEffect(() => {
    localStorage.setItem(
      'bayyan-saved-words',
      JSON.stringify(savedWords)
    )
  }, [savedWords])

  const filteredWords = words.filter((word) => {
    const search = searchTerm.trim().toLowerCase()

    return (
      (word.ar ?? '').toLowerCase().includes(search) ||
      (word.en ?? '').toLowerCase().includes(search) ||
      (word.fr ?? '').toLowerCase().includes(search) ||
      (word.es ?? '').toLowerCase().includes(search) ||
      (word.de ?? '').toLowerCase().includes(search) ||
      (word.it ?? '').toLowerCase().includes(search)
    )
  })

  const dayNumber = Math.floor(Date.now() / 86400000)

  const dailyWord = words.length
    ? words[dayNumber % words.length]
    : null

  const isDailyWordSaved = dailyWord
    ? savedWords.some(
        (word) =>
          word.ar === dailyWord.ar &&
          word.en === dailyWord.en
      )
    : false

  function toggleSaveDailyWord() {
    if (!dailyWord) return

    if (isDailyWordSaved) {
      setSavedWords((current) =>
        current.filter(
          (word) =>
            !(
              word.ar === dailyWord.ar &&
              word.en === dailyWord.en
            )
        )
      )
    } else {
      setSavedWords((current) => [
        ...current,
        dailyWord,
      ])
    }
  }

  const tabs = [
    'الرئيسية',
    'اللغات',
    'المترجم',
    'مختبر العربية',
    'القاموس',
    'التحديات',
    'الإبداع',
  ]

  const sectionIds = {
    الرئيسية: 'home',
    اللغات: 'languages',
    'مختبر العربية': 'arabic-ai-studio',
    التحديات: 'levels',
    الإبداع: 'cta',
  }

  function handleTabClick(tab) {
    setActiveTab(tab)

    if (tab === 'المترجم') {
      navigate('/translator')
      return
    }

    if (tab === 'القاموس') {
      navigate('/dictionary')
      return
    }

    if (tab === 'الإبداع') {
      navigate('/notes')
      return
    }

    const sectionId = sectionIds[tab]

    if (sectionId) {
      document.getElementById(sectionId)?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      })
    }
  }

  function handleFeatureClick(index) {
    const featureTabs = [
      'مختبر العربية',
      'القاموس',
      'التحديات',
      'الإبداع',
    ]

    handleTabClick(featureTabs[index])
  }

  function openLanguage(languageId) {
    const courseRoutes = {
      en: '/english-course',
      fr: '/french-course',
      es: '/spanish-course',
      de: '/german-course',
      it: '/italian-course',
    }

    // If the learner already created a profile for this language,
    // go straight to the course instead of repeating the setup screen.
    try {
      const savedProfile = localStorage.getItem(`bayyan-learning-profile-${languageId}`)
      const profile = savedProfile ? JSON.parse(savedProfile) : null
      if (profile?.level && profile?.goal && courseRoutes[languageId]) {
        localStorage.setItem('bayyan-current-learning-profile', JSON.stringify(profile))
        navigate(courseRoutes[languageId])
        return
      }
    } catch (error) {
      console.warn('Could not read the saved learning profile:', error)
    }

    navigate(`/learning-setup/${languageId}`)
  }

  function handleLanguageClick(language) {
    if (!language.available) {
      alert(`لغة ${language.name} ستكون متاحة قريبًا!`)
      return
    }

    openLanguage(language.id)
  }

  return (
    <div className="app" dir="rtl">

      {/* Navbar */}
      <header className="navbar">
        <a
          className="brand"
          href="#home"
          onClick={(event) => {
            event.preventDefault()
            handleTabClick('الرئيسية')
          }}
        >
          <span className="brand-icon">ب</span>
          <span>BAYYAN</span>
        </a>

        <nav className="nav-links">
          {tabs.map((tab) => (
            <button
              key={tab}
              className={
                activeTab === tab
                  ? 'nav-link active'
                  : 'nav-link'
              }
              onClick={() => handleTabClick(tab)}
            >
              {tab}
            </button>
          ))}
        </nav>

        <button
          className="profile-button"
          onClick={() => navigate('/profile')}
        >
          <span>👤</span>
          حسابي
        </button>
      </header>

      <main id="home">

        {/* Hero Section */}
        <section className="hero-section">
          <div className="hero-content">
            <span className="eyebrow">
              ✨ عالم جديد من المعرفة والإبداع
            </span>

            <h1>
              لغتك عالمك،
              <br />
              <span>وإبداعك بلا حدود.</span>
            </h1>

            <p className="hero-description">
              اكتشف جمال اللغة العربية، وتعلم لغات جديدة،
              وطوّر مهاراتك في التواصل والكتابة
              من خلال تجربة تعليمية تفاعلية تناسب الجميع.
            </p>

            <div className="hero-actions">
              <button
                className="primary-button"
                onClick={() =>
                  document.getElementById('languages')?.scrollIntoView({
                    behavior: 'smooth',
                  })
                }
              >
                ابدأ رحلتك الآن <span>←</span>
              </button>

              <button
                className="primary-button"
                onClick={() => openLanguage('en')}
              >
                🇬🇧 ابدأ تعلم الإنجليزية
              </button>

              <button
                className="secondary-button"
                onClick={() =>
                  document.getElementById('features')?.scrollIntoView({
                    behavior: 'smooth',
                  })
                }
              >
                اكتشف المنصة
              </button>
            </div>

            <div className="hero-stats">
              <div>
                <strong>5</strong>
                <span>لغات للتعلم</span>
              </div>

              <div>
                <strong>4</strong>
                <span>مستويات تعليمية</span>
              </div>

              <div>
                <strong>∞</strong>
                <span>فرص للتعلم</span>
              </div>
            </div>
          </div>

          <div className="hero-art">
            <div className="orbit orbit-one"></div>
            <div className="orbit orbit-two"></div>

            <div className="floating-card card-top">
              <span>🌍</span>
              تعلم لغات العالم
            </div>

            <div className="main-symbol">
              <span>بَيِّن</span>
              <small>لغتك عالمك</small>
            </div>

            <div className="floating-card card-bottom">
              <span>✨</span>
              اكتشف قدراتك
            </div>

            <div className="decor decor-one">أ</div>
            <div className="decor decor-two">ع</div>
            <div className="decor decor-three">A</div>
          </div>
        </section>

        {/* Arabic Language Lab + AI Voice Tutor */}
        <ArabicLabVoice />

        {/* Languages Section */}
        <section className="languages-section" id="languages">
          <div className="section-heading">
            <div>
              <span className="section-label">
                🌍 عالم BAYYAN متعدد اللغات
              </span>

              <h2>اختر اللغة التي تريد تعلمها</h2>

              <p>
                كل لغة عالم جديد، ابدأ رحلتك واكتشف ثقافات مختلفة.
              </p>
            </div>
          </div>

          <div className="languages-grid">
            {languages.map((language) => (
              <button
                type="button"
                className={`language-card ${language.color}`}
                key={language.id}
                onClick={() => handleLanguageClick(language)}
              >
                <div className="language-card-top">
                  <span className="language-flag">
                    {language.flag}
                  </span>

                  <span
                    className={
                      language.available
                        ? 'language-status available'
                        : 'language-status coming-soon'
                    }
                  >
                    {language.status}
                  </span>
                </div>

                <h3>{language.name}</h3>

                <span className="language-english-name">
                  {language.englishName}
                </span>

                <p>{language.description}</p>

                <span className="language-card-action">
                  {language.available
                    ? 'ابدأ التعلم ←'
                    : 'ترقب الإطلاق ✨'}
                </span>
              </button>
            ))}
          </div>
        </section>

        {/* Features Section */}
        <section className="features-section" id="features">
          <div className="section-heading">
            <div>
              <span className="section-label">
                اكتشف إمكانياتك
              </span>

              <h2>كل ما تحتاجه في مكان واحد</h2>

              <p>
                مساحة واحدة للتعلم والتواصل والتعبير عن نفسك.
              </p>
            </div>

            <span className="heading-decoration">✦</span>
          </div>

          <div className="features-grid">
            {features.map((feature, index) => (
              <button
                type="button"
                className="feature-card"
                key={feature.title}
                onClick={() => handleFeatureClick(index)}
              >
                <div className={`feature-icon ${feature.color}`}>
                  {feature.icon}
                </div>

                <span className="feature-tag">
                  {feature.tag}
                </span>

                <h3>{feature.title}</h3>

                <p>{feature.description}</p>

                <span className="feature-arrow">
                  ← اكتشف المزيد
                </span>
              </button>
            ))}
          </div>
        </section>

        {/* Word of the Day */}
        <section
          className="word-of-day-section"
          id="word-of-day"
        >
          <div className="word-of-day-card">
            <div className="word-of-day-heading">
              <span>✦ كلمة اليوم</span>
              <span className="word-of-day-badge">
                تعلم كل يوم
              </span>
            </div>

            {dailyWord ? (
              <>
                <h2>{dailyWord.ar}</h2>

                <div className="word-translations">
                  {dailyWord.en && (
                    <span>{dailyWord.en}</span>
                  )}

                  {dailyWord.fr && (
                    <span>{dailyWord.fr}</span>
                  )}

                  {dailyWord.es && (
                    <span>{dailyWord.es}</span>
                  )}

                  {dailyWord.de && (
                    <span>{dailyWord.de}</span>
                  )}

                  {dailyWord.it && (
                    <span>{dailyWord.it}</span>
                  )}
                </div>

                {dailyWord.category && (
                  <span className="word-category">
                    {dailyWord.category}
                  </span>
                )}

                <button
                  type="button"
                  className="save-word-button"
                  onClick={toggleSaveDailyWord}
                >
                  {isDailyWordSaved
                    ? '✓ تم حفظ الكلمة'
                    : '＋ احفظ الكلمة'}
                </button>
              </>
            ) : (
              <p>
                جارٍ تحميل كلمات القاموس...
              </p>
            )}
          </div>
        </section>

        {/* Levels Section */}
        <section className="levels-section" id="levels">
          <div className="section-heading">
            <div>
              <span className="section-label">
                التعلم للجميع
              </span>

              <h2>اختر رحلتك التعليمية</h2>

              <p>
                كل شخص له طريقته الخاصة في التعلم والتطور.
              </p>
            </div>
          </div>

          <div className="levels-grid">
            {levels.map((level) => (
              <button
                type="button"
                key={level.name}
                className={
                  selectedLevel === level.name
                    ? 'level-card selected'
                    : 'level-card'
                }
                onClick={() => setSelectedLevel(level.name)}
              >
                <span className="level-icon">
                  {level.icon}
                </span>

                <span className="level-age">
                  {level.age}
                </span>

                <h3>{level.name}</h3>

                <p>{level.desc}</p>

                <span className="level-check">
                  {selectedLevel === level.name
                    ? '✓ تم الاختيار'
                    : 'اختر هذا المستوى ←'}
                </span>
              </button>
            ))}
          </div>

          {selectedLevel && (
            <div className="selection-message">
              رائع! اخترت {selectedLevel}. سنجهز تجربتك التعليمية
              بناءً على مستواك.
            </div>
          )}
        </section>

        {/* Call To Action */}
        <section className="cta-section" id="cta">
          <span>💡</span>

          <h2>
            كل كلمة تتعلمها، تفتح لك عالماً جديداً.
          </h2>

          <p>
            ابدأ رحلتك مع BAYYAN واجعل المعرفة أسلوب حياة.
          </p>

          <button
            className="primary-button"
            onClick={() =>
              window.scrollTo({
                top: 0,
                behavior: 'smooth',
              })
            }
          >
            اكتشف BAYYAN
          </button>
        </section>

      </main>

      {/* Footer */}
      <footer className="footer">
        <a
          className="brand footer-brand"
          href="#home"
          onClick={(event) => {
            event.preventDefault()
            handleTabClick('الرئيسية')
          }}
        >
          <span className="brand-icon">ب</span>
          <span>BAYYAN</span>
        </a>

        <p>
          منصة للتعلم والتواصل والإبداع اللغوي.
        </p>

        <span>
          © 2026 BAYYAN. جميع الحقوق محفوظة.
        </span>
      </footer>

    </div>
  )
}

export default App