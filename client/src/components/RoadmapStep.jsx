import { motion, AnimatePresence } from 'framer-motion';
import { Clock, FileText, IndianRupee } from 'lucide-react';
import styles from './RoadmapStep.module.css';

export default function RoadmapStep({
  step,
  currentIndex,
  totalSteps,
  selectedOptionIdx,
  onSelectOption,
  onBack,
}) {
  const progress = totalSteps > 1 ? ((currentIndex + 1) / totalSteps) * 100 : 0;
  const hasSidebar =
    (step.documents && step.documents.length > 0) || step.timeline || (step.cost && step.cost.self > 0);

  const getBranchBadgeClass = (type) => {
    if (type === 'terminal') return styles.badgeTerminal;
    if (type === 'action') return styles.badgeAction;
    return styles.badgeDefault;
  };

  return (
    <motion.div
      id="roadmap-step"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.2 }}
      className={styles.container}
    >
      <div className={`${styles.grid} ${hasSidebar ? styles.hasSidebar : ''}`}>
        
        {/* Main Content Area */}
        <div className={styles.mainArea}>
          <div className={styles.progressBarContainer}>
            <motion.div
              className={styles.progressBarFill}
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.4, ease: 'easeOut' }}
            />
          </div>

          <p id="step-counter" className={styles.stepCounter}>
            Step {currentIndex + 1} of {totalSteps}
          </p>

          {step.branch_type && (
            <span className={`${styles.branchBadge} ${getBranchBadgeClass(step.branch_type)}`}>
              {step.branch_type.charAt(0).toUpperCase() + step.branch_type.slice(1)}
            </span>
          )}

          <h2 className={styles.question}>
            {step.question}
          </h2>

          <AnimatePresence mode="wait">
            <motion.div
              key={step.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              className={styles.optionsList}
            >
              {step.options.map((opt, idx) => {
                const selected = selectedOptionIdx === idx;
                return (
                  <motion.button
                    key={idx}
                    id={`option-${idx}`}
                    onClick={() => onSelectOption(idx)}
                    whileTap={{ scale: 0.98 }}
                    className={`${styles.optionBtn} ${selected ? styles.optionSelected : ''}`}
                  >
                    <span className={styles.optionLabel}>{opt.label}</span>
                    {opt.condition && (
                      <span className={styles.optionContext}>
                        Context: {opt.condition}
                      </span>
                    )}
                  </motion.button>
                );
              })}
            </motion.div>
          </AnimatePresence>

          {onBack && (
            <button id="roadmap-back-btn" onClick={onBack} className={styles.backBtn}>
              ← Go back
            </button>
          )}
        </div>

        {/* Sidebar Space */}
        {hasSidebar && (
          <aside>
            <div className={styles.sidebar}>
              {step.documents && step.documents.length > 0 && (
                <div className={styles.sidebarSection}>
                  <h4>
                    <FileText size={18} className={styles.sidebarIcon} />
                    Documents Needed
                  </h4>
                  <ul className={styles.docList}>
                    {step.documents.map((doc, i) => (
                      <li key={i}>{doc}</li>
                    ))}
                  </ul>
                </div>
              )}

              {step.timeline && (
                <div className={styles.sidebarSection}>
                  <h4>
                    <Clock size={18} className={styles.sidebarIcon} />
                    Timeline
                  </h4>
                  <span className={styles.timelineBadge}>
                    {step.timeline}
                  </span>
                </div>
              )}

              {step.cost && step.cost.self > 0 && (
                <div className={styles.sidebarSection}>
                  <h4>
                    <IndianRupee size={18} className={styles.sidebarIcon} />
                    Estimated Cost
                  </h4>
                  <div className={styles.costGrid}>
                    <div className={styles.costBox}>
                      <span className={styles.costLabel}>DIY</span>
                      <span className={styles.costValue}>
                        ₹{step.cost.self.toLocaleString('en-IN')}
                      </span>
                    </div>
                    <div className={styles.costBox}>
                      <span className={styles.costLabel}>Lawyer</span>
                      <span className={styles.costValue}>
                        ₹{step.cost.lawyer.toLocaleString('en-IN')}
                      </span>
                    </div>
                  </div>
                  <span className={styles.currency}>{step.cost.currency}</span>
                </div>
              )}
            </div>
          </aside>
        )}
      </div>
    </motion.div>
  );
}
