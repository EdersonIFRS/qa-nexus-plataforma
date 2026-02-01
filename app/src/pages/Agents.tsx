import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Bot, Play, Pause, Settings, TrendingUp, CheckCircle2, AlertCircle } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { ExecuteAgentModal } from '@/components/ExecuteAgentModal';
import { CreateAgentModal } from '@/components/CreateAgentModal';

interface Agent {
  id: string;
  name: string;
  description: string;
  type: string;
  status: string;
  config: any;
  executionsCount: number;
  createdAt: string;
}

interface SelectedAgent {
  id: string;
  name: string;
  type: string;
}

const agentColors: Record<string, string> = {
  CODE_REVIEW: 'bg-blue-500',
  SECURITY_SCAN: 'bg-red-500',
  PERFORMANCE_TEST: 'bg-green-500',
  ACCESSIBILITY_CHECK: 'bg-purple-500',
  UNIT_TEST_GENERATOR: 'bg-orange-500',
  INTEGRATION_TEST: 'bg-cyan-500',
  E2E_TEST: 'bg-pink-500',
  DOCUMENTATION_CHECK: 'bg-yellow-500',
  COMPLIANCE_AUDIT: 'bg-indigo-500',
  BUG_PREDICTOR: 'bg-violet-500',
};

const agentTypeNames: Record<string, string> = {
  CODE_REVIEW: 'Code Review',
  SECURITY_SCAN: 'Security Scan',
  PERFORMANCE_TEST: 'Performance Test',
  ACCESSIBILITY_CHECK: 'Accessibility Check',
  UNIT_TEST_GENERATOR: 'Unit Test Generator',
  INTEGRATION_TEST: 'Integration Test',
  E2E_TEST: 'E2E Test',
  DOCUMENTATION_CHECK: 'Documentation Check',
  COMPLIANCE_AUDIT: 'Compliance Audit',
  BUG_PREDICTOR: 'Bug Predictor',
};

export function Agents() {
  const { apiFetch } = useAuth();
  const [agents, setAgents] = useState<Agent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedAgent, setSelectedAgent] = useState<SelectedAgent | null>(null);
  const [isExecuteModalOpen, setIsExecuteModalOpen] = useState(false);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  const fetchAgents = async () => {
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
      const response = await apiFetch(`/agents?teamId=${teamId}`);
      
      if (response.ok) {
        const result = await response.json();
        if (result.success) {
          setAgents(result.data);
        }
      } else {
        throw new Error('Failed to fetch agents');
      }
    } catch (error) {
      console.error('Failed to fetch agents:', error);
      setError(error instanceof Error ? error.message : 'Failed to load agents');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAgents();
  }, [apiFetch]);

  const handleExecuteAgent = (agent: Agent) => {
    setSelectedAgent({
      id: agent.id,
      name: agent.name,
      type: agent.type,
    });
    setIsExecuteModalOpen(true);
  };

  const handleExecuteSuccess = () => {
    fetchAgents(); // Refresh agents list
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'ACTIVE':
        return <Badge className="bg-green-500/10 text-green-500 border-green-500/30">Ativo</Badge>;
      case 'PAUSED':
        return <Badge className="bg-yellow-500/10 text-yellow-500 border-yellow-500/30">Pausado</Badge>;
      case 'ERROR':
        return <Badge className="bg-red-500/10 text-red-500 border-red-500/30">Erro</Badge>;
      case 'MAINTENANCE':
        return <Badge className="bg-slate-500/10 text-slate-500 border-slate-500/30">Manutenção</Badge>;
      default:
        return <Badge className="bg-slate-500/10 text-slate-500 border-slate-500/30">{status}</Badge>;
    }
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
        <div className="text-red-500">{error}</div>
      </div>
    );
  }

  const activeCount = agents.filter(a => a.status === 'ACTIVE').length;
  const totalExecutions = agents.reduce((acc, a) => acc + a.executionsCount, 0);
  const avgExecutions = agents.length > 0 ? Math.round(totalExecutions / agents.length) : 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Agentes de QA</h1>
          <p className="text-slate-400">
            Gerencie e monitore seus agentes inteligentes
          </p>
        </div>
        <Button className="bg-indigo-600 hover:bg-indigo-700">
          <Bot className="w-4 h-4 mr-2" />
          Novo Agente
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="bg-slate-900/50 border-slate-800">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-400 mb-1">Total de Agentes</p>
                <p className="text-2xl font-bold text-white">{agents.length}</p>
              </div>
              <Bot className="w-8 h-8 text-indigo-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-slate-900/50 border-slate-800">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-400 mb-1">Ativos</p>
                <p className="text-2xl font-bold text-green-500">{activeCount}</p>
              </div>
              <CheckCircle2 className="w-8 h-8 text-green-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-slate-900/50 border-slate-800">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-400 mb-1">Total Execuções</p>
                <p className="text-2xl font-bold text-blue-500">{totalExecutions}</p>
              </div>
              <TrendingUp className="w-8 h-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-slate-900/50 border-slate-800">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-400 mb-1">Média por Agente</p>
                <p className="text-2xl font-bold text-white">{avgExecutions}</p>
              </div>
              <AlertCircle className="w-8 h-8 text-orange-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Agents Grid */}
      {agents.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {agents.map((agent) => (
            <Card key={agent.id} className="bg-slate-900/50 border-slate-800 hover:border-slate-700 transition-colors">
              <CardHeader>
                <div className="flex items-start justify-between mb-2">
                  <div className={`${agentColors[agent.type] || 'bg-slate-500'} p-3 rounded-lg`}>
                    <Bot className="w-5 h-5 text-white" />
                  </div>
                  {getStatusBadge(agent.status)}
                </div>
                <CardTitle className="text-white">{agent.name}</CardTitle>
                <CardDescription className="text-slate-400">
                  {agent.description || agentTypeNames[agent.type] || agent.type}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {/* Metrics */}
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-slate-400">Tipo</span>
                    <Badge variant="outline" className="text-xs">
                      {agentTypeNames[agent.type] || agent.type}
                    </Badge>
                  </div>
                  <div className="flex gap-2">
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="flex-1"
                      onClick={() => handleExecuteAgent(agent)}
                    >
                      <Play className="w-4 h-4 mr-1" />
                      Executar
                    </Button>
                    <Button variant="outline" size="sm" className="flex-1">
                      <Settings className="w-4 h-4 mr-1" />
                      Config
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="bg-slate-900/50 border-slate-800">
          <CardContent className="p-12 text-center">
            <Bot className="w-16 h-16 text-slate-600 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-white mb-2">
              Nenhum agente configurado
            </h3>
            <p className="text-slate-400 mb-6">
              Crie seu primeiro agente de QA para começar a automatizar seus testes
            </p>
            <Button 
              className="bg-indigo-600 hover:bg-indigo-700"
              onClick={() => setIsCreateModalOpen(true)}
            >
              <Bot className="w-4 h-4 mr-2" />
              Criar Primeiro Agente
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Execute Agent Modal */}
      {selectedAgent && (
        <ExecuteAgentModal
          isOpen={isExecuteModalOpen}
          onClose={() => setIsExecuteModalOpen(false)}
          agent={selectedAgent}
          onSuccess={handleExecuteSuccess}
        />
      )}

      {/* Create Agent Modal */}
      <CreateAgentModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onSuccess={() => {
          fetchAgents(); // Refresh agents list
        }}
      />
    </div>
  );
}
