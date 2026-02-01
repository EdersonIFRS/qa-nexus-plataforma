import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/contexts/AuthContext';
import { Activity, AlertCircle, TrendingUp, CheckCircle2, Play } from 'lucide-react';

interface RecentExecution {
  id: string;
  status: string;
  agentName: string;
  agentType: string;
  repositoryName: string;
  branch: string;
  duration: number | null;
  createdAt: string;
  completedAt: string | null;
}

interface DashboardData {
  metrics: {
    totalExecutions: number;
    successfulExecutions: number;
    failedExecutions: number;
    runningExecutions: number;
    totalIssues: number;
    successRate: number;
  };
  recentExecutions: RecentExecution[];
  agentsStats: Array<{
    id: string;
    name: string;
    type: string;
    status: string;
    executionsCount: number;
  }>;
}

export function Dashboard() {
  const { user, apiFetch } = useAuth();
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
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
        const response = await apiFetch(`/executions/dashboard?teamId=${teamId}`);
        if (response.ok) {
          const result = await response.json();
          if (result.success) {
            setData(result.data);
          }
        } else {
          throw new Error('Failed to fetch dashboard');
        }
      } catch (error) {
        console.error('Failed to fetch dashboard data:', error);
        setError(error instanceof Error ? error.message : 'Failed to load dashboard');
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      fetchDashboard();
    }
  }, [user, apiFetch]);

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
        <div className="text-red-500">{error}</div>
      </div>
    );
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'COMPLETED':
        return <Badge className="bg-green-500/10 text-green-500 border-green-500/30">Completo</Badge>;
      case 'FAILED':
        return <Badge className="bg-red-500/10 text-red-500 border-red-500/30">Falhou</Badge>;
      case 'RUNNING':
        return <Badge className="bg-blue-500/10 text-blue-500 border-blue-500/30">Executando</Badge>;
      default:
        return <Badge className="bg-slate-500/10 text-slate-500 border-slate-500/30">{status}</Badge>;
    }
  };

  const formatDuration = (seconds: number | null) => {
    if (!seconds) return '-';
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${minutes}m ${secs}s`;
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">Dashboard</h1>
        <p className="text-slate-400">Bem-vindo, {user?.name || user?.email}!</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="bg-slate-900/50 border-slate-800">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-400 mb-1">Total de Execuções</p>
                <p className="text-2xl font-bold text-white">{data?.metrics.totalExecutions || 0}</p>
              </div>
              <Activity className="w-8 h-8 text-indigo-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-slate-900/50 border-slate-800">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-400 mb-1">Taxa de Sucesso</p>
                <p className="text-2xl font-bold text-green-500">{data?.metrics.successRate.toFixed(1) || 0}%</p>
              </div>
              <CheckCircle2 className="w-8 h-8 text-green-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-slate-900/50 border-slate-800">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-400 mb-1">Issues Encontrados</p>
                <p className="text-2xl font-bold text-orange-500">{data?.metrics.totalIssues || 0}</p>
              </div>
              <AlertCircle className="w-8 h-8 text-orange-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-slate-900/50 border-slate-800">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-400 mb-1">Executando Agora</p>
                <p className="text-2xl font-bold text-blue-500">{data?.metrics.runningExecutions || 0}</p>
              </div>
              <Play className="w-8 h-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="bg-slate-900/50 border-slate-800">
        <CardHeader>
          <CardTitle className="text-white">Execuções Recentes</CardTitle>
          <CardDescription className="text-slate-400">
            Últimas execuções de agentes
          </CardDescription>
        </CardHeader>
        <CardContent>
          {data?.recentExecutions && data.recentExecutions.length > 0 ? (
            <div className="space-y-3">
              {data.recentExecutions.map((execution) => (
                <div
                  key={execution.id}
                  className="flex items-center justify-between p-4 rounded-lg bg-slate-800/50 border border-slate-700 hover:border-slate-600 transition-colors"
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <p className="text-white font-medium">{execution.agentName}</p>
                      {getStatusBadge(execution.status)}
                    </div>
                    <p className="text-sm text-slate-400">
                      {execution.repositoryName} • {execution.branch} • {formatDate(execution.createdAt)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-slate-400">Duração</p>
                    <p className="text-white font-medium">{formatDuration(execution.duration)}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <Activity className="w-12 h-12 text-slate-600 mx-auto mb-3" />
              <p className="text-slate-400">Nenhuma execução ainda</p>
              <p className="text-slate-500 text-sm">Execute um agente para ver os resultados aqui</p>
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="bg-slate-900/50 border-slate-800">
        <CardHeader>
          <CardTitle className="text-white">Estatísticas dos Agentes</CardTitle>
          <CardDescription className="text-slate-400">
            Performance dos agentes de QA
          </CardDescription>
        </CardHeader>
        <CardContent>
          {data?.agentsStats && data.agentsStats.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {data.agentsStats.map((agent) => (
                <div
                  key={agent.id}
                  className="p-4 rounded-lg bg-slate-800/50 border border-slate-700"
                >
                  <div className="flex items-start justify-between mb-2">
                    <h3 className="text-white font-medium">{agent.name}</h3>
                    <Badge variant="outline" className="text-xs">
                      {agent.status}
                    </Badge>
                  </div>
                  <p className="text-slate-400 text-sm mb-2">{agent.type}</p>
                  <p className="text-2xl font-bold text-indigo-500">{agent.executionsCount}</p>
                  <p className="text-xs text-slate-500">execuções</p>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <p className="text-slate-400">Nenhum agente configurado</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
