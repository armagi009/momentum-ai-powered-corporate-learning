import { motion } from 'framer-motion';
import { LearningCard } from './LearningCard';
import { useMomentumStore } from '@/hooks/use-momentum-store';
export function EmployeeDashboard() {
  const learningFeed = useMomentumStore((s) => s.learningFeed);
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      className="space-y-8"
    >
      <div>
        <h2 className="text-3xl font-bold tracking-tight text-foreground">Today's Learning Feed</h2>
        <p className="text-muted-foreground">Your personalized 15-minute playlist to close skill gaps.</p>
      </div>
      {learningFeed.length > 0 ? (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {learningFeed.map((module, index) => (
            <LearningCard key={module.id} module={module} index={index} />
          ))}
        </div>
      ) : (
        <div className="text-center py-16 text-muted-foreground">
          <p>Your learning feed is empty for today. Great job staying ahead!</p>
        </div>
      )}
    </motion.div>
  );
}