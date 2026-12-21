import { useEffect, useRef, useState } from 'react'
import { supabase } from '../lib/supabase'
import './ArabicLabVoice.css'

const labTabs = [
  { id: 'word', label: 'تحليل الكلمة', icon: '⌕' },
  { id: 'root', label: 'الجذور', icon: '🌱' },
  { id: 'grammar', label: 'الإعراب', icon: '⚖️' },
  { id: 'rules', label: 'القواعد', icon: '📖' },
  { id: 'sentence', label: 'تحليل الجمل', icon: '✦' },
]

const scenarios = [
  { id: 'restaurant', label: 'في مطعم', icon: '🍽️' },
  { id: 'travel', label: 'في السفر', icon: '✈️' },
  { id: 'meeting', label: 'تعارف', icon: '👋' },
  { id: 'interview', label: 'مقابلة عمل', icon: '💼' },
]

const examples = {
  restaurant: 'أريد أن أتدرب على طلب الطعام في مطعم.',
  travel: 'أريد أن أتدرب على محادثة في المطار والسفر.',
  meeting: 'أريد أن أتدرب على التعارف وتقديم نفسي.',
  interview: 'أريد أن أتدرب على مقابلة عمل.',
}

function getSpeechRecognition() {
  if (typeof window === 'undefined') return null
  return window.SpeechRecognition || window.webkitSpeechRecognition || null
}

