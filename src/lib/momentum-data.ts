export type User = {
  id: string;
  name: string;
  avatarUrl: string;
  title: string;
  skills: string[];
};
export type LearningModule = {
  id: string;
  title: string;
  type: 'Video' | 'Quiz' | 'Simulation' | 'Article' | 'Peer Challenge';
  durationMinutes: number;
  skill: string;
  progress: number; // 0 to 100
};
export type Project = {
  id: string;
  name: string;
  dueDate: string;
  requiredSkills: string[];
  team: User[];
};
export type Nudge = {
  id: string;
  type: 'praise' | 'action';
  text: string;
  context: string;
  employee: User;
  actionText: string;
};
export type RoiData = {
  kpis: {
    learningSpend: number;
    competencyLift: number;
    timeToCompetencyDays: number;
    engagementRate: number;
  };
  charts: {
    velocity: { month: string; velocity: number }[];
    errorRate: { month: string; rate: number }[];
    engagement: { month: string; rate: number }[];
  };
};
export const mockUsers: Record<string, User> = {
  u1: { id: 'u1', name: 'Alice Johnson', avatarUrl: 'https://i.pravatar.cc/150?u=a042581f4e29026704d', title: 'Frontend Engineer', skills: ['React', 'TypeScript', 'AI Ethics'] },
  u2: { id: 'u2', name: 'Bob Williams', avatarUrl: 'https://i.pravatar.cc/150?u=a042581f4e29026705d', title: 'Backend Engineer', skills: ['Node.js', 'Python'] },
  u3: { id: 'u3', name: 'Charlie Brown', avatarUrl: 'https://i.pravatar.cc/150?u=a042581f4e29026706d', title: 'Data Scientist', skills: ['Python', 'Data Science', 'AI Ethics'] },
  u4: { id: 'u4', name: 'Diana Prince', avatarUrl: 'https://i.pravatar.cc/150?u=a042581f4e29026707d', title: 'UX Designer', skills: ['Figma', 'User Research'] },
  u5: { id: 'u5', name: 'Ethan Hunt', avatarUrl: 'https://i.pravatar.cc/150?u=a042581f4e29026708d', title: 'Project Manager', skills: ['Agile', 'Prompt Engineering'] },
  u6: { id: 'u6', name: 'Fiona Glenanne', avatarUrl: 'https://i.pravatar.cc/150?u=a042581f4e29026709d', title: 'Content Strategist', skills: ['Copywriting', 'Storyboarding'] },
  u7: { id: 'u7', name: 'George Mason', avatarUrl: 'https://i.pravatar.cc/150?u=a042581f4e29026710d', title: 'Chief Financial Officer', skills: ['Financial Modeling', 'Risk Analysis'] },
};
export const employeeLearningFeed: LearningModule[] = [
  { id: 'lm1', title: 'Advanced Prompt Engineering Techniques', type: 'Video', durationMinutes: 12, skill: 'Prompt Engineering', progress: 25 },
  { id: 'lm2', title: 'AI Ethics in Practice: A Case Study', type: 'Article', durationMinutes: 8, skill: 'AI Ethics', progress: 75 },
  { id: 'lm3', title: 'Interactive Quiz: Data Science Fundamentals', type: 'Quiz', durationMinutes: 15, skill: 'Data Science', progress: 0 },
  { id: 'lm4', title: 'Code Refactoring Simulation', type: 'Simulation', durationMinutes: 10, skill: 'React', progress: 100 },
  { id: 'lm5', title: 'Peer Challenge: API Design', type: 'Peer Challenge', durationMinutes: 20, skill: 'Node.js', progress: 50 },
];
export const managerProjects: Project[] = [
  {
    id: 'p1',
    name: 'Project Phoenix: AI Integration',
    dueDate: 'Next Month',
    requiredSkills: ['React', 'Prompt Engineering', 'AI Ethics'],
    team: [mockUsers.u1, mockUsers.u2, mockUsers.u4],
  },
  {
    id: 'p2',
    name: 'Data Analytics Dashboard',
    dueDate: 'In 3 Weeks',
    requiredSkills: ['Data Science', 'Python', 'React'],
    team: [mockUsers.u1, mockUsers.u3, mockUsers.u5],
  },
];
export const managerNudges: Nudge[] = [
  {
    id: 'n1',
    type: 'praise',
    text: 'Praise Alice for completing the "AI Ethics" module.',
    context: 'Completed 15m ago. Reduces project risk by 8%.',
    employee: mockUsers.u1,
    actionText: 'Send Praise',
  },
  {
    id: 'n2',
    type: 'action',
    text: 'Assign Charlie to the client pitch next week.',
    context: 'He just finished the "Data Science Fundamentals" quiz with a 95% score.',
    employee: mockUsers.u3,
    actionText: 'Add to Meeting',
  },
  {
    id: 'n3',
    type: 'praise',
    text: 'Recognize Bob for his progress in Python.',
    context: 'He has completed 3 Python-related modules this week.',
    employee: mockUsers.u2,
    actionText: 'Send Praise',
  },
];
export const mockRoiData: RoiData = {
  kpis: {
    learningSpend: 125000,
    competencyLift: 18,
    timeToCompetencyDays: 45,
    engagementRate: 82,
  },
  charts: {
    velocity: [
      { month: 'Jan', velocity: 65 },
      { month: 'Feb', velocity: 70 },
      { month: 'Mar', velocity: 72 },
      { month: 'Apr', velocity: 78 },
      { month: 'May', velocity: 85 },
      { month: 'Jun', velocity: 92 },
    ],
    errorRate: [
      { month: 'Jan', rate: 5.2 },
      { month: 'Feb', rate: 5.1 },
      { month: 'Mar', rate: 4.8 },
      { month: 'Apr', rate: 4.5 },
      { month: 'May', rate: 4.1 },
      { month: 'Jun', rate: 3.8 },
    ],
    engagement: [
      { month: 'Jan', rate: 60 },
      { month: 'Feb', rate: 65 },
      { month: 'Mar', rate: 75 },
      { month: 'Apr', rate: 78 },
      { month: 'May', rate: 80 },
      { month: 'Jun', rate: 82 },
    ],
  },
};