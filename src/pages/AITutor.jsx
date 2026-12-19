import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import './AITutor.css'

const languages = [
  { id: 'en', name: 'الإنجليزية', native: 'English', flag: '🇬🇧' },
  { id: 'fr', name: 'الفرنسية', native: 'Français', flag: '🇫🇷' },
  { id: 'es', name: 'الإسبانية', native: 'Español', flag: '🇪🇸' },
  { id: 'de', name: 'الألمانية', native: 'Deutsch', flag: '🇩🇪' },
  { id: 'it', name: 'الإيطالية', native: 'Italiano', flag: '🇮🇹' },
]

const levels = ['مبتدئ', 'متوسط', 'متقدم']
const quickPrompts = [
  'ابدأ معايا محادثة بسيطة للتعارف.',
  'اشرح لي قاعدة مهمة في اللغة مع أمثلة.',
  'اختبرني في 5 كلمات من مستوايا.',
  'صحح الجملة دي واشرح أخطائي: ',
]

const STORAGE_KEY = 'bayyan-ai-tutor-chat-v1'

function readSavedChat() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]')
    return Array.isArray(saved) ? saved : []
  } catch {
    return []
  }
}

export default function AITutor() {
  const navigate = useNavigate()
  const [language, setLanguage] = useState('en')
  const [level, setLevel] = useState('مبتدئ')
  const [messages, setMessages] = useState(readSavedChat)
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const bottomRef = useRef(null)

  const selectedLanguage = languages.find((item) => item.id === language) || languages[0]

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(messages))
  }, [messages])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [messages, loading])

  function makeTutorPrompt(question) {
    const recentHistory = messages.slice(-12).map((message) => {
      const role = message.role === 'user' ? 'الطالب' : 'المدرس'
      return `${role}: ${message.text}`
    }).join('\n')

    return `أنت مدرس لغة محترف داخل منصة BAYYAN. مهمتك تعليم ${selectedLanguage.name} (${selectedLanguage.native}).\nمستوى الطالب: ${level}.\n\nقواعد الإجابة:\n- اشرح بالعربية المصرية البسيطة والواضحة، إلا إذا طلب الطالب غير ذلك.\n- استخدم اللغة ${selectedLanguage.native} في الأمثلة والجمل والتدريبات.\n- عند تصحيح جملة، اكتب الجملة الصحيحة ثم وضح الخطأ وسببه.\n- اجعل الشرح مناسبًا لمستوى الطالب ولا تفترض أنه يعرف قواعد متقدمة.\n- شجع الطالب، ولا تعطِ إجابة مقتضبة إذا كان يحتاج شرحًا.\n- في المحادثة، اسأل سؤالًا واحدًا في كل مرة وانتظر رد الطالب.\n- لا تدّعِ أنك سمعت نطق الطالب؛ هذه المحادثة نصية.\n\nسياق المحادثة السابقة:\n${recentHistory || 'هذه بداية المحادثة.'}\n\nرسالة الطالب الحالية:\n${question}`
  }

  async function sendMessage(messageText = input) {
    const question = messageText.trim()
    if (!question || loading) return

    const userMessage = { id: `${Date.now()}-user`, role: 'user', text: question }
    const nextMessages = [...messages, userMessage]
    setMessages(nextMessages)
    setInput('')
    setError('')
    setLoading(true)

    try {
      const { data, error: functionError } = await supabase.functions.invoke('bayyan-ai', {
        body: {
          mode: 'chat',
          topic: `مدرس BAYYAN - ${selectedLanguage.name} - مستوى ${level}`,
          language: selectedLanguage.native,
          prompt: makeTutorPrompt(question),
        },
      })

      if (functionError) throw functionError
      const answer = typeof data?.result === 'string' ? data.result.trim() : ''
      if (!answer) throw new Error('المدرس لم يرجع إجابة. جرّب مرة تانية.')

      setMessages((current) => [
        ...current,
        { id: `${Date.now()}-assistant`, role: 'assistant', text: answer },
      ])
    } catch (err) {
      console.error('BAYYAN AI Tutor error:', err)
      setError(err?.message || 'حصلت مشكلة في الاتصال بالمدرس الذكي. حاول مرة تانية.')
      setMessages((current) => current.filter((message) => message.id !== userMessage.id))
      setInput(question)
    } finally {
      setLoading(false)
    }
  }

  function clearChat() {
    if (!window.confirm('متأكد إنك عايز تمسح المحادثة؟')) return
    setMessages([])
    localStorage.removeItem(STORAGE_KEY)
    setError('')
  }

  return (
    <main className="ai-tutor-page" dir="rtl">
      <header className="ai-tutor-header">
        <button className="tutor-back" onClick={() => navigate('/')}>→ الرئيسية</button>
        <div className="tutor-brand"><span>ب</span><strong>BAYYAN</strong></div>
        <button className="tutor-clear" onClick={clearChat}>مسح المحادثة</button>
      </header>

      <section className="tutor-layout">
        <aside className="tutor-sidebar">
          <div className="tutor-avatar">🤖</div>
          <span className="tutor-online"><i /> مدرسك الذكي متاح</span>
          <h1>مدرس AI</h1>
          <p>اتعلم على راحتك. اسأل، اتدرب، اغلط واتعلم من غير إحراج.</p>

          <label htmlFor="tutor-language">اللغة اللي بتتعلمها</label>
          <select id="tutor-language" value={language} onChange={(event) => setLanguage(event.target.value)}>
            {languages.map((item) => <option key={item.id} value={item.id}>{item.flag} {item.name} · {item.native}</option>)}
          </select>

          <label htmlFor="tutor-level">مستواك الحالي</label>
          <select id="tutor-level" value={level} onChange={(event) => setLevel(event.target.value)}>
            {levels.map((item) => <option key={item} value={item}>{item}</option>)}
          </select>

          <div className="tutor-tip"><span>💡</span><p>اطلب شرح قاعدة، أو ابدأ محادثة، أو ابعت جملة وأنا أصححهالك.</p></div>
        </aside>

        <section className="tutor-chat-panel">
          <div className="tutor-chat-heading">
            <div><span className="chat-heading-icon">✨</span><div><h2>خلينا نتعلم سوا</h2><p>{selectedLanguage.flag} {selectedLanguage.name} · {level}</p></div></div>
            <span className="chat-secure-label">تعلم تفاعلي</span>
          </div>

          <div className="tutor-messages" aria-live="polite">
            {messages.length === 0 && (
              <div className="tutor-welcome">
                <div className="welcome-emoji">👋</div>
                <h2>أهلاً بيك في حصتك!</h2>
                <p>أنا مدرسك في {selectedLanguage.name}. اختار بداية أو اكتب سؤالك بنفسك.</p>
                <div className="quick-prompts">
                  {quickPrompts.map((prompt) => <button key={prompt} onClick={() => sendMessage(prompt)}>{prompt}</button>)}
                </div>
              </div>
            )}

            {messages.map((message) => (
              <article key={message.id} className={`tutor-message ${message.role}`}>
                <span className="message-avatar">{message.role === 'user' ? '🙂' : '🤖'}</span>
                <div className="message-bubble"><small>{message.role === 'user' ? 'أنت' : 'مدرس BAYYAN'}</small><p>{message.text}</p></div>
              </article>
            ))}

            {loading && <div className="tutor-typing"><span /><span /><span /> المدرس بيجهز الإجابة...</div>}
            {error && <div className="tutor-error">{error}</div>}
            <div ref={bottomRef} />
          </div>

          <form className="tutor-composer" onSubmit={(event) => { event.preventDefault(); sendMessage() }}>
            <textarea value={input} onChange={(event) => setInput(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); sendMessage() } }} placeholder="اكتب سؤالك أو الجملة اللي عايز تتدرب عليها..." rows={2} disabled={loading} />
            <button type="submit" disabled={loading || !input.trim()}>{loading ? '...' : 'إرسال ↑'}</button>
            <small>Enter للإرسال · Shift + Enter لسطر جديد</small>
          </form>
        </section>
      </section>
    </main>
  )
}