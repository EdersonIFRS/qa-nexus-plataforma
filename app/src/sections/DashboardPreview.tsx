import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  Activity, Users, Clock, 
  CheckCircle, AlertCircle, XCircle, BarChart3,
  ArrowUpRight, ArrowDownRight, Bot
} from 'lucide-react';
import { platformStats, mockTeam, mockAgents } from '@/data/mockData';

function MetricCard({ 
  title, 
  value, 
  change, 
  changeType, 
  icon: Icon,
  subtitle
}: { 
  title: string; 
  value: string; 
  change: string; 
  changeType: 'positive' | 'negative' | 'neutral';
  icon: React.ElementType;
  subtitle?: string;
}) {
  return (
    <Card className="border-slate-700 bg-slate-800/50">
      <CardContent className="p-6">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm text-slate-400 mb-1">{title}</p>
            <h3 className="text-2xl font-bold text-white">{value}</h3>
            {subtitle && <p className="text-xs text-slate-500 mt-1">{subtitle}</p>}
          </div>
          <div className="p-2 rounded-lg bg-slate-700/50">
            <Icon className="w-5 h-5 text-slate-400" />
          </div>
        </div>
        <div className="flex items-center gap-2 mt-4">
          {changeType === 'positive' ? (
            <ArrowUpRight className="w-4 h-4 text-emerald-400" />
          ) : changeType === 'negative' ? (
            <ArrowDownRight className="w-4 h-4 text-red-400" />
          ) : null}
          <span className={`text-sm ${
            changeType === 'positive' ? 'text-emerald-400' : 
            changeType === 'negative' ? 'text-red-400' : 'text-slate-400'
          }`}>
            {change}
          </span>
        </div>
      </CardContent>
    </Card>
  );
}

function ExecutionChart() {
  const data = [
    { day: 'Seg', executions: 450, success: 430 },
    { day: 'Ter', executions: 520, success: 500 },
    { day: 'Qua', executions: 480, success: 465 },
    { day: 'Qui', executions: 600, success: 580 },
    { day: 'Sex', executions: 550, success: 535 },
    { day: 'Sáb', executions: 200, success: 195 },
    { day: 'Dom', executions: 180, success: 175 },
  ];

  const maxValue = Math.max(...data.map(d => d.executions));

  return (
    <div className="space-y-3">
      {data.map((item, index) => (
        <div key={index} className="flex items-center gap-4">
          <span className="text-xs text-slate-400 w-8">{item.day}</span>
          <div className="flex-1 h-8 bg-slate-700/30 rounded-lg overflow-hidden relative">
            <div 
              className="absolute left-0 top-0 h-full bg-indigo-500/30 rounded-lg transition-all duration-500"
              style={{ width: `${(item.executions / maxValue) * 100}%` }}
            />
            <div 
              className="absolute left-0 top-0 h-full bg-emerald-500/50 rounded-lg transition-all duration-500"
              style={{ width: `${(item.success / maxValue) * 100}%` }}
            />
          </div>
          <span className="text-xs text-slate-400 w-12 text-right">{item.executions}</span>
        </div>
      ))}
      <div className="flex items-center justify-end gap-4 text-xs mt-2">
        <span className="flex items-center gap-1">
          <div className="w-3 h-3 bg-indigo-500/30 rounded" />
          Total
        </span>
        <span className="flex items-center gap-1">
          <div className="w-3 h-3 bg-emerald-500/50 rounded" />
          Sucesso
        </span>
      </div>
    </div>
  );
}

function AgentStatusList() {
  return (
    <div className="space-y-3">
      {mockAgents.slice(0, 5).map((agent) => (
        <div key={agent.id} className="flex items-center justify-between p-3 rounded-lg bg-slate-800/30 border border-slate-700/50">
          <div className="flex items-center gap-3">
            <div className={`w-2 h-2 rounded-full ${
              agent.status === 'active' ? 'bg-emerald-500' :
              agent.status === 'busy' ? 'bg-blue-500 animate-pulse' :
              agent.status === 'error' ? 'bg-red-500' :
              'bg-amber-500'
            }`} />
            <span className="text-sm text-slate-300">{agent.name}</span>
          </div>
          <div className="flex items-center gap-4 text-xs">
            <span className="text-slate-500">{agent.metrics.totalExecutions.toLocaleString()}</span>
            <span className="text-emerald-400">{agent.metrics.successRate}%</span>
          </div>
        </div>
      ))}
    </div>
  );
}

