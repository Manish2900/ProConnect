import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Scale, ArrowLeft, FileSearch, MessageSquare, Home, FileText } from 'lucide-react';

import CategoryGrid from './components/CategoryGrid';
import RoadmapStep from './components/RoadmapStep';
import SimpleModeToggle from './components/SimpleModeToggle';
import PDFTable from './components/PDFTable';
import AIChatInterface from './components/AIChatInterface';

import { CATEGORIES, MOCK_STEPS, MOCK_PDF_RESULT, MOCK_MESSAGES } from './data/constants';
import styles from './App.module.css';

export default function App() {
  const [screen, setScreen] = useState('home');
  const [activeCategory, setActiveCategory] = useState(null);
  const [stepHistory, setStepHistory] = useState([]);
  const [currentStepId, setCurrentStepId] = useState(null);
  const [selectedOptions, setSelectedOptions] = useState({});
  const [simpleModeOn, setSimpleModeOn] = useState(false);

  const handleCategorySelect = (catId) => {
    setActiveCategory(catId);
    const firstStep = MOCK_STEPS.find((s) => s.category_id === catId);
    if (firstStep) {
      setCurrentStepId(firstStep.id);
      setStepHistory([firstStep.id]);
      setSelectedOptions({});
      setScreen('roadmap');
    }
  };

  const currentStep = MOCK_STEPS.find((s) => s.id === currentStepId);

  const handleOptionSelect = (optIdx) => {
    if (!currentStep) return;
    setSelectedOptions((prev) => ({ ...prev, [currentStepId]: optIdx }));

    const nextId = currentStep.options[optIdx]?.next_step_id;
    if (nextId) {
      setCurrentStepId(nextId);
      setStepHistory((prev) => [...prev, nextId]);
    }
  };

  const handleBack = () => {
    if (stepHistory.length <= 1) {
      setScreen('home');
      return;
    }
    const newHistory = stepHistory.slice(0, -1);
    setStepHistory(newHistory);
    setCurrentStepId(newHistory[newHistory.length - 1]);
  };

  const handleSimpleModeChange = useCallback((enabled) => {
    setSimpleModeOn(enabled);
  }, []);

  const activeCatName = CATEGORIES.find((c) => c.id === activeCategory)?.name || '';

  return (
    <div className={styles.appContainer}>
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <button
            onClick={() => { setScreen('home'); setActiveCategory(null); }}
            className={styles.logoBtn}
          >
            <span className={styles.logoIcon}>
              <Scale size={20} className="text-white" strokeWidth={2.5} />
            </span>
            <span className={styles.logoText}>
              Pro<span className={styles.logoAccent}>Connect</span>
            </span>
          </button>

          <nav className={styles.navDesktop}>
            {[
              { label: 'Categories', scr: 'home' },
              { label: 'AI Consult', scr: 'chat' },
              { label: 'Case Analysis', scr: 'pdf' },
            ].map((item) => (
              <button
                key={item.scr}
                onClick={() => setScreen(item.scr)}
                className={`${styles.navLink} ${screen === item.scr ? styles.navLinkActive : ''}`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          <div className={styles.rightControls}>
            <SimpleModeToggle
              onChange={handleSimpleModeChange}
            />
          </div>
        </div>
      </header>

      <main className={styles.main}>
        <AnimatePresence mode="wait">
          {screen === 'home' && (
            <motion.div
              key="home"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
              className={styles.sectionWrapper}
            >
              <CategoryGrid
                categories={CATEGORIES}
                activeId={activeCategory}
                onSelect={handleCategorySelect}
              />
            </motion.div>
          )}

          {screen === 'roadmap' && currentStep && (
            <motion.div
              key="roadmap"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.3 }}
              className={styles.sectionWrapper}
            >
              <button
                onClick={() => { setScreen('home'); setActiveCategory(null); }}
                className={styles.breadcrumb}
              >
                <ArrowLeft size={16} />
                <span>Back to Categories</span>
              </button>
              <h2 className={styles.sectionTitle}>
                {activeCatName} — Roadmap
              </h2>
              <RoadmapStep
                step={currentStep}
                currentIndex={stepHistory.indexOf(currentStepId)}
                totalSteps={stepHistory.length}
                selectedOptionIdx={selectedOptions[currentStepId] ?? null}
                onSelectOption={handleOptionSelect}
                onBack={stepHistory.length > 1 ? handleBack : null}
              />
            </motion.div>
          )}

          {screen === 'chat' && (
            <motion.div
              key="chat"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              transition={{ duration: 0.3 }}
              className={styles.sectionWrapper}
            >
              <div className={styles.sectionTitleRow}>
                <MessageSquare size={28} className={styles.titleIcon} strokeWidth={2.5} />
                <h2 className={styles.sectionTitle} style={{marginBottom: 0}}>AI Legal Consultation</h2>
              </div>
              <p className={styles.sectionDesc}>
                Ask questions about your legal situation. Get step-by-step guidance in simple terms.
              </p>
              <AIChatInterface
                initialMessages={MOCK_MESSAGES}
                simpleModeOn={simpleModeOn}
              />
            </motion.div>
          )}

          {screen === 'pdf' && (
            <motion.div
              key="pdf"
              initial={{ opacity: 0, filter: 'blur(4px)' }}
              animate={{ opacity: 1, filter: 'blur(0px)' }}
              exit={{ opacity: 0, filter: 'blur(4px)' }}
              transition={{ duration: 0.4 }}
              className={styles.sectionWrapper}
            >
              <div className={styles.sectionTitleRow}>
                <FileSearch size={28} className={styles.titleIcon} strokeWidth={2.5} />
                <h2 className={styles.sectionTitle} style={{marginBottom: 0}}>Case Analysis</h2>
              </div>
              <p className={styles.sectionDesc}>
                AI-powered judgment analysis • {MOCK_PDF_RESULT.metadata.court} • {MOCK_PDF_RESULT.metadata.date}
              </p>
              <PDFTable data={MOCK_PDF_RESULT} simpleModeOn={simpleModeOn} />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <div className={styles.navMobile}>
        {[
          { label: 'Home', scr: 'home', icon: Home },
          { label: 'AI Chat', scr: 'chat', icon: MessageSquare },
          { label: 'Analysis', scr: 'pdf', icon: FileText },
        ].map((item) => (
          <button
            key={item.scr}
            onClick={() => setScreen(item.scr)}
            className={`${styles.mobileLink} ${screen === item.scr ? styles.mobileLinkActive : ''}`}
          >
            <item.icon size={20} />
            {item.label}
          </button>
        ))}
      </div>

      <footer className={styles.footer}>
        <div className={styles.footerInner}>
          <p className={styles.footerText}>
            © 2026 ProConnect. General information only, not legal advice.
          </p>
          <div className={styles.footerLinks}>
            <span>Terms</span>
            <span>Privacy</span>
            <span>Contact</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
