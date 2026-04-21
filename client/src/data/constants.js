/**
 * ProConnect — Static data definitions
 * Mirrors the Architect's CATEGORY DATA and mock step/PDF schemas.
 */

export const CATEGORIES = [
  { id: "property",   name: "Property Law",  icon: "Home",         description: "Landlord issues, property disputes, ownership" },
  { id: "family",     name: "Family Law",    icon: "Users",        description: "Divorce, custody, inheritance, marriage" },
  { id: "employment", name: "Employment",    icon: "Briefcase",    description: "Wrongful termination, contracts, harassment" },
  { id: "crime",      name: "Criminal Law",  icon: "Gavel",        description: "FIR, bail, criminal charges, police matters" },
  { id: "consumer",   name: "Consumer",      icon: "ShoppingCart",  description: "Defective products, fraud, service disputes" },
  { id: "other",      name: "Other",         icon: "HelpCircle",   description: "General legal questions" },
];

// ──────────────────────────────────────────────
// Mock decision-tree steps (property category)
// ──────────────────────────────────────────────

export const MOCK_STEPS = [
  {
    id: "step-1",
    category_id: "property",
    question: "What kind of property issue are you facing?",
    options: [
      { label: "Landlord not returning security deposit", next_step_id: "step-2", condition: "tenant" },
      { label: "Illegal encroachment on my land",        next_step_id: "step-3", condition: "owner" },
      { label: "Property title dispute",                  next_step_id: "step-4", condition: "owner" },
    ],
    documents: [],
    timeline: "",
    cost: { self: 0, lawyer: 0, currency: "INR" },
    branch_type: "decision",
  },
  {
    id: "step-2",
    category_id: "property",
    question: "Did you sign a written rental agreement?",
    options: [
      { label: "Yes, I have the agreement", next_step_id: "step-5", condition: null },
      { label: "No, it was verbal",         next_step_id: "step-6", condition: null },
    ],
    documents: ["Rental Agreement", "Deposit Receipts", "Communication Records"],
    timeline: "Within 30 days",
    cost: { self: 500, lawyer: 5000, currency: "INR" },
    branch_type: "decision",
  },
  {
    id: "step-3",
    category_id: "property",
    question: "Do you have a registered title deed for the property?",
    options: [
      { label: "Yes, title is registered",    next_step_id: "step-7", condition: null },
      { label: "No, only possession records",  next_step_id: "step-7", condition: null },
    ],
    documents: ["Title Deed", "Property Tax Receipts", "Survey Records"],
    timeline: "Within 7 days",
    cost: { self: 2000, lawyer: 15000, currency: "INR" },
    branch_type: "decision",
  },
  {
    id: "step-4",
    category_id: "property",
    question: "Is the title dispute with a family member or third party?",
    options: [
      { label: "Family member (inheritance)",  next_step_id: null, condition: null },
      { label: "Third party (fraud / forge)",  next_step_id: null, condition: null },
    ],
    documents: ["Sale Deed", "Encumbrance Certificate", "Family Tree / Legal Heir Certificate"],
    timeline: "Within 14 days",
    cost: { self: 1500, lawyer: 25000, currency: "INR" },
    branch_type: "decision",
  },
  {
    id: "step-5",
    category_id: "property",
    question: "Send a legal notice to your landlord demanding the deposit refund.",
    options: [
      { label: "I will draft it myself (DIY)",  next_step_id: null, condition: null },
      { label: "Connect me with a lawyer",       next_step_id: null, condition: null },
    ],
    documents: ["Rental Agreement Copy", "Deposit Receipt", "Legal Notice Draft"],
    timeline: "Send within 15 days",
    cost: { self: 200, lawyer: 3000, currency: "INR" },
    branch_type: "action",
  },
  {
    id: "step-6",
    category_id: "property",
    question: "Without a written agreement, collect all proof of tenancy and payment.",
    options: [
      { label: "I have bank transfer records",     next_step_id: null, condition: null },
      { label: "I only have witness testimony",     next_step_id: null, condition: null },
    ],
    documents: ["Bank Statements", "Witness Statements", "Utility Bills in your name"],
    timeline: "Gather within 7 days",
    cost: { self: 500, lawyer: 8000, currency: "INR" },
    branch_type: "action",
  },
  {
    id: "step-7",
    category_id: "property",
    question: "File a complaint at the local police station and civil court.",
    options: [
      { label: "Proceed to file",    next_step_id: null, condition: null },
      { label: "Consult a lawyer first", next_step_id: null, condition: null },
    ],
    documents: ["FIR Copy", "Title Deed", "Photos of Encroachment"],
    timeline: "Immediately",
    cost: { self: 1000, lawyer: 20000, currency: "INR" },
    branch_type: "terminal",
  },
];

