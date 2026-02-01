import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ArrowRight, Sparkles, Play, Github } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { LoginModal } from '@/components/LoginModal';

export function CTASection() {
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

  const handleDemoClick = () => {
    const agentsSection = document.getElementById('agents');
    agentsSection?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <>
      <section className="py-24 bg-gradient-to-br from-indigo-950 via-slate-950 to-violet-950">
        <div className="max-w-4xl mx-auto px-6 text-center">
          {/* Badge */}
          <Badge 
            variant="outline" 
            className="mb-6 px-4 py-2 text-sm bg-white/5 border-white/20 text-white backdrop-blur-sm"
          >
            <Sparkles className="w-4 h-4 mr-2" />
            Comece em menos de 5 minutos
          </Badge>

          {/* Headline */}
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
            Pronto para Revolucionar seu QA?
          </h2>
          
          <p className="text-xl text-slate-400 mb-10 max-w-2xl mx-auto">
            Junte-se a milhares de equipes que já economizam horas de QA manual 
            todos os dias. Comece gratuitamente, sem cartão de crédito.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-12">
            <Button 
              size="lg" 
              className="bg-white text-slate-900 hover:bg-slate-100 px-8 py-6 text-lg rounded-xl shadow-lg shadow-white/10 transition-all duration-300 hover:scale-105"
              onClick={handleStartClick}
            >
              {isAuthenticated ? 'Ir para Dashboard' : 'Começar Gratuitamente'}
              <ArrowRight className="ml-2 w-5 h-5" />
            </Button>
            
            <Button 
              variant="outline" 
              size="lg"
              className="border-white/30 text-white hover:bg-white/10 px-8 py-6 text-lg rounded-xl transition-all duration-300"
              onClick={handleDemoClick}
            >
              <Play className="mr-2 w-5 h-5" />
              Ver Demo
            </Button>
            
            <Button 
              variant="outline" 
              size="lg"
              className="border-white/30 text-white hover:bg-white/10 px-8 py-6 text-lg rounded-xl transition-all duration-300"
              onClick={() => window.open('https://github.com/qanexus', '_blank')}
            >
              <Github className="mr-2 w-5 h-5" />
              GitHub
            </Button>
          </div>

          {/* Trust Indicators */}
          <div className="flex flex-wrap justify-center gap-8 text-sm text-slate-500">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-emerald-400" />
              Setup em 5 minutos
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-emerald-400" />
              Sem cartão necessário
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-emerald-400" />
              Cancele quando quiser
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-emerald-400" />
              Suporte 24/7
            </div>
          </div>
        </div>
      </section>

      <LoginModal 
        isOpen={isLoginModalOpen} 
        onClose={() => setIsLoginModalOpen(false)} 
      />
    </>
  );
}
