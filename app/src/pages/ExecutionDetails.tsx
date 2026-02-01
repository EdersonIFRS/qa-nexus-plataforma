import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  ArrowLeft,
  Play, 
  CheckCircle2, 
  XCircle, 
  Clock, 
  Download,
  AlertTriangle,
  FileText,
  Terminal,
  GitBranch,
  User,
  Calendar,
  Timer,
  Package
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';

interface Issue {
  id: string;
  severity: string;
  title: string;
  description: string;
  file: string | null;
  line: number | null;
  category: string | null;
  recommendation: string | null;
}

interface Artifact {
  id: string;
  type: string;
  name: string;
  path: string;
  size: number;
  mimeType: string | null;
}

interface ExecutionDetail {
  id: string;
  status: string;
  score: number | null;
  summary: string | null;
  branch: string;
  commitHash: string | null;
  prNumber: number | null;
  author: string | null;
  startedAt: string | null;
  completedAt: string | null;
  duration: number | null;
  logs: string | null;
  metadata: any;
  createdAt: string;
  agent: {
    id: string;
    name: string;
    type: string;
    description: string;
  };
  workflow: {
    id: string;
    name: string;
  } | null;
  repository: {
    id: string;
    name: string;
    fullName: string;
  } | null;
  issues: Issue[];
  artifacts: Artifact[];
}

