import React from 'react';
import { HashRouter as Router, Routes, Route } from 'react-router-dom';
import { Toaster } from 'sonner';
import HomePage from './pages/HomePage';
import ExperienceDetailPage from './pages/ExperienceDetailPage';
import AdminPanel from './pages/AdminPanel';
import PaquetesPage from './pages/PaquetesPage';
import NosotrosPage from './pages/NosotrosPage';
import FaqPage from './pages/FaqPage';
import ContactoPage from './pages/ContactoPage';
import ScrollToTop from './components/ScrollToTop';
import AIChatBot from './components/AIChatBot';

function App() {
  return (
    <Router>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/paquetes" element={<PaquetesPage />} />
        <Route path="/nosotros" element={<NosotrosPage />} />
        <Route path="/preguntas-frecuentes" element={<FaqPage />} />
        <Route path="/contacto" element={<ContactoPage />} />
        <Route path="/experience/:id" element={<ExperienceDetailPage />} />
        <Route path="/admin" element={<AdminPanel />} />
      </Routes>
      <AIChatBot />
      <Toaster position="bottom-right" richColors />
    </Router>
  );
}

export default App;