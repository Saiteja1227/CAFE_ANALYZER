import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { useAuth } from '@/hooks/useMongoAuth';
import { 
  Coffee, 
  User, 
  Heart, 
  LogOut, 
  Search, 
  Menu, 
  X,
  Home,
  Star
} from 'lucide-react';

export function ResponsiveNavigation() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Handle scroll effect
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleSignOut = async () => {
    await signOut();
    setIsMobileMenuOpen(false);
  };

  const handleNavigation = (path: string) => {
    navigate(path);
    setIsMobileMenuOpen(false);
  };

  const isActive = (path: string) => location.pathname === path;

  const navigationItems = [
    { path: '/', label: 'Discover', icon: Search },
    { path: '/favorites', label: 'Favorites', icon: Heart, requiresAuth: true },
    { path: '/profile', label: 'Profile', icon: User, requiresAuth: true },
  ];

  return (
    <>
      {/* Main Navigation */}
      <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled 
          ? 'bg-white/95 backdrop-blur-md shadow-warm border-b border-golden-hour/20' 
          : 'bg-transparent'
      }`}>
        <div className="container-responsive py-4">
          <div className="flex items-center justify-between">
            {/* Logo */}
            <Link 
              to="/" 
              className="flex items-center gap-3 group"
              onClick={() => setIsMobileMenuOpen(false)}
            >
              <div className="w-10 h-10 bg-gradient-to-br from-golden-hour to-caramel rounded-full flex items-center justify-center shadow-warm group-hover:shadow-glow transition-all duration-300 group-hover:scale-110">
                <Coffee className="w-5 h-5 text-coffee-bean" />
              </div>
              <span className="text-responsive-lg font-bold text-coffee-bean font-serif group-hover:text-golden-hour transition-colors duration-300">
                Cafe Analyzer
              </span>
            </Link>

            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center gap-6">
              {navigationItems.map((item) => {
                if (item.requiresAuth && !user) return null;
                
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all duration-300 hover:scale-105 ${
                      isActive(item.path)
                        ? 'bg-golden-hour text-coffee-bean shadow-warm'
                        : 'text-coffee-bean hover:bg-golden-hour/20 hover:text-golden-hour'
                    }`}
                  >
                    <item.icon className="w-4 h-4" />
                    <span className="font-medium">{item.label}</span>
                  </Link>
                );
              })}
            </div>

            {/* Desktop Auth */}
            <div className="hidden md:flex items-center gap-4">
              {user ? (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="flex items-center gap-2 hover:bg-golden-hour/20">
                      <div className="w-8 h-8 bg-golden-hour rounded-full flex items-center justify-center">
                        <User className="w-4 h-4 text-coffee-bean" />
                      </div>
                      <span className="font-medium text-coffee-bean max-w-32 truncate">
                        {user.name || user.email}
                      </span>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-56 bg-card/95 backdrop-blur-sm shadow-warm border-golden-hour/20">
                    <DropdownMenuItem onClick={() => navigate('/profile')} className="cursor-pointer">
                      <User className="w-4 h-4 mr-2" />
                      My Profile
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => navigate('/favorites')} className="cursor-pointer">
                      <Heart className="w-4 h-4 mr-2" />
                      Favorites
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={handleSignOut} className="cursor-pointer text-destructive">
                      <LogOut className="w-4 h-4 mr-2" />
                      Sign Out
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : (
                <Link to="/auth">
                  <Button variant="secondary" className="shadow-soft">
                    Sign In
                  </Button>
                </Link>
              )}
            </div>

            {/* Mobile Menu Button */}
            <Button
              variant="ghost"
              size="icon"
              className="md:hidden"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            >
              {isMobileMenuOpen ? (
                <X className="w-6 h-6" />
              ) : (
                <Menu className="w-6 h-6" />
              )}
            </Button>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div className="md:hidden bg-white/95 backdrop-blur-md border-t border-golden-hour/20 shadow-warm animate-slide-up">
            <div className="container-responsive py-6 space-y-4">
              {/* User Info */}
              {user && (
                <div className="flex items-center gap-3 p-4 bg-gradient-subtle rounded-lg">
                  <div className="w-12 h-12 bg-golden-hour rounded-full flex items-center justify-center">
                    <User className="w-6 h-6 text-coffee-bean" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-coffee-bean truncate">
                      {user.name || 'Coffee Lover'}
                    </p>
                    <p className="text-sm text-muted-foreground truncate">
                      {user.email}
                    </p>
                  </div>
                </div>
              )}

              {/* Navigation Items */}
              <div className="space-y-2">
                {navigationItems.map((item) => {
                  if (item.requiresAuth && !user) return null;
                  
                  return (
                    <button
                      key={item.path}
                      onClick={() => handleNavigation(item.path)}
                      className={`w-full flex items-center gap-3 p-4 rounded-lg transition-all duration-300 text-left ${
                        isActive(item.path)
                          ? 'bg-golden-hour text-coffee-bean shadow-soft'
                          : 'hover:bg-golden-hour/20 text-coffee-bean'
                      }`}
                    >
                      <item.icon className="w-5 h-5" />
                      <span className="font-medium">{item.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Auth Actions */}
              <div className="pt-4 border-t border-border space-y-2">
                {user ? (
                  <Button
                    variant="ghost"
                    onClick={handleSignOut}
                    className="w-full justify-start text-destructive hover:bg-destructive/10"
                  >
                    <LogOut className="w-5 h-5 mr-3" />
                    Sign Out
                  </Button>
                ) : (
                  <Button
                    onClick={() => handleNavigation('/auth')}
                    className="w-full"
                    variant="secondary"
                  >
                    <User className="w-5 h-5 mr-2" />
                    Sign In
                  </Button>
                )}
              </div>
            </div>
          </div>
        )}
      </nav>

      {/* Spacer to prevent content from hiding behind fixed nav */}
      <div className="h-20"></div>
    </>
  );
}