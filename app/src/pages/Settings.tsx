import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/contexts/AuthContext';
import { Save, Key } from 'lucide-react';

interface Integration {
  id: string;
  name: string;
  description: string;
  key: string;
  isConfigured: boolean;
}

const integrationsList = [
  { id: 'github', name: 'GitHub', description: 'Access to repositories and PR analysis' },
  { id: 'openai', name: 'OpenAI', description: 'AI-powered code analysis' },
  { id: 'slack', name: 'Slack', description: 'Notifications and alerts' },
  { id: 'jira', name: 'Jira', description: 'Issue tracking integration' },
  { id: 'snyk', name: 'Snyk', description: 'Security scanning' },
  { id: 'sonar', name: 'SonarQube', description: 'Code quality analysis' },
];

export function Settings() {
  const { user, apiFetch } = useAuth();
  const [integrations, setIntegrations] = useState<Integration[]>(
    integrationsList.map(int => ({ ...int, key: '', isConfigured: false }))
  );
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState<string | null>(null);

  useEffect(() => {
    const fetchIntegrations = async () => {
      try {
        const response = await apiFetch('/integrations');
        if (response.ok) {
          const result = await response.json();
          if (result.success && result.data && Array.isArray(result.data)) {
            // Merge saved integrations with the template list
            const savedIntegrations = result.data;
            const mergedIntegrations = integrationsList.map(template => {
              const saved = savedIntegrations.find((s: any) => s.provider === template.id);
              return {
                ...template,
                key: saved ? '••••••••' : '', // Show masked key if configured
                isConfigured: !!saved,
              };
            });
            setIntegrations(mergedIntegrations);
          }
        }
      } catch (error) {
        console.error('Failed to fetch integrations:', error);
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      fetchIntegrations();
    } else {
      setLoading(false);
    }
  }, [user, apiFetch]);

  const handleSave = async (integrationId: string, key: string) => {
    if (!key.trim()) {
      return;
    }

    setSaving(integrationId);
    try {
      const response = await apiFetch(`/integrations/${integrationId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ key }),
      });

      if (response.ok) {
        setIntegrations(prev =>
          prev.map(int =>
            int.id === integrationId
              ? { ...int, key: '••••••••', isConfigured: true }
              : int
          )
        );
      }
    } catch (error) {
      console.error('Failed to save integration:', error);
    } finally {
      setSaving(null);
    }
  };

  if (loading) {
    return <div className="flex justify-center items-center h-64">Loading...</div>;
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2">Settings</h1>
        <p className="text-slate-400">Manage your API keys and integrations</p>
      </div>

      <div className="grid gap-6">
        {integrations.map((integration) => (
          <Card key={integration.id} className="bg-slate-900 border-slate-800">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <Key className="h-5 w-5" />
                {integration.name}
              </CardTitle>
              <CardDescription>{integration.description}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <Label htmlFor={`${integration.id}-key`} className="text-slate-400">
                    API Key
                  </Label>
                  <Input
                    id={`${integration.id}-key`}
                    type="password"
                    value={integration.key}
                    onChange={(e) =>
                      setIntegrations(prev =>
                        prev.map(int =>
                          int.id === integration.id
                            ? { ...int, key: e.target.value }
                            : int
                        )
                      )
                    }
                    placeholder={`Enter your ${integration.name} API key`}
                    className="bg-slate-800 border-slate-700 text-white"
                  />
                </div>
                <Button
                  onClick={() => handleSave(integration.id, integration.key)}
                  disabled={saving === integration.id}
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  {saving === integration.id ? 'Saving...' : 'Save'}
                  <Save className="ml-2 h-4 w-4" />
                </Button>
                {integration.isConfigured && (
                  <p className="text-green-400 text-sm">✓ Configured</p>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}