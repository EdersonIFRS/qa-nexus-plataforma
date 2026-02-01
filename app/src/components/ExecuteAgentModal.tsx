import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useAuth } from '@/contexts/AuthContext';
import { Loader2, Play } from 'lucide-react';

interface ExecuteAgentModalProps {
  isOpen: boolean;
  onClose: () => void;
  agent: {
    id: string;
    name: string;
    type: string;
  };
  onSuccess?: () => void;
}

interface Repository {
  id: string;
  name: string;
  fullName: string;
}

export function ExecuteAgentModal({ isOpen, onClose, agent, onSuccess }: ExecuteAgentModalProps) {
  const { apiFetch } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [repositories, setRepositories] = useState<Repository[]>([]);
  const [loadingRepos, setLoadingRepos] = useState(false);
  const [formData, setFormData] = useState({
    repositoryId: '',
    branch: 'main',
    commitHash: '',
    prNumber: '',
  });

  useEffect(() => {
    if (isOpen) {
      fetchRepositories();
    }
  }, [isOpen]);

  const fetchRepositories = async () => {
    setLoadingRepos(true);
    try {
      const teamsResponse = await apiFetch('/teams');
      const teamsData = await teamsResponse.json();
      const teamId = teamsData.data[0].id;

      const response = await apiFetch(`/repositories?teamId=${teamId}`);
      const result = await response.json();
      if (result.success) {
        setRepositories(result.data);
      }
    } catch (err) {
      console.error('Failed to fetch repositories:', err);
    } finally {
      setLoadingRepos(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.repositoryId) {
      setError('Por favor, selecione um repositório');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await apiFetch('/executions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          agentId: agent.id,
          repositoryId: formData.repositoryId,
          branch: formData.branch || 'main',
          commitHash: formData.commitHash || undefined,
          prNumber: formData.prNumber ? parseInt(formData.prNumber, 10) : undefined,
        }),
      });

      if (response.ok) {
        const result = await response.json();
        if (result.success) {
          onSuccess?.();
          onClose();
        } else {
          setError(result.error || 'Falha ao executar agente');
        }
      } else {
        const result = await response.json();
        setError(result.error || 'Falha ao executar agente');
      }
    } catch (err) {
      console.error('Failed to execute agent:', err);
      setError('Erro ao executar agente');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="bg-slate-900 border-slate-800 text-white">
        <DialogHeader>
          <DialogTitle>Executar {agent.name}</DialogTitle>
          <DialogDescription className="text-slate-400">
            Configure os parâmetros para executar este agente manualmente
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="bg-red-500/10 border border-red-500/30 text-red-400 px-4 py-3 rounded">
              {error}
            </div>
          )}

          {/* Repository */}
          <div>
            <Label htmlFor="repository" className="text-slate-300">
              Repositório *
            </Label>
            {loadingRepos ? (
              <div className="flex items-center gap-2 text-slate-400 text-sm py-2">
                <Loader2 className="w-4 h-4 animate-spin" />
                Carregando repositórios...
              </div>
            ) : repositories.length === 0 ? (
              <p className="text-sm text-slate-400 py-2">
                Nenhum repositório conectado. Conecte um repositório primeiro.
              </p>
            ) : (
              <Select
                value={formData.repositoryId}
                onValueChange={(value) => setFormData({ ...formData, repositoryId: value })}
              >
                <SelectTrigger className="bg-slate-800 border-slate-700 text-white">
                  <SelectValue placeholder="Selecione um repositório" />
                </SelectTrigger>
                <SelectContent className="bg-slate-800 border-slate-700">
                  {repositories.map((repo) => (
                    <SelectItem key={repo.id} value={repo.id} className="text-white">
                      {repo.fullName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </div>

          {/* Branch */}
          <div>
            <Label htmlFor="branch" className="text-slate-300">
              Branch
            </Label>
            <Input
              id="branch"
              value={formData.branch}
              onChange={(e) => setFormData({ ...formData, branch: e.target.value })}
              placeholder="main"
              className="bg-slate-800 border-slate-700 text-white"
            />
          </div>

          {/* Commit Hash (optional) */}
          <div>
            <Label htmlFor="commitHash" className="text-slate-300">
              Commit Hash (opcional)
            </Label>
            <Input
              id="commitHash"
              value={formData.commitHash}
              onChange={(e) => setFormData({ ...formData, commitHash: e.target.value })}
              placeholder="abc123def456..."
              className="bg-slate-800 border-slate-700 text-white"
            />
          </div>

          {/* PR Number (optional) */}
          <div>
            <Label htmlFor="prNumber" className="text-slate-300">
              Pull Request # (opcional)
            </Label>
            <Input
              id="prNumber"
              type="number"
              value={formData.prNumber}
              onChange={(e) => setFormData({ ...formData, prNumber: e.target.value })}
              placeholder="123"
              className="bg-slate-800 border-slate-700 text-white"
            />
          </div>

          <div className="flex gap-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={loading}
              className="border-slate-700 text-slate-300"
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              disabled={loading || loadingRepos || repositories.length === 0}
              className="bg-indigo-600 hover:bg-indigo-700"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Executando...
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 mr-2" />
                  Executar Agente
                </>
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
