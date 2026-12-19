
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route } from 'react-router-dom'

import App from './App.jsx'
import Translator from './pages/Translator.jsx'
import EnglishCourse from './pages/EnglishCourse.jsx'
import FrenchCourse from './pages/FrenchCourse.jsx'
import SpanishCourse from './pages/SpanishCourse.jsx'
import GermanCourse from './pages/GermanCourse.jsx'
import ItalianCourse from './pages/ItalianCourse.jsx'
import LearningSetup from './pages/LearningSetup.jsx'
import AuthPage from './pages/AuthPage.jsx'
import AuthCallback from './pages/AuthCallback.jsx'
import ProfilePage from './pages/ProfilePage.jsx'
import AITutor from './pages/AITutor.jsx'
import EscapeRoom from './pages/EscapeRoom.jsx'
import Dictionary from './pages/Dictionary.jsx'

import './index.css'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<App />} />

        <Route path="/translator" element={<Translator />} />

        <Route path="/english-course" element={<EnglishCourse />} />
        <Route path="/french-course" element={<FrenchCourse />} />
        <Route path="/spanish-course" element={<SpanishCourse />} />
        <Route path="/german-course" element={<GermanCourse />} />
        <Route path="/italian-course" element={<ItalianCourse />} />

        <Route
          path="/learning-setup/:languageId"
          element={<LearningSetup />}
        />

        <Route path="/auth" element={<AuthPage />} />
        <Route path="/auth/callback" element={<AuthCallback />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/dictionary" element={<Dictionary />} />

        <Route path="/ai-tutor" element={<AITutor />} />
        <Route path="/escape-room" element={<EscapeRoom />} />
      </Routes>
    </BrowserRouter>
  </StrictMode>,
)
