/**
 * ProConnect shared constants.
 * Single source of truth for cross-module values.
 */

const AI_DISCLAIMER =
  '⚠️ This is general guidance. Case outcomes depend on specific facts and judicial discretion.';

const CATEGORIES = [
  { slug: 'property',   name: 'Property',   iconName: 'building-2',      description: 'Tenant disputes, purchase/sale issues, encroachment, and land records' },
  { slug: 'family',     name: 'Family',     iconName: 'heart-handshake', description: 'Divorce, custody, maintenance, domestic violence, and inheritance' },
  { slug: 'employment', name: 'Employment', iconName: 'briefcase',       description: 'Wrongful termination, wages, harassment, and workplace safety' },
  { slug: 'crime',      name: 'Crime',      iconName: 'shield-alert',    description: 'FIR filing, bail, anticipatory bail, and criminal complaints' },
  { slug: 'consumer',   name: 'Consumer',   iconName: 'shopping-cart',   description: 'Product defects, service complaints, and refund disputes' },
  { slug: 'other',      name: 'Other',      iconName: 'file-question',   description: 'RTI, cyber crime, civil suits, and general legal queries' },
];

const CASE_STATUS = {
  ACTIVE: 'active',
  COMPLETED: 'completed',
  ABANDONED: 'abandoned',
};

const PDF_STATUS = {
  PROCESSING: 'processing',
  COMPLETED: 'completed',
  FAILED: 'failed',
};

const RELEVANCE_LEVELS = ['High', 'Med', 'Low'];

module.exports = {
  AI_DISCLAIMER,
  CATEGORIES,
  CASE_STATUS,
  PDF_STATUS,
  RELEVANCE_LEVELS,
};
