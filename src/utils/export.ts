import { JobAnalysis } from '../types';

export function formatAnalysisAsText(analysis: JobAnalysis): string {
  return `JOB FIT ANALYSIS
${'='.repeat(50)}

Job URL: ${analysis.jobUrl}
${analysis.jobTitle ? `Job Title: ${analysis.jobTitle}` : ''}
Analyzed: ${new Date(analysis.analyzedAt).toLocaleString()}

OVERALL FIT SCORE: ${analysis.fitScore}%

STRENGTHS ALIGNMENT:
${analysis.strengths.map(s => `• ${s}`).join('\n')}

CRITICAL GAPS:
${analysis.criticalGaps.map(g => `• ${g}`).join('\n')}

REALITY CHECK:
${analysis.realityCheck}

RECOMMENDATION: ${analysis.recommendation.toUpperCase().replace('-', ' ')}

${'='.repeat(50)}
FULL ANALYSIS:
${analysis.fullAnalysis}
`;
}

export function formatAnalysisAsMarkdown(analysis: JobAnalysis): string {
  return `# Job Fit Analysis

**Job URL:** ${analysis.jobUrl}
${analysis.jobTitle ? `**Job Title:** ${analysis.jobTitle}  ` : ''}
**Analyzed:** ${new Date(analysis.analyzedAt).toLocaleString()}

---

## Overall Fit Score: ${analysis.fitScore}%

### Strengths Alignment
${analysis.strengths.map(s => `- ${s}`).join('\n')}

### Critical Gaps
${analysis.criticalGaps.map(g => `- ${g}`).join('\n')}

### Reality Check
${analysis.realityCheck}

### Recommendation
**${analysis.recommendation.toUpperCase().replace('-', ' ')}**

---

## Full Analysis
${analysis.fullAnalysis}
`;
}

export function copyToClipboard(text: string): Promise<void> {
  return navigator.clipboard.writeText(text);
}

export function downloadAsFile(content: string, filename: string, mimeType: string = 'text/plain'): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function exportAnalysis(analysis: JobAnalysis, format: 'text' | 'markdown' | 'clipboard'): void {
  const timestamp = new Date(analysis.analyzedAt).toISOString().split('T')[0];

  switch (format) {
    case 'text':
      downloadAsFile(
        formatAnalysisAsText(analysis),
        `jobfit-analysis-${timestamp}.txt`,
        'text/plain'
      );
      break;
    case 'markdown':
      downloadAsFile(
        formatAnalysisAsMarkdown(analysis),
        `jobfit-analysis-${timestamp}.md`,
        'text/markdown'
      );
      break;
    case 'clipboard':
      copyToClipboard(formatAnalysisAsText(analysis));
      break;
  }
}
