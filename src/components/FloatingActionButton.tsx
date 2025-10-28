import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useMongoAuth';
import { 
  Plus, 
  Search, 
  Heart, 
  MapPin, 
  Coffee,
  X
} from 'lucide-react';

interface FloatingActionButtonProps {
  onFindNearMe?: () => void;
}

export function FloatingActionButton({ onFindNearMe }: FloatingActionButtonProps) {
  const [isOpen, setIsOpen] = useState(false);
  const { user } = useAuth();
  const navigate = useNavigate();

  const actions = [
    {
      icon: MapPin,
      label: 'Find Near Me',
      action: () => {
        onFindNearMe?.();
        setIsOpen(false);
      },
      color: 'bg-green-500 hover:bg-green-600',
    },
    {
      icon: Search,
      label: 'Search Cafes',
      action: () => {
        navigate('/');
        setIsOpen(false);
      },
      color: 'bg-blue-500 hover:bg-blue-600',
    },
    {
      icon: Heart,
      label: 'My Favorites',
      action: () => {
        if (user) {
          navigate('/favorites');
        } else {
          navigate('/auth');
        }
        setIsOpen(false);
      },
      color: 'bg-red-500 hover:bg-red-600',
      requiresAuth: true,
    },
  ];

  return (
    <div className="fixed bottom-6 right-6 z-40 md:hidden">
      {/* Action Items */}
      {isOpen && (
        <div className="absolute bottom-16 right-0 space-y-3 animate-scale-in">
          {actions.map((action, index) => {
            if (action.requiresAuth && !user) return null;
            
            return (
              <div
                key={index}
                className="flex items-center gap-3 animate-slide-in-right"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div className="bg-white/90 backdrop-blur-sm rounded-full px-3 py-2 shadow-warm">
                  <span className="text-sm font-medium text-coffee-bean whitespace-nowrap">
                    {action.label}
                  </span>
                </div>
                <Button
                  size="icon-lg"
                  onClick={action.action}
                  className={`${action.color} text-white shadow-warm hover:shadow-glow hover:scale-110 transition-all duration-300`}
                >
                  <action.icon className="w-6 h-6" />
                </Button>
              </div>
            );
          })}
        </div>
      )}

      {/* Main FAB */}
      <Button
        size="icon-lg"
        onClick={() => setIsOpen(!isOpen)}
        className={`bg-gradient-to-r from-golden-hour to-caramel text-coffee-bean shadow-warm hover:shadow-glow transition-all duration-300 ${
          isOpen ? 'rotate-45 scale-110' : 'hover:scale-110'
        }`}
      >
        {isOpen ? (
          <X className="w-6 h-6" />
        ) : (
          <Coffee className="w-6 h-6" />
        )}
      </Button>

      {/* Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/20 backdrop-blur-sm -z-10"
          onClick={() => setIsOpen(false)}
        />
      )}
    </div>
  );
}