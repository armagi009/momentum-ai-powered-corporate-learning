import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { useLearningStore } from '@/hooks/use-learning-store';
import { useMomentumStore } from '@/hooks/use-momentum-store';
import { Video, FileText, Puzzle, Bot, Users, CheckCircle } from 'lucide-react';
interface LearningModuleViewerProps {
  showToast: (type: 'success' | 'error' | 'info', message: string, options?: { description?: string }) => void;
}
const iconMap = {
  Video: <Video className="h-5 w-5" />,
  Article: <FileText className="h-5 w-5" />,
  Quiz: <Puzzle className="h-5 w-5" />,
  Simulation: <Bot className="h-5 w-5" />,
  'Peer Challenge': <Users className="h-5 w-5" />,
};
const ModuleContent = ({ type }: { type: string }) => {
  switch (type) {
    case 'Video':
      return (
        <div className="aspect-video bg-muted rounded-lg flex items-center justify-center text-muted-foreground">
          <Video className="h-16 w-16 opacity-50" />
          <p className="absolute">Video player placeholder</p>
        </div>
      );
    case 'Quiz':
      return (
        <div className="space-y-4 p-4 border rounded-lg bg-background">
          <p className="font-semibold">What is the primary benefit of AI-powered L&D?</p>
          <div className="space-y-2">
            <Button variant="outline" className="w-full justify-start">A. Cost reduction</Button>
            <Button variant="outline" className="w-full justify-start">B. Personalized skill gap closure</Button>
            <Button variant="outline" className="w-full justify-start">C. Generic course availability</Button>
          </div>
        </div>
      );
    case 'Article':
        return (
            <div className="space-y-4 p-4 border rounded-lg bg-background max-h-64 overflow-y-auto">
                <h3 className="font-bold text-lg">The Rise of AI in Corporate Learning</h3>
                <p className="text-muted-foreground">Artificial intelligence (AI) is revolutionizing corporate learning and development (L&D) by enabling personalized, adaptive, and scalable training solutions. Unlike traditional one-size-fits-all approaches, AI-powered platforms can analyze individual employee data—from performance reviews to daily work artifacts—to identify specific skill gaps in real time.</p>
                <p className="text-muted-foreground">This data-driven approach allows for the creation of customized learning paths, delivering bite-sized content, or "micro-learning," precisely when it's needed. The result is a more engaged workforce, faster competency development, and a clear return on investment for L&D initiatives.</p>
            </div>
        );
    default:
      return (
        <div className="h-48 bg-muted rounded-lg flex items-center justify-center">
          <p className="text-muted-foreground">Interactive content for "{type}"</p>
        </div>
      );
  }
};
export function LearningModuleViewer({ showToast }: LearningModuleViewerProps) {
  const isOpen = useLearningStore((s) => s.isOpen);
  const currentModule = useLearningStore((s) => s.currentModule);
  const closeModule = useLearningStore((s) => s.closeModule);
  const updateModuleProgress = useMomentumStore((s) => s.updateModuleProgress);
  const handleComplete = () => {
    if (currentModule) {
      updateModuleProgress(currentModule.id, 100);
      showToast('success', 'Module Completed!', { description: `You've finished "${currentModule.title}".` });
      closeModule();
    }
  };
  if (!currentModule) {
    return null;
  }
  const isCompleted = currentModule.progress === 100;
  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && closeModule()}>
      <DialogContent className="sm:max-w-[625px]">
        <DialogHeader>
          <div className="flex items-center gap-4 mb-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary shrink-0">
              {iconMap[currentModule.type]}
            </div>
            <div>
              <DialogTitle className="text-2xl font-bold">{currentModule.title}</DialogTitle>
              <DialogDescription>
                <Badge variant="secondary">{currentModule.skill}</Badge> • {currentModule.durationMinutes} min • {currentModule.type}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>
        <div className="py-4">
          <ModuleContent type={currentModule.type} />
        </div>
        <DialogFooter className="sm:justify-between items-center">
            <div className="w-full sm:w-auto mb-2 sm:mb-0">
                <div className="flex items-center gap-2">
                    <Progress value={currentModule.progress} className="w-24 h-2" />
                    <span className="text-sm text-muted-foreground">{currentModule.progress}% complete</span>
                </div>
            </div>
            <Button onClick={handleComplete} disabled={isCompleted}>
                <CheckCircle className="mr-2 h-4 w-4" />
                {isCompleted ? 'Completed' : 'Mark as Complete'}
            </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}