import { motion } from 'framer-motion';
import { Video, FileText, Puzzle, Bot, Users } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import type { LearningModule } from '@/lib/momentum-data';
import { cn } from '@/lib/utils';
import { useLearningStore } from '@/hooks/use-learning-store';
const iconMap = {
  Video: <Video className="h-5 w-5" />,
  Article: <FileText className="h-5 w-5" />,
  Quiz: <Puzzle className="h-5 w-5" />,
  Simulation: <Bot className="h-5 w-5" />,
  'Peer Challenge': <Users className="h-5 w-5" />,
};
interface LearningCardProps {
  module: LearningModule;
  index: number;
}
export function LearningCard({ module, index }: LearningCardProps) {
  const openModule = useLearningStore((s) => s.openModule);
  const isCompleted = module.progress === 100;
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
      whileHover={{ y: -4 }}
      whileTap={{ scale: 0.98 }}
    >
      <Card
        className={cn(
          "overflow-hidden transition-shadow duration-300 ease-in-out hover:shadow-xl cursor-pointer h-full flex flex-col",
          isCompleted && "bg-muted/50"
        )}
        onClick={() => openModule(module)}
      >
        <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-2">
          <div className="space-y-1.5">
            <Badge variant="outline" className="mb-2">{module.skill}</Badge>
            <CardTitle className="text-lg font-semibold">{module.title}</CardTitle>
          </div>
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
            {iconMap[module.type]}
          </div>
        </CardHeader>
        <CardContent className="pb-4 flex-grow">
          <div className="flex items-center justify-between text-sm text-muted-foreground">
            <span>{module.type}</span>
            <span>{module.durationMinutes} min</span>
          </div>
        </CardContent>
        <CardFooter className="p-0 mt-auto">
          <div className="relative w-full">
            <Progress value={module.progress} className="h-2 rounded-none" />
            {isCompleted && (
              <div className="absolute inset-0 flex items-center justify-center bg-green-500/20">
                <span className="text-xs font-bold text-green-800 dark:text-green-300">Completed</span>
              </div>
            )}
          </div>
        </CardFooter>
      </Card>
    </motion.div>
  );
}