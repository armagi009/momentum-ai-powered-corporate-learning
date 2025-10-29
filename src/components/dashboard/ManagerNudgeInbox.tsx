import { motion } from 'framer-motion';
import { NudgeCard } from './NudgeCard';
import { useMomentumStore } from '@/hooks/use-momentum-store';
interface ManagerNudgeInboxProps {
  showToast: (type: 'success' | 'error' | 'info', message: string, options?: { description?: string }) => void;
}
export function ManagerNudgeInbox({ showToast }: ManagerNudgeInboxProps) {
  const nudges = useMomentumStore((s) => s.nudges);
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
    >
      {nudges.length > 0 ? (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {nudges.map((nudge, index) => (
            <NudgeCard key={nudge.id} nudge={nudge} index={index} showToast={showToast} />
          ))}
        </div>
      ) : (
        <div className="text-center py-16 text-muted-foreground">
          <p>Your nudge inbox is clear. Well done!</p>
        </div>
      )}
    </motion.div>
  );
}