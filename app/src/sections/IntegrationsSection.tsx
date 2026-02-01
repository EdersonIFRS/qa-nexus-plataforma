import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  Github, Gitlab, Slack, Trello, Figma, 
  Chrome, Database, Cloud, Lock, FileCode,
  Layout, MessageSquare, Calendar, Mail
} from 'lucide-react';

const integrations = [
  {
    category: 'Controle de Versão',
    items: [
      { name: 'GitHub', icon: Github, description: 'Pull requests, actions e webhooks' },
      { name: 'GitLab', icon: Gitlab, description: 'Merge requests e CI/CD' },
      { name: 'Bitbucket', icon: Database, description: 'Pull requests e pipelines' },
      { name: 'Azure DevOps', icon: Cloud, description: 'Repos e pipelines' },
    ]
  },
  {
    category: 'Comunicação',
    items: [
      { name: 'Slack', icon: Slack, description: 'Notificações e alertas' },
      { name: 'Discord', icon: MessageSquare, description: 'Notificações em canais' },
      { name: 'Microsoft Teams', icon: Layout, description: 'Alertas e relatórios' },
      { name: 'Email', icon: Mail, description: 'Relatórios diários' },
    ]
  },
  {
    category: 'Gestão de Projetos',
    items: [
      { name: 'Jira', icon: Layout, description: 'Criação e vinculação de issues' },
      { name: 'Linear', icon: Calendar, description: 'Integração com ciclos' },
      { name: 'Trello', icon: Trello, description: 'Cards automáticos' },
      { name: 'Asana', icon: Layout, description: 'Tarefas e projetos' },
    ]
  },
  {
    category: 'Ferramentas de Desenvolvimento',
    items: [
      { name: 'VS Code', icon: FileCode, description: 'Extensão para IDE' },
      { name: 'Figma', icon: Figma, description: 'Design review' },
      { name: 'Snyk', icon: Lock, description: 'Security scanning' },
      { name: 'SonarQube', icon: Database, description: 'Code quality' },
    ]
  },
  {
    category: 'Testes & Performance',
    items: [
      { name: 'Cypress', icon: Chrome, description: 'E2E testing' },
      { name: 'Playwright', icon: Chrome, description: 'Browser automation' },
      { name: 'k6', icon: Cloud, description: 'Load testing' },
      { name: 'Jest', icon: FileCode, description: 'Unit testing' },
    ]
  },
  {
    category: 'Cloud & Infra',
    items: [
      { name: 'AWS', icon: Cloud, description: 'CodePipeline e CloudWatch' },
      { name: 'Google Cloud', icon: Cloud, description: 'Cloud Build' },
      { name: 'Azure', icon: Cloud, description: 'DevOps e Monitoramento' },
      { name: 'Vercel', icon: Cloud, description: 'Deploy previews' },
    ]
  }
];

export function IntegrationsSection() {
  return (
    <section className="py-24 bg-gradient-to-b from-slate-900 to-slate-950">
      <div className="max-w-7xl mx-auto px-6">
        {/* Section Header */}
        <div className="text-center mb-16">
          <Badge variant="outline" className="mb-4 border-cyan-500/30 text-cyan-300">
            Integrações Poderosas
          </Badge>
          <h2 className="text-4xl font-bold text-white mb-4">
            Conecte com suas <span className="text-cyan-400">Ferramentas Favoritas</span>
          </h2>
          <p className="text-lg text-slate-400 max-w-2xl mx-auto">
            QA Nexus se integra perfeitamente com mais de 50 ferramentas do seu 
            stack de desenvolvimento. Configure uma vez, execute em todos.
          </p>
        </div>

        {/* Integrations Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {integrations.map((category, index) => (
            <Card key={index} className="border-slate-700 bg-slate-800/50">
              <CardContent className="p-6">
                <h3 className="text-sm font-semibold text-slate-400 uppercase mb-4">
                  {category.category}
                </h3>
                <div className="space-y-4">
                  {category.items.map((item, i) => {
                    const Icon = item.icon;
                    return (
                      <div 
                        key={i} 
                        className="flex items-center gap-3 p-3 rounded-lg bg-slate-700/30 hover:bg-slate-700/50 transition-colors cursor-pointer group"
                      >
                        <div className="p-2 rounded-lg bg-slate-600/50 group-hover:bg-cyan-500/20 transition-colors">
                          <Icon className="w-4 h-4 text-slate-400 group-hover:text-cyan-400 transition-colors" />
                        </div>
                        <div>
                          <p className="text-sm font-medium text-white">{item.name}</p>
                          <p className="text-xs text-slate-500">{item.description}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Custom Integration CTA */}
        <div className="mt-16 text-center">
          <p className="text-slate-400 mb-4">
            Não encontrou sua ferramenta?
          </p>
          <Badge variant="outline" className="border-slate-600 text-slate-400">
            API REST + Webhooks disponíveis para integrações customizadas
          </Badge>
        </div>
      </div>
    </section>
  );
}
