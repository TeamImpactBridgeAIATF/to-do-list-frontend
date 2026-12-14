# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.

# IBTask – Smart To-Do List Application

IBTask is a task management application designed to help users organize their daily activities, manage tasks, and stay productive through a simple and intuitive interface.

The project combines a modern frontend experience with a backend API to support user authentication, task management, and personal productivity.

## Features

### User Authentication
- User registration and sign-in.
- Email verification.
- Forgot password and password reset functionality.
- Session management using HTTP-only cookies.
- User logout.

### Task Management
- Create and manage multiple to-do lists.
- Add tasks to individual lists.
- Edit and delete tasks.
- Mark tasks as completed or pending.
- Organize tasks within lists.
- Set task deadlines where supported.

### User Experience
- Responsive user interface.
- Organized dashboard.
- Simple task management workflow.
- Clear authentication feedback and error handling.

## Technology Stack

### Frontend
- React
- Vite
- JavaScript
- CSS

### Backend
- Python
- FastAPI
- REST API
- HTTP-only cookie-based authentication

## Project Structure

```text
to-do-list-frontend/
├── public/
├── src/
│   ├── components/
│   ├── config/
│   ├── services/
│   ├── pages/
│   └── ...
├── docs/
├── index.html
├── package.json
├── vite.config.js
└── README.md
```

*Some folders may vary depending on the current project structure.*

## Getting Started

### Prerequisites

- Node.js
- npm
- Git

### Installation

Clone the repository:

```bash
git clone https://github.com/Ayoosh-Tech/to-do-list-frontend.git
```

Navigate into the project:

```bash
cd to-do-list-frontend
```

Install dependencies:

```bash
npm install
```

### Environment Configuration

Create a `.env` file in the project root:

```env
VITE_API_BASE_URL=http://41.78.80.126:8001
VITE_AUTH_MODE=backend
VITE_DATA_MODE=api
```

**Important:** The API address above is the backend address currently used during development. Replace it if the backend deployment changes.

### Run the Development Server

```bash
npm run dev
```

Open the local address displayed in your terminal.

## Backend Integration

IBTask communicates with a FastAPI backend through REST API endpoints.

The backend currently documents the following authentication routes:

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/auth/register` | Register a user |
| POST | `/api/auth/login` | Authenticate a user |
| POST | `/api/auth/verify-email` | Verify email |
| POST | `/api/auth/logout` | End a session |
| GET | `/api/auth/me` | Retrieve current user |
| POST | `/api/auth/refresh` | Refresh session |
| POST | `/api/auth/forgot-password` | Request password reset |
| POST | `/api/auth/reset-password` | Reset password |

Task and list management are also supported through the backend API.

Authentication uses HTTP-only cookies rather than storing access tokens in frontend JavaScript.

## API Documentation

The backend provides interactive API documentation through FastAPI:

```text
http://41.78.80.126:8001/docs
```

The OpenAPI specification is available at:

```text
http://41.78.80.126:8001/openapi.json
```

## Development Status

IBTask is under active development.

The frontend and backend are being integrated, with ongoing work focused on authentication, email verification, session handling, and task management.

## Author

**Aishat Ize Muhammed**

- GitHub: [@Ayoosh-Tech](https://github.com/Ayoosh-Tech)

---

Built with the goal of making everyday task management simpler and more organized.