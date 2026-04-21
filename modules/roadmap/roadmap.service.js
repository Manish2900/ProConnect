/**
 * Roadmap service — decision tree traversal engine.
 * This is the CRITICAL module: implements branching navigation through legal steps.
 */
const db = require('../../config/database');

/**
 * Advance to the next step in the decision tree.
 * @param {string} caseId
 * @param {number} selectedOptionIndex - index into current step's options array
 */
async function nextStep(caseId, selectedOptionIndex) {
  // 1. Get current progress
  const progressResult = await db.query(
    'SELECT * FROM user_progress WHERE case_id = $1',
    [caseId]
  );

  if (progressResult.rows.length === 0) {
    return { error: 'No progress found for this case', statusCode: 404 };
  }

  const progress = progressResult.rows[0];

  // 2. Get the current step to read its options
  const currentStepResult = await db.query(
    'SELECT * FROM steps WHERE id = $1',
    [progress.current_step_id]
  );

  if (currentStepResult.rows.length === 0) {
    return { error: 'Current step not found — data integrity issue', statusCode: 500 };
  }

  const currentStep = currentStepResult.rows[0];

  // 3. Check if current step is terminal
  if (currentStep.is_terminal) {
    return {
      terminal: true,
      currentStep,
      message: 'You have reached the end of this roadmap path.',
    };
  }

  // 4. Validate option index
  const options = currentStep.options;
  if (selectedOptionIndex < 0 || selectedOptionIndex >= options.length) {
    return { error: `Invalid option index. Valid range: 0–${options.length - 1}`, statusCode: 400 };
  }

  const selectedOption = options[selectedOptionIndex];
  const nextStepId = selectedOption.next_step_id;

  // 5. Fetch the next step
  const nextStepResult = await db.query('SELECT * FROM steps WHERE id = $1', [nextStepId]);

  if (nextStepResult.rows.length === 0) {
    return { error: `Next step ${nextStepId} not found — roadmap may be incomplete`, statusCode: 404 };
  }

  const nextStepData = nextStepResult.rows[0];

  // 6. Update progress: push current step into history, advance current_step_id
  const historyEntry = {
    stepId: progress.current_step_id,
    selectedOption: selectedOption.label,
    selectedOptionIndex,
    timestamp: new Date().toISOString(),
  };

  const updatedHistory = [...(progress.history || []), historyEntry];

  await db.query(
    `UPDATE user_progress
     SET current_step_id = $1, history = $2, updated_at = NOW()
     WHERE case_id = $3`,
    [nextStepId, JSON.stringify(updatedHistory), caseId]
  );

  // 7. If new step is terminal, mark case as completed
  if (nextStepData.is_terminal) {
    await db.query(
      `UPDATE cases SET status = 'completed', updated_at = NOW() WHERE id = $1`,
      [caseId]
    );
  }

  return {
    terminal: nextStepData.is_terminal,
    previousStep: currentStep,
    selectedOption: selectedOption.label,
    currentStep: nextStepData,
    historyLength: updatedHistory.length,
  };
}

/**
 * Go back one step in the decision tree.
 * @param {string} caseId
 */
async function previousStep(caseId) {
  const progressResult = await db.query(
    'SELECT * FROM user_progress WHERE case_id = $1',
    [caseId]
  );

  if (progressResult.rows.length === 0) {
    return { error: 'No progress found for this case', statusCode: 404 };
  }

  const progress = progressResult.rows[0];
  const history = progress.history || [];

  if (history.length === 0) {
    return { error: 'Already at the first step — cannot go back', statusCode: 400 };
  }

  // Pop the last entry from history
  const lastEntry = history[history.length - 1];
  const updatedHistory = history.slice(0, -1);

  // Restore current_step_id to the step from the popped history entry
  await db.query(
    `UPDATE user_progress
     SET current_step_id = $1, history = $2, updated_at = NOW()
     WHERE case_id = $3`,
    [lastEntry.stepId, JSON.stringify(updatedHistory), caseId]
  );

  // Re-activate case if it was completed
  await db.query(
    `UPDATE cases SET status = 'active', updated_at = NOW()
     WHERE id = $1 AND status = 'completed'`,
    [caseId]
  );

  // Fetch the restored step
  const stepResult = await db.query('SELECT * FROM steps WHERE id = $1', [lastEntry.stepId]);

  return {
    currentStep: stepResult.rows[0],
    historyLength: updatedHistory.length,
    restoredFrom: lastEntry.selectedOption,
  };
}

/**
 * Get current progress for a case.
 * @param {string} caseId
 */
async function getProgress(caseId) {
  const progressResult = await db.query(
    `SELECT up.*, c.status AS case_status, c.category_id,
            cat.name AS category_name, cat.slug AS category_slug
     FROM user_progress up
     JOIN cases c ON c.id = up.case_id
     JOIN categories cat ON cat.id = c.category_id
     WHERE up.case_id = $1`,
    [caseId]
  );

  if (progressResult.rows.length === 0) {
    return { error: 'No progress found for this case', statusCode: 404 };
  }

  const progress = progressResult.rows[0];

  // Fetch the current step details
  const stepResult = await db.query('SELECT * FROM steps WHERE id = $1', [progress.current_step_id]);

  return {
    progress,
    currentStep: stepResult.rows[0],
  };
}

module.exports = { nextStep, previousStep, getProgress };
