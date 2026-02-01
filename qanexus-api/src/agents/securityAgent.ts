import { Octokit } from '@octokit/rest';
import { CodeReviewAgent } from './codeReviewAgent';

interface SecurityIssue {
  type: 'vulnerability' | 'secret' | 'misconfiguration';
  severity: 'low' | 'medium' | 'high' | 'critical';
  title: string;
  description: string;
  file: string;
  line?: number;
  code?: string;
  recommendation: string;
}

export class SecurityGuardAgent extends CodeReviewAgent {
  private octokit: Octokit;

  constructor(accessToken?: string) {
    super(accessToken);
    this.octokit = new Octokit({ auth: accessToken });
  }

  async analyze(owner: string, repo: string, prNumber: number): Promise<{
    score: number;
    issues: SecurityIssue[];
    summary: string;
  }> {
    try {
      // Get PR details
      const { data: pr } = await this.octokit.pulls.get({
        owner,
        repo,
        pull_number: prNumber,
      });

      // Get changed files
      const { data: files } = await this.octokit.pulls.listFiles({
        owner,
        repo,
        pull_number: prNumber,
      });

      const issues: SecurityIssue[] = [];

      // Analyze each file
      for (const file of files) {
        if (file.status === 'removed') continue;

        const fileIssues = await this.analyzeFile(file.filename, file.patch || '');
        issues.push(...fileIssues);
      }

      // Calculate security score (0-100, higher is better)
      const score = this.calculateSecurityScore(issues);

      const summary = this.generateSummary(issues, score);

      return { score, issues, summary };
    } catch (error) {
      console.error('Security analysis error:', error);
      throw new Error('Failed to perform security analysis');
    }
  }

  private async analyzeFile(filename: string, patch: string): Promise<SecurityIssue[]> {
    const issues: SecurityIssue[] = [];

    // Check for hardcoded secrets
    const secretPatterns = [
      { pattern: /password\s*[:=]\s*['"]([^'"]+)['"]/gi, type: 'password' },
      { pattern: /api[_-]?key\s*[:=]\s*['"]([^'"]+)['"]/gi, type: 'api_key' },
      { pattern: /secret\s*[:=]\s*['"]([^'"]+)['"]/gi, type: 'secret' },
      { pattern: /token\s*[:=]\s*['"]([^'"]+)['"]/gi, type: 'token' },
    ];

    for (const { pattern, type } of secretPatterns) {
      let match;
      while ((match = pattern.exec(patch)) !== null) {
        issues.push({
          type: 'secret',
          severity: 'critical',
          title: `Hardcoded ${type.replace('_', ' ')} detected`,
          description: `Found hardcoded ${type} in ${filename}`,
          file: filename,
          code: match[0],
          recommendation: 'Use environment variables or secure credential storage',
        });
      }
    }

    // Check for vulnerable dependencies (basic check)
    if (filename === 'package.json' || filename === 'requirements.txt' || filename === 'pom.xml') {
      // This would need more sophisticated analysis in production
      issues.push({
        type: 'vulnerability',
        severity: 'medium',
        title: 'Dependency vulnerability check needed',
        description: 'Dependencies should be scanned for known vulnerabilities',
        file: filename,
        recommendation: 'Run security audit and update vulnerable packages',
      });
    }

    // Check for insecure configurations
    const insecurePatterns = [
      { pattern: /DEBUG\s*=\s*True/gi, title: 'Debug mode enabled in production' },
      { pattern: /console\.log/gi, title: 'Console logging in production code' },
      { pattern: /eval\s*\(/gi, title: 'Use of eval() function' },
    ];

    for (const { pattern, title } of insecurePatterns) {
      if (pattern.test(patch)) {
        issues.push({
          type: 'misconfiguration',
          severity: 'medium',
          title,
          description: `${title} detected in ${filename}`,
          file: filename,
          recommendation: 'Remove debug code and use secure alternatives',
        });
      }
    }

    return issues;
  }

  private calculateSecurityScore(issues: SecurityIssue[]): number {
    if (issues.length === 0) return 100;

    const weights = {
      critical: 20,
      high: 15,
      medium: 10,
      low: 5,
    };

    const totalPenalty = issues.reduce((sum, issue) => {
      return sum + (weights[issue.severity] || 0);
    }, 0);

    return Math.max(0, 100 - totalPenalty);
  }

  private generateSummary(issues: SecurityIssue[], score: number): string {
    const criticalCount = issues.filter(i => i.severity === 'critical').length;
    const highCount = issues.filter(i => i.severity === 'high').length;

    let summary = `Security analysis completed with score: ${score}/100. `;

    if (issues.length === 0) {
      summary += 'No security issues found. Great job!';
    } else {
      summary += `Found ${issues.length} security issue(s): `;
      if (criticalCount > 0) summary += `${criticalCount} critical, `;
      if (highCount > 0) summary += `${highCount} high, `;
      summary += `${issues.length - criticalCount - highCount} medium/low.`;
    }

    return summary;
  }

  async createComment(owner: string, repo: string, prNumber: number, issues: SecurityIssue[]): Promise<void> {
    if (issues.length === 0) return;

    const comment = this.formatComment(issues);

    await this.octokit.issues.createComment({
      owner,
      repo,
      issue_number: prNumber,
      body: comment,
    });
  }

  private formatComment(issues: SecurityIssue[]): string {
    let comment = '## 🔒 Security Analysis Report\n\n';

    const groupedIssues = issues.reduce((groups, issue) => {
      if (!groups[issue.severity]) groups[issue.severity] = [];
      groups[issue.severity].push(issue);
      return groups;
    }, {} as Record<string, SecurityIssue[]>);

    for (const severity of ['critical', 'high', 'medium', 'low']) {
      const severityIssues = groupedIssues[severity];
      if (!severityIssues) continue;

      const emoji = { critical: '🚨', high: '⚠️', medium: '⚡', low: 'ℹ️' }[severity];
      comment += `### ${emoji} ${severity.toUpperCase()} (${severityIssues.length})\n\n`;

      for (const issue of severityIssues) {
        comment += `**${issue.title}**\n`;
        comment += `${issue.description}\n\n`;
        if (issue.code) {
          comment += `\`\`\`\n${issue.code}\n\`\`\`\n\n`;
        }
        comment += `💡 **Recommendation:** ${issue.recommendation}\n\n---\n\n`;
      }
    }

    comment += '🔍 *This analysis was performed by SecurityGuard AI*';

    return comment;
  }
}