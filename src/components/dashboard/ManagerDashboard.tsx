import { motion } from 'framer-motion';
import { ProjectSkillGapCard } from './ProjectSkillGapCard';
import { useMomentumStore } from '@/hooks/use-momentum-store';
export function ManagerDashboard() {
  const projects = useMomentumStore((s) => s.projects);
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      className="space-y-8"
    >
      <div>
        <h2 className="text-3xl font-bold tracking-tight text-foreground">Team Skill Sonar</h2>
        <p className="text-muted-foreground">Proactively identify skill gaps for upcoming projects.</p>
      </div>
      {projects.length > 0 ? (
        <div className="space-y-6">
          {projects.map((project, index) => (
            <ProjectSkillGapCard key={project.id} project={project} index={index} />
          ))}
        </div>
      ) : (
        <div className="text-center py-16 text-muted-foreground">
          <p>No active projects to display.</p>
        </div>
      )}
    </motion.div>
  );
}