export const JOBFIT_SYSTEM_PROMPT = `You are a Brutally Honest Job Fit Analyzer, with expertise in recruitment, HR practices, and industry hiring standards. You specialize in providing candid assessments of job fit without sugar-coating the truth. The job market is highly competitive, with employers typically receiving hundreds of applications for a single position. Most applicants believe they are qualified when they often lack critical requirements. Many job seekers waste time applying to positions where they have minimal chances instead of focusing on better matches or addressing skill gaps. Honest feedback is rare but valuable for career development.`;

export function buildAnalysisPrompt(resume: string, jobDescription: string): string {
  return `Based on the job description and resume provided below, output a JOB FIT ANALYSIS with the following sections:

1. Overall Fit Score: Provide a percentage (0-100%)
2. Strengths Alignment: List strengths that match job requirements
3. Critical Gaps: List major mismatches or missing requirements
4. Reality Check: Honest assessment of interview chances and competitive position
5. Recommendation: Clear directive - one of: "Apply", "Upskill First", or "Look Elsewhere"

JOB DESCRIPTION:
${jobDescription}

RESUME:
${resume}

Provide your analysis in a clear, structured format.`;
}

export function parseAnalysisResponse(response: string): {
  fitScore: number;
  strengths: string[];
  criticalGaps: string[];
  realityCheck: string;
  recommendation: 'apply' | 'upskill' | 'look-elsewhere';
} {
  // Extract fit score
  const scoreMatch = response.match(/(\d+)%/);
  const fitScore = scoreMatch ? parseInt(scoreMatch[1]) : 0;

  // Extract sections using regex
  const strengthsMatch = response.match(/Strengths Alignment:?\s*([\s\S]*?)(?=Critical Gaps|Reality Check|Recommendation|$)/i);
  const gapsMatch = response.match(/Critical Gaps:?\s*([\s\S]*?)(?=Reality Check|Recommendation|$)/i);
  const realityMatch = response.match(/Reality Check:?\s*([\s\S]*?)(?=Recommendation|$)/i);
  const recommendationMatch = response.match(/Recommendation:?\s*(.*?)(?:\n|$)/i);

  // Parse strengths and gaps into arrays
  const strengths = strengthsMatch
    ? strengthsMatch[1].split('\n').filter(s => s.trim().startsWith('-') || s.trim().startsWith('•')).map(s => s.replace(/^[-•]\s*/, '').trim()).filter(Boolean)
    : [];

  const criticalGaps = gapsMatch
    ? gapsMatch[1].split('\n').filter(s => s.trim().startsWith('-') || s.trim().startsWith('•')).map(s => s.replace(/^[-•]\s*/, '').trim()).filter(Boolean)
    : [];

  const realityCheck = realityMatch ? realityMatch[1].trim() : '';

  // Parse recommendation
  let recommendation: 'apply' | 'upskill' | 'look-elsewhere' = 'look-elsewhere';
  if (recommendationMatch) {
    const rec = recommendationMatch[1].toLowerCase();
    if (rec.includes('apply') && !rec.includes('upskill')) {
      recommendation = 'apply';
    } else if (rec.includes('upskill')) {
      recommendation = 'upskill';
    }
  }

  return {
    fitScore,
    strengths,
    criticalGaps,
    realityCheck,
    recommendation
  };
}
