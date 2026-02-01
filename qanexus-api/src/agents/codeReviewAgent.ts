import { PrismaClient } from '@prisma/client';
import { Octokit } from '@octokit/rest';
import { config } from '../config';
import OpenAI from 'openai';
import simpleGit from 'simple-git';
import * as tmp from 'tmp';
import * as fs from 'fs/promises';
import * as path from 'path';

const prisma = new PrismaClient();

interface CodeReviewOptions {
  executionId: string;
  agentId: string;
  teamId: string;
  repositoryId?: string;
  commitHash?: string;
  branch?: string;
  prNumber?: number;
  config?: {
    rules?: string[];
    excludePatterns?: string[];
    maxIssues?: number;
  };
}

interface Issue {
  severity: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW' | 'INFO';
  title: string;
  description: string;
  filePath?: string;
  lineNumber?: number;
  column?: number;
  code?: string;
  suggestion?: string;
  autoFixable: boolean;
}

interface ExecutionResult {
  score: number;
  summary: string;
  issues: Issue[];
  logs: Array<{
    level: 'DEBUG' | 'INFO' | 'WARN' | 'ERROR';
    message: string;
    metadata?: any;
  }>;
}

export class CodeReviewAgent {
  private octokit: Octokit;

  constructor() {
    // Use Personal Access Token if available, otherwise fallback to empty (will fail gracefully)
    const authToken = config.github.accessToken || config.github.privateKey;
    this.octokit = new Octokit({
      auth: authToken,
    });
  }

