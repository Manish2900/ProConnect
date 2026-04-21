/**
 * PDF job queue — simulated async processing via Redis/setTimeout.
 * In production: Use Bull/BullMQ with Redis for proper job queuing.
 * For MVP: Simulates progress updates with setTimeout.
 */

// In-memory tracking for MVP (Redis-backed in production)
const activeJobs = new Map();

/**
 * Simulate PDF processing with progressive updates.
 * @param {string} jobId - UUID of the pdf_job
 * @param {function} onProgress - callback(progress: number)
 * @param {function} onComplete - callback(result: object)
 * @param {function} onError - callback(error: Error)
 */
function processJob(jobId, onProgress, onComplete, onError) {
  const stages = [
    { progress: 10, delay: 500, label: 'Extracting text' },
    { progress: 30, delay: 800, label: 'Parsing sections' },
    { progress: 50, delay: 700, label: 'Identifying legal provisions' },
    { progress: 70, delay: 600, label: 'Analyzing case citations' },
    { progress: 90, delay: 500, label: 'Generating summary' },
    { progress: 100, delay: 300, label: 'Complete' },
  ];

  let stageIndex = 0;
  activeJobs.set(jobId, { stage: 0, cancelled: false });

  function runNextStage() {
    const jobState = activeJobs.get(jobId);
    if (!jobState || jobState.cancelled) return;

    if (stageIndex >= stages.length) {
      // Complete — generate mock result
      const mockResult = generateMockResult();
      activeJobs.delete(jobId);
      onComplete(mockResult);
      return;
    }

    const stage = stages[stageIndex];
    stageIndex++;
    jobState.stage = stageIndex;

    setTimeout(() => {
      onProgress(stage.progress);
      runNextStage();
    }, stage.delay);
  }

  runNextStage();
}

/**
 * Cancel a running job.
 */
function cancelJob(jobId) {
  const job = activeJobs.get(jobId);
  if (job) {
    job.cancelled = true;
    activeJobs.delete(jobId);
  }
}

/**
 * Generate a realistic mock PDF analysis result.
 */
function generateMockResult() {
  return {
    sections: [
      {
        title: 'Parties Involved',
        finding: 'Two parties identified: Petitioner (individual) and Respondent (entity). Jurisdiction established under Section 9 of the Civil Procedure Code.',
        relevance: 'High',
        citedCases: [
          'State of Maharashtra v. Ramdas Shrinivas (2002) 4 SCC 240',
        ],
      },
      {
        title: 'Key Legal Provisions',
        finding: 'The document references Sections 34, 37, and 48 of the Arbitration and Conciliation Act, 1996. Limitation period under Article 137 of the Limitation Act, 1963 applies.',
        relevance: 'High',
        citedCases: [
          'BCCI v. Kochi Cricket Pvt Ltd (2018) 6 SCC 287',
          'Bhaven Construction v. Executive Engineer (2022) 1 SCC 75',
        ],
      },
      {
        title: 'Relief Sought',
        finding: 'Petitioner seeks specific performance of the agreement dated 15-Mar-2024 and damages of ₹15,00,000 with interest at 12% per annum.',
        relevance: 'Med',
        citedCases: [],
      },
      {
        title: 'Procedural History',
        finding: 'Notice issued on 01-Jan-2024. No response received within 30 days. Matter filed before the District Court on 15-Feb-2024.',
        relevance: 'Med',
        citedCases: [
          'Vidya Drolia v. Durga Trading (2021) 2 SCC 1',
        ],
      },
      {
        title: 'Potential Issues',
        finding: 'Document contains an arbitration clause (Clause 12) which may require the dispute to be referred to arbitration before court proceedings.',
        relevance: 'High',
        citedCases: [
          'Hindustan Petroleum Corp v. Pinkcity Midway Petroleums (2003) 6 SCC 503',
        ],
      },
    ],
  };
}

module.exports = { processJob, cancelJob };