// ──────────────────────────────────────────────
// Mock PDF analysis result
// ──────────────────────────────────────────────

export const MOCK_PDF_RESULT = {
  job_id: "pdf-abc-123",
  status: "completed",
  sections: [
    {
      title: "Issue 1: Constitutional Validity of Rent Control Act",
      finding: "The Supreme Court upheld the constitutional validity of state rent control legislation under Article 19(1)(g), subject to reasonable restrictions. The Act's provisions on eviction were held to be balanced against tenant welfare.",
      relevance: "High",
      cited_cases: [
        { citation: "2020 SCC Online SC 1428", title: "Satyawati Sharma v. Union of India",   paragraph: "¶ 42" },
        { citation: "(2019) 5 SCC 311",        title: "Raghubir Singh v. State of Haryana",   paragraph: "¶ 18" },
      ],
      key_paras: ["42", "43", "44", "18"],
    },
    {
      title: "Issue 2: Eviction Grounds Under Section 14",
      finding: "The court enumerated specific grounds for eviction including non-payment of rent, subletting, and bona fide requirement. Landlord must demonstrate genuine need, not mere desire.",
      relevance: "High",
      cited_cases: [
        { citation: "AIR 2018 SC 4502",  title: "S. Sundaram Pillai v. V.R. Pattabiraman", paragraph: "¶ 27" },
        { citation: "(2021) 3 SCC 19",   title: "Priya Gupta v. Addl. Secy, MoUD",          paragraph: "¶ 33" },
      ],
      key_paras: ["27", "28", "33"],
    },
    {
      title: "Issue 3: Calculation of Fair Rent",
      finding: "Fair rent determination must consider municipal valuation, location, amenities, and comparable rentals. Arbitrary increases without statutory procedure are impermissible.",
      relevance: "Med",
      cited_cases: [
        { citation: "(2017) 8 SCC 522", title: "Malpe Vishwanath Acharya v. State of Maharashtra", paragraph: "¶ 15" },
      ],
      key_paras: ["15", "16"],
    },
    {
      title: "Issue 4: Tenant's Right to Essential Services",
      finding: "Disconnection of water, electricity, or other essential services as coercive eviction tactics is prohibited and constitutes criminal intimidation under IPC Section 506.",
      relevance: "Med",
      cited_cases: [
        { citation: "2022 SCC Online Del 4891", title: "Suresh Kumar v. Prem Chand",          paragraph: "¶ 8" },
        { citation: "(2019) 11 SCC 450",         title: "Municipal Corp of Delhi v. Tek Chand", paragraph: "¶ 22" },
      ],
      key_paras: ["8", "22", "23"],
    },
    {
      title: "Issue 5: Limitation Period for Arrears Recovery",
      finding: "Claims for rent arrears are governed by Article 52 of the Limitation Act, 1963 with a three-year limitation period from the date each instalment becomes due.",
      relevance: "Low",
      cited_cases: [
        { citation: "AIR 2016 SC 2782", title: "Board of Trustees v. Sargam Cinema", paragraph: "¶ 31" },
      ],
      key_paras: ["31"],
    },
  ],
  metadata: {
    pages: 47,
    court: "Supreme Court of India",
    date: "2023-07-15",
    parties: { petitioner: "Ramesh Kumar Sharma", respondent: "State of Delhi & Ors." },
  },
};

// ──────────────────────────────────────────────
// Mock chat messages
// ──────────────────────────────────────────────

export const MOCK_MESSAGES = [
  {
    id: "msg-1",
    role: "user",
    content: "My landlord is refusing to return my ₹50,000 security deposit after I vacated the flat. What can I do?",
  },
  {
    id: "msg-2",
    role: "ai",
    content: "Based on your situation, here are your next steps:\n\n1. **Send a Legal Notice** — Draft a formal notice demanding return of your deposit within 15 days. This creates a documented record.\n\n2. **Gather Evidence** — Collect your rental agreement, deposit receipt, bank transfer proof, and any WhatsApp/email correspondence about the deposit.\n\n3. **File in Consumer Forum** — If the landlord doesn't respond, you can file a complaint in the District Consumer Disputes Redressal Forum under the Consumer Protection Act, 2019.\n\n4. **Small Causes Court** — Alternatively, file a suit for recovery in the Small Causes Court, which handles rent-related disputes expeditiously.\n\n**Estimated Cost:**\n- DIY (Legal Notice): ₹200–500\n- Lawyer-assisted: ₹3,000–8,000\n\n**Timeline:** The landlord typically has 30 days to respond to a legal notice.",
  },
];
