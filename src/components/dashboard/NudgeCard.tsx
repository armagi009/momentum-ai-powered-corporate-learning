import { motion } from 'framer-motion';
import { Award, Send, UserCheck } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import type { Nudge } from '@/lib/momentum-data';
import { useMomentumStore } from '@/hooks/use-momentum-store';
interface NudgeCardProps {
  nudge: Nudge;
  index: number;
  showToast: (type: 'success' | 'error' | 'info', message: string, options?: { description?: string }) => void;
}
const getInitials = (name: string) => {
  const names = name.split(' ');
  return names.length > 1 ? `${names[0][0]}${names[names.length - 1][0]}` : name.substring(0, 2);
};
export function NudgeCard({ nudge, index, showToast }: NudgeCardProps) {
  const dismissNudge = useMomentumStore((s) => s.dismissNudge);
  const handleAction = () => {
    dismissNudge(nudge.id);
    showToast('success', 'Action Completed', { description: `Nudge for ${nudge.employee.name} has been handled.` });
  };
  const iconMap = {
    praise: <Award className="h-5 w-5 text-yellow-500" />,
    action: <UserCheck className="h-5 w-5 text-blue-500" />,
  };
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      layout
    >
      <Card className="transition-all duration-300 ease-in-out hover:shadow-md">
        <CardHeader className="flex flex-row items-start gap-4 space-y-0 pb-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-muted shrink-0">
            {iconMap[nudge.type]}
          </div>
          <div className="flex-grow">
            <p className="text-sm font-medium text-foreground">{nudge.text}</p>
            <p className="text-xs text-muted-foreground">{nudge.context}</p>
          </div>
        </CardHeader>
        <CardContent className="pb-4 pt-0">
          <div className="flex items-center gap-3 rounded-md border bg-background p-3">
            <Avatar>
              <AvatarImage src={nudge.employee.avatarUrl} alt={nudge.employee.name} />
              <AvatarFallback>{getInitials(nudge.employee.name)}</AvatarFallback>
            </Avatar>
            <div>
              <p className="text-sm font-semibold">{nudge.employee.name}</p>
              <p className="text-xs text-muted-foreground">{nudge.employee.title}</p>
            </div>
          </div>
        </CardContent>
        <CardFooter>
          <Button className="w-full" onClick={handleAction}>
            <Send className="mr-2 h-4 w-4" />
            {nudge.actionText}
          </Button>
        </CardFooter>
      </Card>
    </motion.div>
  );
}