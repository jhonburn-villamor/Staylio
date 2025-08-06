import { Button } from "@/components/ui/button";
import { HotelIcon, MenuIcon, UserIcon, LogOutIcon } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { CurrencySelector } from "./CurrencySelector";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function Navigation() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  
  const handleLogout = () => {
    logout();
    navigate('/');
  };
  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-background/95 backdrop-blur-sm border-b shadow-card">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div 
            className="flex items-center gap-2 cursor-pointer" 
            onClick={() => navigate('/')}
          >
            <img src="/lovable-uploads/979b5b7c-98b7-4bf7-83c8-5781c9a1ac67.png" alt="Staylio Logo" className="h-8 w-8" />
            <span className="text-xl font-bold text-primary">Staylio</span>
          </div>
          
          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-8">
            <a 
              href="#rooms" 
              onClick={(e) => {
                e.preventDefault();
                if (window.location.pathname === '/') {
                  document.getElementById('rooms')?.scrollIntoView({ behavior: 'smooth' });
                } else {
                  navigate('/#rooms');
                }
              }}
              className="text-foreground hover:text-primary transition-colors"
            >
              Rooms
            </a>
            <a 
              href="#features" 
              onClick={(e) => {
                e.preventDefault();
                if (window.location.pathname === '/') {
                  document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' });
                } else {
                  navigate('/#features');
                }
              }}
              className="text-foreground hover:text-primary transition-colors"
            >
              Amenities
            </a>
            <a 
              href="#contact" 
              onClick={(e) => {
                e.preventDefault();
                if (window.location.pathname === '/') {
                  document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
                } else {
                  navigate('/#contact');
                }
              }}
              className="text-foreground hover:text-primary transition-colors"
            >
              Contact
            </a>
            <a 
              href="/about" 
              onClick={(e) => {
                e.preventDefault();
                navigate('/about');
              }}
              className="text-foreground hover:text-primary transition-colors"
            >
              About
            </a>
            {user?.role === 'Admin' && (
              <a 
                href="/admin" 
                onClick={(e) => {
                  e.preventDefault();
                  navigate('/admin');
                }}
                className="text-foreground hover:text-primary transition-colors"
              >
                Admin
              </a>
            )}
          </div>
          
          {/* Action Buttons */}
          <div className="flex items-center gap-4">
            <CurrencySelector />
            {user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="sm" className="hidden md:flex">
                    <UserIcon className="h-4 w-4 mr-2" />
                    {user.name || user.email}
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={() => navigate('/bookings')}>
                    My Bookings
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => navigate('/profile')}>
                    Profile
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={handleLogout}>
                    <LogOutIcon className="h-4 w-4 mr-2" />
                    Logout
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Button 
                variant="ghost" 
                size="sm" 
                className="hidden md:flex"
                onClick={() => navigate('/login')}
              >
                <UserIcon className="h-4 w-4 mr-2" />
                Sign In
              </Button>
            )}
            <Button 
              variant="luxury" 
              size="sm"
              onClick={() => window.location.href = '/booking'}
            >
              Book Now
            </Button>
            <Button variant="ghost" size="sm" className="md:hidden">
              <MenuIcon className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
    </nav>
  );
}