  async execute(options: CodeReviewOptions): Promise<ExecutionResult> {
    const logs: ExecutionResult['logs'] = [];
    
    logs.push({
      level: 'INFO',
      message: 'Starting code review analysis',
      metadata: { 
        repositoryId: options.repositoryId,
        commitHash: options.commitHash,
        prNumber: options.prNumber,
      },
    });

    try {
      // Get repository details
      const repository = await prisma.repository.findUnique({
        where: { id: options.repositoryId },
        include: {
          team: {
            include: {
              members: {
                take: 1,
                include: {
                  user: {
                    include: {
                      integrations: {
                        where: {
                          provider: 'github',
                          isActive: true,
                        },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      });

      if (!repository) {
        throw new Error('Repository not found');
      }

      // Get GitHub token from team member's integrations
      const githubIntegration = repository.team.members[0]?.user?.integrations?.[0];
      
      let token: string;
      
      if (!githubIntegration?.apiKey) {
        // Fallback to env variable for development
        token = config.github.accessToken;
        if (!token) {
          throw new Error('GitHub access token not configured. Please configure GitHub integration in Settings or set GITHUB_ACCESS_TOKEN in environment variables.');
        }
        logs.push({
          level: 'WARN',
          message: 'Using GitHub token from environment variables (development mode)',
        });
      } else {
        // Decrypt the API key (it's stored in base64)
        token = Buffer.from(githubIntegration.apiKey, 'base64').toString('utf-8');
        logs.push({
          level: 'INFO',
          message: 'Using GitHub token from Settings integration',
        });
      }
      
      // Get files to analyze
      let filesToAnalyze: any[] = [];
      
      if (options.prNumber) {
        // Analyze PR files
        logs.push({
          level: 'INFO',
          message: `Analyzing Pull Request #${options.prNumber}`,
        });
        
        filesToAnalyze = await this.getChangedFiles(
          repository.fullName,
          options.prNumber,
          token
        );
        
        logs.push({
          level: 'INFO',
          message: `Found ${filesToAnalyze.length} changed files in PR`,
        });
      } else {
        // Analyze repository files (without PR)
        logs.push({
          level: 'INFO',
          message: `Analyzing repository branch: ${options.branch || 'main'}`,
        });
        
        filesToAnalyze = await this.getRepositoryFiles(
          repository.fullName,
          options.branch || 'main',
          token
        );
        
        logs.push({
          level: 'INFO',
          message: `Found ${filesToAnalyze.length} files to analyze`,
        });
      }

      // Analyze each file
      const allIssues: Issue[] = [];
      
      for (const file of filesToAnalyze) {
        // Skip non-code files
        if (!this.isCodeFile(file.filename || file.path)) {
          continue;
        }

        logs.push({
          level: 'DEBUG',
          message: `Analyzing ${file.filename || file.path}`,
        });

        const issues = await this.analyzeFile(file, repository, token);
        allIssues.push(...issues);
      }

      // Calculate score
      const score = this.calculateScore(allIssues);
      
      // Generate summary
      const summary = this.generateSummary(allIssues, filesToAnalyze.length);

      // Post comments to PR if configured
      if (options.prNumber && options.config?.rules?.includes('pr-comments')) {
        await this.postPRComments(
          repository.fullName,
          options.prNumber,
          allIssues,
          token
        );
      }

      logs.push({
        level: 'INFO',
        message: `Code review completed. Score: ${score}/100`,
        metadata: { issuesFound: allIssues.length },
      });

      return {
        score,
        summary,
        issues: allIssues,
        logs,
      };
    } catch (error: any) {
      logs.push({
        level: 'ERROR',
        message: `Code review failed: ${error.message}`,
        metadata: { stack: error.stack },
      });

      throw error;
    }
  }

  private async getChangedFiles(
    repoFullName: string,
    prNumber: number,
    token: string
  ): Promise<any[]> {
    const octokit = new Octokit({ auth: token });
    const [owner, repo] = repoFullName.split('/');

    const { data: files } = await octokit.pulls.listFiles({
      owner,
      repo,
      pull_number: prNumber,
    });

    return files;
  }

  private async getRepositoryFiles(
    repoFullName: string,
    branch: string,
    token: string
  ): Promise<any[]> {
    const octokit = new Octokit({ auth: token });
    const [owner, repo] = repoFullName.split('/');

    // Get repository tree
    const { data: ref } = await octokit.git.getRef({
      owner,
      repo,
      ref: `heads/${branch}`,
    });

    const { data: tree } = await octokit.git.getTree({
      owner,
      repo,
      tree_sha: ref.object.sha,
      recursive: 'true',
    });

    // Filter only files (not directories) and limit to reasonable number
    const files = tree.tree
      .filter((item: any) => item.type === 'blob')
      .slice(0, 50) // Limit to 50 files for performance
      .map((item: any) => ({
        path: item.path,
        filename: item.path,
        sha: item.sha,
      }));

    return files;
  }

  private isCodeFile(filename: string): boolean {
    const codeExtensions = [
      '.js', '.jsx', '.ts', '.tsx',
      '.py', '.java', '.go', '.rs',
      '.php', '.rb', '.cs', '.cpp',
      '.c', '.h', '.swift', '.kt',
      '.scala', '.r', '.m', '.mm',
    ];

    const ext = path.extname(filename).toLowerCase();
    return codeExtensions.includes(ext);
  }

  private async analyzeFile(
    file: any,
    repository: any,
    token: string
  ): Promise<Issue[]> {
    // Try AI analysis first
    try {
      const openaiKey = await this.getOpenAIKey(repository.teamId);
      if (openaiKey) {
        return await this.analyzeFileWithAI(file, openaiKey);
      }
    } catch (error) {
      console.log('AI analysis failed, falling back to static analysis:', error);
    }

    // Fallback to static analysis
    return this.analyzeFileStatic(file);
  }

  private async getOpenAIKey(teamId: string): Promise<string | null> {
    const integration = await prisma.integration.findFirst({
      where: {
        user: {
          teams: {
            some: {
              teamId,
            },
          },
        },
        provider: 'openai',
        isActive: true,
      },
    });

    if (!integration?.apiKey) {
      return null;
    }

    // Decrypt API key
    return Buffer.from(integration.apiKey, 'base64').toString('utf-8');
  }

  private async analyzeFileWithAI(file: any, openaiKey: string): Promise<Issue[]> {
    const openai = new OpenAI({ apiKey: openaiKey });
    
    const content = file.patch || '';
    const filename = file.filename || file.path;

    if (!content || content.length > 50000) {
      return [];
    }

    const prompt = `You are an expert code reviewer. Analyze the following code changes and identify issues.

File: ${filename}
Changes:
\`\`\`
${content}
\`\`\`

Return a JSON array of issues found. Each issue should have:
- severity: "CRITICAL" | "HIGH" | "MEDIUM" | "LOW" | "INFO"
- title: Brief title
- description: Detailed description
- lineNumber: Line number (if applicable)
- code: Code snippet (if applicable)
- suggestion: How to fix it
- autoFixable: true/false

Focus on:
- Security vulnerabilities
- Performance issues
- Code smells
- Best practices violations
- Potential bugs

Return ONLY the JSON array, no additional text.`;

    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: 'You are an expert code reviewer. Return only valid JSON.' },
        { role: 'user', content: prompt }
      ],
      temperature: 0.3,
      max_tokens: 2000,
    });

    const content_text = response.choices[0]?.message?.content || '[]';
    
    try {
      const aiIssues = JSON.parse(content_text);
      return aiIssues.map((issue: any) => ({
        severity: issue.severity || 'INFO',
        title: issue.title,
        description: issue.description,
        filePath: filename,
        lineNumber: issue.lineNumber,
        code: issue.code,
        suggestion: issue.suggestion,
        autoFixable: issue.autoFixable || false,
      }));
    } catch (error) {
      console.error('Failed to parse AI response:', error);
      return [];
    }
  }

  private analyzeFileStatic(file: any): Issue[] {
    const issues: Issue[] = [];
    const content = file.patch || '';

    // Skip binary files or large files
    if (!content || content.length > 100000) {
      return issues;
    }

    // Analyze based on file extension
    const ext = path.extname(file.filename).toLowerCase();

    // Common code smells and issues
    const lines = content.split('\n');
    
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const lineNumber = this.getLineNumber(line);

      // Check for common issues
      
      // 1. console.log statements
      if (this.hasConsoleLog(line, ext)) {
        issues.push({
          severity: 'LOW',
          title: 'Console statement found',
          description: 'Console statements should be removed or replaced with proper logging in production code.',
          filePath: file.filename,
          lineNumber,
          code: line.trim(),
          suggestion: 'Use a logging library like winston or pino instead.',
          autoFixable: true,
        });
      }

      // 2. TODO/FIXME comments
      if (this.hasTodoComment(line)) {
        issues.push({
          severity: 'INFO',
          title: 'TODO/FIXME comment found',
          description: 'There are pending tasks marked in the code.',
          filePath: file.filename,
          lineNumber,
          code: line.trim(),
          suggestion: 'Create a ticket to track this task.',
          autoFixable: false,
        });
      }

      // 3. Long lines
      if (line.length > 120) {
        issues.push({
          severity: 'LOW',
          title: 'Line exceeds 120 characters',
          description: 'Long lines reduce code readability.',
          filePath: file.filename,
          lineNumber,
          code: line.substring(0, 50) + '...',
          suggestion: 'Break the line into multiple lines.',
          autoFixable: true,
        });
      }

      // 4. Trailing whitespace
      if (line.endsWith(' ')) {
        issues.push({
          severity: 'INFO',
          title: 'Trailing whitespace',
          description: 'Lines should not have trailing whitespace.',
          filePath: file.filename,
          lineNumber,
          code: line.trim(),
          suggestion: 'Remove trailing spaces.',
          autoFixable: true,
        });
      }

      // Language-specific checks
      if (ext === '.js' || ext === '.ts' || ext === '.jsx' || ext === '.tsx') {
        issues.push(...this.analyzeJavaScript(line, lineNumber, file.filename));
      }

      if (ext === '.py') {
        issues.push(...this.analyzePython(line, lineNumber, file.filename));
      }
    }

    // File-level checks
    if (file.changes > 500) {
      issues.push({
        severity: 'MEDIUM',
        title: 'Large file change',
        description: `This file has ${file.changes} changes. Consider breaking it into smaller chunks.`,
        filePath: file.filename,
        autoFixable: false,
      });
    }

    return issues;
  }

  private getLineNumber(diffLine: string): number | undefined {
    // Parse the line number from diff format
    const match = diffLine.match(/^\+\+\+ b\/.*|^@@ -(\d+),/);
    if (match && match[1]) {
      return parseInt(match[1], 10);
    }
    return undefined;
  }

  private hasConsoleLog(line: string, ext: string): boolean {
    if (ext === '.js' || ext === '.ts' || ext === '.jsx' || ext === '.tsx') {
      return /console\.(log|debug|warn|error)\(/.test(line);
    }
    if (ext === '.py') {
      return /print\(/.test(line);
    }
    return false;
  }

  private hasTodoComment(line: string): boolean {
    return /(TODO|FIXME|HACK|XXX|BUG)/i.test(line);
  }

  private analyzeJavaScript(
    line: string,
    lineNumber: number | undefined,
    filePath: string
  ): Issue[] {
    const issues: Issue[] = [];

    // Check for var usage
    if (/\bvar\b/.test(line) && !/\/\/.*\bvar\b/.test(line)) {
      issues.push({
        severity: 'LOW',
        title: 'Use of "var" keyword',
        description: 'Use "const" or "let" instead of "var" for better scoping.',
        filePath,
        lineNumber,
        code: line.trim(),
        suggestion: 'Replace "var" with "const" or "let".',
        autoFixable: true,
      });
    }

    // Check for == instead of ===
    if (/[^=!]==[^=]/.test(line)) {
      issues.push({
        severity: 'MEDIUM',
        title: 'Use of loose equality (==)',
        description: 'Use strict equality (===) instead of loose equality (==).',
        filePath,
        lineNumber,
        code: line.trim(),
        suggestion: 'Replace == with ===.',
        autoFixable: true,
      });
    }

    // Check for eval
    if (/\beval\(/.test(line)) {
      issues.push({
        severity: 'HIGH',
        title: 'Use of eval()',
        description: 'eval() is dangerous and should be avoided.',
        filePath,
        lineNumber,
        code: line.trim(),
        suggestion: 'Use safer alternatives like JSON.parse or Function constructor.',
        autoFixable: false,
      });
    }

    // Check for unused variables (simple heuristic)
    const varMatch = line.match(/(?:const|let|var)\s+(\w+)/);
    if (varMatch) {
      const varName = varMatch[1];
      // This is a simplified check - real implementation would need scope analysis
      if (['_', 'unused', 'temp'].includes(varName)) {
        issues.push({
          severity: 'INFO',
          title: 'Potentially unused variable',
          description: `Variable "${varName}" might be unused.`,
          filePath,
          lineNumber,
          code: line.trim(),
          suggestion: 'Remove if not used.',
          autoFixable: false,
        });
      }
    }

    return issues;
  }

  private analyzePython(
    line: string,
    lineNumber: number | undefined,
    filePath: string
  ): Issue[] {
    const issues: Issue[] = [];

    // Check for bare except
    if (/^\s*except\s*:/.test(line)) {
      issues.push({
        severity: 'MEDIUM',
        title: 'Bare except clause',
        description: 'Do not use bare except, it catches all exceptions including KeyboardInterrupt.',
        filePath,
        lineNumber,
        code: line.trim(),
        suggestion: 'Use "except Exception:" instead.',
        autoFixable: true,
      });
    }

    // Check for mutable default arguments
    if (/def\s+\w+\s*\([^)]*=\s*(?:\[|\{)/.test(line)) {
      issues.push({
        severity: 'HIGH',
        title: 'Mutable default argument',
        description: 'Mutable default arguments are shared between function calls.',
        filePath,
        lineNumber,
        code: line.trim(),
        suggestion: 'Use None as default and initialize inside the function.',
        autoFixable: false,
      });
    }

    return issues;
  }

  private calculateScore(issues: Issue[]): number {
    if (issues.length === 0) {
      return 100;
    }

    const severityWeights = {
      CRITICAL: 25,
      HIGH: 10,
      MEDIUM: 5,
      LOW: 2,
      INFO: 0.5,
    };

    const totalDeduction = issues.reduce((sum, issue) => {
      return sum + severityWeights[issue.severity];
    }, 0);

    return Math.max(0, Math.round(100 - totalDeduction));
  }

  private generateSummary(issues: Issue[], filesAnalyzed: number): string {
    const critical = issues.filter(i => i.severity === 'CRITICAL').length;
    const high = issues.filter(i => i.severity === 'HIGH').length;
    const medium = issues.filter(i => i.severity === 'MEDIUM').length;
    const low = issues.filter(i => i.severity === 'LOW').length;
    const info = issues.filter(i => i.severity === 'INFO').length;

    let summary = `Analyzed ${filesAnalyzed} files. Found ${issues.length} issues:`;
    
    if (critical > 0) summary += ` ${critical} critical,`;
    if (high > 0) summary += ` ${high} high,`;
    if (medium > 0) summary += ` ${medium} medium,`;
    if (low > 0) summary += ` ${low} low,`;
    if (info > 0) summary += ` ${info} info,`;

    return summary.replace(/,$/, '.');
  }

  private async postPRComments(
    repoFullName: string,
    prNumber: number,
    issues: Issue[],
    token: string
  ): Promise<void> {
    const octokit = new Octokit({ auth: token });
    const [owner, repo] = repoFullName.split('/');

    // Group issues by file
    const issuesByFile = issues.reduce((acc, issue) => {
      if (issue.filePath) {
        if (!acc[issue.filePath]) acc[issue.filePath] = [];
        acc[issue.filePath].push(issue);
      }
      return acc;
    }, {} as Record<string, Issue[]>);

    // Post review comment
    const body = this.generatePRComment(issues);
    
    await octokit.pulls.createReview({
      owner,
      repo,
      pull_number: prNumber,
      body,
      event: issues.some(i => ['CRITICAL', 'HIGH'].includes(i.severity)) 
        ? 'REQUEST_CHANGES' 
        : 'COMMENT',
      comments: Object.entries(issuesByFile).flatMap(([filePath, fileIssues]) =>
        fileIssues
          .filter(i => i.lineNumber)
          .slice(0, 10) // Limit to 10 inline comments
          .map(issue => ({
            path: filePath,
            line: issue.lineNumber!,
            body: `**${issue.severity}**: ${issue.title}\n\n${issue.description}${
              issue.suggestion ? `\n\n**Suggestion**: ${issue.suggestion}` : ''
            }`,
          }))
      ),
    });
  }

  private generatePRComment(issues: Issue[]): string {
    const score = this.calculateScore(issues);
    
    let comment = `## 🔍 QA Nexus - Code Review Report\n\n`;
    comment += `**Score**: ${score}/100\n\n`;

    if (issues.length === 0) {
      comment += `✅ No issues found! Great job!\n`;
      return comment;
    }

    const critical = issues.filter(i => i.severity === 'CRITICAL').length;
    const high = issues.filter(i => i.severity === 'HIGH').length;

    if (critical > 0 || high > 0) {
      comment += `⚠️ **Action Required**: Found ${critical} critical and ${high} high severity issues.\n\n`;
    }

    comment += `### Summary\n`;
    comment += `- Total issues: ${issues.length}\n`;
    comment += `- Critical: ${critical}\n`;
    comment += `- High: ${high}\n`;
    comment += `- Medium: ${issues.filter(i => i.severity === 'MEDIUM').length}\n`;
    comment += `- Low: ${issues.filter(i => i.severity === 'LOW').length}\n`;
    comment += `- Info: ${issues.filter(i => i.severity === 'INFO').length}\n\n`;

    comment += `### Top Issues\n`;
    issues
      .filter(i => ['CRITICAL', 'HIGH', 'MEDIUM'].includes(i.severity))
      .slice(0, 5)
      .forEach((issue, idx) => {
        comment += `${idx + 1}. **${issue.severity}**${issue.filePath ? ` in \`${issue.filePath}\`` : ''}: ${issue.title}\n`;
      });

    comment += `\n---\n`;
    comment += `*Powered by [QA Nexus](https://qanexus.io)*`;

    return comment;
  }
}
