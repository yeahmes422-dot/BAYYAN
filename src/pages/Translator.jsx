
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import '../App.css'
import { supabase } from '../lib/supabase'

function Translator() {
  const navigate = useNavigate()

  const [sourceText, setSourceText] = useState('')
  const [sourceLang, setSourceLang] = useState('ar')
  const [targetLang, setTargetLang] = useState('en')
  const [translatedText, setTranslatedText] = useState('')
  const [isTranslating, setIsTranslating] = useState(false)
  const [translationError, setTranslationError] = useState('')

  function swapLanguages() {
    setSourceLang(targetLang)
    setTargetLang(sourceLang)
    setTranslatedText('')
    setTranslationError('')
  }

  async function handleTranslate() {
    if (!sourceText.trim()) return

    if (sourceLang === targetLang) {
      setTranslationError('اختر لغتين مختلفتين.')
      return
    }

    setIsTranslating(true)
    setTranslationError('')
    setTranslatedText('')

    try {
      const { data, error } = await supabase.functions.invoke(
        'bayyan-ai',
        {
          body: {
            mode: 'chat',
            language: targetLang,
            prompt: `Translate the following text from ${sourceLang} to ${targetLang}. Return only the translation, without explanations or quotation marks:\n\n${sourceText}`,
          },
        }
      )

      if (error) {
        console.error('Translation function error:', error)

        if (error.context) {
          try {
            const details = await error.context.clone().json()
            console.error('Server details:', details)
          } catch {
            console.error('Could not read server details')
          }
        }

        throw new Error('تعذر الاتصال بخدمة الترجمة.')
      }

      const result = data?.result

      if (!result || typeof result !== 'string') {
        console.error('Unexpected response:', data)
        throw new Error('وصل رد غير متوقع من خدمة الترجمة.')
      }

      setTranslatedText(result.trim())
    } catch (error) {
      console.error('Translation error:', error)
      setTranslationError(error.message || 'حدث خطأ أثناء الترجمة.')
    } finally {
      setIsTranslating(false)
    }
  }

  return (
    <main className="translator-page" dir="rtl">
      <header className="translator-navbar">
        <button
          className="translator-back"
          onClick={() => navigate('/')}
        >
          <span>→</span>
          العودة للرئيسية
        </button>

        <button
          className="translator-brand"
          onClick={() => navigate('/')}
        >
          <span className="translator-brand-icon">ب</span>
          BAYYAN
        </button>
      </header>

      <section className="translator-section" id="translator">
        <div className="translator-intro">
          <span className="section-label">ترجم وتواصل بلا حدود</span>
          <h1>مترجم بَيِّن</h1>
          <p>
            كلماتك تعبر العالم. اكتب نصك واختر اللغات التي تريد الترجمة بينها.
          </p>
        </div>

        <div className="translator-box">
          <div className="language-selectors">
            <select
              value={sourceLang}
              onChange={(e) => setSourceLang(e.target.value)}
              aria-label="لغة النص الأصلي"
            >
              <option value="ar">العربية</option>
              <option value="en">English</option>
              <option value="fr">Français</option>
              <option value="es">Español</option>
              <option value="de">Deutsch</option>
              <option value="it">Italiano</option>
            </select>

            <button
              className="swap-languages"
              onClick={swapLanguages}
              aria-label="تبديل اللغتين"
              title="تبديل اللغتين"
            >
              ⇄
            </button>

            <select
              value={targetLang}
              onChange={(e) => setTargetLang(e.target.value)}
              aria-label="لغة الترجمة"
            >
              <option value="en">English</option>
              <option value="ar">العربية</option>
              <option value="fr">Français</option>
              <option value="es">Español</option>
              <option value="de">Deutsch</option>
              <option value="it">Italiano</option>
            </select>
          </div>

          <div className="translator-panels">
            <div className="translator-input-panel">
              <label>النص الأصلي</label>
              <textarea
                value={sourceText}
                onChange={(e) => setSourceText(e.target.value)}
                placeholder="اكتب النص الذي تريد ترجمته..."
              />
              <span className="character-count">
                {sourceText.length} حرف
              </span>
            </div>

            <div className="translator-output-panel">
              <label>الترجمة</label>
              <div className="translation-result">
                {translatedText || 'ستظهر الترجمة هنا...'}
              </div>
            </div>
          </div>

          {translationError && (
            <p className="translation-error">{translationError}</p>
          )}

          <button
            className="primary-button translator-submit"
            onClick={handleTranslate}
            disabled={isTranslating || !sourceText.trim()}
          >
            {isTranslating ? 'جارٍ الترجمة...' : 'ترجم الآن'}
            <span>←</span>
          </button>
        </div>

        <p className="translator-note">
          بَيِّن — لغتك عالمك.
        </p>
      </section>
    </main>
  )
}

export default Translator
