-- Seed: 6 legal categories
-- Uses deterministic UUIDs so step seeds can reference them

INSERT INTO categories (id, name, slug, description, icon_name, display_order) VALUES
  ('a1000000-0000-0000-0000-000000000001', 'Property',   'property',   'Tenant disputes, purchase/sale issues, encroachment, and land records',       'building-2',      1),
  ('a1000000-0000-0000-0000-000000000002', 'Family',     'family',     'Divorce, custody, maintenance, domestic violence, and inheritance',           'heart-handshake', 2),
  ('a1000000-0000-0000-0000-000000000003', 'Employment', 'employment', 'Wrongful termination, wages, harassment, and workplace safety',               'briefcase',       3),
  ('a1000000-0000-0000-0000-000000000004', 'Crime',      'crime',      'FIR filing, bail, anticipatory bail, and criminal complaints',                'shield-alert',    4),
  ('a1000000-0000-0000-0000-000000000005', 'Consumer',   'consumer',   'Product defects, service complaints, and refund disputes',                    'shopping-cart',   5),
  ('a1000000-0000-0000-0000-000000000006', 'Other',      'other',      'RTI, cyber crime, civil suits, and general legal queries',                    'file-question',   6)
ON CONFLICT (slug) DO NOTHING;