function RecentActivity() {
  const activities = [
    { id: 1, type: 'success', message: 'Workflow "Pipeline de PR" concluído', time: '2 min atrás', agent: 'CodeReview Pro' },
    { id: 2, type: 'warning', message: 'Security scan encontrou 2 vulnerabilidades', time: '15 min atrás', agent: 'SecurityGuard AI' },
    { id: 3, type: 'success', message: 'Testes unitários gerados com sucesso', time: '1 hora atrás', agent: 'TestGenius' },
    { id: 4, type: 'error', message: 'Teste E2E falhou em checkout', time: '2 horas atrás', agent: 'E2E Navigator' },
    { id: 5, type: 'success', message: 'Análise de acessibilidade concluída', time: '3 horas atrás', agent: 'A11yChecker' },
  ];

  return (
    <div className="space-y-3">
      {activities.map((activity) => (
        <div key={activity.id} className="flex items-start gap-3 p-3 rounded-lg bg-slate-800/30 border border-slate-700/50">
          {activity.type === 'success' ? (
            <CheckCircle className="w-4 h-4 text-emerald-400 mt-0.5" />
          ) : activity.type === 'warning' ? (
            <AlertCircle className="w-4 h-4 text-amber-400 mt-0.5" />
          ) : (
            <XCircle className="w-4 h-4 text-red-400 mt-0.5" />
          )}
          <div className="flex-1 min-w-0">
            <p className="text-sm text-slate-300 truncate">{activity.message}</p>
            <div className="flex items-center gap-2 mt-1">
              <Badge variant="secondary" className="text-xs bg-slate-700 text-slate-400">
                {activity.agent}
              </Badge>
              <span className="text-xs text-slate-500">{activity.time}</span>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export function DashboardPreview() {
  return (
    <section className="py-24 bg-slate-900">
      <div className="max-w-7xl mx-auto px-6">
        {/* Section Header */}
        <div className="text-center mb-16">
          <Badge variant="outline" className="mb-4 border-blue-500/30 text-blue-300">
            Dashboard em Tempo Real
          </Badge>
          <h2 className="text-4xl font-bold text-white mb-4">
            Visibilidade Completa da sua <span className="text-blue-400">Qualidade</span>
          </h2>
          <p className="text-lg text-slate-400 max-w-2xl mx-auto">
            Acompanhe métricas, execuções e status de todos os agentes em um 
            dashboard centralizado com insights acionáveis.
          </p>
        </div>

        {/* Metrics Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <MetricCard 
            title="Total de Execuções"
            value={platformStats.totalExecutions.toLocaleString()}
            change="+23.5% este mês"
            changeType="positive"
            icon={Activity}
            subtitle="Últimos 30 dias"
          />
          <MetricCard 
            title="Taxa de Sucesso"
            value={`${platformStats.successRate}%`}
            change="+2.1% este mês"
            changeType="positive"
            icon={CheckCircle}
            subtitle="Média de todas as execuções"
          />
          <MetricCard 
            title="Tempo Economizado"
            value={`${platformStats.timeSaved.toLocaleString()}h`}
            change="+18% este mês"
            changeType="positive"
            icon={Clock}
            subtitle="vs. QA manual"
          />
          <MetricCard 
            title="Agentes Ativos"
            value={`${platformStats.activeAgents}/${platformStats.totalAgents}`}
            change="100% uptime"
            changeType="positive"
            icon={Bot}
            subtitle="Todos operacionais"
          />
        </div>

        {/* Dashboard Grid */}
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Execution Chart */}
          <Card className="lg:col-span-2 border-slate-700 bg-slate-800/50">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-white flex items-center gap-2">
                  <BarChart3 className="w-5 h-5 text-indigo-400" />
                  Execuções por Dia
                </CardTitle>
                <Badge variant="outline" className="border-slate-600 text-slate-400">
                  Últimos 7 dias
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <ExecutionChart />
            </CardContent>
          </Card>

          {/* Team Usage */}
          <Card className="border-slate-700 bg-slate-800/50">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <Users className="w-5 h-5 text-violet-400" />
                Uso da Equipe
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <div className="flex items-center justify-between text-sm mb-2">
                  <span className="text-slate-400">Execuções</span>
                  <span className="text-white">{mockTeam.usage.totalExecutions.toLocaleString()}</span>
                </div>
                <Progress value={75} className="h-2 bg-slate-700" />
              </div>
              <div>
                <div className="flex items-center justify-between text-sm mb-2">
                  <span className="text-slate-400">Agentes Utilizados</span>
                  <span className="text-white">{mockTeam.usage.agentsUsed}/10</span>
                </div>
                <Progress value={80} className="h-2 bg-slate-700" />
              </div>
              <div>
                <div className="flex items-center justify-between text-sm mb-2">
                  <span className="text-slate-400">Workflows</span>
                  <span className="text-white">{mockTeam.usage.workflowsRun}</span>
                </div>
                <Progress value={60} className="h-2 bg-slate-700" />
              </div>
              <div className="pt-4 border-t border-slate-700">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-400">ROI Estimado</span>
                  <span className="text-emerald-400 font-semibold">${mockTeam.usage.costEstimate.toLocaleString()}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Agent Status */}
          <Card className="border-slate-700 bg-slate-800/50">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <Bot className="w-5 h-5 text-emerald-400" />
                Status dos Agentes
              </CardTitle>
            </CardHeader>
            <CardContent>
              <AgentStatusList />
            </CardContent>
          </Card>

          {/* Recent Activity */}
          <Card className="lg:col-span-2 border-slate-700 bg-slate-800/50">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-white flex items-center gap-2">
                  <Activity className="w-5 h-5 text-amber-400" />
                  Atividade Recente
                </CardTitle>
                <Badge variant="outline" className="border-slate-600 text-slate-400">
                  Ao vivo
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <RecentActivity />
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
}
