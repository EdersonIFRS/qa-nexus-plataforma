import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useAuth } from '@/contexts/AuthContext';
import { Loader2, Bot } from 'lucide-react';

interface CreateAgentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

const agentTypes = [
  { value: 'CODE_REVIEW', label: 'Code Review', description: 'Análise estática e code review automatizado' },
  { value: 'SECURITY_SCAN', label: 'Security Scan', description: 'Scan de vulnerabilidades e compliance' },
  { value: 'TEST_COVERAGE', label: 'Test Coverage', description: 'Análise de cobertura de testes' },
  { value: 'PERFORMANCE', label: 'Performance', description: 'Análise de performance e otimização' },
  { value: 'ACCESSIBILITY', label: 'Accessibility', description: 'Teste de acessibilidade WCAG' },
];

export function CreateAgentModal({ isOpen, onClose, onSuccess }: CreateAgentModalProps) {
  const { apiFetch } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    type: '',
    description: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name || !formData.type) {
      setError('Nome e tipo são obrigatórios');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // Get teamId first
      const teamsResponse = await apiFetch('/teams');
      const teamsData = await teamsResponse.json();
      const teamId = teamsData.data[0].id;

      const response = await apiFetch('/agents', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          teamId,
          name: formData.name,
          type: formData.type,
          description: formData.description || undefined,
          status: 'ACTIVE',
        }),
      });

      if (response.ok) {
        const result = await response.json();
        if (result.success) {
          onSuccess?.();
          onClose();
          // Reset form
          setFormData({ name: '', type: '', description: '' });
        } else {
          setError(result.error || 'Falha ao criar agente');
        }
      } else {
        const result = await response.json();
        setError(result.error || 'Falha ao criar agente');
      }
    } catch (err) {
      console.error('Failed to create agent:', err);
      setError('Erro ao criar agente');
    } finally {
      setLoading(false);
    }
  };

  const selectedAgentType = agentTypes.find(t => t.value === formData.type);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="bg-slate-900 border-slate-800 text-white sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Bot className="w-5 h-5" />
            Criar Novo Agente
          </DialogTitle>
          <DialogDescription className="text-slate-400">
            Configure um novo agente de QA para seu projeto
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Name */}
          <div>
            <Label htmlFor="name" className="text-slate-300">
              Nome do Agente *
            </Label>
            <Input
              id="name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="Ex: CodeReview Pro, SecurityGuard AI"
              className="bg-slate-800 border-slate-700 text-white mt-1"
              required
            />
          </div>

          {/* Type */}
          <div>
            <Label htmlFor="type" className="text-slate-300">
              Tipo de Agente *
            </Label>
            <Select
              value={formData.type}
              onValueChange={(value) => setFormData({ ...formData, type: value })}
            >
              <SelectTrigger className="bg-slate-800 border-slate-700 text-white mt-1">
                <SelectValue placeholder="Selecione o tipo de agente" />
              </SelectTrigger>
              <SelectContent className="bg-slate-800 border-slate-700">
                {agentTypes.map((type) => (
                  <SelectItem
                    key={type.value}
                    value={type.value}
                    className="text-white hover:bg-slate-700"
                  >
                    {type.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {selectedAgentType && (
              <p className="text-xs text-slate-400 mt-1">
                {selectedAgentType.description}
              </p>
            )}
          </div>

          {/* Description */}
          <div>
            <Label htmlFor="description" className="text-slate-300">
              Descrição (opcional)
            </Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Descreva o propósito e configurações deste agente..."
              className="bg-slate-800 border-slate-700 text-white mt-1 resize-none"
              rows={3}
            />
          </div>

          {error && (
            <div className="bg-red-500/10 border border-red-500/30 text-red-400 px-4 py-3 rounded-md text-sm">
              {error}
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-3 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="flex-1"
              disabled={loading}
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              className="flex-1 bg-indigo-600 hover:bg-indigo-700"
              disabled={loading}
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Criando...
                </>
              ) : (
                <>
                  <Bot className="w-4 h-4 mr-2" />
                  Criar Agente
                </>
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
