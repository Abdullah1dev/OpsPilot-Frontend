# OpsPilot Frontend — AI Agent Instructions

## 1. Project Overview

OpsPilot is an AI-powered Operations Platform for Wholesale and Distribution.

The frontend is a separate React application that communicates with the existing OpsPilot FastAPI backend through REST APIs.

The frontend must provide a professional SaaS experience for:
- Authentication
- Dashboard
- Product management
- Inventory management
- Inventory movement history
- AI operations assistant

The backend is a separate repository. Never move backend code into this repository or modify the backend project.

## 2. Mandatory Working Rules

Before implementing anything:

1. Inspect the existing project structure and all relevant configuration files.
2. Inspect package.json and installed dependency versions.
3. Identify existing configuration issues and missing setup.
4. Understand the requirements before proposing implementation.
5. Present a clear implementation plan before making substantial changes.
6. Do not implement the entire application in one task.
7. Work incrementally, feature by feature.
8. Explain important architectural decisions and report which files you change.
9. Never overwrite or delete existing work without explaining why and obtaining approval when appropriate.

Do not assume an API endpoint, request schema, response schema, or authentication format. Verify it before implementation.

## 3. Technology Stack

Use the existing project dependencies where possible:

- React
- TypeScript
- Vite
- Tailwind CSS v4
- shadcn/ui
- Axios
- React Router
- Lucide React
- Recharts

Use the installed versions unless there is a clear compatibility reason to change them.

Do not introduce unnecessary libraries.

## 4. Frontend Architecture

Use a clean, feature-based architecture that supports future growth without overengineering.

Proposed structure:

src/
  app/
    providers/
    router/
  assets/
  components/
    layout/
    ui/
  features/
    auth/
    dashboard/
    products/
    inventory/
    movements/
    ai-assistant/
  hooks/
  lib/
    api/
    utils/
  types/
  styles/

Organize components, hooks, API functions, schemas, and types according to their responsibilities.

Do not put the entire application into App.tsx.

Keep business logic out of presentation components wherever practical.

Avoid unnecessary abstractions and premature complexity.

## 5. Visual Design Requirements

The supplied OpsPilot demo screenshots are the primary visual reference.

Reproduce their visual direction as closely as possible.

The application should have:

- A clean, modern, professional SaaS appearance.
- A consistent sidebar navigation.
- Clear page hierarchy and typography.
- Consistent spacing and alignment.
- Professional cards, tables, forms, and charts.
- Consistent colors, borders, shadows, and corner radii.
- Responsive behavior without sacrificing desktop fidelity.

Do not invent a completely different design system.

Do not use generic dashboard templates as a substitute for the supplied visual references.

If the reference screenshots are not available in the current coding-agent context, ask the developer to provide them. Do not pretend to have seen images from another conversation.

## 6. Backend API Integration

The frontend must use the existing OpsPilot FastAPI backend.

Rules:

- Centralize Axios configuration.
- Use an environment variable for the backend base URL.
- Use VITE_API_BASE_URL.
- Keep API functions separate from UI components.
- Define TypeScript interfaces for verified API contracts.
- Handle API errors consistently.
- Implement loading, success, empty, and error states.
- Do not use fake operational data in the integrated application.
- Do not invent API endpoints or response fields.

Inspect the backend API documentation or source when available.

If the backend contract cannot be verified, ask for the relevant API documentation before implementing that integration.

## 7. Authentication and Authorization

Authentication must follow the existing backend implementation.

Before implementing login:

1. Verify the login endpoint.
2. Verify the request payload.
3. Verify the response structure.
4. Verify how the backend expects authentication credentials or bearer tokens.

Do not guess the authentication flow.

Implement protected routes and role-aware navigation where appropriate.

Roles and permissions may control what the UI displays, but backend authorization remains the security authority.

Never treat frontend permission checks as a replacement for backend RBAC.

Never expose secrets or hardcode credentials.

## 8. TypeScript and Code Quality

- Prefer strict TypeScript.
- Avoid `any` unless genuinely necessary and documented.
- Use reusable components where they provide real value.
- Keep components focused and reasonably small.
- Use meaningful names.
- Avoid duplicated logic.
- Maintain consistent formatting.
- Use accessible labels and controls.
- Follow the project's ESLint configuration.
- Avoid unnecessary dependencies.

## 9. Configuration and Tooling

Inspect and verify:

- Vite configuration.
- TypeScript configuration.
- Tailwind CSS v4 integration.
- `@/` import alias.
- ESLint configuration.
- Environment variable handling.

Resolve the Vite configuration warning concerning `__dirname` and native config loading using a compatible approach.

Initialize shadcn/ui using its current official setup instructions for Tailwind CSS v4.

Do not apply outdated Tailwind CSS v3 configuration instructions.

## 10. Git Workflow

This is the independent OpsPilot-Frontend repository.

- Do not modify the backend repository.
- Use a separate feature branch for each substantial feature.
- Verify changes before merging into main.
- Do not delete remote feature branches.
- Do not commit secrets, environment files, or generated dependencies.
- Do not commit or push without the developer's approval.

## 11. Testing and Verification

Before considering a feature complete:

- Run the production build.
- Run available lint checks.
- Resolve TypeScript errors.
- Verify important user interactions.
- Verify loading, error, and empty states.
- Report any remaining limitations.

Do not claim that something works unless it has been verified.

## 12. Current First Task

Do not build the dashboard or any application feature yet.

Your first task is to inspect the existing repository and report:

1. Current project structure.
2. Installed dependencies and versions.
3. Configuration issues.
4. Tailwind CSS v4 status.
5. Vite and TypeScript alias status.
6. shadcn/ui setup status.
7. Recommended final folder structure.
8. Any missing information needed from the backend.

Then propose a phased implementation plan.

Do not start full application development until the developer reviews and approves the plan.