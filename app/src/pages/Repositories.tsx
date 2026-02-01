import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Github,
  GitBranch,
  Plus,
  Trash2,
  RefreshCw,
  Lock,
  Unlock,
  XCircle
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';

interface Repository {
  id: string;
  name: string;
  fullName: string;
  provider: string;
  url: string;
  defaultBranch: string;
  isPrivate: boolean;
  createdAt: string;
  updatedAt: string;
}

export function Repositories() {
  const { apiFetch } = useAuth();
  const [repositories, setRepositories] = useState<Repository[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    fullName: '',
    provider: 'GITHUB',
    externalId: '',
    url: '',
    cloneUrl: '',
    defaultBranch: 'main',
    private: false,
    description: ''
  });
  const [submitting, setSubmitting] = useState(false);

  const fetchGitHubRepoData = async (url: string) => {
    try {
      // Parse URL: https://github.com/EdersonIFRS/backoffice-alerta
      const match = url.match(/github\.com\/([^\/]+)\/([^\/\.]+)/);
      if (!match) {
        alert('URL inválida. Use o formato: https://github.com/owner/repo');
        return;
      }

      const owner = match[1];
      const repo = match[2];
      
      setSubmitting(true);
      
      // Buscar dados da API pública do GitHub
      const response = await fetch(`https://api.github.com/repos/${owner}/${repo}`);
      
      if (!response.ok) {
        throw new Error('Repositório não encontrado ou inacessível');
      }
      
      const data = await response.json();
      
      // Preencher formulário automaticamente
      setFormData({
        ...formData,
        externalId: String(data.id),
        fullName: data.full_name,
        name: data.name,
        url: data.html_url,
        cloneUrl: data.clone_url,
        defaultBranch: data.default_branch,
        private: data.private,
        description: data.description || ''
      });
      
      alert('✅ Dados do repositório carregados com sucesso!');
    } catch (error) {
      console.error('Failed to fetch GitHub repo:', error);
      alert('❌ Erro ao buscar repositório. Verifique se a URL está correta e o repo é público ou você tem acesso.');
    } finally {
      setSubmitting(false);
    }
  };

  const fetchRepositories = async () => {
    try {
      setLoading(true);
      const teamsResponse = await apiFetch('/teams');
      if (!teamsResponse.ok) {
        throw new Error('Failed to fetch teams');
      }
      const teamsData = await teamsResponse.json();

      if (!teamsData.success || !teamsData.data || teamsData.data.length === 0) {
        setError('No team found');
        setLoading(false);
        return;
      }

      const teamId = teamsData.data[0].id;
      const response = await apiFetch(`/repositories?teamId=${teamId}`);

      if (response.ok) {
        const result = await response.json();
        if (result.success) {
          setRepositories(result.data);
        }
      } else {
        throw new Error('Failed to fetch repositories');
      }
    } catch (error) {
      console.error('Failed to fetch repositories:', error);
      setError(error instanceof Error ? error.message : 'Failed to load repositories');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRepositories();
  }, [apiFetch]);

  const handleAddRepository = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      setSubmitting(true);
      const teamsResponse = await apiFetch('/teams');
      const teamsData = await teamsResponse.json();
      const teamId = teamsData.data[0].id;

      const response = await apiFetch('/repositories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...formData, teamId })
      });

      if (response.ok) {
        const result = await response.json();
        if (result.success) {
          setRepositories([...repositories, result.data]);
          setIsAddDialogOpen(false);
          setFormData({
            name: '',
            fullName: '',
            provider: 'GITHUB',
            externalId: '',
            url: '',
            cloneUrl: '',
            defaultBranch: 'main',
            private: false,
            description: ''
          });
        }
      } else {
        const result = await response.json();
        alert(result.error || 'Failed to add repository');
      }
    } catch (error) {
      console.error('Failed to add repository:', error);
      alert('Failed to add repository');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteRepository = async (id: string) => {
    if (!confirm('Tem certeza que deseja remover este repositório?')) {
      return;
    }

    try {
      const response = await apiFetch(`/repositories/${id}`, {
        method: 'DELETE'
      });

      if (response.ok) {
        setRepositories(repositories.filter(repo => repo.id !== id));
      } else {
        const result = await response.json();
        alert(result.error || 'Failed to delete repository');
      }
    } catch (error) {
      console.error('Failed to delete repository:', error);
      alert('Failed to delete repository');
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

    if (diffInSeconds < 60) return 'Agora';
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)} min atrás`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h atrás`;
    return `${Math.floor(diffInSeconds / 86400)}d atrás`;
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-500"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-center">
          <XCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <p className="text-red-500">{error}</p>
          <Button onClick={fetchRepositories} className="mt-4">
            <RefreshCw className="w-4 h-4 mr-2" />
            Tentar Novamente
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Repositórios</h1>
          <p className="text-slate-400">
            Gerencie os repositórios conectados ao QA Nexus
          </p>
        </div>
        <div className="flex gap-2">
          <Button onClick={fetchRepositories} variant="outline">
            <RefreshCw className="w-4 h-4 mr-2" />
            Atualizar
          </Button>
          <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="w-4 h-4 mr-2" />
                Conectar Repositório
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-slate-900 border-slate-800 text-white">
              <DialogHeader>
                <DialogTitle>Conectar Novo Repositório</DialogTitle>
                <DialogDescription className="text-slate-400">
                  Adicione um repositório para começar a executar agentes de QA
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleAddRepository}>
                <div className="space-y-4 py-4">
                  {/* Quick Fill */}
                  <div className="p-4 bg-indigo-500/10 border border-indigo-500/30 rounded-lg">
                    <Label className="text-indigo-300 mb-2 block">🚀 Preenchimento Rápido</Label>
                    <p className="text-sm text-slate-400 mb-3">
                      Cole a URL do repositório do GitHub para preencher automaticamente
                    </p>
                    <div className="flex gap-2">
                      <Input
                        placeholder="https://github.com/owner/repo"
                        className="bg-slate-800 border-slate-700 text-white"
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            const input = e.target as HTMLInputElement;
                            if (input.value) {
                              fetchGitHubRepoData(input.value);
                            }
                          }
                        }}
                      />
                      <Button
                        type="button"
                        variant="outline"
                        disabled={submitting}
                        onClick={(e) => {
                          const input = (e.target as HTMLElement).parentElement?.querySelector('input');
                          if (input?.value) {
                            fetchGitHubRepoData(input.value);
                          }
                        }}
                      >
                        {submitting ? 'Buscando...' : 'Buscar'}
                      </Button>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="provider">Provedor</Label>
                    <select
                      id="provider"
                      className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-md text-white"
                      value={formData.provider}
                      onChange={(e) => setFormData({ ...formData, provider: e.target.value })}
                    >
                      <option value="GITHUB">GitHub</option>
                      <option value="GITLAB">GitLab</option>
                      <option value="BITBUCKET">Bitbucket</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="fullName">Nome Completo (owner/repo)</Label>
                    <Input
                      id="fullName"
                      placeholder="EdersonIFRS/backoffice-alerta"
                      className="bg-slate-800 border-slate-700 text-white"
                      value={formData.fullName}
                      onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="name">Nome do Repositório</Label>
                    <Input
                      id="name"
                      placeholder="backoffice-alerta"
                      className="bg-slate-800 border-slate-700 text-white"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="externalId">ID Externo (do GitHub/GitLab)</Label>
                    <Input
                      id="externalId"
                      placeholder="123456789"
                      className="bg-slate-800 border-slate-700 text-white"
                      value={formData.externalId}
                      onChange={(e) => setFormData({ ...formData, externalId: e.target.value })}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="url">URL do Repositório</Label>
                    <Input
                      id="url"
                      type="url"
                      placeholder="https://github.com/EdersonIFRS/backoffice-alerta"
                      className="bg-slate-800 border-slate-700 text-white"
                      value={formData.url}
                      onChange={(e) => setFormData({ ...formData, url: e.target.value })}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="cloneUrl">URL de Clone (HTTPS)</Label>
                    <Input
                      id="cloneUrl"
                      type="url"
                      placeholder="https://github.com/EdersonIFRS/backoffice-alerta.git"
                      className="bg-slate-800 border-slate-700 text-white"
                      value={formData.cloneUrl}
                      onChange={(e) => setFormData({ ...formData, cloneUrl: e.target.value })}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="defaultBranch">Branch Padrão</Label>
                    <Input
                      id="defaultBranch"
                      placeholder="main"
                      className="bg-slate-800 border-slate-700 text-white"
                      value={formData.defaultBranch}
                      onChange={(e) => setFormData({ ...formData, defaultBranch: e.target.value })}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="description">Descrição (opcional)</Label>
                    <Input
                      id="description"
                      placeholder="Sistema de backoffice para alertas"
                      className="bg-slate-800 border-slate-700 text-white"
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      id="private"
                      className="w-4 h-4"
                      checked={formData.private}
                      onChange={(e) => setFormData({ ...formData, private: e.target.checked })}
                    />
                    <Label htmlFor="private">Repositório Privado</Label>
                  </div>
                </div>
                <DialogFooter>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setIsAddDialogOpen(false)}
                    disabled={submitting}
                  >
                    Cancelar
                  </Button>
                  <Button type="submit" disabled={submitting}>
                    {submitting ? 'Conectando...' : 'Conectar'}
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Repositories Grid */}
      {repositories.length === 0 ? (
        <Card className="bg-slate-900/50 border-slate-800">
          <CardContent className="p-12 text-center">
            <Github className="w-16 h-16 text-slate-600 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-white mb-2">
              Nenhum repositório conectado
            </h3>
            <p className="text-slate-400 mb-6">
              Conecte seu primeiro repositório para começar a usar o QA Nexus
            </p>
            <Button onClick={() => setIsAddDialogOpen(true)}>
              <Plus className="w-4 h-4 mr-2" />
              Conectar Repositório
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {repositories.map((repo) => (
            <Card key={repo.id} className="bg-slate-900/50 border-slate-800 hover:border-slate-700 transition-colors">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-indigo-500/10 rounded-lg">
                      <Github className="w-5 h-5 text-indigo-400" />
                    </div>
                    <div>
                      <CardTitle className="text-white flex items-center gap-2">
                        {repo.name}
                        {repo.isPrivate ? (
                          <Lock className="w-4 h-4 text-slate-400" />
                        ) : (
                          <Unlock className="w-4 h-4 text-slate-400" />
                        )}
                      </CardTitle>
                      <CardDescription className="text-slate-400">
                        {repo.fullName}
                      </CardDescription>
                    </div>
                  </div>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => handleDeleteRepository(repo.id)}
                    className="text-slate-400 hover:text-red-500"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-slate-400">Branch Padrão</span>
                    <Badge variant="outline" className="text-slate-300">
                      <GitBranch className="w-3 h-3 mr-1" />
                      {repo.defaultBranch}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-slate-400">Provedor</span>
                    <span className="text-white capitalize">{repo.provider}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-slate-400">Última atualização</span>
                    <span className="text-white">{formatDate(repo.updatedAt)}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-slate-400">Adicionado em</span>
                    <span className="text-white">
                      {new Date(repo.createdAt).toLocaleDateString('pt-BR')}
                    </span>
                  </div>
                </div>
                <div className="mt-4 pt-4 border-t border-slate-800">
                  <a
                    href={repo.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-indigo-400 hover:text-indigo-300 transition-colors"
                  >
                    Ver no {repo.provider} →
                  </a>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
