import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Bot, FileText, Video, Puzzle, Loader2, Wand2, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import type { LearningModule } from '@/lib/momentum-data';
import { useMomentumStore } from '@/hooks/use-momentum-store';
import { toast } from 'sonner';
const iconMap: Record<LearningModule['type'], React.ReactNode> = {
  Video: <Video className="h-5 w-5" />,
  Article: <FileText className="h-5 w-5" />,
  Quiz: <Puzzle className="h-5 w-5" />,
  Simulation: <Bot className="h-5 w-5" />,
  'Peer Challenge': <Sparkles className="h-5 w-5" />,
};
export function ContentReflexStudio() {
  const [sourceText, setSourceText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);
  const [generatedModule, setGeneratedModule] = useState<LearningModule | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isPublished, setIsPublished] = useState(false);
  const fetchInitialData = useMomentumStore((s) => s.fetchInitialData);
  const handleGenerate = async () => {
    if (!sourceText.trim()) {
      setError('Please enter some source material to generate a module.');
      return;
    }
    setIsLoading(true);
    setError(null);
    setGeneratedModule(null);
    setIsPublished(false);
    try {
      const response = await fetch('/api/content/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: sourceText }),
      });
      const data = await response.json();
      if (!response.ok || !data.success) {
        throw new Error(data.error || 'Failed to generate content. Please try again.');
      }
      setGeneratedModule(data.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unknown error occurred.');
    } finally {
      setIsLoading(false);
    }
  };
  const handlePublish = async () => {
    if (!generatedModule) return;
    setIsPublishing(true);
    try {
      const response = await fetch('/api/learning/add', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(generatedModule),
      });
      const data = await response.json();
      if (!response.ok || !data.success) {
        throw new Error(data.error || 'Failed to publish module.');
      }
      toast.success('Module Published!', { description: `"${generatedModule.title}" is now available to employees.` });
      setIsPublished(true);
      await fetchInitialData(); // Refresh data across the app
      // Reset state for the next creation
      setSourceText('');
      setGeneratedModule(null);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An unknown error occurred.';
      toast.error('Publishing Failed', { description: errorMessage });
    } finally {
      setIsPublishing(false);
    }
  };
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      className="space-y-8"
    >
      <div>
        <h2 className="text-3xl font-bold tracking-tight text-foreground flex items-center gap-2">
          <Wand2 className="h-8 w-8 text-primary" />
          Content Reflex Studio
        </h2>
        <p className="text-muted-foreground">
          Transform raw text into engaging micro-learning modules with AI.
        </p>
      </div>
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
        <Card className="h-full">
          <CardHeader>
            <CardTitle>1. Provide Source Material</CardTitle>
            <CardDescription>
              Paste a voice note transcript, document, or any text.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <Textarea
              placeholder="e.g., 'A new compliance regulation requires all sales staff to understand the updated data privacy policy...'"
              className="min-h-[250px] flex-grow resize-none"
              value={sourceText}
              onChange={(e) => setSourceText(e.target.value)}
              disabled={isLoading}
            />
            <Button onClick={handleGenerate} disabled={isLoading || !sourceText.trim()} className="w-full">
              {isLoading ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Sparkles className="mr-2 h-4 w-4" />
              )}
              Generate Module
            </Button>
            {error && <p className="text-sm text-destructive text-center mt-2">{error}</p>}
          </CardContent>
        </Card>
        <Card className="h-full">
          <CardHeader>
            <CardTitle>2. Review & Publish</CardTitle>
            <CardDescription>
              AI will generate an interactive module based on your input.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <AnimatePresence mode="wait">
              {isLoading ? (
                <motion.div
                  key="loader"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex h-[250px] flex-col items-center justify-center gap-4 rounded-lg border-2 border-dashed bg-muted/50"
                >
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                  <p className="text-muted-foreground">Generating module...</p>
                </motion.div>
              ) : generatedModule ? (
                <motion.div
                  key="module"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="space-y-4"
                >
                  <div className="flex items-center justify-between rounded-lg border p-4">
                    <div>
                      <Badge variant="secondary" className="mb-2">{generatedModule.skill}</Badge>
                      <h3 className="text-lg font-semibold">{generatedModule.title}</h3>
                    </div>
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary shrink-0">
                      {iconMap[generatedModule.type]}
                    </div>
                  </div>
                  <div className="text-sm text-muted-foreground flex items-center justify-between">
                    <span>Type: {generatedModule.type}</span>
                    <span>Duration: {generatedModule.durationMinutes} min</span>
                  </div>
                  <Separator />
                  <p className="text-sm text-muted-foreground">
                    This is a preview of the generated module. In a real scenario, you would see the interactive content here.
                  </p>
                  <Button className="w-full" variant="default" onClick={handlePublish} disabled={isPublishing || isPublished}>
                    {isPublishing ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : isPublished ? <CheckCircle className="mr-2 h-4 w-4" /> : null}
                    {isPublished ? 'Published' : 'Publish to Teams'}
                  </Button>
                </motion.div>
              ) : (
                <div className="flex h-[250px] flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed bg-muted/50">
                  <Wand2 className="h-8 w-8 text-muted-foreground/50" />
                  <p className="text-center text-muted-foreground">
                    Your generated module preview will appear here.
                  </p>
                </div>
              )}
            </AnimatePresence>
          </CardContent>
        </Card>
      </div>
    </motion.div>
  );
}