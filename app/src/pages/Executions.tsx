import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  Play, 
  CheckCircle2, 
  XCircle, 
  Clock, 
  Filter, 
  Download, 
  Eye,
  Search,
  RefreshCw
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';

interface Execution {
  id: string;
  status: string;
  branch: string;
  commitHash: string | null;
  prNumber: number | null;
  duration: number | null;
  createdAt: string;
  completedAt: string | null;
  agent: {
    name: string;
    type: string;
  };
  workflow?: {
    name: string;
  } | null;
  _count?: {
    issues: number;
  };
}

export function Executions() {
  const navigate = useNavigate();
  const { apiFetch } = useAuth();
  const [executions, setExecutions] = useState<Execution[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  const fetchExecutions = async () => {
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
      const response = await apiFetch(`/executions?teamId=${teamId}&limit=50`);
      
      if (response.ok) {
        const result = await response.json();
        if (result.success) {
          setExecutions(result.data.executions || []);
        }
      } else {
        throw new Error('Failed to fetch executions');
      }
    } catch (error) {
      console.error('Failed to fetch executions:', error);
      setError(error instanceof Error ? error.message : 'Failed to load executions');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExecutions();
  }, [apiFetch]);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'COMPLETED':
        return (
          <Badge className="bg-green-500/10 text-green-500 border-green-500/30">
            <CheckCircle2 className="w-3 h-3 mr-1" />
            Concluído
          </Badge>
        );
      case 'FAILED':
        return (
          <Badge className="bg-red-500/10 text-red-500 border-red-500/30">
            <XCircle className="w-3 h-3 mr-1" />
            Falhou
          </Badge>
        );
      case 'RUNNING':
        return (
          <Badge className="bg-blue-500/10 text-blue-500 border-blue-500/30 animate-pulse">
            <Play className="w-3 h-3 mr-1" />
            Executando
          </Badge>
        );
      case 'PENDING':
      case 'QUEUED':
        return (
          <Badge className="bg-yellow-500/10 text-yellow-500 border-yellow-500/30">
            <Clock className="w-3 h-3 mr-1" />
            Pendente
          </Badge>
        );
      default:
        return (
          <Badge className="bg-slate-500/10 text-slate-500 border-slate-500/30">
            {status}
          </Badge>
        );
    }
  };

  const formatDuration = (duration: number | null) => {
    if (!duration) return '-';
    const seconds = Math.floor(duration / 1000);
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return minutes > 0 ? `${minutes}m ${remainingSeconds}s` : `${seconds}s`;
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getTriggerText = (execution: Execution) => {
    if (execution.prNumber) return `PR #${execution.prNumber}`;
    if (execution.workflow) return execution.workflow.name;
    return 'Manual';
  };

  const filteredExecutions = executions.filter(exec => {
    const matchesSearch = searchTerm === '' || 
      exec.agent.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      exec.branch.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || exec.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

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
          <Button onClick={fetchExecutions} className="mt-4">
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
          <h1 className="text-3xl font-bold text-white mb-2">Execuções</h1>
          <p className="text-slate-400">
            Histórico de execuções dos agentes de QA
          </p>
        </div>
        <Button onClick={fetchExecutions} variant="outline">
          <RefreshCw className="w-4 h-4 mr-2" />
          Atualizar
        </Button>
      </div>

      {/* Filters */}
      <Card className="bg-slate-900/50 border-slate-800">
        <CardContent className="p-4">
          <div className="flex gap-4 flex-wrap">
            <div className="flex-1 min-w-[200px]">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-400" />
                <Input
                  placeholder="Buscar por agente ou branch..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 bg-slate-800 border-slate-700 text-white"
                />
              </div>
            </div>
            <div className="flex gap-2">
              <Button
                variant={statusFilter === 'all' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setStatusFilter('all')}
              >
                Todos
              </Button>
              <Button
                variant={statusFilter === 'COMPLETED' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setStatusFilter('COMPLETED')}
              >
                Concluídos
              </Button>
              <Button
                variant={statusFilter === 'RUNNING' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setStatusFilter('RUNNING')}
              >
                Em Execução
              </Button>
              <Button
                variant={statusFilter === 'FAILED' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setStatusFilter('FAILED')}
              >
                Falhados
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Executions List */}
      {filteredExecutions.length === 0 ? (
        <Card className="bg-slate-900/50 border-slate-800">
          <CardContent className="p-12 text-center">
            <Clock className="w-16 h-16 text-slate-600 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-white mb-2">
              Nenhuma execução encontrada
            </h3>
            <p className="text-slate-400 mb-6">
              {searchTerm || statusFilter !== 'all' 
                ? 'Tente ajustar os filtros de busca' 
                : 'Execute um agente para ver o histórico aqui'}
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {filteredExecutions.map((execution) => (
            <Card key={execution.id} className="bg-slate-900/50 border-slate-800 hover:border-slate-700 transition-colors">
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-lg font-semibold text-white">
                        {execution.agent.name}
                      </h3>
                      {getStatusBadge(execution.status)}
                    </div>
                    
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                      <div>
                        <p className="text-slate-400 mb-1">Branch</p>
                        <p className="text-white font-medium">{execution.branch}</p>
                      </div>
                      <div>
                        <p className="text-slate-400 mb-1">Gatilho</p>
                        <p className="text-white font-medium">{getTriggerText(execution)}</p>
                      </div>
                      <div>
                        <p className="text-slate-400 mb-1">Duração</p>
                        <p className="text-white font-medium">{formatDuration(execution.duration)}</p>
                      </div>
                      <div>
                        <p className="text-slate-400 mb-1">Iniciado em</p>
                        <p className="text-white font-medium">{formatDate(execution.createdAt)}</p>
                      </div>
                    </div>
                    
                    {execution._count && execution._count.issues > 0 && (
                      <div className="mt-3">
                        <Badge variant="outline" className="text-orange-400 border-orange-400/30">
                          {execution._count.issues} issue{execution._count.issues > 1 ? 's' : ''} encontrada{execution._count.issues > 1 ? 's' : ''}
                        </Badge>
                      </div>
                    )}
                  </div>
                  
                  <div className="flex gap-2 ml-4">
                    <Button 
                      size="sm" 
                      variant="outline"
                      onClick={() => navigate(`/executions/${execution.id}`)}
                    >
                      <Eye className="w-4 h-4 mr-1" />
                      Detalhes
                    </Button>
                    {execution.status === 'COMPLETED' && (
                      <Button size="sm" variant="outline">
                        <Download className="w-4 h-4" />
                      </Button>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
