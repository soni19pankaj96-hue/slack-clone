# Demo Guide - Slack Clone

This guide will help you create a screen recording demonstrating all the required features.

## 🎬 Demo Checklist

### Prerequisites
- ✅ Backend running on http://localhost:3000
- ✅ Frontend running on http://localhost:5173
- ✅ PostgreSQL database running
- ✅ Two browser windows/tabs (for testing real-time features)

## 📹 Recording Steps (2-5 minutes)

### 1. Login (30 seconds)
- [ ] Open http://localhost:5173
- [ ] Click "Sign up" if you don't have an account
- [ ] Register with:
  - Name: "Demo User"
  - Email: "demo@example.com"
  - Password: "password123"
- [ ] Show successful login and redirect to chat interface

### 2. Channel List (30 seconds)
- [ ] Show the sidebar with workspace and channels
- [ ] Create a new workspace (click "+" next to Workspaces)
  - Name: "Demo Workspace"
- [ ] Create a new channel (click "+" next to Channels)
  - Name: "general"
- [ ] Show the channel list in the sidebar
- [ ] Click on the channel to select it

### 3. Sending & Receiving Messages (1-2 minutes)
- [ ] Type a message in the input field
- [ ] Click "Send" or press Enter
- [ ] Show the message appearing in the chat window
- [ ] Show message with sender name and timestamp
- [ ] Send 2-3 more messages to demonstrate message history

### 4. Real-time Behavior (1-2 minutes)
- [ ] Open a second browser window/tab
- [ ] Login with a different account (or register a new one)
- [ ] Join the same workspace and channel
- [ ] Send a message from the second window
- [ ] Show the message appearing **instantly** in the first window (real-time!)
- [ ] Send a message from the first window
- [ ] Show it appearing instantly in the second window
- [ ] Type in one window (without sending)
- [ ] Show typing indicator appearing in the other window
- [ ] Stop typing and show typing indicator disappearing

## 🎯 Key Points to Highlight

1. **Login Flow**: Smooth authentication with JWT
2. **Workspace/Channel Management**: Easy creation and selection
3. **Real-time Messaging**: Messages appear instantly across clients
4. **Typing Indicators**: Shows when users are typing
5. **Modern UI**: Clean, Slack-like interface

## 🐛 Troubleshooting

### Backend not running?
```bash
cd /Users/apple/Documents/projects/slack-clone
npm start
```

### Frontend not running?
```bash
cd /Users/apple/Documents/projects/slack-clone/frontend
npm run dev
```

### Database connection issues?
- Ensure PostgreSQL is running: `pg_isready`
- Check `.env` file has correct database credentials

### WebSocket not working?
- Check browser console for errors
- Verify backend is running on port 3000
- Check CORS settings in backend

## 📝 Demo Script (Narration)

1. **Introduction** (10s)
   - "I'll demonstrate the Slack Clone application with real-time messaging capabilities"

2. **Login** (30s)
   - "First, let me register a new account..."
   - "After registration, I'm automatically logged in"

3. **Workspace & Channels** (30s)
   - "I'll create a workspace and a channel..."
   - "The sidebar shows all available channels"

4. **Messaging** (1m)
   - "Let me send a few messages..."
   - "Messages are persisted and displayed with timestamps"

5. **Real-time** (1-2m)
   - "Now I'll open a second browser window with another user..."
   - "Watch as messages appear instantly in real-time..."
   - "You can also see typing indicators when someone is typing..."

6. **Conclusion** (10s)
   - "This demonstrates a fully functional real-time messaging system with WebSocket integration"

## 🎥 Recording Tips

- Use screen recording software (QuickTime on Mac, OBS, or Loom)
- Record at 1080p resolution
- Speak clearly and explain each step
- Show both browser windows side-by-side for real-time demo
- Keep the demo between 2-5 minutes
- Edit out any pauses or errors if needed

## ✅ Final Checklist

- [ ] Login works
- [ ] Channel list displays correctly
- [ ] Messages send successfully
- [ ] Real-time updates work (test with 2 browsers)
- [ ] Typing indicators appear
- [ ] UI looks professional and modern
- [ ] No console errors
- [ ] Recording is clear and under 5 minutes
