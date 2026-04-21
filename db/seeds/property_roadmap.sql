-- Seed: Property category decision tree (8 nodes with branching)
-- Category ID: a1000000-0000-0000-0000-000000000001

-- Step UUIDs (deterministic for cross-referencing in options)
-- s1: property_start       = b1000000-0000-0000-0000-000000000001
-- s2: prop_tenant_1        = b1000000-0000-0000-0000-000000000002
-- s3: prop_tenant_2a       = b1000000-0000-0000-0000-000000000003
-- s4: prop_tenant_2b       = b1000000-0000-0000-0000-000000000004
-- s5: prop_tenant_3a       = b1000000-0000-0000-0000-000000000005
-- s6: prop_tenant_3b       = b1000000-0000-0000-0000-000000000006
-- s7: prop_sale_1          = b1000000-0000-0000-0000-000000000007
-- s8: prop_sale_2a         = b1000000-0000-0000-0000-000000000008
-- s9: prop_sale_2b         = b1000000-0000-0000-0000-000000000009
-- s10: prop_encroach_1     = b1000000-0000-0000-0000-00000000000a
-- s11: prop_encroach_2a    = b1000000-0000-0000-0000-00000000000b
-- s12: prop_encroach_2b    = b1000000-0000-0000-0000-00000000000c

INSERT INTO steps (id, category_id, step_key, question, options, documents_needed, timeline, estimated_cost, is_terminal, is_entry_point) VALUES

-- ENTRY POINT
('b1000000-0000-0000-0000-000000000001',
 'a1000000-0000-0000-0000-000000000001',
 'property_start',
 'What type of property issue are you facing?',
 '[
    {"label": "Tenant dispute",          "next_step_id": "b1000000-0000-0000-0000-000000000002"},
    {"label": "Property purchase or sale","next_step_id": "b1000000-0000-0000-0000-000000000007"},
    {"label": "Illegal encroachment",    "next_step_id": "b1000000-0000-0000-0000-00000000000a"}
  ]',
 '[]',
 NULL,
 '{"self": 0, "lawyer": 0, "currency": "INR"}',
 FALSE, TRUE),

-- TENANT BRANCH
('b1000000-0000-0000-0000-000000000002',
 'a1000000-0000-0000-0000-000000000001',
 'prop_tenant_1',
 'Did you provide a written eviction notice to the tenant?',
 '[
    {"label": "Yes, I sent a written notice", "next_step_id": "b1000000-0000-0000-0000-000000000003"},
    {"label": "No, I have not sent any notice", "next_step_id": "b1000000-0000-0000-0000-000000000004"}
  ]',
 '["Rental agreement", "Tenant identity proof"]',
 'Within 3 days',
 '{"self": 500, "lawyer": 3000, "currency": "INR"}',
 FALSE, FALSE),

('b1000000-0000-0000-0000-000000000003',
 'a1000000-0000-0000-0000-000000000001',
 'prop_tenant_2a',
 'Did the tenant respond within the notice period?',
 '[
    {"label": "Yes, tenant responded",   "next_step_id": "b1000000-0000-0000-0000-000000000005"},
    {"label": "No response from tenant", "next_step_id": "b1000000-0000-0000-0000-000000000006"}
  ]',
 '["Copy of eviction notice", "Proof of delivery"]',
 'After notice period expires (typically 15–30 days)',
 '{"self": 1000, "lawyer": 5000, "currency": "INR"}',
 FALSE, FALSE),

('b1000000-0000-0000-0000-000000000004',
 'a1000000-0000-0000-0000-000000000001',
 'prop_tenant_2b',
 'You must send a formal eviction notice first. Use our template.',
 '[]',
 '["Rental agreement", "Property ownership proof"]',
 'Within 7 days',
 '{"self": 200, "lawyer": 2000, "currency": "INR"}',
 TRUE, FALSE),

