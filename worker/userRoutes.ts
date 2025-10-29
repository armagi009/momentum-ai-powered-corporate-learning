import { Hono } from "hono";
import { getAgentByName } from 'agents';
import { ChatAgent } from './agent';
import { API_RESPONSES } from './config';
import { Env, getAppController, registerSession, unregisterSession } from "./core-utils";
/**
 * DO NOT MODIFY THIS FUNCTION. Only for your reference.
 */
export function coreRoutes(app: Hono<{ Bindings: Env }>) {
    // Use this API for conversations. **DO NOT MODIFY**
    app.all('/api/chat/:sessionId/*', async (c) => {
        try {
        const sessionId = c.req.param('sessionId');
        const agent = await getAgentByName<Env, ChatAgent>(c.env.CHAT_AGENT, sessionId); // Get existing agent or create a new one if it doesn't exist, with sessionId as the name
        const url = new URL(c.req.url);
        url.pathname = url.pathname.replace(`/api/chat/${sessionId}`, '');
        return agent.fetch(new Request(url.toString(), {
            method: c.req.method,
            headers: c.req.header(),
            body: c.req.method === 'GET' || c.req.method === 'DELETE' ? undefined : c.req.raw.body
        }));
        } catch (error) {
        console.error('Agent routing error:', error);
        return c.json({
            success: false,
            error: API_RESPONSES.AGENT_ROUTING_FAILED
        }, { status: 500 });
        }
    });
}
export function userRoutes(app: Hono<{ Bindings: Env }>) {
    // This single agent instance will act as our mock database for the L&D platform
    const getLdAgent = async (c: any) => {
        return await getAgentByName<Env, ChatAgent>(c.env.CHAT_AGENT, 'ld-platform-data');
    }
    // 🤖 AI Extension Point: L&D Platform Routes
    app.get('/api/learning/feed', async (c) => {
        const agent = await getLdAgent(c);
        return agent.fetch(new Request(new URL(c.req.url).origin + '/learning-feed', c.req.raw));
    });
    app.post('/api/learning/add', async (c) => {
        const agent = await getLdAgent(c);
        return agent.fetch(new Request(new URL(c.req.url).origin + '/learning-add', c.req.raw));
    });
    app.post('/api/learning/progress', async (c) => {
        const agent = await getLdAgent(c);
        return agent.fetch(new Request(new URL(c.req.url).origin + '/learning-progress', c.req.raw));
    });
    app.get('/api/manager/projects', async (c) => {
        const agent = await getLdAgent(c);
        return agent.fetch(new Request(new URL(c.req.url).origin + '/manager-projects', c.req.raw));
    });
    app.get('/api/manager/nudges', async (c) => {
        const agent = await getLdAgent(c);
        return agent.fetch(new Request(new URL(c.req.url).origin + '/manager-nudges', c.req.raw));
    });
    app.post('/api/manager/dismiss-nudge', async (c) => {
        const agent = await getLdAgent(c);
        return agent.fetch(new Request(new URL(c.req.url).origin + '/manager-dismiss-nudge', c.req.raw));
    });
    app.post('/api/content/create', async (c) => {
        const agent = await getLdAgent(c);
        return agent.fetch(new Request(new URL(c.req.url).origin + '/content-create', c.req.raw));
    });
    app.get('/api/executive/roi', async (c) => {
        const agent = await getLdAgent(c);
        return agent.fetch(new Request(new URL(c.req.url).origin + '/executive-roi', c.req.raw));
    });
    // Session Management Routes
    app.get('/api/sessions', async (c) => {
        try {
            const controller = getAppController(c.env);
            const sessions = await controller.listSessions();
            return c.json({ success: true, data: sessions });
        } catch (error) {
            console.error('Failed to list sessions:', error);
            return c.json({
                success: false,
                error: 'Failed to retrieve sessions'
            }, { status: 500 });
        }
    });
    app.post('/api/sessions', async (c) => {
        try {
            const body = await c.req.json().catch(() => ({}));
            const { title, sessionId: providedSessionId, firstMessage } = body;
            const sessionId = providedSessionId || crypto.randomUUID();
            let sessionTitle = title;
            if (!sessionTitle) {
                const now = new Date();
                const dateTime = now.toLocaleString([], { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' });
                if (firstMessage && firstMessage.trim()) {
                    const cleanMessage = firstMessage.trim().replace(/\s+/g, ' ');
                    const truncated = cleanMessage.length > 40 ? cleanMessage.slice(0, 37) + '...' : cleanMessage;
                    sessionTitle = `${truncated} • ${dateTime}`;
                } else {
                    sessionTitle = `Chat ${dateTime}`;
                }
            }
            await registerSession(c.env, sessionId, sessionTitle);
            return c.json({ success: true, data: { sessionId, title: sessionTitle } });
        } catch (error) {
            console.error('Failed to create session:', error);
            return c.json({ success: false, error: 'Failed to create session' }, { status: 500 });
        }
    });
    app.delete('/api/sessions/:sessionId', async (c) => {
        try {
            const sessionId = c.req.param('sessionId');
            const deleted = await unregisterSession(c.env, sessionId);
            if (!deleted) {
                return c.json({ success: false, error: 'Session not found' }, { status: 404 });
            }
            return c.json({ success: true, data: { deleted: true } });
        } catch (error) {
            console.error('Failed to delete session:', error);
            return c.json({ success: false, error: 'Failed to delete session' }, { status: 500 });
        }
    });
}