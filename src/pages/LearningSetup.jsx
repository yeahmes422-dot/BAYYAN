import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import './LearningSetup.css'

const languages = {
  en: { name: 'الإنجليزية', flag: '🇬🇧', native: 'English' },
  fr: { name: 'الفرنسية', flag: '🇫🇷', native: 'Français' },
  es: { name: 'الإسبانية', flag: '🇪🇸', native: 'Español' },
  de: { name: 'الألمانية', flag: '🇩🇪', native: 'Deutsch' },
  it: { name: 'الإيطالية', flag: '🇮🇹', native: 'Italiano' },
}

const levels = [
  {
    id: 'beginner',
    icon: '🌱',
    title: 'مبتدئ تمامًا',
    description: 'أنا جديد في اللغة، ونبدأ من الصفر.',
    detail: 'A0',
  },
  {
    id: 'basic',
    icon: '🌿',
    title: 'لديّ بعض الأساسيات',
    description: 'أعرف كلمات وجمل بسيطة.',
    detail: 'A1',
  },
  {
    id: 'intermediate',
    icon: '🚀',
    title: 'متوسط',
    description: 'أستطيع فهم والتحدث ببعض الجمل.',
    detail: 'A2 – B1',
  },
  {
    id: 'advanced',
    icon: '🏆',
    title: 'متقدم',
    description: 'أريد تطوير مستواي وإتقان اللغة.',
    detail: 'B2+',
  },
]

const goals = [
  {
    id: 'conversation',
    icon: '💬',
    title: 'المحادثة اليومية',
    description: 'أتحدث بثقة في المواقف اليومية.',
  },
  {
    id: 'travel',
    icon: '✈️',
    title: 'السفر',
    description: 'أتواصل بسهولة أثناء السفر.',
  },
  {
    id: 'study',
    icon: '🎓',
    title: 'الدراسة',
    description: 'أتعلم من أجل الدراسة والتعليم.',
  },
  {
    id: 'work',
    icon: '💼',
    title: 'العمل',
    description: 'أطور لغتي لفرص العمل.',
  },
  {
    id: 'culture',
    icon: '🎬',
    title: 'الثقافة والترفيه',
    description: 'أفهم الأفلام والموسيقى والثقافات.',
  },
]

function LearningSetup() {
  const navigate = useNavigate()
  const { languageId } = useParams()

  const language = languages[languageId]

  const [selectedLevel, setSelectedLevel] = useState('')
  const [selectedGoal, setSelectedGoal] = useState('')
  const [saving, setSaving] = useState(false)

  if (!language) {
    return (
      <div className="setup-error" dir="rtl">
        <h2>اللغة غير متاحة حاليًا</h2>
        <button onClick={() => navigate('/')}>العودة للرئيسية</button>
      </div>
    )
  }

  function buildLearningPath() {
    if (!selectedLevel || !selectedGoal) return

    setSaving(true)

    const profile = {
      languageId,
      languageName: language.name,
      nativeName: language.native,
      level: selectedLevel,
      goal: selectedGoal,
      createdAt: new Date().toISOString(),
    }

    localStorage.setItem(
      `bayyan-learning-profile-${languageId}`,
      JSON.stringify(profile),
    )

    localStorage.setItem(
      'bayyan-current-learning-profile',
      JSON.stringify(profile),
    )

    const courseRoutes = {
      en: '/english-course',
      fr: '/french-course',
      es: '/spanish-course',
      de: '/german-course',
      it: '/italian-course',
    }

    navigate(courseRoutes[languageId])
  }

  return (
    <div className="learning-setup" dir="rtl">
      <header className="setup-header">
        <button className="setup-back" onClick={() => navigate('/')}>
          ← الرئيسية
        </button>

        <div className="setup-brand">
          <span className="setup-brand-icon">ب</span>
          <span>BAYYAN</span>
        </div>

        <span className="setup-step">بناء رحلتك · 01</span>
      </header>

      <main className="setup-main">
        <div className="setup-intro">
          <div className="setup-language-badge">
            <span>{language.flag}</span>
            رحلتك في {language.name}
          </div>

          <h1>
            كل رحلة عظيمة
            <br />
            <span>تبدأ بخطوة!</span>
          </h1>

          <p>
            أخبرنا عن مستواك وهدفك، وسنساعدك في بناء رحلة تعلم تناسبك أنت.
          </p>

          <div className="setup-progress">
            <span className="progress-active"></span>
            <span></span>
            <span></span>
          </div>

          <small>الخطوة الأولى من رحلتك</small>
        </div>

        <section className="setup-section">
          <div className="setup-section-heading">
            <div className="setup-number">01</div>
            <div>
              <h2>ما مستواك في {language.name}؟</h2>
              <p>اختر المستوى الأقرب إلى خبرتك الحالية.</p>
            </div>
          </div>

          <div className="setup-options level-options">
            {levels.map((level) => (
              <button
                type="button"
                key={level.id}
                className={selectedLevel === level.id ? 'setup-option selected' : 'setup-option'}
                onClick={() => setSelectedLevel(level.id)}
              >
                <span className="option-icon">{level.icon}</span>
                <span className="option-content">
                  <strong>{level.title}</strong>
                  <small>{level.description}</small>
                </span>
                <span className="option-detail">{level.detail}</span>
                <span className="option-check">
                  {selectedLevel === level.id ? '✓' : ''}
                </span>
              </button>
            ))}
          </div>
        </section>

        <section className="setup-section goal-section">
          <div className="setup-section-heading">
            <div className="setup-number">02</div>
            <div>
              <h2>لماذا تريد تعلم اللغة؟</h2>
              <p>اختر الهدف الذي يحفزك على الاستمرار.</p>
            </div>
          </div>

          <div className="setup-options goal-options">
            {goals.map((goal) => (
              <button
                type="button"
                key={goal.id}
                className={selectedGoal === goal.id ? 'setup-option goal-option selected' : 'setup-option goal-option'}
                onClick={() => setSelectedGoal(goal.id)}
              >
                <span className="option-icon">{goal.icon}</span>
                <span className="option-content">
                  <strong>{goal.title}</strong>
                  <small>{goal.description}</small>
                </span>
                <span className="option-check">
                  {selectedGoal === goal.id ? '✓' : ''}
                </span>
              </button>
            ))}
          </div>
        </section>

        <div className="setup-footer">
          <div className="setup-footer-note">
            <span>🦊</span>
            <p>بَيِّن سيستخدم اختياراتك لتجهيز رحلتك التعليمية.</p>
          </div>

          <button
            className="build-path-button"
            disabled={!selectedLevel || !selectedGoal || saving}
            onClick={buildLearningPath}
          >
            {saving ? 'جارٍ تجهيز رحلتك...' : 'ابنِ رحلتي'}
            <span>←</span>
          </button>
        </div>
      </main>
    </div>
  )
}

export default LearningSetup