export default function ArabicLabVoice() {
  const [labTab, setLabTab] = useState('word')
  const [labInput, setLabInput] = useState('الكتاب')
  const [labResult, setLabResult] = useState(null)
  const [labLoading, setLabLoading] = useState(false)
  const [labError, setLabError] = useState('')

  const [scenario, setScenario] = useState('restaurant')
  const [messages, setMessages] = useState([
    { role: 'assistant', text: 'مرحباً بك! أنا مدرس BAYYAN. اختر موقفاً وابدأ الحديث، وسأساعدك على التعبير بثقة.' },
  ])
  const [draft, setDraft] = useState('')
  const [chatLoading, setChatLoading] = useState(false)
  const [listening, setListening] = useState(false)
  const [speaking, setSpeaking] = useState(false)
  const [voiceError, setVoiceError] = useState('')
  const recognitionRef = useRef(null)
  const messagesEndRef = useRef(null)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [messages, chatLoading])

  useEffect(() => () => {
    recognitionRef.current?.stop?.()
    if (typeof window !== 'undefined') window.speechSynthesis?.cancel?.()
  }, [])

  async function analyzeArabic() {
    const value = labInput.trim()
    if (!value) {
      setLabError('اكتب كلمة أو جملة أولاً.')
      return
    }
    setLabLoading(true)
    setLabError('')
    setLabResult(null)
    const task = {
      word: 'حلل الكلمة العربية التالية تحليلاً لغوياً تعليمياً دقيقاً: الجذر، نوع الكلمة، الوزن إن أمكن، المعنى، المشتقات، ومثالاً. وضّح إن كان أي جزء غير مؤكد. ',
      root: 'استخرج جذر الكلمة العربية التالية واشرح حروفه ومعناه وأبرز المشتقات منه، ولا تخمّن إذا كانت الكلمة غير واضحة: ',
      grammar: 'أعرب الكلمة أو العبارة العربية التالية إعراباً تعليمياً مفصلاً، واذكر العلامات وسببها: ',
      rules: 'اشرح القاعدة النحوية المرتبطة بالنص العربي التالي، مع أمثلة صحيحة ومبسطة: ',
      sentence: 'حلل الجملة العربية التالية: نوع الجملة، أركانها، العلاقات النحوية، والإعراب الأساسي: ',
    }[labTab]
    try {
      const { data, error } = await supabase.functions.invoke('bayyan-ai', {
        body: { mode: 'chat', language: 'Arabic', prompt: `${task}\n\nالنص: ${value}\n\nأجب بالعربية المنظمة بعناوين ونقاط قصيرة.` },
      })
      if (error) throw error
      if (data?.error) throw new Error(data.error)
      if (!data?.result) throw new Error('لم يصل تحليل من المدرس الذكي.')
      setLabResult(data.result)
    } catch (error) {
      console.error('Arabic lab error:', error)
      setLabError(error.message || 'تعذر التحليل. حاول مرة أخرى.')
    } finally {
      setLabLoading(false)
    }
  }

  function speak(text) {
    if (!('speechSynthesis' in window)) {
      setVoiceError('ميزة القراءة الصوتية غير مدعومة في هذا المتصفح.')
      return
    }
    window.speechSynthesis.cancel()
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.lang = 'ar-EG'
    utterance.rate = 0.96
    utterance.onstart = () => setSpeaking(true)
    utterance.onend = () => setSpeaking(false)
    utterance.onerror = () => setSpeaking(false)
    window.speechSynthesis.speak(utterance)
  }

  async function sendMessage(text = draft) {
    const prompt = text.trim()
    if (!prompt || chatLoading) return
    setDraft('')
    setVoiceError('')
    const nextMessages = [...messages, { role: 'user', text: prompt }]
    setMessages(nextMessages)
    setChatLoading(true)
    try {
      const conversation = nextMessages.slice(-8).map((item) => `${item.role === 'user' ? 'المتعلم' : 'المدرس'}: ${item.text}`).join('\n')
      const { data, error } = await supabase.functions.invoke('bayyan-ai', {
        body: {
          mode: 'chat',
          language: 'Arabic',
          prompt: `أنت مدرس محادثة عربية ودود في منصة BAYYAN. سيناريو التدريب: ${scenarios.find((item) => item.id === scenario)?.label}. تحدث بشكل طبيعي، اسأل سؤال متابعة واحداً، وصحح الأخطاء المهمة بلطف مع مثال قصير. أجب بالعربية.\nسجل المحادثة:\n${conversation}`,
        },
      })
      if (error) throw error
      if (data?.error) throw new Error(data.error)
      const answer = data?.result || 'لم أتمكن من تكوين رد. حاول مرة أخرى.'
      setMessages((current) => [...current, { role: 'assistant', text: answer }])
      speak(answer)
    } catch (error) {
      console.error('BAYYAN voice chat error:', error)
      setVoiceError(error.message || 'تعذر الاتصال بالمدرس الذكي. تحقق من الاتصال وحاول مجدداً.')
    } finally {
      setChatLoading(false)
    }
  }

  function startListening() {
    const Recognition = getSpeechRecognition()
    if (!Recognition) {
      setVoiceError('التعرف على الصوت غير مدعوم هنا. جرّب Chrome أو Edge على اتصال آمن HTTPS.')
      return
    }
    recognitionRef.current?.stop?.()
    const recognition = new Recognition()
    recognition.lang = 'ar-EG'
    recognition.interimResults = false
    recognition.maxAlternatives = 1
    recognition.onstart = () => { setListening(true); setVoiceError('') }
    recognition.onresult = (event) => {
      const transcript = event.results?.[0]?.[0]?.transcript || ''
      if (transcript) sendMessage(transcript)
    }
    recognition.onerror = (event) => {
      setVoiceError(event.error === 'not-allowed' ? 'اسمح للمتصفح باستخدام الميكروفون ثم حاول مجدداً.' : 'لم ألتقط صوتك بوضوح. حاول مرة أخرى.')
      setListening(false)
    }
    recognition.onend = () => setListening(false)
    recognitionRef.current = recognition
    recognition.start()
  }

  function stopVoice() {
    recognitionRef.current?.stop?.()
    window.speechSynthesis?.cancel?.()
    setListening(false)
    setSpeaking(false)
  }

  return (
    <section className="bayyan-studio" id="arabic-ai-studio" dir="rtl">
      <div className="studio-heading">
        <span className="studio-kicker">مساحة التعلّم الذكي</span>
        <h2>اكتشف اللغة… وتحدّث بثقة</h2>
        <p>مختبر العربية ومدرس BAYYAN الصوتي في تجربة واحدة.</p>
      </div>

      <div className="studio-grid">
        <section className="studio-panel arabic-lab-panel">
          <div className="studio-panel-heading lab-heading">
            <div className="studio-heading-icon">⚗️</div>
            <div>
              <span className="studio-eyebrow">حلّل • افهم • أتقن</span>
              <h3>مختبر اللغة العربية</h3>
              <p>اكتشف جمال لغتنا العربية بعمق واحتراف</p>
            </div>
            <span className="studio-live-dot">AI</span>
          </div>

          <div className="lab-tabs" role="tablist" aria-label="أدوات المختبر">
            {labTabs.map((tab) => (
              <button key={tab.id} type="button" role="tab" aria-selected={labTab === tab.id} className={labTab === tab.id ? 'lab-tab active' : 'lab-tab'} onClick={() => { setLabTab(tab.id); setLabResult(null); setLabError('') }}>
                <span>{tab.icon}</span>{tab.label}
              </button>
            ))}
          </div>

          <div className="lab-input-card">
            <label htmlFor="arabic-lab-input">✎ أدخل الكلمة أو الجملة</label>
            <textarea id="arabic-lab-input" value={labInput} onChange={(event) => setLabInput(event.target.value)} placeholder="مثال: الكتاب أو إنَّ العلمَ نورٌ" rows={2} />
            <button type="button" className="studio-primary-button" onClick={analyzeArabic} disabled={labLoading}>
              {labLoading ? <><span className="studio-spinner" /> جارٍ التحليل...</> : '✦ حلّل الآن'}
            </button>
          </div>

          <div className="lab-result-card" aria-live="polite">
            {labResult ? (
              <>
                <div className="result-topline"><span>✓ نتيجة التحليل</span><button type="button" onClick={() => speak(labResult)}>🔊 استمع للتحليل</button></div>
                <div className="lab-result-text">{labResult}</div>
              </>
            ) : (
              <div className="lab-empty-state">
                <div className="book-glow">📖</div>
                <strong>{labLoading ? 'المدرس الذكي يحلل النص…' : 'نتيجة تحليلك ستظهر هنا'}</strong>
                <span>اختر الأداة، اكتب النص، ثم اضغط «حلّل الآن».</span>
              </div>
            )}
            {labError && <p className="studio-error">{labError}</p>}
          </div>

          <div className="quick-tools">
            <span>⚡ أدوات سريعة</span>
            <div>
              <button type="button" onClick={() => { setLabTab('grammar'); setLabInput('إنَّ العلمَ نورٌ') }}>⚖️<small>الإعراب</small></button>
              <button type="button" onClick={() => { setLabTab('root'); setLabInput('مكتبة') }}>🌱<small>الجذور</small></button>
              <button type="button" onClick={() => { setLabTab('rules'); setLabInput('كان وأخواتها') }}>📚<small>القواعد</small></button>
              <button type="button" onClick={() => { setLabTab('word'); setLabInput('استغفار') }}>✒️<small>المشتقات</small></button>
            </div>
          </div>
        </section>

        <section className="studio-panel voice-panel">
          <div className="studio-panel-heading voice-heading">
            <div className="studio-heading-icon mic-heading-icon">🎙️</div>
            <div>
              <span className="studio-eyebrow">تدرّب على الكلام الحقيقي</span>
              <h3>محادثة صوتية مع AI</h3>
              <p>تحدث وتعلّم وكأنك مع مدرس حقيقي</p>
            </div>
            <span className="voice-online"><i /> متاح</span>
          </div>

          <div className="teacher-stage">
            <div className="teacher-orbit orbit-a" /><div className="teacher-orbit orbit-b" />
            <div className="teacher-avatar" aria-hidden="true"><span className="teacher-spark">✦</span><span className="teacher-face">👨🏻‍🏫</span><span className="teacher-brand">BAYYAN</span></div>
            <div className="teacher-bubble">مرحباً بك!<br />مستعد نتكلم ونتعلم مع بعض؟</div>
            <div className="sound-bars" aria-hidden="true">▂ ▄ ▆ ▃ ▇ ▅ ▂ ▄ ▆ ▃ ▅ ▂ ▄ ▇ ▃</div>
          </div>

          <div className="scenario-area">
            <span className="scenario-label">اختر سيناريو المحادثة:</span>
            <div className="scenario-list">
              {scenarios.map((item) => <button type="button" key={item.id} className={scenario === item.id ? 'scenario-chip active' : 'scenario-chip'} onClick={() => { setScenario(item.id); setDraft(examples[item.id]) }}>{item.icon} {item.label}</button>)}
            </div>
          </div>

          <div className="conversation-box" aria-live="polite">
            <div className="conversation-messages">
              {messages.slice(-4).map((message, index) => <div key={`${messages.length}-${index}`} className={`conversation-message ${message.role}`}>{message.text}</div>)}
              {chatLoading && <div className="conversation-message assistant typing-dots">المدرس يجهّز الرد…</div>}
              <div ref={messagesEndRef} />
            </div>
            <div className="voice-controls">
              <button type="button" className="voice-secondary" onClick={() => { const last = [...messages].reverse().find((item) => item.role === 'assistant'); if (last) speak(last.text) }}>🔊 استمع مجدداً</button>
              <button type="button" className={`voice-mic ${listening ? 'listening' : ''}`} onClick={listening ? stopVoice : startListening} disabled={chatLoading} aria-label={listening ? 'إيقاف التسجيل' : 'ابدأ التحدث'}>{listening ? '■' : '🎙️'}</button>
              <button type="button" className="voice-secondary stop-button" onClick={stopVoice}>إيقاف</button>
            </div>
            <span className="mic-hint">{listening ? 'أسمعك الآن… تفضل بالكلام' : speaking ? 'المدرس يتحدث الآن…' : 'اضغط على الميكروفون وابدأ الحديث'}</span>
            <form className="voice-text-form" onSubmit={(event) => { event.preventDefault(); sendMessage() }}>
              <input value={draft} onChange={(event) => setDraft(event.target.value)} placeholder="أو اكتب رسالتك هنا…" aria-label="رسالتك للمدرس" />
              <button type="submit" disabled={!draft.trim() || chatLoading}>إرسال ↑</button>
            </form>
            {voiceError && <p className="studio-error voice-error">{voiceError}</p>}
          </div>
          <div className="teacher-feedback"><span>✦ نصيحة المدرس</span><p>تحدث براحتك؛ سيصحح لك المدرس الأخطاء المهمة ويقترح تعبيرات طبيعية.</p><strong>تعلّم بالممارسة اليومية</strong></div>
        </section>
      </div>
      <p className="studio-footnote">ملاحظة: استخدام الميكروفون يحتاج إذن المتصفح واتصالاً آمناً HTTPS، وقد تختلف إتاحة التعرف على الصوت حسب المتصفح.</p>
    </section>
  )
}
