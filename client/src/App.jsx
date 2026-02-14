import React from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';

// Context
import { GameProvider } from './context/GameContext';

// Components
import Navbar from './components/Navbar';
import Landing from './components/Landing'; // Welcome Page
import Intro from './components/Intro';
import Puzzle from './components/Puzzle';
import Hero from './components/Hero';
import About from './components/About';
import Education from './components/Education';
import Certifications from './components/Certifications';
import Skills from './components/Skills';
import Projects from './components/Projects';
import Contact from './components/Contact';
import FinalPage from './components/FinalPage';
import ThankYou from './components/ThankYou';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';
import GlobalNavigation from './components/GlobalNavigation';

const AppContent = () => {
  const location = useLocation();
  const isLandingOrFinal = location.pathname === '/' || location.pathname === '/final' || location.pathname === '/intro';

  return (
    <div className="relative h-screen w-screen flex flex-col bg-gradient-to-br from-[#f8fbff] to-[#eef6fb] overflow-hidden">
      <Navbar />

      <main className={`flex-grow flex flex-col items-center justify-center w-full h-full overflow-hidden relative ${isLandingOrFinal ? 'p-0 m-0' : 'pt-20 pb-4 px-4'}`}>
        <AnimatePresence mode="wait">
          <Routes>
            {/* 1. Welcome Page */}
            <Route path="/" element={<Landing />} />

            {/* 2. Intro Page */}
            <Route path="/intro" element={<Intro />} />

            {/* 3. Reusable Puzzle Engine */}
            <Route path="/puzzle/:id" element={<Puzzle />} />

            {/* 4. Home Page (Unlocked by Level 1) */}
            <Route path="/home" element={
              <ProtectedRoute levelId={1}>
                <Hero />
              </ProtectedRoute>
            } />

            {/* 5. About Page (Unlocked by Level 2) */}
            <Route path="/about" element={
              <ProtectedRoute levelId={2}>
                <About />
              </ProtectedRoute>
            } />

            {/* 6. Learning Trajectory (Unlocked by Level 3) */}
            <Route path="/learning" element={
              <ProtectedRoute levelId={3}>
                <Education />
              </ProtectedRoute>
            } />

            {/* 7. Certification Vault (Unlocked by Level 4) */}
            <Route path="/certifications" element={
              <ProtectedRoute levelId={4}>
                <Certifications />
              </ProtectedRoute>
            } />

            {/* 8. Skill Matrix (Unlocked by Level 5) */}
            <Route path="/skills" element={
              <ProtectedRoute levelId={5}>
                <Skills />
              </ProtectedRoute>
            } />

            {/* 9. Deployed Solutions (Unlocked by Level 6) */}
            <Route path="/projects" element={
              <ProtectedRoute levelId={6}>
                <Projects />
              </ProtectedRoute>
            } />

            {/* 10. Establish Connection (Unlocked by Level 7) */}
            <Route path="/contact" element={
              <ProtectedRoute levelId={7}>
                <Contact />
              </ProtectedRoute>
            } />

            {/* 11. Final Page (Unlocked by Level 8) */}
            <Route path="/final" element={
              <ProtectedRoute levelId={8}>
                <FinalPage />
              </ProtectedRoute>
            } />

            {/* 12. Thank You Page */}
            <Route path="/thank-you" element={<ThankYou />} />
          </Routes>
        </AnimatePresence>
      </main>

      {/* Global Next Button */}
      <GlobalNavigation />

      <Footer />
    </div >
  );
};

const App = () => {
  return (
    <GameProvider>
      <Router>
        <AppContent />
      </Router>
    </GameProvider>
  );
};

export default App;
