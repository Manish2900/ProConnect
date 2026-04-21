/**
 * Intake service — business logic for categories and case creation.
 */
const db = require('../../config/database');

/**
 * Fetch all categories ordered by display_order.
 */
async function getCategories() {
  const result = await db.query(
    'SELECT id, name, slug, description, icon_name, display_order FROM categories ORDER BY display_order ASC'
  );
  return result.rows;
}

/**
 * Create a new case for a user in a given category.
 * Returns the case and the entry-point step for that category.
 */
async function startCase(userId, categorySlug) {
  // 1. Find the category
  const catResult = await db.query(
    'SELECT id, name, slug, icon_name FROM categories WHERE slug = $1',
    [categorySlug]
  );

  if (catResult.rows.length === 0) {
    return { error: 'Category not found', statusCode: 404 };
  }

  const category = catResult.rows[0];

  // 2. Find the entry-point step for this category
  const stepResult = await db.query(
    'SELECT * FROM steps WHERE category_id = $1 AND is_entry_point = TRUE LIMIT 1',
    [category.id]
  );

  if (stepResult.rows.length === 0) {
    return { error: 'No roadmap configured for this category yet', statusCode: 404 };
  }

  const entryStep = stepResult.rows[0];

  // 3. Create the case
  const caseResult = await db.query(
    `INSERT INTO cases (user_id, category_id, status)
     VALUES ($1, $2, 'active')
     RETURNING id, user_id, category_id, status, created_at`,
    [userId, category.id]
  );

  const newCase = caseResult.rows[0];

  // 4. Create initial progress record
  await db.query(
    `INSERT INTO user_progress (user_id, case_id, current_step_id, history)
     VALUES ($1, $2, $3, '[]')`,
    [userId, newCase.id, entryStep.id]
  );

  return {
    caseData: newCase,
    category,
    firstStep: entryStep,
  };
}

module.exports = { getCategories, startCase };
