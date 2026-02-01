import { useState } from 'react';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  GitBranch, Play, CheckCircle, XCircle, AlertCircle, 
  Clock, Zap, Settings, Plus, ArrowRight
} from 'lucide-react';
import { mockWorkflows, mockAgents } from '@/data/mockData';
import type { Workflow } from '@/types/agents';

const statusColors = {
  active: 'bg-emerald-500',
  paused: 'bg-amber-500',
  draft: 'bg-slate-500'
};

const statusLabels = {
  active: 'Ativo',
  paused: 'Pausado',
  draft: 'Rascunho'
};

function WorkflowCard({ workflow, isSelected, onClick }: { 
  workflow: Workflow; 
  isSelected: boolean; 
  onClick: () => void;
}) {
  return (
    <Card 
      className={`cursor-pointer transition-all duration-300 hover:scale-[1.02] ${
        isSelected 
          ? 'border-indigo-500 bg-indigo-500/10 shadow-lg shadow-indigo-500/20' 
          : 'border-slate-700 bg-slate-800/50 hover:border-slate-600'
      }`}
      onClick={onClick}
    >
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-lg ${isSelected ? 'bg-indigo-500/20' : 'bg-slate-700/50'}`}>
              <GitBranch className={`w-5 h-5 ${isSelected ? 'text-indigo-400' : 'text-slate-400'}`} />
            </div>
            <div>
              <h3 className="font-semibold text-white text-sm">{workflow.name}</h3>
              <div className="flex items-center gap-2 mt-1">
                <div className={`w-2 h-2 rounded-full ${statusColors[workflow.status]}`} />
                <span className="text-xs text-slate-400">{statusLabels[workflow.status]}</span>
              </div>
            </div>
          </div>
          {isSelected && <CheckCircle className="w-5 h-5 text-indigo-400" />}
        </div>
      </CardHeader>
      <CardContent>
        <p className="text-xs text-slate-400 line-clamp-2 mb-3">{workflow.description}</p>
        <div className="flex items-center justify-between text-xs">
          <span className="text-slate-500">{workflow.executionCount.toLocaleString()} execuções</span>
          <span className="text-emerald-400">{workflow.successRate}% sucesso</span>
        </div>
      </CardContent>
    </Card>
  );
}

function WorkflowVisualizer({ workflow }: { workflow: Workflow }) {
  const getAgentName = (agentId: string) => {
    const agent = mockAgents.find(a => a.id === agentId);
    return agent?.name || agentId;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <h2 className="text-2xl font-bold text-white">{workflow.name}</h2>
            <Badge variant="outline" className="border-indigo-500/30 text-indigo-300">
              {statusLabels[workflow.status]}
            </Badge>
          </div>
          <p className="text-slate-400">{workflow.description}</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" className="border-slate-600 text-slate-300">
            <Settings className="w-4 h-4 mr-2" />
            Configurar
          </Button>
          <Button size="sm" className="bg-indigo-600 hover:bg-indigo-500">
            <Play className="w-4 h-4 mr-2" />
            Executar
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        <div className="p-4 rounded-lg bg-slate-800/50 border border-slate-700">
          <div className="text-xs text-slate-400 mb-1">Execuções Totais</div>
          <div className="text-2xl font-bold text-white">{workflow.executionCount.toLocaleString()}</div>
        </div>
        <div className="p-4 rounded-lg bg-slate-800/50 border border-slate-700">
          <div className="text-xs text-slate-400 mb-1">Taxa de Sucesso</div>
          <div className="text-2xl font-bold text-emerald-400">{workflow.successRate}%</div>
        </div>
        <div className="p-4 rounded-lg bg-slate-800/50 border border-slate-700">
          <div className="text-xs text-slate-400 mb-1">Estágios</div>
          <div className="text-2xl font-bold text-violet-400">{workflow.stages.length}</div>
        </div>
      </div>

      {/* Pipeline Visualization */}
      <div>
        <h3 className="text-sm font-semibold text-white mb-4">Pipeline de Execução</h3>
        <div className="space-y-4">
          {workflow.stages.map((stage, index) => (
            <div key={stage.id} className="relative">
              {/* Connector */}
              {index < workflow.stages.length - 1 && (
                <div className="absolute left-6 top-12 w-0.5 h-8 bg-slate-700" />
              )}
              
              <div className="flex items-center gap-4 p-4 rounded-lg bg-slate-800/50 border border-slate-700 hover:border-indigo-500/50 transition-colors">
                {/* Stage Number */}
                <div className="w-12 h-12 rounded-full bg-indigo-500/20 flex items-center justify-center flex-shrink-0">
                  <span className="text-indigo-400 font-bold">{stage.order}</span>
                </div>
                
                {/* Stage Info */}
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <h4 className="font-semibold text-white">{stage.name}</h4>
                    <Badge variant="secondary" className="text-xs bg-slate-700 text-slate-300">
                      {getAgentName(stage.agentId)}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-4 text-xs text-slate-400">
                    <span className="flex items-center gap-1">
                      {stage.onFailure === 'stop' && <XCircle className="w-3 h-3 text-red-400" />}
                      {stage.onFailure === 'continue' && <ArrowRight className="w-3 h-3 text-amber-400" />}
                      {stage.onFailure === 'notify' && <AlertCircle className="w-3 h-3 text-blue-400" />}
                      Em falha: {stage.onFailure === 'stop' ? 'Parar' : stage.onFailure === 'continue' ? 'Continuar' : 'Notificar'}
                    </span>
                    {stage.conditions.length > 0 && (
                      <span className="flex items-center gap-1">
                        <CheckCircle className="w-3 h-3 text-emerald-400" />
                        {stage.conditions.length} condição(ões)
                      </span>
                    )}
                  </div>
                </div>
                
                {/* Status Icon */}
                <div className="flex-shrink-0">
                  {index === 0 ? (
                    <Play className="w-5 h-5 text-emerald-400" />
                  ) : index === workflow.stages.length - 1 ? (
                    <CheckCircle className="w-5 h-5 text-indigo-400" />
                  ) : (
                    <ArrowRight className="w-5 h-5 text-slate-500" />
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Triggers */}
      <div>
        <h3 className="text-sm font-semibold text-white mb-3">Gatilhos de Execução</h3>
        <div className="flex flex-wrap gap-2">
          {workflow.triggers.map((trigger, i) => (
            <Badge key={i} variant="outline" className="border-slate-600 text-slate-400">
              <Zap className="w-3 h-3 mr-1" />
              {trigger.type === 'webhook' && 'Webhook'}
              {trigger.type === 'schedule' && `Agendado (${trigger.config.cron})`}
              {trigger.type === 'manual' && 'Manual'}
              {trigger.type === 'git-event' && `Git: ${trigger.config.event}`}
            </Badge>
          ))}
        </div>
      </div>

      {/* Last Runs */}
      <div>
        <h3 className="text-sm font-semibold text-white mb-3">Últimas Execuções</h3>
        <div className="space-y-2">
          {[
            { id: 'run-1', status: 'success', time: '2 minutos atrás', duration: '3m 45s' },
            { id: 'run-2', status: 'success', time: '1 hora atrás', duration: '4m 12s' },
            { id: 'run-3', status: 'failed', time: '3 horas atrás', duration: '2m 30s' },
            { id: 'run-4', status: 'success', time: '5 horas atrás', duration: '3m 58s' },
          ].map((run) => (
            <div key={run.id} className="flex items-center justify-between p-3 rounded-lg bg-slate-800/30 border border-slate-700/50">
              <div className="flex items-center gap-3">
                {run.status === 'success' ? (
                  <CheckCircle className="w-4 h-4 text-emerald-400" />
                ) : (
                  <XCircle className="w-4 h-4 text-red-400" />
                )}
                <span className="text-sm text-slate-300">Execução #{run.id.split('-')[1]}</span>
              </div>
              <div className="flex items-center gap-4 text-xs text-slate-400">
                <span className="flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {run.time}
                </span>
                <span>{run.duration}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function WorkflowsShowcase() {
  const [selectedWorkflow, setSelectedWorkflow] = useState<Workflow>(mockWorkflows[0]);

  return (
    <section className="py-24 bg-gradient-to-b from-slate-950 to-slate-900">
      <div className="max-w-7xl mx-auto px-6">
        {/* Section Header */}
        <div className="text-center mb-16">
          <Badge variant="outline" className="mb-4 border-emerald-500/30 text-emerald-300">
            Workflows Inteligentes
          </Badge>
          <h2 className="text-4xl font-bold text-white mb-4">
            Pipelines que <span className="text-emerald-400">Orquestram Agentes</span>
          </h2>
          <p className="text-lg text-slate-400 max-w-2xl mx-auto">
            Crie workflows personalizados que combinam múltiplos agentes em pipelines 
            de QA automatizados, executados nos gatilhos que você definir.
          </p>
        </div>

        {/* Workflows Interface */}
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Workflow List */}
          <div className="lg:col-span-1">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold text-white">Workflows</h3>
              <Button variant="outline" size="sm" className="border-slate-600 text-slate-300">
                <Plus className="w-4 h-4 mr-1" />
                Novo
              </Button>
            </div>
            <div className="space-y-3">
              {mockWorkflows.map((workflow) => (
                <WorkflowCard 
                  key={workflow.id} 
                  workflow={workflow} 
                  isSelected={selectedWorkflow.id === workflow.id}
                  onClick={() => setSelectedWorkflow(workflow)}
                />
              ))}
            </div>
          </div>

          {/* Workflow Details */}
          <div className="lg:col-span-2">
            <Card className="h-full border-slate-700 bg-slate-900/50 backdrop-blur">
              <CardContent className="p-6">
                <Tabs defaultValue="visualizer" className="w-full">
                  <TabsList className="bg-slate-800 mb-6">
                    <TabsTrigger value="visualizer" className="data-[state=active]:bg-indigo-600">
                      Visualização
                    </TabsTrigger>
                    <TabsTrigger value="config" className="data-[state=active]:bg-indigo-600">
                      Configuração
                    </TabsTrigger>
                    <TabsTrigger value="history" className="data-[state=active]:bg-indigo-600">
                      Histórico
                    </TabsTrigger>
                  </TabsList>
                  
                  <TabsContent value="visualizer">
                    <WorkflowVisualizer workflow={selectedWorkflow} />
                  </TabsContent>
                  
                  <TabsContent value="config">
                    <div className="p-8 text-center text-slate-500">
                      <Settings className="w-12 h-12 mx-auto mb-4 opacity-50" />
                      <p>Configurações avançadas do workflow</p>
                    </div>
                  </TabsContent>
                  
                  <TabsContent value="history">
                    <div className="p-8 text-center text-slate-500">
                      <Clock className="w-12 h-12 mx-auto mb-4 opacity-50" />
                      <p>Histórico completo de execuções</p>
                    </div>
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </section>
  );
}
