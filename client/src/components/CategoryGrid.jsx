import { motion } from 'framer-motion';
import {
  Home,
  Users,
  Briefcase,
  Gavel,
  ShoppingCart,
  HelpCircle,
} from 'lucide-react';

import styles from './CategoryGrid.module.css';

const ICON_MAP = { Home, Users, Briefcase, Gavel, ShoppingCart, HelpCircle };

export default function CategoryGrid({ categories, activeId, onSelect }) {
  return (
    <section id="category-grid" className={styles.section}>
      <h1 className={styles.heading}>
        What legal issue are you facing?
      </h1>
      <p className={styles.subheading}>
        Choose a category to get a step-by-step legal roadmap tailored to Indian law.
      </p>

      <div className={styles.grid}>
        {categories.map((cat, index) => {
          const Icon = ICON_MAP[cat.icon] || HelpCircle;
          const isActive = activeId === cat.id;

          return (
            <motion.button
              key={cat.id}
              id={`category-card-${cat.id}`}
              onClick={() => onSelect(cat.id)}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05, type: 'spring', stiffness: 300, damping: 20 }}
              className={`${styles.card} ${isActive ? styles.cardActive : ''}`}
            >
              <span className={styles.iconWrapper}>
                <Icon size={26} strokeWidth={2} />
              </span>

              <h3 className={styles.title}>
                {cat.name}
              </h3>

              <p className={styles.desc}>
                {cat.description}
              </p>
            </motion.button>
          );
        })}
      </div>
    </section>
  );
}
