import { useState, useEffect } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import styles from './SimpleModeToggle.module.css';

const STORAGE_KEY = 'proconnect_simple_mode';

export default function SimpleModeToggle({ onChange, className = '' }) {
  const [enabled, setEnabled] = useState(() => {
    try {
      return localStorage.getItem(STORAGE_KEY) === 'true';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, String(enabled));
    } catch { /* noop */ }
    onChange?.(enabled);
  }, [enabled, onChange]);

  return (
    <div id="simple-mode-toggle" className={`${styles.toggleWrapper} ${className}`}>
      <span className={styles.label}>
        {enabled ? <Eye size={16} className="text-amber-accent" /> : <EyeOff size={16} className="text-gray-400" />}
        Simple Mode
      </span>
      <button
        role="switch"
        aria-checked={enabled}
        aria-label="Toggle Simple Mode"
        onClick={() => setEnabled((prev) => !prev)}
        className={`${styles.switch} ${enabled ? styles.switchOn : styles.switchOff}`}
      >
        <span className={`${styles.knob} ${enabled ? styles.knobOn : styles.knobOff}`} />
      </button>
    </div>
  );
}

export function processSimpleModeText(text, isEnabled) {
  if (!isEnabled || !text) return text;

  const dictionary = {
    'constitutional': 'related to the Constitution',
    'jurisdiction': 'authority to make legal decisions',
    'adjudicate': 'to formally judge or decide',
    'respondent': 'the person who responds to a legal action',
    'petitioner': 'the person who starts a legal action',
    'eviction': 'being forced to leave a property',
    'encroachment': 'illegally taking over someone else\'s land',
    'encumbrance': 'a claim or restriction on property',
    'arbitration': 'settling a dispute outside court',
    'litigation': 'the process of taking legal action',
    'impermissible': 'not allowed by law',
    'coercive': 'using force or threats',
    'expeditiously': 'quickly and efficiently',
    'enumerated': 'listed one by one',
    'provisions': 'conditions in a legal document',
    'limitation': 'time limit for legal action',
    'instalment': 'a partial payment',
    'disconnection': 'cutting off a service',
    'intimidation': 'making threats to scare someone',
    'prohibited': 'not allowed',
    'comparable': 'similar enough to compare',
    'municipal': 'related to city government',
    'valuation': 'determining financial worth',
    'statutory': 'required by law',
    'procedure': 'official steps to follow',
    'determination': 'the act of deciding',
    'amenities': 'useful features or facilities',
    'arbitrary': 'based on personal whim, not rules',
  };

  return text.replace(/\b(\w{9,})\b/g, (match) => {
    const lower = match.toLowerCase();
    const explanation = dictionary[lower] || `a legal/technical term`;
    return `<span class="tooltip-term" title="${explanation}">${match}</span>`;
  });
}
