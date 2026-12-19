
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import './EscapeRoom.css'

const languages = [
  { id: 'english', name: 'English', flag: '🇬🇧', color: '#4f8cff' },
  { id: 'french', name: 'Français', flag: '🇫🇷', color: '#8b5cf6' },
  { id: 'spanish', name: 'Español', flag: '🇪🇸', color: '#f59e0b' },
  { id: 'german', name: 'Deutsch', flag: '🇩🇪', color: '#10b981' },
  { id: 'italian', name: 'Italiano', flag: '🇮🇹', color: '#ec4899' },
]

const challenges = {
  english: [
    {
      title: 'The First Door',
      story: 'You wake up in a mysterious room. A locked door stands in front of you. Solve the first puzzle to escape!',
      question: 'What is the meaning of "Brave"?',
      options: ['خائف', 'شجاع', 'حزين', 'سعيد'],
      answer: 1,
      hint: 'It describes someone who is not afraid.',
      explanation: 'Brave means شجاع.',
    },
    {
      title: 'The Secret Library',
      story: 'A library full of ancient books hides the next key.',
      question: 'Choose the correct sentence:',
      options: ['She go to school.', 'She going school.', 'She goes to school.', 'She gone school.'],
      answer: 2,
      hint: 'With he, she, and it, we usually add s to the verb.',
      explanation: 'She goes to school is correct.',
    },
    {
      title: 'The Final Code',
      story: 'The final gate needs a secret word. Can you find it?',
      question: 'What is the opposite of "Ancient"?',
      options: ['Old', 'Modern', 'Historic', 'Past'],
      answer: 1,
      hint: 'Think about something new.',
      explanation: 'Modern is the opposite of Ancient.',
    },
  ],
  french: [
    {
      title: 'La première porte',
      story: 'Une porte mystérieuse bloque ton chemin. Trouve la bonne réponse !',
      question: 'Que signifie "Bonjour" ?',
      options: ['مساء الخير', 'صباح الخير / مرحبًا', 'وداعًا', 'شكرًا'],
      answer: 1,
      hint: 'C’est une salutation.',
      explanation: 'Bonjour signifie مرحبًا أو صباح الخير.',
    },
    {
      title: 'La bibliothèque secrète',
      story: 'Un livre ancien cache une clé magique.',
      question: 'Que signifie "Merci" ?',
      options: ['من فضلك', 'آسف', 'شكرًا', 'نعم'],
      answer: 2,
      hint: 'On le dit quand quelqu’un nous aide.',
      explanation: 'Merci signifie شكرًا.',
    },
    {
      title: 'Le code final',
      story: 'La dernière porte attend le bon mot.',
      question: 'Quel est le féminin de "Petit" ?',
      options: ['Petite', 'Petits', 'Petites', 'Petito'],
      answer: 0,
      hint: 'Ajoute une lettre à la fin.',
      explanation: 'Petit devient Petite au féminin.',
    },
  ],
  spanish: [
    {
      title: 'La primera puerta',
      story: 'Estás en una habitación misteriosa. Encuentra la llave.',
      question: '¿Qué significa "Hola"?',
      options: ['وداعًا', 'مرحبًا', 'شكرًا', 'من فضلك'],
      answer: 1,
      hint: 'Es un saludo.',
      explanation: 'Hola significa مرحبًا.',
    },
    {
      title: 'La biblioteca secreta',
      story: 'Un libro esconde una llave importante.',
      question: '¿Qué significa "Gracias"?',
      options: ['صباح الخير', 'آسف', 'شكرًا', 'نعم'],
      answer: 2,
      hint: 'Lo dices cuando alguien te ayuda.',
      explanation: 'Gracias significa شكرًا.',
    },
    {
      title: 'El código final',
      story: 'La última puerta necesita una palabra correcta.',
      question: '¿Cómo se dice "Good night" en español?',
      options: ['Buenos días', 'Buenas noches', 'Buenas tardes', 'Hasta luego'],
      answer: 1,
      hint: 'Se dice antes de dormir.',
      explanation: 'Buenas noches significa تصبح على خير.',
    },
  ],
  german: [
    {
      title: 'Die erste Tür',
      story: 'Du bist in einem geheimnisvollen Raum. Finde den Schlüssel!',
      question: 'Was bedeutet "Hallo"?',
      options: ['وداعًا', 'مرحبًا', 'شكرًا', 'من فضلك'],
      answer: 1,
      hint: 'Es ist eine Begrüßung.',
      explanation: 'Hallo bedeutet مرحبًا.',
    },
    {
      title: 'Die geheime Bibliothek',
      story: 'Ein altes Buch versteckt einen Schlüssel.',
      question: 'Was bedeutet "Danke"?',
      options: ['آسف', 'شكرًا', 'صباح الخير', 'نعم'],
      answer: 1,
      hint: 'Man sagt es, wenn jemand hilft.',
      explanation: 'Danke bedeutet شكرًا.',
    },
    {
      title: 'Der letzte Code',
      story: 'Die letzte Tür wartet auf die richtige Antwort.',
      question: 'Was bedeutet "Wasser"?',
      options: ['خبز', 'ماء', 'كتاب', 'بيت'],
      answer: 1,
      hint: 'Du trinkst es jeden Tag.',
      explanation: 'Wasser bedeutet ماء.',
    },
  ],
  italian: [
    {
      title: 'La prima porta',
      story: 'Sei in una stanza misteriosa. Trova la chiave!',
      question: 'Che cosa significa "Ciao"?',
      options: ['وداعًا', 'مرحبًا', 'شكرًا', 'من فضلك'],
      answer: 1,
      hint: 'È un saluto.',
      explanation: 'Ciao significa مرحبًا.',
    },
    {
      title: 'La biblioteca segreta',
      story: 'Un libro antico nasconde una chiave.',
      question: 'Che cosa significa "Grazie"?',
      options: ['صباح الخير', 'آسف', 'شكرًا', 'نعم'],
      answer: 2,
      hint: 'Lo dici quando qualcuno ti aiuta.',
      explanation: 'Grazie significa شكرًا.',
    },
    {
      title: 'Il codice finale',
      story: 'La porta finale aspetta la risposta giusta.',
      question: 'Come si dice "Good morning" in italiano?',
      options: ['Buonanotte', 'Buongiorno', 'Arrivederci', 'Grazie'],
      answer: 1,
      hint: 'È un saluto del mattino.',
      explanation: 'Buongiorno significa صباح الخير.',
    },
  ],
}

