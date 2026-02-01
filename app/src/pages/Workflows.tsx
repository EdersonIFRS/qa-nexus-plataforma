import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { GitBranch, Play, Edit, Trash2, Copy, CheckCircle2 } from 'lucide-react';

interface Workflow {
  id: string;
  name: string;
  description: string;
  status: 'active' | 'inactive';
  trigger: string;
  agents: string[];
  executions: number;
  successRate: number;
  lastRun: string;
}

export function Workflows() {
  const [workflows] = useState<Workflow[]>([
    {
      id: '1',
      name: 'Pull Request Analysis',
      description: 'Análise completa de PRs com code review e security scan',
      status: 'active',
      trigger: 'Pull Request',
      agents: ['CodeReview Pro', 'SecurityGuard AI', 'A11yChecker'],
      executions: 342,
      successRate: 98.2,
      lastRun: '2 min atrás'
    },
    {
      id: '2',
      name: 'Deploy Validation',
      description: 'Validação completa antes do deploy em produção',
      status: 'active',
      trigger: 'Push to Main',
      agents: ['PerformanceMaster', 'SecurityGuard AI', 'IntegrationFlow'],
      executions: 156,
      successRate: 96.8,
      lastRun: '1 hora atrás'
    },
    {
      id: '3',
      name: 'Nightly Full Scan',
      description: 'Scan completo de qualidade executado todas as noites',
      status: 'active',
      trigger: 'Agendado (Daily)',
      agents: ['CodeReview Pro', 'TestGenius', 'DocValidator', 'A11yChecker'],
      executions: 89,
      successRate: 94.4,
      lastRun: '8 horas atrás'
    },
    {
      id: '4',
      name: 'Feature Branch QA',
      description: 'QA rápido para branches de features',
      status: 'inactive',
      trigger: 'Push to Feature/*',
      agents: ['CodeReview Pro', 'TestGenius'],
      executions: 567,
      successRate: 97.1,
      lastRun: '3 dias atrás'
    }
  ]);

  const getStatusBadge = (status: Workflow['status']) => {
    return status === 'active' ? (
      <Badge className="bg-green-500/10 text-green-500 border-green-500/30">Ativo</Badge>
    ) : (
      <Badge className="bg-slate-500/10 text-slate-500 border-slate-500/30">Inativo</Badge>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Workflows</h1>
          <p className="text-slate-400">
            Crie e gerencie pipelines de QA automatizados
          </p>
        </div>
        <Button className="bg-indigo-600 hover:bg-indigo-700">
          <GitBranch className="w-4 h-4 mr-2" />
          Novo Workflow
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="bg-slate-900/50 border-slate-800">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-400 mb-1">Total</p>
                <p className="text-2xl font-bold text-white">{workflows.length}</p>
              </div>
              <GitBranch className="w-8 h-8 text-indigo-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-slate-900/50 border-slate-800">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-400 mb-1">Ativos</p>
                <p className="text-2xl font-bold text-green-500">
                  {workflows.filter(w => w.status === 'active').length}
                </p>
              </div>
              <CheckCircle2 className="w-8 h-8 text-green-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-slate-900/50 border-slate-800">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-400 mb-1">Execuções Hoje</p>
                <p className="text-2xl font-bold text-white">
                  {workflows.reduce((acc, w) => acc + Math.floor(w.executions / 30), 0)}
                </p>
              </div>
              <Play className="w-8 h-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-slate-900/50 border-slate-800">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-400 mb-1">Taxa de Sucesso</p>
                <p className="text-2xl font-bold text-white">
                  {(workflows.reduce((acc, w) => acc + w.successRate, 0) / workflows.length).toFixed(1)}%
                </p>
              </div>
              <CheckCircle2 className="w-8 h-8 text-green-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Workflows List */}
      <div className="space-y-4">
        {workflows.map((workflow) => (
          <Card key={workflow.id} className="bg-slate-900/50 border-slate-800 hover:border-slate-700 transition-colors">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <GitBranch className="w-5 h-5 text-indigo-500" />
                    <CardTitle className="text-white">{workflow.name}</CardTitle>
                    {getStatusBadge(workflow.status)}
                  </div>
                  <CardDescription className="text-slate-400">
                    {workflow.description}
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {/* Workflow Info */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                  <div>
                    <p className="text-slate-400 mb-1">Gatilho</p>
                    <p className="text-white font-medium">{workflow.trigger}</p>
                  </div>
                  <div>
                    <p className="text-slate-400 mb-1">Execuções</p>
                    <p className="text-white font-medium">{workflow.executions}</p>
                  </div>
                  <div>
                    <p className="text-slate-400 mb-1">Taxa de Sucesso</p>
                    <p className="text-green-500 font-medium">{workflow.successRate}%</p>
                  </div>
                  <div>
                    <p className="text-slate-400 mb-1">Última Execução</p>
                    <p className="text-white font-medium">{workflow.lastRun}</p>
                  </div>
                </div>

                {/* Agents */}
                <div>
                  <p className="text-slate-400 text-sm mb-2">Agentes ({workflow.agents.length})</p>
                  <div className="flex flex-wrap gap-2">
                    {workflow.agents.map((agent, index) => (
                      <Badge key={index} variant="outline" className="bg-slate-800/50 text-slate-300 border-slate-700">
                        {agent}
                      </Badge>
                    ))}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-2 pt-4 border-t border-slate-800">
                  <Button variant="outline" size="sm">
                    <Play className="w-4 h-4 mr-1" />
                    Executar
                  </Button>
                  <Button variant="outline" size="sm">
                    <Edit className="w-4 h-4 mr-1" />
                    Editar
                  </Button>
                  <Button variant="outline" size="sm">
                    <Copy className="w-4 h-4 mr-1" />
                    Duplicar
                  </Button>
                  <Button variant="outline" size="sm" className="ml-auto text-red-500 hover:text-red-400">
                    <Trash2 className="w-4 h-4 mr-1" />
                    Excluir
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
