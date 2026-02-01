import { Octokit } from '@octokit/rest';
import { config } from '../config';

export class GitHubService {
  private octokit: Octokit;

  constructor() {
    this.octokit = new Octokit({
      auth: config.github.privateKey,
      appId: config.github.appId,
    });
  }

  async getInstallationToken(owner: string): Promise<string | null> {
    try {
      const { data: installations } = await this.octokit.apps.listInstallations();
      
      const installation = installations.find(inst => 
        inst.account?.login === owner
      );

      if (!installation) {
        return null;
      }

      const { data: tokenData } = await this.octokit.apps.createInstallationAccessToken({
        installation_id: installation.id,
      });

      return tokenData.token;
    } catch (error) {
      console.error('Failed to get installation token:', error);
      return null;
    }
  }

  async getRepositories(owner: string): Promise<any[]> {
    const token = await this.getInstallationToken(owner);
    if (!token) return [];

    const octokit = new Octokit({ auth: token });
    const { data: repos } = await octokit.apps.listReposAccessibleToInstallation();

    return repos.repositories.map(repo => ({
      id: repo.id,
      name: repo.name,
      fullName: repo.full_name,
      description: repo.description,
      private: repo.private,
      url: repo.html_url,
      cloneUrl: repo.clone_url,
      defaultBranch: repo.default_branch,
    }));
  }

  async createCheckRun(
    owner: string,
    repo: string,
    sha: string,
    name: string,
    status: 'queued' | 'in_progress' | 'completed'
  ): Promise<number> {
    const token = await this.getInstallationToken(owner);
    if (!token) throw new Error('No installation token');

    const octokit = new Octokit({ auth: token });
    const { data: checkRun } = await octokit.checks.create({
      owner,
      repo,
      name,
      head_sha: sha,
      status,
    });

    return checkRun.id;
  }

  async updateCheckRun(
    owner: string,
    repo: string,
    checkRunId: number,
    conclusion: 'success' | 'failure' | 'neutral' | 'cancelled' | 'timed_out' | 'action_required',
    output: {
      title: string;
      summary: string;
      text?: string;
    }
  ): Promise<void> {
    const token = await this.getInstallationToken(owner);
    if (!token) throw new Error('No installation token');

    const octokit = new Octokit({ auth: token });
    await octokit.checks.update({
      owner,
      repo,
      check_run_id: checkRunId,
      status: 'completed',
      conclusion,
      completed_at: new Date().toISOString(),
      output,
    });
  }
}
