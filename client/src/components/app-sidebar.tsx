import { Home, FileText, Users, BarChart3, Shield, LogOut, FileStack } from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarFooter,
} from "@/components/ui/sidebar";
import { useAuth } from "@/lib/auth";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

export function AppSidebar() {
  const { user, logout } = useAuth();
  const [location, setLocation] = useLocation();

  const getMenuItems = () => {
    if (user?.role === "admin") {
      return [
        { title: "Dashboard", url: "/admin", icon: Home },
        { title: "All Claims", url: "/admin/claims", icon: FileText },
        { title: "Users", url: "/admin/users", icon: Users },
        { title: "Analytics", url: "/admin/analytics", icon: BarChart3 },
        { title: "Blockchain Ledger", url: "/admin/blockchain", icon: Shield },
      ];
    } else if (user?.role === "agent") {
      return [
        { title: "Dashboard", url: "/agent", icon: Home },
        { title: "Review Claims", url: "/agent/claims", icon: FileText },
        { title: "Blockchain Ledger", url: "/agent/blockchain", icon: Shield },
      ];
    } else {
      return [
        { title: "Dashboard", url: "/dashboard", icon: Home },
        { title: "My Claims", url: "/claims", icon: FileText },
        { title: "My Policies", url: "/policies", icon: FileStack },
        { title: "Blockchain Ledger", url: "/blockchain", icon: Shield },
      ];
    }
  };

  const menuItems = getMenuItems();
  const userInitials = user?.fullName
    ?.split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase() || "U";

  return (
    <Sidebar>
      <SidebarHeader className="p-6 border-b border-sidebar-border">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-md bg-primary flex items-center justify-center">
            <Shield className="h-6 w-6 text-primary-foreground" />
          </div>
          <div>
            <h2 className="text-lg font-semibold">InsureChain</h2>
            <p className="text-xs text-muted-foreground">Blockchain Claims</p>
          </div>
        </div>
      </SidebarHeader>
      
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel className="text-xs uppercase tracking-wider text-muted-foreground px-3 py-2">
            Navigation
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {menuItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton
                    onClick={() => setLocation(item.url)}
                    isActive={location === item.url}
                    data-testid={`link-${item.title.toLowerCase().replace(/\s+/g, '-')}`}
                  >
                    <item.icon className="h-4 w-4" />
                    <span>{item.title}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="p-4 border-t border-sidebar-border">
        <div className="flex items-center gap-3 mb-3">
          <Avatar className="h-10 w-10">
            <AvatarFallback className="bg-primary text-primary-foreground">
              {userInitials}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium truncate">{user?.fullName}</p>
            <p className="text-xs text-muted-foreground capitalize">{user?.role}</p>
          </div>
        </div>
        <Button
          variant="outline"
          className="w-full"
          onClick={logout}
          data-testid="button-logout"
        >
          <LogOut className="h-4 w-4 mr-2" />
          Logout
        </Button>
      </SidebarFooter>
    </Sidebar>
  );
}
