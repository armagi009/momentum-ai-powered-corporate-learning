import { Agent } from 'agents';
import type { Env } from './core-utils';
import type { ChatState, LearningModule, Nudge, Project, RoiData } from './types';
import { ChatHandler } from './chat';
import { API_RESPONSES } from './config';
import { createMessage } from './utils';
import { employeeLearningFeed, managerProjects, managerNudges, mockRoiData } from '../src/lib/momentum-data';
// Extend ChatState to include our L&D data
interface LdChatState extends ChatState {
  learningFeed: LearningModule[];
  projects: Project[];
  nudges: Nudge[];
  roiData: RoiData;
  generatedModules: LearningModule[];
}
export class ChatAgent extends Agent<Env, LdChatState> {
  private chatHandler?: ChatHandler;
  // Initial state for new chat sessions, now with L&D data
  initialState: LdChatState = {
    messages: [],
    sessionId: crypto.randomUUID(),
    isProcessing: false,
    model: 'google-ai-studio/gemini-2.5-flash',
    learningFeed: employeeLearningFeed,
    projects: managerProjects,
    nudges: managerNudges,
    roiData: mockRoiData,
    generatedModules: [],
  };
  async onStart(): Promise<void> {
    this.chatHandler = new ChatHandler(
      this.env.CF_AI_BASE_URL ,
      this.env.CF_AI_API_KEY,
      this.state.model
    );
    if (!this.state.roiData) {
      this.setState({ ...this.state, roiData: mockRoiData });
    }
    console.log(`ChatAgent ${this.name} initialized.`);
  }
  async onRequest(request: Request): Promise<Response> {
    try {
      const url = new URL(request.url);
      const method = request.method;
      const path = url.pathname;
      // L&D Platform Routes
      if (method === 'GET' && path === '/learning-feed') return this.handleGetLearningFeed();
      if (method === 'GET' && path === '/manager-projects') return this.handleGetManagerProjects();
      if (method === 'GET' && path === '/manager-nudges') return this.handleGetManagerNudges();
      if (method === 'POST' && path === '/content-create') return this.handleCreateContent(await request.json());
      if (method === 'GET' && path === '/executive-roi') return this.handleGetRoiData();
      // Dynamic Content & Persistence Routes
      if (method === 'POST' && path === '/learning-add') return this.handleAddContent(await request.json());
      if (method === 'POST' && path === '/learning-progress') return this.handleUpdateModuleProgress(await request.json());
      if (method === 'POST' && path === '/manager-dismiss-nudge') return this.handleDismissNudge(await request.json());
      // Original Chat Routes
      if (method === 'GET' && path === '/messages') return this.handleGetMessages();
      if (method === 'POST' && path === '/chat') return this.handleChatMessage(await request.json());
      if (method === 'DELETE' && path === '/clear') return this.handleClearMessages();
      if (method === 'POST' && path === '/model') return this.handleModelUpdate(await request.json());
      return Response.json({ success: false, error: API_RESPONSES.NOT_FOUND }, { status: 404 });
    } catch (error) {
      console.error('Request handling error:', error);
      return Response.json({ success: false, error: API_RESPONSES.INTERNAL_ERROR }, { status: 500 });
    }
  }
  // --- L&D Platform Handlers ---
  private handleGetLearningFeed(): Response {
    const combinedFeed = [...(this.state.learningFeed || []), ...(this.state.generatedModules || [])];
    return Response.json({ success: true, data: combinedFeed });
  }
  private handleGetManagerProjects(): Response {
    return Response.json({ success: true, data: this.state.projects || [] });
  }
  private handleGetManagerNudges(): Response {
    return Response.json({ success: true, data: this.state.nudges || [] });
  }
  private handleGetRoiData(): Response {
    return Response.json({ success: true, data: this.state.roiData });
  }
  private handleAddContent(module: LearningModule): Response {
    if (!module || !module.id || !module.title) {
      return Response.json({ success: false, error: 'Invalid module data provided.' }, { status: 400 });
    }
    const currentGenerated = this.state.generatedModules || [];
    this.setState({
      ...this.state,
      generatedModules: [...currentGenerated, module],
    });
    return Response.json({ success: true, data: module });
  }
  private handleUpdateModuleProgress(body: { moduleId: string; progress: number }): Response {
    const { moduleId, progress } = body;
    if (!moduleId || typeof progress !== 'number' || progress < 0 || progress > 100) {
      return Response.json({ success: false, error: 'Invalid module ID or progress value.' }, { status: 400 });
    }
    let moduleUpdated = false;
    const currentGenerated = this.state.generatedModules || [];
    const updatedGeneratedModules = currentGenerated.map(m => {
      if (m.id === moduleId) {
        moduleUpdated = true;
        return { ...m, progress };
      }
      return m;
    });
    const currentFeed = this.state.learningFeed || [];
    const updatedLearningFeed = currentFeed.map(m => {
      if (m.id === moduleId && !moduleUpdated) {
        moduleUpdated = true;
        return { ...m, progress };
      }
      return m;
    });
    if (!moduleUpdated) {
      return Response.json({ success: false, error: 'Module not found.' }, { status: 404 });
    }
    this.setState({
      ...this.state,
      learningFeed: updatedLearningFeed,
      generatedModules: updatedGeneratedModules,
    });
    return Response.json({ success: true, data: { moduleId, progress } });
  }
  private handleDismissNudge(body: { nudgeId: string }): Response {
    const { nudgeId } = body;
    if (!nudgeId) {
      return Response.json({ success: false, error: 'Nudge ID is required.' }, { status: 400 });
    }
    const currentNudges = this.state.nudges || [];
    const initialCount = currentNudges.length;
    const updatedNudges = currentNudges.filter(n => n.id !== nudgeId);
    if (updatedNudges.length === initialCount) {
      return Response.json({ success: false, error: 'Nudge not found.' }, { status: 404 });
    }
    this.setState({
      ...this.state,
      nudges: updatedNudges,
    });
    return Response.json({ success: true, data: { nudgeId } });
  }
  private async handleCreateContent(body: { text: string }): Promise<Response> {
    const { text } = body;
    if (!this.chatHandler) {
        return Response.json({ success: false, error: "Chat handler not initialized." }, { status: 500 });
    }
    if (!text || typeof text !== 'string' || text.trim().length < 10) {
      return Response.json({ success: false, error: 'Invalid source text provided. Please provide more detail.' }, { status: 400 });
    }
    const systemPrompt = `
      You are an expert instructional designer. Your task is to analyze the provided text and generate a single, structured micro-learning module in a valid JSON format.
      The JSON object must strictly follow this structure:
      {
        "id": "string",
        "title": "string",
        "type": "string (must be one of: 'Video', 'Quiz', 'Simulation', 'Article', 'Peer Challenge')",
        "durationMinutes": "number (between 5 and 20)",
        "skill": "string (a concise skill name, e.g., 'Compliance Training', 'Sales Technique', 'AI Ethics')",
        "progress": "number (must be 0)"
      }
      Do NOT include any text, explanation, or markdown formatting outside of the JSON object. Your entire response must be only the JSON object.
    `;
    const userPrompt = `Generate a learning module from this text: "${text}"`;
    try {
      const aiResponse = await this.chatHandler.generateJson(systemPrompt, userPrompt);
      if (!aiResponse) {
        throw new Error("AI did not return a response.");
      }
      // Clean the response to ensure it's just the JSON object
      const jsonString = aiResponse.replace(/```json/g, '').replace(/```/g, '').trim();
      const generatedModule = JSON.parse(jsonString) as Omit<LearningModule, 'id' | 'progress'>;
      // Validate and structure the final module
      const finalModule: LearningModule = {
        ...generatedModule,
        id: `gen-${crypto.randomUUID()}`,
        progress: 0,
      };
      return Response.json({ success: true, data: finalModule });
    } catch (error) {
      console.error("AI content generation failed:", error);
      return Response.json({ success: false, error: "Failed to generate content from AI. The response might not be valid JSON. Please try again." }, { status: 500 });
    }
  }
  // --- Original Chat Handlers ---
  private handleGetMessages(): Response {
    return Response.json({ success: true, data: this.state });
  }
  private async handleChatMessage(body: { message: string; model?: string; stream?: boolean }): Promise<Response> {
    // This function remains largely the same as before
    const { message, model } = body;
    if (!message?.trim()) {
      return Response.json({ success: false, error: API_RESPONSES.MISSING_MESSAGE }, { status: 400 });
    }
    if (model && model !== this.state.model) {
      this.setState({ ...this.state, model });
      this.chatHandler?.updateModel(model);
    }
    const userMessage = createMessage('user', message.trim());
    const updatedMessages = [...this.state.messages, userMessage];
    this.setState({ ...this.state, messages: updatedMessages, isProcessing: true });
    if (!this.chatHandler) {
      this.setState({ ...this.state, isProcessing: false });
      return Response.json({ success: false, error: 'Chat handler not initialized.' }, { status: 500 });
    }
    try {
      // Call the correct method `processMessage` with message and history
      const aiResponse = await this.chatHandler.processMessage(message.trim(), this.state.messages);
      // Handle the object response, extracting the `content` for the message
      const assistantMessage = createMessage('assistant', aiResponse.content || '');
      this.setState({
        ...this.state,
        messages: [...updatedMessages, assistantMessage],
        isProcessing: false,
      });
      return Response.json({ success: true, data: this.state });
    } catch (error) {
      console.error('Chat processing error:', error);
      const errorMessage = createMessage('assistant', 'Sorry, I encountered an error. Please try again.');
      this.setState({
        ...this.state,
        messages: [...updatedMessages, errorMessage],
        isProcessing: false,
      });
      return Response.json({ success: false, error: 'Failed to get response from AI.' }, { status: 500 });
    }
  }
  private handleClearMessages(): Response {
    this.setState({ ...this.state, messages: [] });
    return Response.json({ success: true, data: this.state });
  }
  private handleModelUpdate(body: { model: string }): Response {
    const { model } = body;
    this.setState({ ...this.state, model });
    this.chatHandler?.updateModel(model);
    return Response.json({ success: true, data: this.state });
  }
}