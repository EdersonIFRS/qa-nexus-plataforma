import { Badge } from '@/components/ui/badge';
import { 
  Github, Twitter, Linkedin, Youtube, 
  Mail, MapPin, Phone
} from 'lucide-react';

const footerLinks = {
  produto: [
    { label: 'Agentes', href: '#agents' },
    { label: 'Workflows', href: '#workflows' },
    { label: 'Integrações', href: '#integrations' },
    { label: 'Preços', href: '#pricing' },
    { label: 'Roadmap', href: '#' },
    { label: 'Changelog', href: '#' },
  ],
  recursos: [
    { label: 'Documentação', href: '#' },
    { label: 'API Reference', href: '#' },
    { label: 'Guias', href: '#' },
    { label: 'Templates', href: '#' },
    { label: 'Blog', href: '#' },
    { label: 'Comunidade', href: '#' },
  ],
  empresa: [
    { label: 'Sobre', href: '#' },
    { label: 'Carreiras', href: '#' },
    { label: 'Contato', href: '#' },
    { label: 'Parceiros', href: '#' },
    { label: 'Status', href: '#' },
    { label: 'Segurança', href: '#' },
  ],
  legal: [
    { label: 'Privacidade', href: '#' },
    { label: 'Termos', href: '#' },
    { label: 'Cookies', href: '#' },
    { label: 'LGPD', href: '#' },
    { label: 'GDPR', href: '#' },
    { label: 'SLA', href: '#' },
  ]
};

const socialLinks = [
  { icon: Github, href: '#', label: 'GitHub' },
  { icon: Twitter, href: '#', label: 'Twitter' },
  { icon: Linkedin, href: '#', label: 'LinkedIn' },
  { icon: Youtube, href: '#', label: 'YouTube' },
];

export function Footer() {
  return (
    <footer className="bg-slate-950 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-6 py-16">
        <div className="grid grid-cols-2 md:grid-cols-6 gap-8 mb-12">
          {/* Brand */}
          <div className="col-span-2">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-violet-500 flex items-center justify-center">
                <span className="text-white font-bold text-sm">QN</span>
              </div>
              <span className="text-xl font-bold text-white">QA Nexus</span>
            </div>
            <p className="text-slate-400 text-sm mb-6 max-w-xs">
              A plataforma de múltiplos agentes de QA que revoluciona a qualidade 
              do software com inteligência artificial.
            </p>
            
            {/* Contact */}
            <div className="space-y-2 text-sm text-slate-400">
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4" />
                contato@qanexus.io
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4" />
                São Paulo, Brasil
              </div>
              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4" />
                +55 11 4000-0000
              </div>
            </div>
          </div>

          {/* Links */}
          <div>
            <h4 className="font-semibold text-white mb-4">Produto</h4>
            <ul className="space-y-2">
              {footerLinks.produto.map((link) => (
                <li key={link.label}>
                  <a 
                    href={link.href} 
                    className="text-sm text-slate-400 hover:text-white transition-colors"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-white mb-4">Recursos</h4>
            <ul className="space-y-2">
              {footerLinks.recursos.map((link) => (
                <li key={link.label}>
                  <a 
                    href={link.href} 
                    className="text-sm text-slate-400 hover:text-white transition-colors"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-white mb-4">Empresa</h4>
            <ul className="space-y-2">
              {footerLinks.empresa.map((link) => (
                <li key={link.label}>
                  <a 
                    href={link.href} 
                    className="text-sm text-slate-400 hover:text-white transition-colors"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-white mb-4">Legal</h4>
            <ul className="space-y-2">
              {footerLinks.legal.map((link) => (
                <li key={link.label}>
                  <a 
                    href={link.href} 
                    className="text-sm text-slate-400 hover:text-white transition-colors"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom */}
        <div className="pt-8 border-t border-slate-800 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <p className="text-sm text-slate-500">
              © 2026 QA Nexus. Todos os direitos reservados.
            </p>
            <Badge variant="outline" className="border-slate-700 text-slate-500 text-xs">
              v2.4.0
            </Badge>
          </div>

          {/* Social */}
          <div className="flex items-center gap-4">
            {socialLinks.map((social) => {
              const Icon = social.icon;
              return (
                <a
                  key={social.label}
                  href={social.href}
                  className="p-2 rounded-lg bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700 transition-colors"
                  aria-label={social.label}
                >
                  <Icon className="w-4 h-4" />
                </a>
              );
            })}
          </div>
        </div>
      </div>
    </footer>
  );
}
