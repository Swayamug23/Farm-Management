import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";

export function Sidebar() {
  const [location] = useLocation();
  const { user, logout } = useAuth();

  const navigation = [
    { name: "Dashboard", href: "/dashboard", icon: "fas fa-chart-line", color: "text-primary" },
    { name: "Animals", href: "/animals", icon: "fas fa-cow", color: "text-chart-2" },
    { name: "Treatments", href: "/treatments", icon: "fas fa-pills", color: "text-chart-3" },
    { name: "Drugs", href: "/drugs", icon: "fas fa-capsules", color: "text-chart-4" },
    { name: "Residue Monitor", href: "/residue", icon: "fas fa-microscope", color: "text-chart-1" },
    { name: "Compliance", href: "/compliance", icon: "fas fa-clipboard-check", color: "text-accent" },
  ];

  const isActive = (href: string) => location === href || location.startsWith(href + "/");

  if (!user) return null;

  return (
    <aside className="w-64 bg-gradient-to-b from-card to-muted/20 border-r border-border flex flex-col h-screen backdrop-blur-sm sidebar">
      {/* Enhanced Logo/Brand */}
      <div className="p-6 border-b border-border bg-gradient-to-r from-primary to-secondary">
        <div className="flex items-center space-x-3">
          <div className="w-12 h-12 bg-white/20 backdrop-blur rounded-xl flex items-center justify-center shadow-lg">
            <i className="fas fa-cow text-white text-xl"></i>
          </div>
          <div>
            <h1 className="text-lg font-bold text-white">FarmGuard Pro</h1>
            <p className="text-sm text-white/80">Livestock Management</p>
          </div>
        </div>
      </div>

      {/* Enhanced Navigation Menu */}
      <nav className="flex-1 p-4 space-y-2">
        {navigation.map((item) => (
          <Link key={item.name} href={item.href}>
            <a
              className={`flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-200 group ${
                isActive(item.href)
                  ? "bg-gradient-to-r from-primary to-secondary text-white shadow-lg transform scale-105"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground hover:transform hover:scale-105"
              }`}
              data-testid={`nav-${item.name.toLowerCase().replace(' ', '-')}`}
            >
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                isActive(item.href) 
                  ? "bg-white/20" 
                  : "bg-muted group-hover:bg-primary/20"
              }`}>
                <i className={`${item.icon} ${isActive(item.href) ? "text-white" : item.color}`}></i>
              </div>
              <span className="font-medium">{item.name}</span>
              {isActive(item.href) && (
                <div className="ml-auto w-2 h-2 bg-white rounded-full animate-pulse"></div>
              )}
            </a>
          </Link>
        ))}
      </nav>

      {/* Enhanced User Profile */}
      <div className="p-4 border-t border-border bg-gradient-to-r from-muted/50 to-muted/30">
        <div className="flex items-center space-x-3 p-4 rounded-xl bg-gradient-to-r from-primary/10 to-secondary/10 backdrop-blur border border-border/50">
          <div className="w-10 h-10 farm-gradient rounded-full flex items-center justify-center shadow-lg">
            <i className="fas fa-user text-white text-sm"></i>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-foreground truncate" data-testid="user-email">
              {user.email}
            </p>
            <div className="mt-1">
              <Badge 
                variant="secondary" 
                className={`text-xs ${
                  user.role === "MANAGER" 
                    ? "bg-primary/20 text-primary" 
                    : user.role === "VETERINARIAN" 
                    ? "bg-accent/20 text-accent"
                    : "bg-secondary/20 text-secondary-foreground"
                }`}
                data-testid="user-role"
              >
                {user.role}
              </Badge>
            </div>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={logout}
            className="text-muted-foreground hover:text-destructive hover:bg-destructive/10 p-2 rounded-lg transition-all"
            data-testid="button-logout"
          >
            <i className="fas fa-sign-out-alt"></i>
          </Button>
        </div>
      </div>
    </aside>
  );
}
