import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import LandingPage from './pages/LandingPage';
import SubjectPage from './pages/SubjectPage';
import QuizPage from './pages/QuizPage';
import CaseStudyPage from './pages/CaseStudyPage';
import FlashcardPage from './pages/FlashcardPage';
import LegalLibrary from './pages/LegalLibrary';
import Dashboard from './pages/Dashboard';

export default function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/subject/:id" element={<SubjectPage />} />
        <Route path="/quiz/:id" element={<QuizPage />} />
        <Route path="/case-study/:id" element={<CaseStudyPage />} />
        <Route path="/flashcards/:id" element={<FlashcardPage />} />
        <Route path="/library" element={<LegalLibrary />} />
        <Route path="/dashboard" element={<Dashboard />} />
      </Routes>
    </Layout>
  );
}