const STORAGE_KEY = 'bayyan_escape_room_v1'

function readProgress() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {}
  } catch {
    return {}
  }
}

export default function EscapeRoom() {
  const navigate = useNavigate()

  const [progress, setProgress] = useState(readProgress)
  const [language, setLanguage] = useState(null)
  const [level, setLevel] = useState(0)
  const [selected, setSelected] = useState(null)
  const [showResult, setShowResult] = useState(false)
  const [showHint, setShowHint] = useState(false)
  const [timeLeft, setTimeLeft] = useState(45)
  const [gameStarted, setGameStarted] = useState(false)
  const [totalXP, setTotalXP] = useState(0)

  const currentLanguage = languages.find(item => item.id === language)
  const questions = language ? challenges[language] : []
  const challenge = questions[level]
  const completed = language ? progress[language]?.completed || 0 : 0

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress))
  }, [progress])

  useEffect(() => {
    if (!gameStarted || showResult || timeLeft <= 0) return

    const timer = setTimeout(() => {
      setTimeLeft(value => value - 1)
    }, 1000)

    return () => clearTimeout(timer)
  }, [gameStarted, showResult, timeLeft])

  useEffect(() => {
    if (timeLeft === 0 && gameStarted && !showResult) {
      setShowResult(true)
      setSelected(null)
    }
  }, [timeLeft, gameStarted, showResult])

  function chooseLanguage(id) {
    setLanguage(id)
    setLevel(0)
    setGameStarted(false)
    setSelected(null)
    setShowResult(false)
    setTimeLeft(45)
    setShowHint(false)
  }

  function startLevel(index) {
    setLevel(index)
    setSelected(null)
    setShowResult(false)
    setShowHint(false)
    setTimeLeft(45)
    setGameStarted(true)
  }

  function submitAnswer() {
    if (selected === null || showResult) return

    setShowResult(true)

    if (selected === challenge.answer) {
      const earnedXP = showHint ? 10 : 20

      setProgress(previous => {
        const old = previous[language] || { completed: 0, xp: 0 }
        const nextCompleted = Math.max(old.completed, level + 1)

        return {
          ...previous,
          [language]: {
            completed: nextCompleted,
            xp: old.xp + earnedXP,
          },
        }
      })

      setTotalXP(value => value + earnedXP)
    }
  }

  function nextLevel() {
    const next = level + 1

    if (next >= questions.length) {
      setGameStarted(false)
      return
    }

    startLevel(next)
  }

  function retryLevel() {
    startLevel(level)
  }

  function resetProgress() {
    const confirmed = window.confirm('هل أنت متأكد من مسح تقدمك في غرفة الهروب؟')
    if (!confirmed) return

    localStorage.removeItem(STORAGE_KEY)
    setProgress({})
    setLevel(0)
    setGameStarted(false)
    setSelected(null)
    setShowResult(false)
  }

  return (
    <main className="escape-page" dir="ltr">
      <div className="escape-background escape-bg-one" />
      <div className="escape-background escape-bg-two" />

      <header className="escape-header">
        <button className="escape-back" onClick={() => navigate('/')}>
          <span>←</span> الرئيسية
        </button>

        <div className="escape-brand">
          <span className="escape-brand-icon">🔐</span>
          <div>
            <h1>BAYYAN <span>ESCAPE</span></h1>
            <p>Learn. Think. Escape.</p>
          </div>
        </div>

        <div className="escape-xp">
          <span>⭐</span>
          <strong>{Object.values(progress).reduce((sum, item) => sum + (item.xp || 0), 0)}</strong>
          <small>XP</small>
        </div>
      </header>

      <section className="escape-hero">
        <div className="escape-hero-content">
          <span className="escape-eyebrow">THE LANGUAGE ADVENTURE</span>
          <h2>Can You <span>Escape?</span></h2>
          <p>
            Solve puzzles, discover new words, and unlock mysterious rooms
            while learning your favorite language.
          </p>
          <div className="escape-hero-stats">
            <div><strong>05</strong><span>Languages</span></div>
            <div><strong>15+</strong><span>Challenges</span></div>
            <div><strong>∞</strong><span>Possibilities</span></div>
          </div>
        </div>

        <div className="escape-hero-art">
          <div className="escape-orbit orbit-one" />
          <div className="escape-orbit orbit-two" />
          <div className="escape-big-lock">🔐</div>
          <span className="floating-key">🗝️</span>
          <span className="floating-star">✦</span>
          <span className="floating-diamond">◆</span>
        </div>
      </section>

      {!language && (
        <section className="escape-language-section">
          <div className="escape-section-heading">
            <div>
              <span className="escape-eyebrow">CHOOSE YOUR ADVENTURE</span>
              <h2>Choose a Language</h2>
              <p>اختار اللغة اللي عايز تتعلمها وابدأ المغامرة.</p>
            </div>
          </div>

          <div className="escape-language-grid">
            {languages.map(item => (
              <button
                key={item.id}
                className="escape-language-card"
                onClick={() => chooseLanguage(item.id)}
                style={{ '--language-color': item.color }}
              >
                <span className="escape-language-flag">{item.flag}</span>
                <strong>{item.name}</strong>
                <span className="escape-card-bottom">
                  <span>Start adventure</span>
                  <span>↗</span>
                </span>
              </button>
            ))}
          </div>
        </section>
      )}

      {language && !gameStarted && (
        <section className="escape-level-section">
          <div className="escape-level-top">
            <button className="escape-back" onClick={() => setLanguage(null)}>
              ← Change language
            </button>
            <span className="escape-selected-language">
              {currentLanguage?.flag} {currentLanguage?.name}
            </span>
          </div>

          <div className="escape-section-heading">
            <div>
              <span className="escape-eyebrow">YOUR MISSION</span>
              <h2>Choose Your Room</h2>
              <p>افتح المراحل واحدة واحدة وحل الألغاز عشان تهرب.</p>
            </div>
          </div>

          <div className="escape-progress-card">
            <div>
              <strong>{completed} / {questions.length}</strong>
              <span>Rooms escaped</span>
            </div>
            <div className="escape-progress-track">
              <div style={{ width: `${(completed / questions.length) * 100}%` }} />
            </div>
          </div>

          <div className="escape-rooms-grid">
            {questions.map((item, index) => {
              const unlocked = index <= completed
              const finished = index < completed

              return (
                <button
                  key={item.title}
                  disabled={!unlocked}
                  className={`escape-room-card ${finished ? 'is-completed' : ''} ${!unlocked ? 'is-locked' : ''}`}
                  onClick={() => startLevel(index)}
                >
                  <span className="escape-room-number">
                    {finished ? '✓' : !unlocked ? '🔒' : `0${index + 1}`}
                  </span>
                  <span className="escape-room-icon">
                    {finished ? '🏆' : index === 0 ? '🚪' : index === 1 ? '📚' : '🗝️'}
                  </span>
                  <strong>{item.title}</strong>
                  <small>{finished ? 'Completed' : unlocked ? 'Ready to play' : 'Locked'}</small>
                  <span className="escape-room-arrow">↗</span>
                </button>
              )
            })}
          </div>

          <button className="escape-reset" onClick={resetProgress}>
            Reset game progress
          </button>
        </section>
      )}

      {gameStarted && challenge && (
        <section className="escape-game-section">
          <div className="escape-game-top">
            <button className="escape-back" onClick={() => setGameStarted(false)}>
              ← All rooms
            </button>
            <span className="escape-stage-label">
              ROOM {level + 1} / {questions.length}
            </span>
          </div>

          <div className="escape-game-layout">
            <aside className="escape-story-card">
              <span className="escape-story-icon">🏰</span>
              <span className="escape-eyebrow">YOUR STORY</span>
              <h3>{challenge.title}</h3>
              <p>{challenge.story}</p>

              <div className="escape-mission">
                <span>🎯</span>
                <div>
                  <strong>Your mission</strong>
                  <small>Solve the puzzle to unlock the next door.</small>
                </div>
              </div>

              <div className="escape-hint-box">
                <button onClick={() => setShowHint(value => !value)}>
                  <span>💡</span>
                  {showHint ? 'Hide hint' : 'Need a hint?'}
                </button>
                {showHint && <p>{challenge.hint}</p>}
              </div>
            </aside>

            <div className="escape-question-card">
              <div className="escape-question-top">
                <span>PUZZLE #{level + 1}</span>
                <div className={`escape-timer ${timeLeft <= 10 ? 'timer-danger' : ''}`}>
                  <span>⏱️</span>
                  {`00:${String(timeLeft).padStart(2, '0')}`}
                </div>
              </div>

              <div className="escape-question-progress">
                <div style={{ width: `${((level + 1) / questions.length) * 100}%` }} />
              </div>

              <span className="escape-eyebrow">SOLVE THE PUZZLE</span>
              <h2>{challenge.question}</h2>

              <div className="escape-options">
                {challenge.options.map((option, index) => {
                  let className = 'escape-option'

                  if (selected === index) className += ' selected'
                  if (showResult && index === challenge.answer) className += ' correct'
                  if (showResult && selected === index && selected !== challenge.answer) className += ' incorrect'

                  return (
                    <button
                      key={option}
                      className={className}
                      disabled={showResult}
                      onClick={() => setSelected(index)}
                    >
                      <span className="escape-option-letter">{String.fromCharCode(65 + index)}</span>
                      <span>{option}</span>
                      {showResult && index === challenge.answer && <span className="escape-option-check">✓</span>}
                    </button>
                  )
                })}
              </div>

              {showResult && (
                <div className={`escape-feedback ${selected === challenge.answer ? 'feedback-success' : 'feedback-error'}`}>
                  <strong>
                    {selected === challenge.answer ? '🎉 Excellent! You escaped!' : '🔒 Not quite! Try again.'}
                  </strong>
                  <p>{selected === null ? 'انتهى الوقت! ' : ''}{challenge.explanation}</p>
                </div>
              )}

              <div className="escape-game-actions">
                {!showResult ? (
                  <button
                    className="escape-submit"
                    disabled={selected === null}
                    onClick={submitAnswer}
                  >
                    Unlock the door <span>→</span>
                  </button>
                ) : selected === challenge.answer ? (
                  <button className="escape-submit" onClick={nextLevel}>
                    {level === questions.length - 1 ? 'Finish adventure' : 'Next room'}
                    <span>→</span>
                  </button>
                ) : (
                  <button className="escape-submit retry-button" onClick={retryLevel}>
                    Try again <span>↻</span>
                  </button>
                )}
              </div>

              <div className="escape-reward">
                <span>⭐</span>
                <span>Reward: {showHint ? '10' : '20'} XP</span>
                <span>•</span>
                <span>45 seconds</span>
              </div>
            </div>
          </div>
        </section>
      )}

      {language && !gameStarted && completed === questions.length && questions.length > 0 && (
        <div className="escape-complete-banner">
          <span>🏆</span>
          <div>
            <strong>Congratulations! Adventure completed!</strong>
            <p>لقد أنهيت جميع الغرف في هذه اللغة. جرب لغة جديدة!</p>
          </div>
        </div>
      )}

      <footer className="escape-footer">
        <strong>BAYYAN <span>ESCAPE</span></strong>
        <p>Turn learning into an adventure.</p>
        <span>© 2026 BAYYAN</span>
      </footer>
    </main>
  )
}
