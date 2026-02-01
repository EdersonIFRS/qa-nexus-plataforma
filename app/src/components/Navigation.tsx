import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Menu, X, Zap, User, Settings, LogOut, Key } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { LoginModal } from './LoginModal';

const navLinks = [
  { label: 'Agentes', href: '#agents' },
  { label: 'Workflows', href: '#workflows' },
  { label: 'Dashboard', href: '#dashboard' },
  { label: 'Integrações', href: '#integrations' },
  { label: 'Preços', href: '#pricing' },
];

export function Navigation() {
  const { user, isAuthenticated, logout } = useAuth();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleStartClick = () => {
    if (isAuthenticated) {
      // Redirect to dashboard
      window.location.href = '/dashboard';
    } else {
      setIsLoginModalOpen(true);
    }
  };

  return (
    <>
      <header 
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          isScrolled 
            ? 'bg-slate-950/90 backdrop-blur-md border-b border-slate-800' 
            : 'bg-transparent'
        }`}
      >
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <a href="#" className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-violet-500 flex items-center justify-center">
                <span className="text-white font-bold text-sm">QN</span>
              </div>
              <span className="text-lg font-bold text-white">QA Nexus</span>
              <Badge variant="outline" className="ml-2 border-indigo-500/30 text-indigo-300 text-xs">
                Beta
              </Badge>
            </a>

            {/* Desktop Nav */}
            <nav className="hidden md:flex items-center gap-1">
              {navLinks.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  className="px-3 py-2 text-sm text-slate-400 hover:text-white transition-colors rounded-lg hover:bg-slate-800"
                >
                  {link.label}
                </a>
              ))}
            </nav>

            {/* CTA Buttons */}
            <div className="hidden md:flex items-center gap-3">
              {isAuthenticated ? (
                <>
                  <Button 
                    variant="ghost" 
                    className="text-slate-400 hover:text-white"
                    onClick={() => window.location.href = '/settings/integrations'}
                  >
                    <Key className="w-4 h-4 mr-2" />
                    Integrações
                  </Button>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" className="relative h-8 w-8 rounded-full">
                        <Avatar className="h-8 w-8">
                          <AvatarImage src={user?.avatarUrl || ''} alt={user?.name || ''} />
                          <AvatarFallback className="bg-indigo-600 text-white">
                            {user?.name?.charAt(0) || user?.email?.charAt(0) || 'U'}
                          </AvatarFallback>
                        </Avatar>
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent className="w-56 bg-slate-900 border-slate-700 text-white" align="end">
                      <div className="flex items-center gap-2 p-2">
                        <Avatar className="h-8 w-8">
                          <AvatarImage src={user?.avatarUrl || ''} alt={user?.name || ''} />
                          <AvatarFallback className="bg-indigo-600 text-white">
                            {user?.name?.charAt(0) || user?.email?.charAt(0) || 'U'}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex flex-col">
                          <span className="text-sm font-medium">{user?.name || 'User'}</span>
                          <span className="text-xs text-slate-400">{user?.email}</span>
                        </div>
                      </div>
                      <DropdownMenuSeparator className="bg-slate-700" />
                      <DropdownMenuItem 
                        className="cursor-pointer hover:bg-slate-800"
                        onClick={() => window.location.href = '/dashboard'}
                      >
                        <User className="mr-2 h-4 w-4" />
                        Dashboard
                      </DropdownMenuItem>
                      <DropdownMenuItem 
                        className="cursor-pointer hover:bg-slate-800"
                        onClick={() => window.location.href = '/settings'}
                      >
                        <Settings className="mr-2 h-4 w-4" />
                        Settings
                      </DropdownMenuItem>
                      <DropdownMenuItem 
                        className="cursor-pointer hover:bg-slate-800 text-red-400"
                        onClick={logout}
                      >
                        <LogOut className="mr-2 h-4 w-4" />
                        Logout
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </>
              ) : (
                <>
                  <Button 
                    variant="ghost" 
                    className="text-slate-400 hover:text-white"
                    onClick={() => setIsLoginModalOpen(true)}
                  >
                    Login
                  </Button>
                  <Button 
                    className="bg-indigo-600 hover:bg-indigo-500 text-white"
                    onClick={handleStartClick}
                  >
                    <Zap className="w-4 h-4 mr-2" />
                    Começar
                  </Button>
                </>
              )}
            </div>

            {/* Mobile Menu Button */}
            <button
              className="md:hidden p-2 text-slate-400 hover:text-white"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            >
              {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>

          {/* Mobile Menu */}
          {isMobileMenuOpen && (
            <div className="md:hidden py-4 border-t border-slate-800">
              <nav className="flex flex-col gap-2">
                {navLinks.map((link) => (
                  <a
                    key={link.label}
                    href={link.href}
                    className="px-3 py-2 text-sm text-slate-400 hover:text-white transition-colors rounded-lg hover:bg-slate-800"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    {link.label}
                  </a>
                ))}
                <div className="flex flex-col gap-2 mt-4 pt-4 border-t border-slate-800">
                  {isAuthenticated ? (
                    <>
                      <div className="flex items-center gap-2 px-3 py-2">
                        <Avatar className="h-8 w-8">
                          <AvatarImage src={user?.avatarUrl || ''} alt={user?.name || ''} />
                          <AvatarFallback className="bg-indigo-600 text-white">
                            {user?.name?.charAt(0) || 'U'}
                          </AvatarFallback>
                        </Avatar>
                        <span className="text-sm text-white">{user?.name || user?.email}</span>
                      </div>
                      <Button 
                        variant="ghost" 
                        className="justify-start text-slate-400 hover:text-white"
                        onClick={() => window.location.href = '/settings'}
                      >
                        <Settings className="w-4 h-4 mr-2" />
                        Settings
                      </Button>
                      <Button 
                        variant="ghost" 
                        className="justify-start text-red-400 hover:text-red-300"
                        onClick={logout}
                      >
                        <LogOut className="w-4 h-4 mr-2" />
                        Logout
                      </Button>
                    </>
                  ) : (
                    <>
                      <Button 
                        variant="ghost" 
                        className="justify-start text-slate-400 hover:text-white"
                        onClick={() => {
                          setIsMobileMenuOpen(false);
                          setIsLoginModalOpen(true);
                        }}
                      >
                        <User className="w-4 h-4 mr-2" />
                        Login
                      </Button>
                      <Button 
                        className="bg-indigo-600 hover:bg-indigo-500"
                        onClick={() => {
                          setIsMobileMenuOpen(false);
                          setIsLoginModalOpen(true);
                        }}
                      >
                        <Zap className="w-4 h-4 mr-2" />
                        Começar Gratuitamente
                      </Button>
                    </>
                  )}
                </div>
              </nav>
            </div>
          )}
        </div>
      </header>

      <LoginModal 
        isOpen={isLoginModalOpen} 
        onClose={() => setIsLoginModalOpen(false)} 
      />
    </>
  );
}
