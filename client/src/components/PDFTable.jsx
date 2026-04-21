import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, ExternalLink } from 'lucide-react';
import styles from './PDFTable.module.css';

const RELEVANCE_STYLES = {
  High: styles.badgeHigh,
  Med:  styles.badgeMed,
  Low:  styles.badgeLow,
};

export default function PDFTable({ data, simpleModeOn }) {
  const [expandedRows, setExpandedRows] = useState(new Set());

  if (!data || !data.sections) return null;

  const toggle = (idx) => {
    setExpandedRows((prev) => {
      const next = new Set(prev);
      next.has(idx) ? next.delete(idx) : next.add(idx);
      return next;
    });
  };

  return (
    <div id="pdf-table" className={styles.container}>
      {data.metadata && (
        <div style={{marginBottom: '1rem', display: 'flex', gap: '1rem', flexWrap: 'wrap', fontSize: '0.85rem', color: 'var(--color-gray-text)'}}>
          <span><strong style={{color: 'var(--color-charcoal)'}}>Court:</strong> {data.metadata.court}</span>
          <span><strong style={{color: 'var(--color-charcoal)'}}>Date:</strong> {data.metadata.date}</span>
          <span><strong style={{color: 'var(--color-charcoal)'}}>Pages:</strong> {data.metadata.pages}</span>
          {data.metadata.parties && (
            <span>
              <strong style={{color: 'var(--color-charcoal)'}}>Parties:</strong>{' '}
              {data.metadata.parties.petitioner} v. {data.metadata.parties.respondent}
            </span>
          )}
        </div>
      )}

      <div className={styles.tableWrapper}>
        <div style={{overflowX: 'auto'}}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th className={styles.th} style={{width: '25%'}}>Section</th>
                <th className={styles.th} style={{width: '40%'}}>Finding</th>
                <th className={styles.th} style={{width: '15%'}}>Relevance</th>
                <th className={styles.th} style={{width: '20%'}}>Cited Cases</th>
              </tr>
            </thead>
            <tbody>
              {data.sections.map((section, idx) => {
                const isExpanded = expandedRows.has(idx);
                return (
                  <ExpandableRow
                    key={idx}
                    section={section}
                    index={idx}
                    isExpanded={isExpanded}
                    onToggle={() => toggle(idx)}
                    simpleModeOn={simpleModeOn}
                  />
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function ExpandableRow({ section, index, isExpanded, onToggle, simpleModeOn }) {
  return (
    <>
      <tr onClick={onToggle} className={styles.tr}>
        <td className={styles.td}>
          <div className={styles.titleCell}>
            <motion.span
              animate={{ rotate: isExpanded ? 180 : 0 }}
              transition={{ duration: 0.2 }}
              className={styles.chevron}
            >
              <ChevronDown size={18} />
            </motion.span>
            <span>{section.title}</span>
          </div>
        </td>
        <td className={styles.td}>
          <div className={`line-clamp-2 ${styles.findingCell}`}>
            {section.finding}
          </div>
        </td>
        <td className={styles.td}>
          <span className={`${styles.badge} ${RELEVANCE_STYLES[section.relevance] || styles.badgeLow}`}>
            {section.relevance}
          </span>
        </td>
        <td className={styles.td}>
          <div className={styles.citedCasesChipHolder}>
            {section.cited_cases.slice(0, 2).map((c, i) => (
              <span key={i} className={styles.chip}>{c.citation}</span>
            ))}
            {section.cited_cases.length > 2 && (
              <span className={styles.chip}>+{section.cited_cases.length - 2}</span>
            )}
          </div>
        </td>
      </tr>

      <AnimatePresence>
        {isExpanded && (
          <tr className={styles.detailTr}>
            <td colSpan={4} className={styles.detailTd}>
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.25, ease: 'easeInOut' }}
                style={{ overflow: 'hidden' }}
              >
                <div className={styles.detailContainer}>
                  <div className={styles.detailGrid}>
                    <div>
                      <h5 className={styles.detailHeading}>Full Finding</h5>
                      <p
                        className={styles.detailFinding}
                        dangerouslySetInnerHTML={
                          simpleModeOn ? { __html: processText(section.finding) } : undefined
                        }
                      >
                        {simpleModeOn ? undefined : section.finding}
                      </p>

                      {section.key_paras && section.key_paras.length > 0 && (
                        <div className={styles.keyParas}>
                          <span className={styles.paraLabel}>Key ¶:</span>
                          {section.key_paras.map((p, i) => (
                            <span key={i} className={styles.paraChip}>¶ {p}</span>
                          ))}
                        </div>
                      )}
                    </div>

                    <div>
                      <h5 className={styles.detailHeading}>Cited Cases</h5>
                      <ul className={styles.citedList}>
                        {section.cited_cases.map((c, i) => (
                          <li key={i} className={styles.citedItem}>
                            <ExternalLink size={14} className={styles.citedIcon} />
                            <div>
                              <span className={styles.citedTitle}>{c.title}</span>
                              <span className={styles.citedCitation}>
                                {c.citation}
                                {c.paragraph && ` — ${c.paragraph}`}
                              </span>
                            </div>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              </motion.div>
            </td>
          </tr>
        )}
      </AnimatePresence>
    </>
  );
}

function processText(text) {
  if (!text) return '';
  return text.replace(/\b(\w{9,})\b/g, (match) => {
    return `<span class="tooltip-term" title="Legal/technical term">${match}</span>`;
  });
}
