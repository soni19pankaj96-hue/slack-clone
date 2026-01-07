# Slack Clone Frontend

React-based frontend for the Slack Clone messaging application.

## Features

- ✅ User authentication (Login/Register)
- ✅ Workspace management
- ✅ Channel management
- ✅ Real-time messaging via WebSocket
- ✅ Typing indicators
- ✅ Modern, responsive UI

## Setup

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
```

## Usage

1. Start the backend server (port 3000)
2. Start the frontend: `npm run dev` (port 5173)
3. Open http://localhost:5173 in your browser
4. Register a new account or login
5. Create a workspace and channel
6. Start messaging!

## API Integration

The frontend integrates with the backend API at `http://localhost:3000`:
- REST API for authentication, workspaces, channels, and messages
- WebSocket for real-time messaging and typing indicators
