import { useEffect } from 'react';
import { AnimatePresence } from 'framer-motion';
import { BookOpen, Users, LogOut, Settings, User as UserIcon, Bell, Wand2, BarChart, Loader2, AlertTriangle } from 'lucide-react';
import { toast } from 'sonner';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { EmployeeDashboard } from '@/components/dashboard/EmployeeDashboard';
import { ManagerDashboard } from '@/components/dashboard/ManagerDashboard';
import { ManagerNudgeInbox } from '@/components/dashboard/ManagerNudgeInbox';
import { LearningModuleViewer } from '@/components/dashboard/LearningModuleViewer';
import { ContentReflexStudio } from '@/components/dashboard/ContentReflexStudio';
import { ExecutiveDashboard } from '@/components/dashboard/ExecutiveDashboard';
import { useMomentumStore } from '@/hooks/use-momentum-store';
import { mockUsers } from '@/lib/momentum-data';
import { ThemeToggle } from '@/components/ThemeToggle';
const MomentumLogo = () => (
  <div className="flex items-center gap-2">
    <div className="h-7 w-7 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600" />
    <span className="text-xl font-bold tracking-tighter text-foreground">Momentum</span>
  </div>
);
const UserNav = () => {
  const role = useMomentumStore((s) => s.role);

  const userForRole = {
    employee: mockUsers.u1, // An engineer
    manager: mockUsers.u5,  // An engineering manager
    studio: mockUsers.u6,   // A compliance officer
    executive: mockUsers.u7 // The CFO
  };

  const currentUser = userForRole[role] || mockUsers.u5;
  const fallbackInitials = currentUser.name.split(' ').map(n => n[0]).join('');

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="relative h-10 w-10 rounded-full">
          <Avatar className="h-10 w-10">
            <AvatarImage src={currentUser.avatarUrl} alt={currentUser.name} />
            <AvatarFallback>{fallbackInitials}</AvatarFallback>
          </Avatar>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-56" align="end" forceMount>
        <DropdownMenuLabel className="font-normal">
          <div className="flex flex-col space-y-1">
            <p className="text-sm font-medium leading-none">{currentUser.name}</p>
            <p className="text-xs leading-none text-muted-foreground">{currentUser.title}</p>
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem><UserIcon className="mr-2 h-4 w-4" /><span>Profile</span></DropdownMenuItem>
        <DropdownMenuItem><Settings className="mr-2 h-4 w-4" /><span>Settings</span></DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem><LogOut className="mr-2 h-4 w-4" /><span>Log out</span></DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
const showToast = (type: 'success' | 'error' | 'info', message: string, options?: { description?: string }) => {
  toast[type](message, options);
};
export function HomePage() {
  const role = useMomentumStore((s) => s.role);
  const setRole = useMomentumStore((s) => s.setRole);
  const isLoading = useMomentumStore((s) => s.isLoading);
  const error = useMomentumStore((s) => s.error);
  const fetchInitialData = useMomentumStore((s) => s.fetchInitialData);
  useEffect(() => {
    fetchInitialData();
  }, [fetchInitialData]);
  return (
    <div className="min-h-screen bg-background font-sans text-foreground">
      <LearningModuleViewer showToast={showToast} />
      <header className="sticky top-0 z-40 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            <MomentumLogo />
            <div className="flex items-center gap-4">
              <ThemeToggle className="relative top-0 right-0" />
              <UserNav />
            </div>
          </div>
        </div>
      </header>
      <main>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="py-8 md:py-10">
            <div className="flex flex-col items-start justify-between gap-4 border-b pb-6 md:flex-row md:items-center">
              <div>
                <h1 className="text-4xl font-bold tracking-tight">Dashboard</h1>
                <p className="mt-1 text-muted-foreground">
                  Welcome back, {
                    ({
                      employee: mockUsers.u1.name,
                      manager: mockUsers.u5.name,
                      studio: mockUsers.u6.name,
                      executive: mockUsers.u7.name
                    })[role] || mockUsers.u5.name
                  }. Here's your overview.
                </p>
              </div>
              <Tabs
                value={role}
                onValueChange={(value) => setRole(value as 'employee' | 'manager' | 'studio' | 'executive')}
                className="w-full md:w-auto"
              >
                <TabsList className="grid w-full grid-cols-2 md:grid-cols-4">
                  <TabsTrigger value="employee"><BookOpen className="mr-2 h-4 w-4" /> My Learning</TabsTrigger>
                  <TabsTrigger value="manager"><Users className="mr-2 h-4 w-4" /> My Team</TabsTrigger>
                  <TabsTrigger value="studio"><Wand2 className="mr-2 h-4 w-4" /> Content Studio</TabsTrigger>
                  <TabsTrigger value="executive"><BarChart className="mr-2 h-4 w-4" /> Executive</TabsTrigger>
                </TabsList>
              </Tabs>
            </div>
            <div className="mt-8">
              <AnimatePresence mode="wait">
                {isLoading ? (
                  <div className="flex justify-center items-center h-64">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                  </div>
                ) : error ? (
                  <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-destructive/50 bg-destructive/10 p-8 text-center">
                    <AlertTriangle className="h-12 w-12 text-destructive" />
                    <h3 className="mt-4 text-lg font-semibold text-destructive-foreground">Failed to load dashboard data</h3>
                    <p className="mt-2 text-sm text-muted-foreground">{error}</p>
                    <Button onClick={fetchInitialData} variant="destructive" className="mt-4">Try Again</Button>
                  </div>
                ) : (
                  <>
                    {role === 'employee' && <EmployeeDashboard key="employee" />}
                    {role === 'manager' && (
                      <Tabs defaultValue="sonar" className="w-full" key="manager-view">
                        <TabsList>
                          <TabsTrigger value="sonar"><Users className="mr-2 h-4 w-4" />Team Sonar</TabsTrigger>
                          <TabsTrigger value="nudges"><Bell className="mr-2 h-4 w-4" />Nudge Inbox</TabsTrigger>
                        </TabsList>
                        <TabsContent value="sonar" className="mt-6"><ManagerDashboard /></TabsContent>
                        <TabsContent value="nudges" className="mt-6"><ManagerNudgeInbox showToast={showToast} /></TabsContent>
                      </Tabs>
                    )}
                    {role === 'studio' && <ContentReflexStudio key="studio" />}
                    {role === 'executive' && <ExecutiveDashboard key="executive" />}
                  </>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </main>
      <footer className="py-6 text-center text-sm text-muted-foreground">
        <p>Built with ❤️ at Cloudflare.</p>
        <p className="mt-1 text-xs">AI features have usage limits. Please use responsibly.</p>
      </footer>
    </div>
  );
}