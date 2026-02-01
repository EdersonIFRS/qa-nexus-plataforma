import { useState } from 'react';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  Code2, Shield, Zap, Eye, FileCode, Network, 
  Route, FileText, Scale, Brain, ChevronRight, Check,
  Activity, Clock, TrendingUp
} from 'lucide-react';
import { mockAgents } from '@/data/mockData';
import type { Agent } from '@/types/agents';

const iconMap: Record<string, React.ElementType> = {
  Code2, Shield, Zap, Eye, FileCode, Network, Route, FileText, Scale, Brain
};

const statusColors = {
  active: 'bg-emerald-500',
  idle: 'bg-amber-500',
  busy: 'bg-blue-500 animate-pulse',
  error: 'bg-red-500'
};

const statusLabels = {
  active: 'Ativo',
  idle: 'Ocioso',
  busy: 'Executando',
  error: 'Erro'
};

function AgentCard({ agent, isSelected, onClick }: { 
  agent: Agent; 
  isSelected: boolean; 
  onClick: () => void;
}) {
  const Icon = iconMap[agent.icon] || Code2;
  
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
              <Icon className={`w-5 h-5 ${isSelected ? 'text-indigo-400' : 'text-slate-400'}`} />
            </div>
            <div>
              <h3 className="font-semibold text-white text-sm">{agent.name}</h3>
              <div className="flex items-center gap-2 mt-1">
                <div className={`w-2 h-2 rounded-full ${statusColors[agent.status]}`} />
                <span className="text-xs text-slate-400">{statusLabels[agent.status]}</span>
              </div>
            </div>
          </div>
          {isSelected && <Check className="w-5 h-5 text-indigo-400" />}
        </div>
      </CardHeader>
      <CardContent>
        <p className="text-xs text-slate-400 line-clamp-2 mb-3">{agent.description}</p>
        <div className="flex items-center justify-between text-xs">
          <span className="text-slate-500">{agent.metrics.totalExecutions.toLocaleString()} execuções</span>
          <span className="text-emerald-400">{agent.metrics.successRate}% sucesso</span>
        </div>
      </CardContent>
    </Card>
  );
}

function AgentDetails({ agent }: { agent: Agent }) {
  const Icon = iconMap[agent.icon] || Code2;
  
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start gap-4">
        <div className="p-4 rounded-xl bg-gradient-to-br from-indigo-500/20 to-violet-500/20 border border-indigo-500/30">
          <Icon className="w-8 h-8 text-indigo-400" />
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-2">
            <h2 className="text-2xl font-bold text-white">{agent.name}</h2>
            <Badge variant="outline" className="border-indigo-500/30 text-indigo-300">
              {statusLabels[agent.status]}
            </Badge>
          </div>
          <p className="text-slate-400">{agent.description}</p>
        </div>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-4 rounded-lg bg-slate-800/50 border border-slate-700">
          <div className="flex items-center gap-2 text-slate-400 mb-1">
            <Activity className="w-4 h-4" />
            <span className="text-xs">Execuções</span>
          </div>
          <div className="text-xl font-bold text-white">{agent.metrics.totalExecutions.toLocaleString()}</div>
        </div>
        <div className="p-4 rounded-lg bg-slate-800/50 border border-slate-700">
          <div className="flex items-center gap-2 text-slate-400 mb-1">
            <TrendingUp className="w-4 h-4" />
            <span className="text-xs">Taxa de Sucesso</span>
          </div>
          <div className="text-xl font-bold text-emerald-400">{agent.metrics.successRate}%</div>
        </div>
        <div className="p-4 rounded-lg bg-slate-800/50 border border-slate-700">
          <div className="flex items-center gap-2 text-slate-400 mb-1">
            <Clock className="w-4 h-4" />
            <span className="text-xs">Tempo Médio</span>
          </div>
          <div className="text-xl font-bold text-white">{agent.metrics.averageExecutionTime}s</div>
        </div>
        <div className="p-4 rounded-lg bg-slate-800/50 border border-slate-700">
          <div className="flex items-center gap-2 text-slate-400 mb-1">
            <Zap className="w-4 h-4" />
            <span className="text-xs">Tempo Economizado</span>
          </div>
          <div className="text-xl font-bold text-violet-400">{agent.metrics.timeSaved}h</div>
        </div>
      </div>

      {/* Capabilities */}
      <div>
        <h3 className="text-sm font-semibold text-white mb-3">Capabilidades</h3>
        <div className="flex flex-wrap gap-2">
          {agent.capabilities.map((cap, i) => (
            <Badge key={i} variant="secondary" className="bg-slate-700 text-slate-300">
              {cap}
            </Badge>
          ))}
        </div>
      </div>

      {/* Integrations */}
      <div>
        <h3 className="text-sm font-semibold text-white mb-3">Integrações</h3>
        <div className="flex flex-wrap gap-2">
          {agent.config.integrationPoints?.map((integration, i) => (
            <Badge key={i} variant="outline" className="border-slate-600 text-slate-400">
              {integration}
            </Badge>
          ))}
        </div>
      </div>

      {/* Issues Found */}
      <div className="p-4 rounded-lg bg-slate-800/50 border border-slate-700">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-slate-400">Issues Encontrados</span>
          <span className="text-lg font-bold text-white">{agent.metrics.issuesFound.toLocaleString()}</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-sm text-slate-400">Issues Resolvidos</span>
          <span className="text-lg font-bold text-emerald-400">{agent.metrics.issuesResolved.toLocaleString()}</span>
        </div>
        <div className="mt-3 h-2 bg-slate-700 rounded-full overflow-hidden">
          <div 
            className="h-full bg-gradient-to-r from-emerald-500 to-emerald-400 rounded-full"
            style={{ width: `${(agent.metrics.issuesResolved / agent.metrics.issuesFound) * 100}%` }}
          />
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex gap-3">
        <Button className="flex-1 bg-indigo-600 hover:bg-indigo-500">
          Executar Agora
          <ChevronRight className="w-4 h-4 ml-2" />
        </Button>
        <Button variant="outline" className="border-slate-600 text-slate-300 hover:bg-slate-800">
          Configurar
        </Button>
      </div>
    </div>
  );
}

export function AgentsShowcase() {
  const [selectedAgent, setSelectedAgent] = useState<Agent>(mockAgents[0]);

  return (
    <section className="py-24 bg-slate-950">
      <div className="max-w-7xl mx-auto px-6">
        {/* Section Header */}
        <div className="text-center mb-16">
          <Badge variant="outline" className="mb-4 border-violet-500/30 text-violet-300">
            Agentes Inteligentes
          </Badge>
          <h2 className="text-4xl font-bold text-white mb-4">
            Seu Exército de <span className="text-violet-400">QA Automatizado</span>
          </h2>
          <p className="text-lg text-slate-400 max-w-2xl mx-auto">
            Cada agente é especializado em uma área de qualidade. Eles trabalham 
            independentemente ou em conjunto para garantir software de alta qualidade.
          </p>
        </div>

        {/* Agents Grid */}
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Agent List */}
          <div className="lg:col-span-1 space-y-3 max-h-[600px] overflow-y-auto pr-2">
            {mockAgents.map((agent) => (
              <AgentCard 
                key={agent.id} 
                agent={agent} 
                isSelected={selectedAgent.id === agent.id}
                onClick={() => setSelectedAgent(agent)}
              />
            ))}
          </div>

          {/* Agent Details */}
          <div className="lg:col-span-2">
            <Card className="h-full border-slate-700 bg-slate-900/50 backdrop-blur">
              <CardContent className="p-6">
                <AgentDetails agent={selectedAgent} />
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </section>
  );
}
