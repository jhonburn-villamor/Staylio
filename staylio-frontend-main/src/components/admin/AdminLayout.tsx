import { useState } from "react";
import { Link, useLocation, Outlet } from "react-router-dom";
import { Navigation } from "@/components/Navigation";
import { 
  LayoutDashboard, 
  BedDouble, 
  Calendar, 
  CalendarCheck, 
  BedIcon, 
  DollarSign, 
  Users, 
  Settings,
  ChevronLeft,
  ChevronRight,
  Menu,
  Sparkles
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const menuItems = [
  { 
    title: "Dashboard", 
    icon: LayoutDashboard, 
    path: "/admin",
    exact: true
  },
  { 
    title: "Suite Management", 
    icon: BedDouble, 
    path: "/admin/suites" 
  },
  { 
    title: "Amenities", 
    icon: Sparkles, 
    path: "/admin/amenities" 
  },
  { 
    title: "Bookings", 
    icon: Calendar, 
    path: "/admin/bookings" 
  },
  { 
    title: "Availability", 
    icon: CalendarCheck, 
    path: "/admin/availability" 
  },
  { 
    title: "Optional Beds", 
    icon: BedIcon, 
    path: "/admin/optional-beds" 
  },
  { 
    title: "Pricing Rules", 
    icon: DollarSign, 
    path: "/admin/pricing" 
  },
  { 
    title: "Role Management", 
    icon: Users, 
    path: "/admin/roles" 
  },
  { 
    title: "Settings", 
    icon: Settings, 
    path: "/admin/settings" 
  }
];

export function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();

  const isActive = (path: string, exact?: boolean) => {
    if (exact) {
      return location.pathname === path;
    }
    return location.pathname.startsWith(path);
  };

  return (
    <>
      <Navigation />
      <div className="flex h-screen pt-16">
        {/* Sidebar */}
        <aside className={cn(
          "fixed left-0 top-16 z-40 h-[calc(100vh-4rem)] bg-background border-r transition-all duration-300",
          sidebarOpen ? "w-64" : "w-16",
          mobileMenuOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        )}>
          <div className="flex flex-col h-full">
            {/* Sidebar Header */}
            <div className="flex items-center justify-between p-4 border-b">
              <h2 className={cn(
                "font-semibold text-lg transition-opacity",
                sidebarOpen ? "opacity-100" : "opacity-0"
              )}>
                Admin Panel
              </h2>
              <Button
                variant="ghost"
                size="sm"
                className="hidden lg:flex"
                onClick={() => setSidebarOpen(!sidebarOpen)}
              >
                {sidebarOpen ? <ChevronLeft className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
              </Button>
            </div>

            {/* Navigation Items */}
            <nav className="flex-1 overflow-y-auto py-4">
              <ul className="space-y-1 px-2">
                {menuItems.map((item) => {
                  const Icon = item.icon;
                  const active = isActive(item.path, item.exact);
                  
                  return (
                    <li key={item.path}>
                      <Link
                        to={item.path}
                        className={cn(
                          "flex items-center gap-3 px-3 py-2 rounded-md transition-colors",
                          "hover:bg-accent hover:text-accent-foreground",
                          active && "bg-primary text-primary-foreground hover:bg-primary/90",
                          !sidebarOpen && "justify-center"
                        )}
                        onClick={() => setMobileMenuOpen(false)}
                      >
                        <Icon className="h-5 w-5 flex-shrink-0" />
                        <span className={cn(
                          "transition-opacity",
                          sidebarOpen ? "opacity-100" : "opacity-0 w-0"
                        )}>
                          {item.title}
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>
          </div>
        </aside>

        {/* Mobile Menu Toggle */}
        <Button
          variant="ghost"
          size="sm"
          className="fixed top-20 left-4 z-50 lg:hidden"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        >
          <Menu className="h-5 w-5" />
        </Button>

        {/* Main Content */}
        <main className={cn(
          "flex-1 overflow-y-auto transition-all duration-300",
          sidebarOpen ? "lg:ml-64" : "lg:ml-16",
          "ml-0"
        )}>
          <div className="min-h-full bg-warm-gray">
            <Outlet />
          </div>
        </main>
      </div>
    </>
  );
}