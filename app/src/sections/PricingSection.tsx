import { useState } from 'react';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { 
  Check, Sparkles, Building2, Rocket,
  Zap, HeadphonesIcon
} from 'lucide-react';
import { mockPricingPlans } from '@/data/mockData';

const iconMap: Record<string, React.ElementType> = {
  Rocket,
  Zap,
  Building2
};

export function PricingSection() {
  const [isYearly, setIsYearly] = useState(false);
  const plans = mockPricingPlans;

  return (
    <section className="py-24 bg-slate-950">
      <div className="max-w-7xl mx-auto px-6">
        {/* Section Header */}
        <div className="text-center mb-16">
          <Badge variant="outline" className="mb-4 border-amber-500/30 text-amber-300">
            Preços Transparentes
          </Badge>
          <h2 className="text-4xl font-bold text-white mb-4">
            Escolha o Plano <span className="text-amber-400">Ideal para Você</span>
          </h2>
          <p className="text-lg text-slate-400 max-w-2xl mx-auto mb-8">
            Comece gratuitamente e escale conforme suas necessidades. 
            Todos os planos incluem acesso aos agentes essenciais.
          </p>

          {/* Billing Toggle */}
          <div className="flex items-center justify-center gap-4">
            <span className={`text-sm ${!isYearly ? 'text-white' : 'text-slate-400'}`}>Mensal</span>
            <Switch 
              checked={isYearly} 
              onCheckedChange={setIsYearly}
              className="data-[state=checked]:bg-indigo-600"
            />
            <span className={`text-sm ${isYearly ? 'text-white' : 'text-slate-400'}`}>
              Anual
              <Badge variant="secondary" className="ml-2 bg-emerald-500/20 text-emerald-400">
                Economize 20%
              </Badge>
            </span>
          </div>
        </div>

        {/* Pricing Cards */}
        <div className="grid md:grid-cols-3 gap-8">
          {plans.map((plan) => {
            const Icon = iconMap[plan.id === 'plan-starter' ? 'Rocket' : plan.id === 'plan-professional' ? 'Zap' : 'Building2'];
            const price = isYearly ? Math.round(plan.price * 0.8) : plan.price;
            
            return (
              <Card 
                key={plan.id} 
                className={`relative border-slate-700 bg-slate-800/50 ${
                  plan.popular 
                    ? 'border-indigo-500/50 shadow-lg shadow-indigo-500/10 scale-105' 
                    : ''
                }`}
              >
                {plan.popular && (
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                    <Badge className="bg-gradient-to-r from-indigo-600 to-violet-600 text-white">
                      <Sparkles className="w-3 h-3 mr-1" />
                      Mais Popular
                    </Badge>
                  </div>
                )}

                <CardHeader className="pb-4">
                  <div className="flex items-center gap-3 mb-4">
                    <div className={`p-2 rounded-lg ${
                      plan.popular ? 'bg-indigo-500/20' : 'bg-slate-700/50'
                    }`}>
                      <Icon className={`w-5 h-5 ${
                        plan.popular ? 'text-indigo-400' : 'text-slate-400'
                      }`} />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-white">{plan.name}</h3>
                      <p className="text-xs text-slate-400">{plan.description}</p>
                    </div>
                  </div>
                  
                  <div className="flex items-baseline gap-2">
                    <span className="text-4xl font-bold text-white">
                      ${price}
                    </span>
                    <span className="text-slate-400">/mês</span>
                  </div>
                  {isYearly && (
                    <p className="text-xs text-emerald-400">
                      ${price * 12} cobrados anualmente
                    </p>
                  )}
                </CardHeader>

                <CardContent className="space-y-6">
                  {/* Limits */}
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400">Agentes</span>
                      <span className="text-white">
                        {plan.limits.agents === -1 ? 'Ilimitados' : plan.limits.agents}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400">Workflows</span>
                      <span className="text-white">
                        {plan.limits.workflows === -1 ? 'Ilimitados' : plan.limits.workflows}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400">Execuções/mês</span>
                      <span className="text-white">{plan.limits.executions.toLocaleString()}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400">Membros</span>
                      <span className="text-white">
                        {plan.limits.teamMembers === -1 ? 'Ilimitados' : plan.limits.teamMembers}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400">Armazenamento</span>
                      <span className="text-white">{plan.limits.storage} GB</span>
                    </div>
                  </div>

                  {/* Features */}
                  <div className="space-y-3">
                    <p className="text-xs font-semibold text-slate-400 uppercase">Recursos incluídos</p>
                    {plan.features.map((feature, i) => (
                      <div key={i} className="flex items-start gap-2">
                        <Check className={`w-4 h-4 mt-0.5 ${
                          plan.popular ? 'text-indigo-400' : 'text-emerald-400'
                        }`} />
                        <span className="text-sm text-slate-300">{feature}</span>
                      </div>
                    ))}
                  </div>

                  {/* CTA */}
                  <Button 
                    className={`w-full ${
                      plan.popular 
                        ? 'bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500' 
                        : 'bg-slate-700 hover:bg-slate-600'
                    }`}
                  >
                    {plan.id === 'plan-starter' ? 'Começar Gratuitamente' : 'Escolher Plano'}
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Enterprise CTA */}
        <div className="mt-16 text-center">
          <Card className="border-slate-700 bg-gradient-to-r from-slate-800/50 to-slate-900/50">
            <CardContent className="p-8">
              <div className="flex flex-col md:flex-row items-center justify-between gap-6">
                <div className="text-left">
                  <h3 className="text-xl font-bold text-white mb-2">
                    Precisa de mais poder?
                  </h3>
                  <p className="text-slate-400">
                    Temos planos enterprise com recursos customizados, on-premise e SLA garantido.
                  </p>
                </div>
                <Button variant="outline" className="border-indigo-500 text-indigo-400 hover:bg-indigo-500/10">
                  <HeadphonesIcon className="w-4 h-4 mr-2" />
                  Falar com Vendas
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
}
