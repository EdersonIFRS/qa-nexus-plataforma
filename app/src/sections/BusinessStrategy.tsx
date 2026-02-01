import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  Users, Target, DollarSign, 
  Shield, Zap, Globe, Award, BarChart3,
  ArrowRight, CheckCircle, Lightbulb
} from 'lucide-react';

const valuePropositions = [
  {
    icon: Zap,
    title: 'Velocidade de Mercado',
    description: 'Reduza o tempo de release em 60% com QA paralelo e contínuo. Deploys diários ao invés de semanais.',
    metric: '60%',
    metricLabel: 'mais rápido'
  },
  {
    icon: DollarSign,
    title: 'Redução de Custos',
    description: 'Economize até 70% nos custos de QA manual. Um agente custa 10x menos que um QA sênior.',
    metric: '70%',
    metricLabel: 'economia'
  },
  {
    icon: Shield,
    title: 'Qualidade Garantida',
    description: '96.5% de taxa de sucesso na detecção de issues antes da produção. Zero regressões críticas.',
    metric: '96.5%',
    metricLabel: 'precisão'
  },
  {
    icon: Users,
    title: 'Escalabilidade',
    description: 'Escale seu QA infinitamente sem contratar. Execute milhares de testes simultaneamente.',
    metric: '∞',
    metricLabel: 'escalável'
  }
];

const businessModel = [
  {
    phase: 'Fase 1: Aquisição',
    title: 'Freemium & PLG',
    description: 'Comece gratuito, converta quando valor for percebido. Time-to-value < 5 minutos.',
    tactics: ['Trial de 14 dias sem cartão', 'Onboarding guiado', 'Templates prontos', 'Comunidade ativa']
  },
  {
    phase: 'Fase 2: Expansão',
    title: 'Land & Expand',
    description: 'Comece com um time, expanda para toda a empresa. Cresça com o sucesso do cliente.',
    tactics: ['Usage-based pricing', 'Add-ons especializados', 'Multi-team discounts', 'Enterprise features']
  },
  {
    phase: 'Fase 3: Retenção',
    title: 'Stickiness & ROI',
    description: 'Torne-se indispensável mostrando ROI contínuo. Dados que justificam o investimento.',
    tactics: ['Dashboard de ROI', 'Relatórios de economia', 'Sucesso do cliente dedicado', 'SLA garantido']
  }
];

const competitiveAdvantages = [
  {
    title: 'Multi-Agente Único',
    description: 'Única plataforma com 10+ agentes especializados trabalhando em conjunto'
  },
  {
    title: 'IA Nativa',
    description: 'Agentes alimentados por LLMs que aprendem e melhoram com seu código'
  },
  {
    title: 'Zero Config',
    description: 'Funciona em minutos sem configuração complexa. Setup automático inteligente'
  },
  {
    title: 'Preço Justo',
    description: 'Pague pelo uso, não por assento. Escalável para qualquer tamanho de equipe'
  },
  {
    title: 'Open Ecosystem',
    description: 'API aberta e webhooks para integrar com qualquer ferramenta do seu stack'
  },
  {
    title: 'Compliance Built-in',
    description: 'LGPD, GDPR, SOX prontos. Auditorias automáticas e relatórios de conformidade'
  }
];

const revenueStreams = [
  {
    title: 'SaaS Subscriptions',
    description: 'Planos mensais/anuais com tiers por uso e funcionalidades',
    percentage: '60%',
    color: 'bg-indigo-500'
  },
  {
    title: 'Usage Overages',
    description: 'Cobrança por execuções extras além do limite do plano',
    percentage: '20%',
    color: 'bg-violet-500'
  },
  {
    title: 'Enterprise & Custom',
    description: 'On-premise, custom agents, treinamento e suporte dedicado',
    percentage: '15%',
    color: 'bg-emerald-500'
  },
  {
    title: 'Marketplace',
    description: 'Agentes de terceiros, templates premium e integrações',
    percentage: '5%',
    color: 'bg-amber-500'
  }
];

