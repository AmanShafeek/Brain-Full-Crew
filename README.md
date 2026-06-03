# Brain Crew 🧠📱

A premium, full-stack monorepo featuring a **React Native / Expo mobile app**, an **Express API server**, a **Vite component mockup sandbox**, and automated **OpenAPI codegen** workflows. 

Designed with rich aesthetics, smooth animations, and a cohesive developer experience, **Brain Crew** acts as a unified hub for personal wellness, mood tracking, nutrition logging, and notes capture.

---

## 🏗️ Architecture & Workspace Structure

The project is configured as a **pnpm workspace** using **TypeScript 5.9**. It isolates concerns into separate, package-scoped directories while sharing configurations, build systems, and types.

```
Brain-Full-Crew/
├── artifacts/
│   ├── brain-crew/          # React Native (Expo) Mobile Application
│   ├── api-server/          # Express 5 API Server
│   └── mockup-sandbox/      # Vite-based UI Sandbox & Component Previewer
├── lib/
│   ├── db/                  # PostgreSQL Database Client & Drizzle ORM Schema
│   ├── api-spec/            # OpenAPI Schema Definitions & Orval Configuration
│   ├── api-client-react/    # Auto-generated React-Query Hooks & Client
│   └── api-zod/             # Auto-generated Zod Validation Schemas
├── scripts/                 # Build & Workspace Utility Scripts
├── package.json             # Root Workspace package.json
├── pnpm-workspace.yaml      # Monorepo Workspace configuration
└── tsconfig.json            # Root TypeScript compiler settings
```

---

## ⚡ Tech Stack & Features

### 1. Mobile App (`artifacts/brain-crew`)
*   **Framework**: Expo (React Native) with Expo Router (file-based routing).
*   **Design**: Modern glassmorphic widgets, smooth micro-animations, premium dark mode, and dynamic HSL color-palette customization.
*   **Haptics**: Built-in support for native physical haptic feedback on interactions via `expo-haptics`.
*   **Core Modules**:
    *   **Mood & Wellness Dashboard**: Log daily mood scores (1-5) and check in with visual color-coded emotional stats.
    *   **Nutrition Tracker**: Log meals and calculate daily calorie limits alongside target macros (Protein, Carbs, Fat).
    *   **Notes Capture**: Capture quick thoughts and edit rich persistent reminders.

### 2. API Backend (`artifacts/api-server`)
*   **Framework**: Express 5.
*   **Logger**: Pino with Pino-HTTP and pino-pretty for clean, structured console outputs.
*   **ORM & DB**: Drizzle ORM connecting to PostgreSQL.
*   **Validation**: Strict input validation using auto-generated Zod schemas.

### 3. API Spec & Codegen (`lib/api-spec`, `lib/api-client-react`, `lib/api-zod`)
*   **Specification**: OpenAPI 3.1 schema definitions (`openapi.yaml`).
*   **Code Generation**: Orval compiler automatically reads `openapi.yaml` and updates:
    *   `lib/api-client-react` (React Query hooks and customized fetch mutators).
    *   `lib/api-zod` (Zod schemas matching the parameters and response objects).

### 4. Mockup Sandbox (`artifacts/mockup-sandbox`)
*   **Stack**: Vite + TailwindCSS.
*   **Purpose**: Test UI components in isolation, preview mockups, and develop front-end assets fast.

---

## 🚀 Getting Started

### 📋 Prerequisites
*   **Node.js**: v24+
*   **Package Manager**: `pnpm` (strictly enforced at workspace level)

### 💻 Installation
Clone the repository and install workspace-wide dependencies:
```bash
# Clone the repository
git clone https://github.com/AmanShafeek/Brain-Full-Crew.git
cd Brain-Full-Crew

# Install dependencies
pnpm install
```

---

## 🛠️ Development Workflow & Commands

Run commands from the root directory using pnpm filters or directly in the sub-packages.

### 🔄 Codegen (OpenAPI schema changes)
If you update the OpenAPI specifications in `lib/api-spec/openapi.yaml`, regenerate your React hooks and Zod models with:
```bash
pnpm --filter @workspace/api-spec run codegen
```

### 🗄️ Database Management
Before launching the server, apply database schema changes or push changes directly to your local Postgres database:
```bash
# Push database changes to PostgreSQL schema
pnpm --filter @workspace/db run push

# Force push database changes
pnpm --filter @workspace/db run push-force
```

### 🌐 Running the Servers
```bash
# Start the Express API Backend
pnpm --filter @workspace/api-server run dev

# Start the Expo Mobile Packager (Web & Mobile Simulators)
pnpm --filter @workspace/brain-crew run dev

# Start the Vite Mockup Sandbox
pnpm --filter @workspace/mockup-sandbox run dev
```

### 🧪 Quality Checks & Compilation
Ensure the entire workspace compiles, passes type-checking, and bundles cleanly:
```bash
# Perform full workspace TypeScript verification
pnpm run typecheck

# Build all internal packages & bundles
pnpm run build
```

---

## 📄 License
This project is licensed under the [MIT License](LICENSE).
