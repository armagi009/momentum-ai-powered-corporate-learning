# Momentum: AI-Powered Corporate Learning

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/armagi009/momentum-ai-powered-corporate-learning)

Momentum is a sophisticated, AI-driven learning experience platform designed to close critical skill gaps within corporations in real-time. It moves beyond generic e-learning by integrating directly into the flow of work. The platform proactively identifies future skill needs by analyzing project roadmaps and employee work artifacts, delivers personalized, bite-sized learning modules that fit into an employee's day, and provides actionable insights to managers and executives. By connecting learning activities directly to business outcomes like project velocity and risk reduction, Momentum makes corporate L&D a strategic driver of growth and adaptability, not just a cost center.

## ⚠️ Important Note on AI Usage

Please be aware that this project utilizes AI capabilities with a shared infrastructure. There is a limit on the number of requests that can be made to the AI servers across all user applications within a given time period. Please use the AI features responsibly.

## Key Features

-   **Skill-Gap Sonar**: Proactively scans employee work and project calendars to flag skill gaps for upcoming milestones.
-   **Personal Learning Feed**: Delivers daily, personalized 15-minute micro-learning playlists (videos, quizzes, challenges) that fit into an employee's schedule.
-   **Manager Nudge**: Provides managers with AI-generated prompts to praise employees and suggests opportunities to apply new skills, directly linking learning to action.
-   **ROI Spotlight**: Offers executives a clear, data-driven view of the correlation between learning investment and key business metrics like project speed and error reduction.
-   **Content Reflex**: Enables subject-matter experts to rapidly create and deploy interactive learning modules from simple voice notes or documents using AI.

## Technology Stack

-   **Frontend**: React, Vite, TypeScript
-   **Backend**: Cloudflare Workers, Hono
-   **State Management**: Zustand
-   **Styling**: Tailwind CSS
-   **UI Components**: shadcn/ui, Radix UI
-   **Animation**: Framer Motion
-   **Icons**: Lucide React
-   **Forms**: React Hook Form, Zod
-   **Data Visualization**: Recharts

## Getting Started

Follow these instructions to get the project up and running on your local machine for development and testing purposes.

### Prerequisites

-   [Bun](https://bun.sh/) installed on your machine.
-   A [Cloudflare account](https://dash.cloudflare.com/sign-up).
-   [Wrangler CLI](https://developers.cloudflare.com/workers/wrangler/install-and-update/) installed and authenticated.

### Installation

1.  **Clone the repository:**
    ```bash
    git clone <repository-url>
    cd momentum
    ```

2.  **Install dependencies:**
    ```bash
    bun install
    ```

### Environment Variables

This project requires Cloudflare AI Gateway credentials. Configure them in your `wrangler.jsonc` file.

1.  **Open `wrangler.jsonc`** in the root of the project.

2.  **Update the `vars` section** with your Cloudflare Account ID, Gateway ID, and API Key:
    ```jsonc
    // wrangler.jsonc
    {
      // ... other configurations
      "vars": {
        "CF_AI_BASE_URL": "https://gateway.ai.cloudflare.com/v1/YOUR_ACCOUNT_ID/YOUR_GATEWAY_ID/openai",
        "CF_AI_API_KEY": "YOUR_CLOUDFLARE_API_KEY"
      }
    }
    ```
    Replace `YOUR_ACCOUNT_ID`, `YOUR_GATEWAY_ID`, and `YOUR_CLOUDFLARE_API_KEY` with your actual credentials.

## Development

To run the application in development mode, which includes hot-reloading for the frontend and a local server for the worker:

```bash
bun run dev
```

This will start the Vite development server for the React application and the Wrangler development server for the Cloudflare Worker. You can access the application at `http://localhost:3000`.

## Deployment

Deploying the application to Cloudflare is a single command. This will build the frontend application, bundle the worker, and deploy both to your Cloudflare account.

1.  **Run the deployment script:**
    ```bash
    bun run deploy
    ```

2.  **Or, deploy with one click:**

    [![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/armagi009/momentum-ai-powered-corporate-learning)

Wrangler will provide you with the URL of your deployed application.

## Project Structure

The codebase is organized into two main directories:

-   `src/`: Contains the frontend React application, including pages, components, hooks, and utility functions.
-   `worker/`: Contains the backend Cloudflare Worker code, including the Hono router, Durable Objects (`ChatAgent`, `AppController`), and API logic.