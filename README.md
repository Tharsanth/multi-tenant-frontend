# Jiggy Frontend - Multi-Tenant Application

This is a Next.js frontend application that integrates with the Jiggy multi-tenant backend services (Core and Chat).

## Features

- **Authentication & Authorization**: JWT-based authentication with tenant isolation
- **Case Management**: Create, view, and manage cases
- **Chat System**: Real-time chat rooms and messaging
- **Multi-Tenant Support**: Each tenant has isolated data
- **Responsive Design**: Works on desktop and mobile devices

## Tech Stack

- **Next.js 15** - React framework with App Router
- **TypeScript** - Type safety
- **Tailwind CSS** - Styling
- **Axios** - API requests
- **js-cookie** - Cookie management for JWT tokens

## Getting Started

### Prerequisites

Make sure both backend services are running:
- Core Service: http://localhost:8080
- Chat Service: http://localhost:8081

### Installation

1. Install dependencies:
```bash
npm install
```

2. Run the development server:
```bash
npm run dev
```

3. Open [http://localhost:3000](http://localhost:3000) in your browser

## Application Structure

```
frontend/
├── app/
│   ├── login/          # Login page
│   ├── signup/         # Tenant registration page
│   ├── dashboard/      # Main dashboard
│   ├── cases/          # Case management
│   ├── chat/           # Chat interface
│   └── layout.tsx      # Root layout with AuthProvider
├── components/
│   └── Navbar.tsx      # Navigation component
├── context/
│   └── AuthContext.tsx # Authentication context
├── lib/
│   └── api.ts          # API client and types
└── .env.local          # Environment variables
```

## Testing the Application

1. **Create a Tenant**: Go to http://localhost:3000/signup
2. **Login**: Use the credentials you created
3. **Explore**: Navigate to Dashboard, Cases, and Chat

## License

MIT