('b1000000-0000-0000-0000-000000000005',
 'a1000000-0000-0000-0000-000000000001',
 'prop_tenant_3a',
 'Mediation is recommended. File a petition at the Rent Court.',
 '[]',
 '["Eviction notice", "Tenant response", "Rental agreement"]',
 'Mediation takes 30–60 days',
 '{"self": 2000, "lawyer": 10000, "currency": "INR"}',
 TRUE, FALSE),

('b1000000-0000-0000-0000-000000000006',
 'a1000000-0000-0000-0000-000000000001',
 'prop_tenant_3b',
 'File an eviction suit at the Rent Controller/Court.',
 '[]',
 '["Eviction notice with delivery proof", "Rental agreement", "Property tax receipts"]',
 'Court process: 3–12 months',
 '{"self": 5000, "lawyer": 25000, "currency": "INR"}',
 TRUE, FALSE),

-- SALE/PURCHASE BRANCH
('b1000000-0000-0000-0000-000000000007',
 'a1000000-0000-0000-0000-000000000001',
 'prop_sale_1',
 'Is there a registered sale agreement?',
 '[
    {"label": "Yes, agreement is registered",   "next_step_id": "b1000000-0000-0000-0000-000000000008"},
    {"label": "No, only verbal or unregistered", "next_step_id": "b1000000-0000-0000-0000-000000000009"}
  ]',
 '["Sale agreement (if any)", "Property documents"]',
 'Within 5 days',
 '{"self": 1000, "lawyer": 5000, "currency": "INR"}',
 FALSE, FALSE),

('b1000000-0000-0000-0000-000000000008',
 'a1000000-0000-0000-0000-000000000001',
 'prop_sale_2a',
 'File a breach-of-contract suit. Seek specific performance.',
 '[]',
 '["Registered sale agreement", "Payment receipts", "Communication records"]',
 'Court timeline: 6–24 months',
 '{"self": 10000, "lawyer": 50000, "currency": "INR"}',
 TRUE, FALSE),

('b1000000-0000-0000-0000-000000000009',
 'a1000000-0000-0000-0000-000000000001',
 'prop_sale_2b',
 'Get the agreement registered first under Registration Act.',
 '[]',
 '["Draft agreement", "ID proofs of both parties", "Property documents"]',
 'Registration: 7–14 days',
 '{"self": 3000, "lawyer": 8000, "currency": "INR"}',
 TRUE, FALSE),

-- ENCROACHMENT BRANCH
('b1000000-0000-0000-0000-00000000000a',
 'a1000000-0000-0000-0000-000000000001',
 'prop_encroach_1',
 'Do you have ownership documents for the property?',
 '[
    {"label": "Yes, I have title deed/registry", "next_step_id": "b1000000-0000-0000-0000-00000000000b"},
    {"label": "No, unclear ownership",           "next_step_id": "b1000000-0000-0000-0000-00000000000c"}
  ]',
 '["Title deed or registry", "Survey/map documents"]',
 'Within 5 days',
 '{"self": 500, "lawyer": 5000, "currency": "INR"}',
 FALSE, FALSE),

('b1000000-0000-0000-0000-00000000000b',
 'a1000000-0000-0000-0000-000000000001',
 'prop_encroach_2a',
 'File a civil suit for injunction and recovery of possession.',
 '[]',
 '["Title deed", "Survey report", "Photos of encroachment", "Police complaint (if applicable)"]',
 'Court process: 6–18 months',
 '{"self": 8000, "lawyer": 30000, "currency": "INR"}',
 TRUE, FALSE),

('b1000000-0000-0000-0000-00000000000c',
 'a1000000-0000-0000-0000-000000000001',
 'prop_encroach_2b',
 'Establish ownership first via mutation records and revenue office.',
 '[]',
 '["Tax payment receipts", "Any old documents", "Witness affidavits"]',
 '1–3 months for mutation',
 '{"self": 2000, "lawyer": 10000, "currency": "INR"}',
 TRUE, FALSE)

ON CONFLICT (step_key) DO NOTHING;
