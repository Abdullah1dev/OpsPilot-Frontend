# OpsPilot — Frontend

**AI-Powered Operations Management Platform for Wholesale & Distribution**

OpsPilot is an AI-powered operations platform designed to simplify product management, inventory tracking, and warehouse operations for wholesale and distribution businesses.

This repository contains the frontend application, built with React and TypeScript. It provides a modern SaaS dashboard through which users can manage products, monitor inventory, review stock movements, and interact with AI-powered specialist agents.

---

## Overview

OpsPilot combines traditional operations management with agentic AI capabilities.

The frontend communicates with a separate FastAPI backend that handles authentication, authorization, business logic, database operations, and AI orchestration.

### Core Features

- **Dashboard:** Overview of products and inventory quantities with interactive visualizations.
- **Product Management:** Browse, search, create, and update products.
- **Inventory Management:** Monitor stock on hand, reserved quantities, and available inventory.
- **Inventory Movements:** Record stock receipts, issues, and adjustments.
- **Movement History:** Review historical inventory movements with search and filtering.
- **AI Assistant:** Ask natural-language questions about products, inventory, and stock movements.
- **Authentication:** Secure login and protected application routes.
- **Responsive Interface:** Dashboard experience designed for desktop and mobile devices.

---

## AI Assistant

OpsPilot includes an agentic AI system that allows users to interact with operational data using natural language.

The frontend sends questions to the backend AI endpoint, which routes requests to specialized agents through a supervisor.

Supported capabilities include:

- Product information retrieval.
- Inventory availability queries.
- Inventory movement history.
- Handling ambiguous product requests.
- Handling unsupported questions and unavailable records.

The AI Assistant uses the backend's specialist-agent orchestration. Business data is retrieved through backend tools rather than being invented by the frontend.

**Note:** AI responses depend on the availability and response time of the configured LLM provider.

---

## Technology Stack

| Technology | Purpose |
|---|---|
| React | User interface |
| TypeScript | Type-safe development |
| Vite | Development server and build tooling |
| Tailwind CSS v4 | Styling |
| shadcn/ui | Reusable UI components |
| React Router | Application routing |
| Axios | HTTP communication |
| Recharts | Data visualization |
| Lucide React | Icons |
| ESLint | Code quality |

---

## Architecture

The frontend follows a feature-oriented structure, separating application infrastructure, reusable components, and business features.

```text
src/
├── app/
│   ├── providers/
│   └── router/
│
├── components/
│   ├── layout/
│   └── ui/
│
├── features/
│   ├── auth/
│   ├── dashboard/
│   ├── products/
│   ├── inventory/
│   ├── movements/
│   └── ai-assistant/
│
├── hooks/
├── lib/
│   ├── api/
│   └── utils/
│
├── styles/
├── types/
├── App.tsx
└── main.tsx
```

### Architectural Principles

- Feature-based organization.
- Separation of API communication and UI components.
- Shared authentication and API infrastructure.
- Protected application routes.
- Reusable UI components.
- Lazy-loaded application routes.
- Type-safe API integration.
- Explicit loading, empty, and error states.

---

## Backend Integration

The frontend communicates with the separate OpsPilot FastAPI backend.

The backend is responsible for:

- Authentication and JWT generation.
- Role-based access control (RBAC).
- Product and inventory business logic.
- Inventory movement validation.
- PostgreSQL database operations.
- AI supervisor and specialist-agent orchestration.

### API Integration

The frontend uses Axios for HTTP requests and attaches the authenticated user's bearer token to protected API requests.

The primary backend endpoints include:

| Endpoint | Purpose |
|---|---|
| `POST /auth/login` | User authentication |
| `POST /auth/register` | User registration |
| `GET /products` | Retrieve products |
| `POST /products` | Create a product |
| `PATCH /products/{id}` | Update a product |
| `GET /inventory` | Retrieve inventory for a specified product |
| `GET /inventory/{product_id}/movements` | Retrieve movement history |
| `POST /inventory/{product_id}/movements` | Record an inventory movement |
| `POST /ai/query` | Submit a natural-language AI query |

**Important:** The backend enforces permissions. Frontend navigation or UI visibility is not a substitute for server-side authorization.

---

## Getting Started

### Prerequisites

Make sure you have installed:

- Node.js
- npm
- Git

The OpsPilot backend must also be available for live API integration.

### 1. Clone the repository

```bash
git clone https://github.com/Abdullah1dev/OpsPilot-Frontend.git

cd OpsPilot-Frontend
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Review the provided `.env.example` file and configure the environment variables required by the frontend.

Do not commit real credentials, API secrets, or private environment files.

### 4. Start the development server

```bash
npm run dev
```

Vite will display the local development URL in the terminal.

### 5. Start the backend

Run the separate OpsPilot FastAPI backend and ensure it is available at the development proxy target configured in `vite.config.ts` (currently port `8000`).

The frontend uses the Vite development proxy for API communication.

---

## Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the development server |
| `npm run build` | Create a production build |
| `npm run lint` | Run ESLint checks |
| `npm run preview` | Preview the production build locally |

---

## Authentication and Security

OpsPilot uses JWT-based authentication.

- Users authenticate through the backend login endpoint.
- Protected routes require an authenticated session.
- Bearer tokens are attached to authenticated API requests.
- Authentication state is maintained in frontend memory.
- Expired or invalid sessions are handled through API responses.
- Permission enforcement remains on the backend.

The frontend does not persist authentication tokens in local storage or session storage.

---

## Production Considerations

The development environment uses Vite's proxy to communicate with the backend.

For production deployment, configure a same-origin reverse proxy or an equivalent secure API routing arrangement.

Before deployment:

- Configure production environment variables.
- Set up the production API routing.
- Use HTTPS.
- Protect database credentials and backend secrets.
- Configure production PostgreSQL.
- Verify authentication and authorization workflows.
- Test AI provider availability and timeout handling.
- Run production builds and application tests.

---

## Quality Checks

The project includes build and lint checks.

Run:

```bash
npm run build
npm run lint
```

Both checks should pass before changes are merged.

The application also uses route-level lazy loading to reduce the initial JavaScript bundle size.

---

## Project Status

The main frontend modules have been implemented and integrated:

- Authentication
- Dashboard
- Product Management
- Inventory Management
- Movement History
- AI Assistant

The frontend has been merged into the `main` branch and pushed to GitHub.

**Production deployment and final production-environment verification are the next milestones.**

---

## Repository

**GitHub:** https://github.com/Abdullah1dev/OpsPilot-Frontend

---

## Author

**Abdullah Tahir**

GitHub: https://github.com/Abdullah1dev

LinkedIn: https://www.linkedin.com/in/abdullah-tahir-084307370

---

*OpsPilot — Bringing intelligent automation to wholesale and distribution operations.*
