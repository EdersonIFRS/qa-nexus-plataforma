import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ArrowRight, Play, Sparkles, Bot, Shield, Zap } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { LoginModal } from '@/components/LoginModal';

export function Hero() {
  const [isHovered, setIsHovered] = useState(false);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const handleStartClick = () => {
    if (isAuthenticated) {
      navigate('/dashboard');
    } else {
      setIsLoginModalOpen(true);
    }
  };

  return (
    <>
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950">
        {/* Animated Background */}
        <div className="absolute inset-0 overflow-hidden">
          {/* Grid Pattern */}
          <div className="absolute inset-0 bg-[linear-gradient(rgba(99,102,241,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(99,102,241,0.03)_1px,transparent_1px)] bg-[size:60px_60px]" />
          
          {/* Floating Orbs */}
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-indigo-500/20 rounded-full blur-3xl animate-pulse" />
          <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-violet-500/15 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-blue-500/10 rounded-full blur-3xl" />
          
          {/* Agent Icons Floating */}
          <div className="absolute top-20 right-20 opacity-20 animate-bounce" style={{ animationDuration: '3s' }}>
            <Bot className="w-16 h-16 text-indigo-400" />
          </div>
          <div className="absolute bottom-32 left-20 opacity-20 animate-bounce" style={{ animationDuration: '4s', animationDelay: '1s' }}>
            <Shield className="w-12 h-12 text-violet-400" />
          </div>
          <div className="absolute top-1/3 right-1/3 opacity-15 animate-bounce" style={{ animationDuration: '5s', animationDelay: '2s' }}>
            <Zap className="w-14 h-14 text-blue-400" />
          </div>
        </div>

        {/* Content */}
        <div className="relative z-10 max-w-6xl mx-auto px-6 py-20 text-center">
          {/* Badge */}
          <Badge 
            variant="outline" 
            className="mb-8 px-4 py-2 text-sm bg-indigo-500/10 border-indigo-500/30 text-indigo-300 backdrop-blur-sm"
          >
            <Sparkles className="w-4 h-4 mr-2" />
            Nova geração de QA com IA
          </Badge>

          {/* Main Headline */}
          <h1 className="text-5xl md:text-7xl font-bold mb-6 leading-tight">
            <span className="bg-gradient-to-r from-white via-indigo-200 to-violet-200 bg-clip-text text-transparent">
              QA Nexus
            </span>
          </h1>
          
          <h2 className="text-3xl md:text-5xl font-semibold mb-8 leading-tight">
            <span className="bg-gradient-to-r from-indigo-400 via-violet-400 to-purple-400 bg-clip-text text-transparent">
              Exército de Agentes Inteligentes
            </span>
          </h2>

          {/* Subheadline */}
          <p className="text-xl md:text-2xl text-slate-400 mb-4 max-w-3xl mx-auto leading-relaxed">
            Uma plataforma de múltiplos agentes de QA que trabalham 24/7 para garantir 
            a qualidade do seu software.
          </p>
          
          <p className="text-lg text-slate-500 mb-12 max-w-2xl mx-auto">
            De code review a testes end-to-end, nossos agentes de IA se integram ao seu 
            fluxo de desenvolvimento e encontram problemas antes que cheguem à produção.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-16">
            <Button 
              size="lg" 
              className="bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white px-8 py-6 text-lg rounded-xl shadow-lg shadow-indigo-500/25 transition-all duration-300 hover:scale-105"
              onMouseEnter={() => setIsHovered(true)}
              onMouseLeave={() => setIsHovered(false)}
              onClick={handleStartClick}
            >
              {isAuthenticated ? 'Ir para Dashboard' : 'Começar Gratuitamente'}
              <ArrowRight className={`ml-2 w-5 h-5 transition-transform duration-300 ${isHovered ? 'translate-x-1' : ''}`} />
            </Button>
            
            <Button 
              variant="outline" 
              size="lg"
              className="border-slate-600 text-slate-300 hover:bg-slate-800 hover:text-white px-8 py-6 text-lg rounded-xl transition-all duration-300"
              onClick={() => {
                const demoSection = document.getElementById('agents');
                demoSection?.scrollIntoView({ behavior: 'smooth' });
              }}
            >
              <Play className="mr-2 w-5 h-5" />
              Ver Demonstração
            </Button>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 max-w-4xl mx-auto">
            {[
              { value: '10+', label: 'Agentes de QA' },
              { value: '85K+', label: 'Execuções' },
              { value: '96.5%', label: 'Taxa de Sucesso' },
              { value: '28K+', label: 'Horas Economizadas' }
            ].map((stat, index) => (
              <div key={index} className="text-center">
                <div className="text-3xl md:text-4xl font-bold text-white mb-1">{stat.value}</div>
                <div className="text-sm text-slate-400">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom Gradient */}
        <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-slate-950 to-transparent" />
      </section>

      <LoginModal 
        isOpen={isLoginModalOpen} 
        onClose={() => setIsLoginModalOpen(false)} 
      />
    </>
  );
}
