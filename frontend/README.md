# Flowdo user dashboard

Flowdo is an all-in-one productivity platform designed to help individuals and teams manage projects, track tasks, and stay accountable. It brings project organization, task management, and team collaboration into a single, streamlined workspace.

## Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Installation](#installation)
- [Configuration](#configuration)
- [Available Scripts](#available-scripts)
- [Project Structure](#project-structure)
- [PWA Features](#pwa-features)
- [Development Guidelines](#development-guidelines)
- [Contributing](#contributing)
- [License](#license)

## Overview

This admin console provides administrators with powerful tools to:

- Manage user accounts (athletes, agencies, academies, clubs)
- Monitor platform activity and analytics
- Handle content moderation and reporting
- Configure platform settings and features
- Oversee verification processes
- Generate reports and insights

## Features

<!-- - 🔐 **Secure Authentication** - Role-based access control -->

- 📊 **Analytics Dashboard** - Real-time platform metrics
- 👥 **User Management** - Comprehensive user administration

<!-- - 📱 **PWA Support** - Installable progressive web app -->

- 🌙 **Dark/Light Mode** - Theme switching capability
- 📋 **Data Tables** - Advanced filtering and sorting

<!-- - 🔔 **Notifications** - Real-time admin alerts -->

- 📈 **Reporting** - Detailed platform reports

## Tech Stack

- **Framework**: React 19 with TypeScript
- **Routing**: React Router v7
- **Styling**: Tailwind CSS v4
- **State Management**: Zustand
- **Data Fetching**: TanStack Query
- **Forms**: React Hook Form + Zod validation
- **UI Components**: Custom component library
- **PWA**: Vite PWA plugin
- **Build Tool**: Vite
- **Package Manager**: pnpm

## Installation

1. **Clone the Repository:**

   ```bash
   git clone <repository-url>
   cd sportsynced-admin
   ```

2. **Install Dependencies:**

   ```bash
   pnpm install
   ```

3. **Start Development Server:**

   ```bash
   pnpm dev
   ```

   Open [http://localhost:5173](http://localhost:5173) to view the admin console.

## Configuration

Create a `.env` file in the root directory for environment-specific variables:

```dotenv
# API Configuration
VITE_API_BASE_URL=https://api.sportsynced.com
VITE_API_VERSION=v1

# Authentication
VITE_AUTH_DOMAIN=your-auth-domain
VITE_CLIENT_ID=your-client-id

# Feature Flags
VITE_ENABLE_ANALYTICS=true
VITE_ENABLE_NOTIFICATIONS=true
```

## Expanding the ESLint configuration

If you are developing a production application, we recommend updating the configuration to enable type-aware lint rules:

```js
export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...

      // Remove tseslint.configs.recommended and replace with this
      tseslint.configs.recommendedTypeChecked,
      // Alternatively, use this for stricter rules
      tseslint.configs.strictTypeChecked,
      // Optionally, add this for stylistic rules
      tseslint.configs.stylisticTypeChecked,

      // Other configs...
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
]);
```

You can also install [eslint-plugin-react-x](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-dom) for React-specific lint rules:

```js
// eslint.config.js
import reactDom from 'eslint-plugin-react-dom';
import reactX from 'eslint-plugin-react-x';

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs['recommended-typescript'],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
]);
```
