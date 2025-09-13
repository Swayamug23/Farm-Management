import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/hooks/use-auth";

interface NavbarProps {
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
}

export function Navbar({ title, subtitle, actions }: NavbarProps) {
  return (
    <header className="bg-card border-b border-border px-6 py-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground" data-testid="page-title">
            {title}
          </h2>
          {subtitle && (
            <p className="text-muted-foreground" data-testid="page-subtitle">
              {subtitle}
            </p>
          )}
        </div>
        <div className="flex items-center space-x-4">
          {/* Notification Bell */}
          <div className="relative">
            <Button
              variant="ghost"
              size="sm"
              className="relative p-2 text-muted-foreground hover:text-foreground rounded-md hover:bg-muted"
              data-testid="button-notifications"
            >
              <i className="fas fa-bell text-lg"></i>
              <Badge className="absolute -top-1 -right-1 w-5 h-5 p-0 flex items-center justify-center text-xs bg-destructive text-destructive-foreground">
                3
              </Badge>
            </Button>
          </div>
          
          {actions}
        </div>
      </div>
    </header>
  );
}