export function BusinessStrategy() {
  return (
    <section className="py-24 bg-slate-950">
      <div className="max-w-7xl mx-auto px-6">
        {/* Section Header */}
        <div className="text-center mb-16">
          <Badge variant="outline" className="mb-4 border-rose-500/30 text-rose-300">
            Visão Estratégica
          </Badge>
          <h2 className="text-4xl font-bold text-white mb-4">
            Por que <span className="text-rose-400">QA Nexus</span> é Inevitável
          </h2>
          <p className="text-lg text-slate-400 max-w-3xl mx-auto">
            Como CEO, vejo QA Nexus não apenas como uma ferramenta, mas como uma 
            transformação fundamental em como software é construído. Aqui está nossa 
            estratégia para dominar o mercado de QA.
          </p>
        </div>

        {/* Value Propositions */}
        <div className="mb-20">
          <h3 className="text-2xl font-bold text-white mb-8 text-center">
            Proposta de Valor Inquestionável
          </h3>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {valuePropositions.map((vp, index) => {
              const Icon = vp.icon;
              return (
                <Card key={index} className="border-slate-700 bg-slate-800/50 hover:border-rose-500/50 transition-colors">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div className="p-2 rounded-lg bg-rose-500/20">
                        <Icon className="w-5 h-5 text-rose-400" />
                      </div>
                      <div className="text-right">
                        <div className="text-2xl font-bold text-rose-400">{vp.metric}</div>
                        <div className="text-xs text-slate-400">{vp.metricLabel}</div>
                      </div>
                    </div>
                    <h4 className="font-semibold text-white mb-2">{vp.title}</h4>
                    <p className="text-sm text-slate-400">{vp.description}</p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>

        {/* Business Model */}
        <div className="mb-20">
          <h3 className="text-2xl font-bold text-white mb-8 text-center">
            Modelo de Crescimento
          </h3>
          <div className="grid md:grid-cols-3 gap-8">
            {businessModel.map((phase, index) => (
              <Card key={index} className="border-slate-700 bg-slate-800/50 relative">
                {index < 2 && (
                  <div className="hidden md:block absolute top-1/2 -right-4 transform -translate-y-1/2 z-10">
                    <ArrowRight className="w-8 h-8 text-slate-600" />
                  </div>
                )}
                <CardContent className="p-6">
                  <Badge variant="secondary" className="mb-4 bg-slate-700 text-slate-300">
                    {phase.phase}
                  </Badge>
                  <h4 className="text-xl font-bold text-white mb-2">{phase.title}</h4>
                  <p className="text-sm text-slate-400 mb-4">{phase.description}</p>
                  <div className="space-y-2">
                    {phase.tactics.map((tactic, i) => (
                      <div key={i} className="flex items-center gap-2 text-sm text-slate-300">
                        <CheckCircle className="w-4 h-4 text-emerald-400" />
                        {tactic}
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Competitive Advantages */}
        <div className="mb-20">
          <h3 className="text-2xl font-bold text-white mb-8 text-center">
            Vantagens Competitivas
          </h3>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {competitiveAdvantages.map((advantage, index) => (
              <div 
                key={index} 
                className="flex items-start gap-4 p-4 rounded-lg bg-slate-800/30 border border-slate-700/50 hover:border-indigo-500/50 transition-colors"
              >
                <div className="p-2 rounded-lg bg-indigo-500/20 flex-shrink-0">
                  <Award className="w-4 h-4 text-indigo-400" />
                </div>
                <div>
                  <h4 className="font-semibold text-white mb-1">{advantage.title}</h4>
                  <p className="text-sm text-slate-400">{advantage.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Revenue Model */}
        <div>
          <h3 className="text-2xl font-bold text-white mb-8 text-center">
            Modelo de Receita
          </h3>
          <div className="grid lg:grid-cols-2 gap-8 items-center">
            <div className="space-y-4">
              {revenueStreams.map((stream, index) => (
                <div key={index} className="flex items-center gap-4">
                  <div className="w-16 text-right">
                    <span className="text-lg font-bold text-white">{stream.percentage}</span>
                  </div>
                  <div className="flex-1">
                    <div className="h-8 bg-slate-700/50 rounded-lg overflow-hidden">
                      <div 
                        className={`h-full ${stream.color} rounded-lg flex items-center px-3`}
                        style={{ width: `${parseInt(stream.percentage) * 3}%` }}
                      >
                        <span className="text-sm font-medium text-white whitespace-nowrap">
                          {stream.title}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <Card className="border-slate-700 bg-slate-800/50">
              <CardContent className="p-6">
                <div className="flex items-center gap-3 mb-4">
                  <Lightbulb className="w-6 h-6 text-amber-400" />
                  <h4 className="text-lg font-bold text-white">Visão de Longo Prazo</h4>
                </div>
                <p className="text-slate-400 mb-4">
                  Em 5 anos, QA Nexus será a plataforma padrão de qualidade de software, 
                  assim como GitHub é para versionamento e AWS é para infraestrutura.
                </p>
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-sm text-slate-300">
                    <Target className="w-4 h-4 text-emerald-400" />
                    Meta: 100K+ desenvolvedores ativos
                  </div>
                  <div className="flex items-center gap-2 text-sm text-slate-300">
                    <Globe className="w-4 h-4 text-emerald-400" />
                    Expansão global: Americas, EMEA, APAC
                  </div>
                  <div className="flex items-center gap-2 text-sm text-slate-300">
                    <BarChart3 className="w-4 h-4 text-emerald-400" />
                    ARR target: $50M+ em 5 anos
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </section>
  );
}
