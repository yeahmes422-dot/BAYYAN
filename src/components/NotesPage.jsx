import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import './NotesPage.css'

const STORAGE_KEY = 'bayyan-organized-notes-v1'
const categories = [
  { id: 'all', label: 'كل الملاحظات', icon: '▤' },
  { id: 'ideas', label: 'أفكار وإبداع', icon: '✦' },
  { id: 'study', label: 'مذاكرة ودراسة', icon: '📚' },
  { id: 'vocabulary', label: 'مفردات ولغات', icon: '🌍' },
  { id: 'grammar', label: 'قواعد وملاحظات', icon: '✍️' },
  { id: 'personal', label: 'شخصي', icon: '☁️' },
]
const colors = ['violet', 'blue', 'mint', 'amber', 'rose']
const makeNote = (category = 'ideas') => ({
  id: crypto.randomUUID(), title: '', content: '', category,
  color: colors[Math.floor(Math.random() * colors.length)],
  pinned: false, updatedAt: new Date().toISOString(),
})

function readNotes() {
  try {
    const value = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]')
    return Array.isArray(value) ? value : []
  } catch { return [] }
}

export default function NotesPage() {
  const navigate = useNavigate()
  const [notes, setNotes] = useState(readNotes)
  const [activeCategory, setActiveCategory] = useState('all')
  const [search, setSearch] = useState('')
  const [activeId, setActiveId] = useState(() => readNotes()[0]?.id || null)
  const [showMobileEditor, setShowMobileEditor] = useState(false)

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(notes))
  }, [notes])

  const filteredNotes = useMemo(() => notes
    .filter(note => activeCategory === 'all' || note.category === activeCategory)
    .filter(note => `${note.title} ${note.content}`.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => Number(b.pinned) - Number(a.pinned) || new Date(b.updatedAt) - new Date(a.updatedAt)),
  [notes, activeCategory, search])
  const activeNote = notes.find(note => note.id === activeId) || null

  function createNote() {
    const note = makeNote(activeCategory === 'all' ? 'ideas' : activeCategory)
    setNotes(current => [note, ...current])
    setActiveId(note.id)
    setShowMobileEditor(true)
  }
  function updateNote(patch) {
    if (!activeNote) return
    setNotes(current => current.map(note => note.id === activeNote.id
      ? { ...note, ...patch, updatedAt: new Date().toISOString() } : note))
  }
  function deleteNote() {
    if (!activeNote || !window.confirm('تحذف الملاحظة دي نهائيًا؟')) return
    const remaining = notes.filter(note => note.id !== activeNote.id)
    setNotes(remaining)
    setActiveId(remaining[0]?.id || null)
    setShowMobileEditor(false)
  }
  const activeCategoryLabel = categories.find(item => item.id === activeCategory)?.label || 'كل الملاحظات'

  return (
    <main className="bayyan-notes" dir="rtl">
      <header className="notes-topbar">
        <button className="notes-back" onClick={() => navigate('/')} aria-label="العودة للرئيسية">← <span>الرئيسية</span></button>
        <div className="notes-brand"><span className="notes-brand-mark">ب</span><span>BAYYAN <small>CREATIVE SPACE</small></span></div>
        <div className="notes-top-label">مساحتك للأفكار والمعرفة <span>✦</span></div>
      </header>

      <section className="notes-heading">
        <div>
          <span className="notes-eyebrow">YOUR PERSONAL WORKSPACE</span>
          <h1>مساحة <em>الإبداع</em></h1>
          <p>أفكارك، ملاحظاتك، وكل حاجة مهمة… في مكان واحد ومنظم.</p>
        </div>
        <button className="notes-create-main" onClick={createNote}>＋ ملاحظة جديدة</button>
      </section>

      <section className="notes-layout">
        <aside className="notes-sidebar">
          <div className="notes-sidebar-title">مساحة الملاحظات <span>✦</span></div>
          <button className="notes-new-side" onClick={createNote}>＋ اكتب فكرة جديدة</button>
          <div className="notes-side-caption">دفاتري</div>
          {categories.map(item => (
            <button key={item.id} className={`notes-category ${activeCategory === item.id ? 'selected' : ''}`} onClick={() => { setActiveCategory(item.id); setShowMobileEditor(false) }}>
              <span className="notes-category-icon">{item.icon}</span><span>{item.label}</span>
              <small>{item.id === 'all' ? notes.length : notes.filter(note => note.category === item.id).length}</small>
            </button>
          ))}
          <div className="notes-sidebar-tip"><span>💡</span><strong>فكرة صغيرة كل يوم</strong><p>اكتب أفكارك أول ما تيجي في بالك، وارجعلها وقت ما تحتاجها.</p></div>
        </aside>

        <section className={`notes-list-panel ${showMobileEditor ? 'mobile-hidden' : ''}`}>
          <div className="notes-list-head"><div><span className="notes-eyebrow">YOUR LIBRARY</span><h2>{activeCategoryLabel}</h2><p>{filteredNotes.length} ملاحظة</p></div><span className="notes-list-spark">✧</span></div>
          <label className="notes-search"><span>⌕</span><input value={search} onChange={event => setSearch(event.target.value)} placeholder="دور في ملاحظاتك..." /></label>
          <div className="notes-cards">
            {filteredNotes.length ? filteredNotes.map(note => (
              <button key={note.id} className={`note-card note-${note.color} ${activeId === note.id ? 'active' : ''}`} onClick={() => { setActiveId(note.id); setShowMobileEditor(true) }}>
                <span className="note-card-top"><span>{categories.find(item => item.id === note.category)?.label || 'ملاحظة'}</span>{note.pinned && <b>◆ مثبتة</b>}</span>
                <strong>{note.title.trim() || 'ملاحظة بدون عنوان'}</strong>
                <p>{note.content.trim() || 'ابدأ بكتابة أفكارك هنا...'}</p>
                <span className="note-card-date">{new Date(note.updatedAt).toLocaleDateString('ar-EG', { day: 'numeric', month: 'short' })}</span>
              </button>
            )) : <div className="notes-empty"><span>✧</span><strong>{search ? 'ملقيناش ملاحظات' : 'لسه مفيش ملاحظات هنا'}</strong><p>{search ? 'جرّب كلمة بحث تانية.' : 'ابدأ أول صفحة في دفتر أفكارك.'}</p>{!search && <button onClick={createNote}>＋ أنشئ أول ملاحظة</button>}</div>}
          </div>
        </section>

        <section className={`notes-editor-panel ${showMobileEditor ? 'mobile-visible' : ''}`}>
          {activeNote ? <>
            <div className="notes-editor-toolbar"><button className="notes-mobile-back" onClick={() => setShowMobileEditor(false)}>→ الملاحظات</button><span className="notes-save-state"><i /> محفوظ تلقائيًا</span><div className="notes-editor-actions"><button title={activeNote.pinned ? 'إلغاء التثبيت' : 'تثبيت'} onClick={() => updateNote({ pinned: !activeNote.pinned })}>{activeNote.pinned ? '◆' : '◇'}</button><button title="حذف الملاحظة" onClick={deleteNote}>⌫</button></div></div>
            <div className="notes-editor-content">
              <div className="notes-editor-meta"><span>✦ مساحة الكتابة</span><span>{new Date(activeNote.updatedAt).toLocaleString('ar-EG', { dateStyle: 'medium', timeStyle: 'short' })}</span></div>
              <input className="notes-title-input" value={activeNote.title} onChange={event => updateNote({ title: event.target.value })} placeholder="اكتب عنوان الملاحظة..." />
              <div className="notes-editor-fields"><label>الدفتر</label><select value={activeNote.category} onChange={event => updateNote({ category: event.target.value })}>{categories.filter(item => item.id !== 'all').map(item => <option key={item.id} value={item.id}>{item.label}</option>)}</select></div>
              <textarea className="notes-body-input" value={activeNote.content} onChange={event => updateNote({ content: event.target.value })} placeholder="ابدأ الكتابة هنا...\n\nاكتب أفكارك، خططك، ملخصاتك أو أي حاجة حابب تحتفظ بيها." />
              <div className="notes-editor-footer"><span>✧ كل فكرة تستحق مكان</span><span>{activeNote.content.length} حرف</span></div>
            </div>
          </> : <div className="notes-editor-empty"><span>✍️</span><h3>مساحة أفكارك جاهزة</h3><p>اختار ملاحظة من القائمة أو ابدأ واحدة جديدة.</p><button onClick={createNote}>＋ ملاحظة جديدة</button></div>}
        </section>
      </section>
      <footer className="notes-footer">BAYYAN <span>•</span> فكّر، اكتب، أبدع.</footer>
    </main>
  )
}