export function ExecutionDetails() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { apiFetch } = useAuth();
  const [execution, setExecution] = useState<ExecutionDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchExecution = async () => {
      try {
        setLoading(true);
        const response = await apiFetch(`/executions/${id}`);
        
        if (response.ok) {
          const result = await response.json();
          if (result.success) {
            setExecution(result.data);
          }
        } else {
          throw new Error('Failed to fetch execution details');
        }
      } catch (error) {
        console.error('Failed to fetch execution:', error);
        setError(error instanceof Error ? error.message : 'Failed to load execution details');
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchExecution();
    }
  }, [id, apiFetch]);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'COMPLETED':
        return (
          <Badge className="bg-green-500/10 text-green-500 border-green-500/30">
            <CheckCircle2 className="w-4 h-4 mr-1" />
            Concluído
          </Badge>
        );
      case 'FAILED':
        return (
          <Badge className="bg-red-500/10 text-red-500 border-red-500/30">
            <XCircle className="w-4 h-4 mr-1" />
            Falhou
          </Badge>
        );
      case 'RUNNING':
        return (
          <Badge className="bg-blue-500/10 text-blue-500 border-blue-500/30 animate-pulse">
            <Play className="w-4 h-4 mr-1" />
            Executando
          </Badge>
        );
      case 'PENDING':
      case 'QUEUED':
        return (
          <Badge className="bg-yellow-500/10 text-yellow-500 border-yellow-500/30">
            <Clock className="w-4 h-4 mr-1" />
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

  const getSeverityBadge = (severity: string) => {
    switch (severity) {
      case 'CRITICAL':
        return <Badge className="bg-red-600 text-white">Crítico</Badge>;
      case 'HIGH':
        return <Badge className="bg-orange-500 text-white">Alto</Badge>;
      case 'MEDIUM':
        return <Badge className="bg-yellow-500 text-white">Médio</Badge>;
      case 'LOW':
        return <Badge className="bg-blue-500 text-white">Baixo</Badge>;
      default:
        return <Badge variant="outline">{severity}</Badge>;
    }
  };

  const formatDuration = (duration: number | null) => {
    if (!duration) return '-';
    const seconds = Math.floor(duration / 1000);
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return minutes > 0 ? `${minutes}m ${remainingSeconds}s` : `${seconds}s`;
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return '-';
    const date = new Date(dateString);
    return date.toLocaleString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(2)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-500"></div>
      </div>
    );
  }

  if (error || !execution) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-center">
          <XCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <p className="text-red-500">{error || 'Execution not found'}</p>
          <Button onClick={() => navigate('/executions')} className="mt-4">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Voltar para Execuções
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
          <Button 
            variant="ghost" 
            onClick={() => navigate('/executions')}
            className="mb-4 text-slate-400 hover:text-white"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Voltar
          </Button>
          <div className="flex items-center gap-3 mb-2">
            <h1 className="text-3xl font-bold text-white">{execution.agent.name}</h1>
            {getStatusBadge(execution.status)}
          </div>
          <p className="text-slate-400">{execution.agent.description}</p>
        </div>
        {execution.status === 'COMPLETED' && (
          <Button>
            <Download className="w-4 h-4 mr-2" />
            Exportar Relatório
          </Button>
        )}
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="bg-slate-900/50 border-slate-800">
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-indigo-500/10 rounded-lg">
                <GitBranch className="w-5 h-5 text-indigo-400" />
              </div>
              <div>
                <p className="text-sm text-slate-400">Branch</p>
                <p className="text-lg font-semibold text-white">{execution.branch}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-slate-900/50 border-slate-800">
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-500/10 rounded-lg">
                <Timer className="w-5 h-5 text-blue-400" />
              </div>
              <div>
                <p className="text-sm text-slate-400">Duração</p>
                <p className="text-lg font-semibold text-white">{formatDuration(execution.duration)}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-slate-900/50 border-slate-800">
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-orange-500/10 rounded-lg">
                <AlertTriangle className="w-5 h-5 text-orange-400" />
              </div>
              <div>
                <p className="text-sm text-slate-400">Issues</p>
                <p className="text-lg font-semibold text-white">{execution.issues.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-slate-900/50 border-slate-800">
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-green-500/10 rounded-lg">
                <Package className="w-5 h-5 text-green-400" />
              </div>
              <div>
                <p className="text-sm text-slate-400">Score</p>
                <p className="text-lg font-semibold text-white">
                  {execution.score ? `${execution.score}/100` : '-'}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Execution Info */}
      <Card className="bg-slate-900/50 border-slate-800">
        <CardHeader>
          <CardTitle className="text-white">Informações da Execução</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <div className="flex items-center gap-2 text-slate-400 mb-2">
                <User className="w-4 h-4" />
                <span className="text-sm">Autor</span>
              </div>
              <p className="text-white font-medium">{execution.author || '-'}</p>
            </div>
            <div>
              <div className="flex items-center gap-2 text-slate-400 mb-2">
                <FileText className="w-4 h-4" />
                <span className="text-sm">Commit Hash</span>
              </div>
              <p className="text-white font-mono text-sm">
                {execution.commitHash || '-'}
              </p>
            </div>
            <div>
              <div className="flex items-center gap-2 text-slate-400 mb-2">
                <Calendar className="w-4 h-4" />
                <span className="text-sm">Iniciado em</span>
              </div>
              <p className="text-white font-medium">{formatDate(execution.startedAt)}</p>
            </div>
            <div>
              <div className="flex items-center gap-2 text-slate-400 mb-2">
                <Calendar className="w-4 h-4" />
                <span className="text-sm">Concluído em</span>
              </div>
              <p className="text-white font-medium">{formatDate(execution.completedAt)}</p>
            </div>
            {execution.repository && (
              <div>
                <div className="flex items-center gap-2 text-slate-400 mb-2">
                  <Package className="w-4 h-4" />
                  <span className="text-sm">Repositório</span>
                </div>
                <p className="text-white font-medium">{execution.repository.fullName}</p>
              </div>
            )}
            {execution.workflow && (
              <div>
                <div className="flex items-center gap-2 text-slate-400 mb-2">
                  <Play className="w-4 h-4" />
                  <span className="text-sm">Workflow</span>
                </div>
                <p className="text-white font-medium">{execution.workflow.name}</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Tabs: Summary, Issues, Logs, Artifacts */}
      <Tabs defaultValue="summary" className="space-y-4">
        <TabsList className="bg-slate-900 border border-slate-800">
          <TabsTrigger value="summary">Resumo</TabsTrigger>
          <TabsTrigger value="issues">
            Issues ({execution.issues.length})
          </TabsTrigger>
          <TabsTrigger value="logs">Logs</TabsTrigger>
          <TabsTrigger value="artifacts">
            Artifacts ({execution.artifacts.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="summary">
          <Card className="bg-slate-900/50 border-slate-800">
            <CardHeader>
              <CardTitle className="text-white">Resumo da Análise</CardTitle>
            </CardHeader>
            <CardContent>
              {execution.summary ? (
                <div className="prose prose-invert max-w-none">
                  <p className="text-slate-300 whitespace-pre-wrap">{execution.summary}</p>
                </div>
              ) : (
                <p className="text-slate-400 text-center py-8">
                  Nenhum resumo disponível para esta execução
                </p>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="issues">
          <div className="space-y-4">
            {execution.issues.length === 0 ? (
              <Card className="bg-slate-900/50 border-slate-800">
                <CardContent className="p-12 text-center">
                  <CheckCircle2 className="w-16 h-16 text-green-500 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold text-white mb-2">
                    Nenhum issue encontrado
                  </h3>
                  <p className="text-slate-400">
                    Esta execução não identificou problemas no código
                  </p>
                </CardContent>
              </Card>
            ) : (
              execution.issues.map((issue) => (
                <Card key={issue.id} className="bg-slate-900/50 border-slate-800">
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          {getSeverityBadge(issue.severity)}
                          {issue.category && (
                            <Badge variant="outline" className="text-slate-400">
                              {issue.category}
                            </Badge>
                          )}
                        </div>
                        <h3 className="text-lg font-semibold text-white mb-2">
                          {issue.title}
                        </h3>
                        <p className="text-slate-300 mb-3">{issue.description}</p>
                        {issue.file && (
                          <div className="flex items-center gap-2 text-sm text-slate-400 mb-2">
                            <FileText className="w-4 h-4" />
                            <span className="font-mono">{issue.file}</span>
                            {issue.line && <span>linha {issue.line}</span>}
                          </div>
                        )}
                        {issue.recommendation && (
                          <div className="mt-3 p-3 bg-indigo-500/10 border border-indigo-500/30 rounded-lg">
                            <p className="text-sm text-indigo-300">
                              <strong>Recomendação:</strong> {issue.recommendation}
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </TabsContent>

        <TabsContent value="logs">
          <Card className="bg-slate-900/50 border-slate-800">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-white flex items-center gap-2">
                  <Terminal className="w-5 h-5" />
                  Logs de Execução
                </CardTitle>
                {execution.logs && (
                  <Button size="sm" variant="outline">
                    <Download className="w-4 h-4 mr-2" />
                    Download
                  </Button>
                )}
              </div>
            </CardHeader>
            <CardContent>
              {execution.logs ? (
                <pre className="bg-slate-950 p-4 rounded-lg overflow-x-auto text-sm text-slate-300 font-mono border border-slate-800">
                  {execution.logs}
                </pre>
              ) : (
                <p className="text-slate-400 text-center py-8">
                  Nenhum log disponível para esta execução
                </p>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="artifacts">
          <div className="space-y-4">
            {execution.artifacts.length === 0 ? (
              <Card className="bg-slate-900/50 border-slate-800">
                <CardContent className="p-12 text-center">
                  <Package className="w-16 h-16 text-slate-600 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold text-white mb-2">
                    Nenhum artifact gerado
                  </h3>
                  <p className="text-slate-400">
                    Esta execução não produziu artifacts
                  </p>
                </CardContent>
              </Card>
            ) : (
              <Card className="bg-slate-900/50 border-slate-800">
                <CardHeader>
                  <CardTitle className="text-white">Artifacts Gerados</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {execution.artifacts.map((artifact) => (
                      <div 
                        key={artifact.id}
                        className="flex items-center justify-between p-4 bg-slate-800/50 rounded-lg border border-slate-700 hover:border-slate-600 transition-colors"
                      >
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-indigo-500/10 rounded">
                            <FileText className="w-5 h-5 text-indigo-400" />
                          </div>
                          <div>
                            <p className="text-white font-medium">{artifact.name}</p>
                            <div className="flex items-center gap-3 text-sm text-slate-400">
                              <span>{artifact.type}</span>
                              <span>•</span>
                              <span>{formatFileSize(artifact.size)}</span>
                              {artifact.mimeType && (
                                <>
                                  <span>•</span>
                                  <span>{artifact.mimeType}</span>
                                </>
                              )}
                            </div>
                          </div>
                        </div>
                        <Button size="sm" variant="outline">
                          <Download className="w-4 h-4 mr-2" />
                          Download
                        </Button>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
