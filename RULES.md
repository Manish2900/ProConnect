# ProConnect Project Rules

## Roadmap Consistency
Every step object must include:
- question: string (max 120 chars)
- options: array of {label: string, next_step_id: string, condition?: string}
- documents_needed: array of strings
- timeline: string (e.g., "Within 7 days")
- estimated_cost: {self: number, lawyer: number, currency: "INR"}

## AI Response Format
Append to every response:
"⚠️ This is general guidance. Case outcomes depend on specific facts and judicial discretion."

## Jargon Toggle (Simple Mode)
When enabled:
- Replace Latin: "prima facie" → "at first glance [prima facie: based on first impression]"
- Max 12 words per sentence
- Tooltip on hover for any word &gt;8 letters

## Table Standards
- Sticky header (position: sticky, top: 0)
- Row hover: bg-gray-50
- Expandable: chevron icon, smooth height transition
- Actions: right-aligned, icon buttons

## Color Usage
- Primary: #1f2937 (charcoal) - headers, text, borders
- Accent: #f59e0b (amber) - CTAs, active states, progress
- Background: #f3f4f6 (gray) - page bg
- White: #ffffff - cards
- Success: #10b981, Error: #ef4444, Warning: #f59e0b

## Typography Scale
- H1: Merriweather, 32px, 700
- H2: Merriweather, 24px, 600
- Body: Inter, 16px, 400
- Small: Inter, 14px, 400
- Caption: Inter, 12px, 400