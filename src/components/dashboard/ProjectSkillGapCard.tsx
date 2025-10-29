import { motion } from 'framer-motion';
import { AlertTriangle, Calendar, Users } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import type { Project, User } from '@/lib/momentum-data';
interface ProjectSkillGapCardProps {
  project: Project;
  index: number;
}
const getInitials = (name: string) => {
  const names = name.split(' ');
  if (names.length > 1) {
    return `${names[0][0]}${names[names.length - 1][0]}`;
  }
  return name.substring(0, 2);
};
const findMissingSkills = (user: User, requiredSkills: string[]): string[] => {
  return requiredSkills.filter(skill => !user.skills.includes(skill));
};
export function ProjectSkillGapCard({ project, index }: ProjectSkillGapCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
    >
      <Card className="transition-all duration-300 ease-in-out hover:shadow-lg hover:-translate-y-1">
        <CardHeader>
          <CardTitle className="text-xl font-bold">{project.name}</CardTitle>
          <CardDescription className="flex items-center gap-4 pt-1">
            <span className="flex items-center gap-1.5"><Calendar className="h-4 w-4" /> {project.dueDate}</span>
            <span className="flex items-center gap-1.5"><Users className="h-4 w-4" /> {project.team.length} Members</span>
          </CardDescription>
        </CardHeader>
        <CardContent>
          <h4 className="mb-3 text-sm font-medium text-foreground">Team Members</h4>
          <div className="flex flex-wrap gap-4">
            <TooltipProvider>
              {project.team.map(member => {
                const missingSkills = findMissingSkills(member, project.requiredSkills);
                const hasGap = missingSkills.length > 0;
                return (
                  <Tooltip key={member.id}>
                    <TooltipTrigger asChild>
                      <div className="relative flex flex-col items-center gap-2 text-center">
                        <Avatar className="h-12 w-12 border-2 border-transparent ring-offset-background transition-all hover:ring-2 hover:ring-ring">
                          <AvatarImage src={member.avatarUrl} alt={member.name} />
                          <AvatarFallback>{getInitials(member.name)}</AvatarFallback>
                        </Avatar>
                        {hasGap && (
                          <div className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full border-2 border-background bg-red-500">
                            <AlertTriangle className="h-3 w-3 text-white" />
                          </div>
                        )}
                        <span className="max-w-[60px] truncate text-xs font-medium">{member.name}</span>
                      </div>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p className="font-semibold">{member.name}</p>
                      <p className="text-muted-foreground">{member.title}</p>
                      {hasGap && (
                        <div className="mt-2 border-t pt-2">
                          <p className="text-xs font-bold text-red-500">Skill Gaps:</p>
                          <ul className="list-disc pl-4 text-xs">
                            {missingSkills.map(skill => <li key={skill}>{skill}</li>)}
                          </ul>
                        </div>
                      )}
                    </TooltipContent>
                  </Tooltip>
                );
              })}
            </TooltipProvider>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}