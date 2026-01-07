# Slack Clone Backend

A production-ready, real-time messaging backend built with NestJS, PostgreSQL, Socket.IO, and Redis. This implementation includes all core features required for a Slack-style messaging platform with scalability considerations and bonus features.

## 🚀 Tech Stack

- **Framework**: NestJS 10.x
- **Language**: JavaScript (Node.js)
- **Database**: PostgreSQL 15
- **Cache/Pub-Sub**: Redis 7
- **WebSocket**: Socket.IO
- **Authentication**: JWT (JSON Web Tokens)
- **API Documentation**: Swagger/OpenAPI
- **Containerization**: Docker & Docker Compose

## 📋 Features

### Core Features
- ✅ JWT-based authentication (login/register)
- ✅ User ↔ Workspace mapping
- ✅ Workspace management (create, list, get)
- ✅ Channel management (create, list by workspace)
- ✅ Real-time messaging via WebSocket
- ✅ Message persistence to database
- ✅ Message ordering guarantee
- ✅ Authorization checks for all endpoints
- ✅ Graceful socket disconnect handling
- ✅ Pagination for historical messages

### Bonus Features (Senior Level)
- ✅ Read receipts tracking
- ✅ Typing indicators
- ✅ Rate limiting (100 requests/minute)
- ✅ Redis pub/sub for horizontal scalability
- ✅ Message acknowledgements
- ✅ Docker setup with docker-compose
- ✅ Comprehensive API documentation (Swagger)

## 📦 Project Structure

```
slack-clone/
├── src/                   # Backend source code (JavaScript)
│   ├── auth/              # Authentication module (JWT)
│   ├── users/             # User management
│   ├── workspaces/        # Workspace management
│   ├── channels/          # Channel management
│   ├── messages/          # Messaging module with WebSocket gateway
│   ├── redis/             # Redis service for pub/sub
│   ├── config/            # Configuration files
│   ├── app.module.js      # Root module
│   └── main.js            # Application entry point
├── frontend/              # Frontend React application
│   ├── src/
│   │   ├── components/    # React components
│   │   └── services/      # API integration
│   └── package.json
├── docker-compose.yml     # Docker orchestration
├── Dockerfile             # Application container
├── DESIGN.md              # Architecture and design decisions
├── DEMO_GUIDE.md          # Demo recording guide
└── README.md              # This file
```

## 🛠️ Setup Instructions

### Prerequisites

- Node.js 20+ and npm
- Docker and Docker Compose (recommended)
- OR PostgreSQL 15+ and Redis 7+ installed locally

### Quick Start (Full Stack)

1. **Start Backend:**
   ```bash
   # Install dependencies
   npm install
   
   # Start backend server
   npm start
   # Backend runs on http://localhost:3000
   ```

2. **Start Frontend:**
   ```bash
   cd frontend
   npm install
   npm run dev
   # Frontend runs on http://localhost:5173
   ```

3. **Open Browser:**
   - Frontend UI: http://localhost:5173
   - Backend API Docs: http://localhost:3000/api

### Option 1: Docker Compose (Recommended)

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd slack-clone
   ```

2. **Create environment file**
   ```bash
   cp env.example .env
   # Edit .env if needed (defaults work with docker-compose)
   ```

3. **Build and start services**
   ```bash
   docker-compose up -d
   ```

   This will start:
   - PostgreSQL on port 5432
   - Redis on port 6379
   - Application on port 3000

4. **Access the application**
   - API: http://localhost:3000
   - Swagger Docs: http://localhost:3000/api

### Option 2: Local Development

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Set up environment variables**
   ```bash
   cp env.example .env
   # Edit .env with your database and Redis credentials
   ```

3. **Start PostgreSQL and Redis**
   - Ensure PostgreSQL and Redis are running locally

4. **Run database migrations**
   - TypeORM will automatically create tables (synchronize: true in development)

5. **Start the application**
   ```bash
   # Development mode
   npm run start:dev

   # Production mode
   npm run build
   npm run start:prod
   ```

## 🔐 Environment Variables

Copy `env.example` to `.env` and configure:

```env
# Database
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=postgres
DB_NAME=slack_clone

# Redis
REDIS_HOST=localhost
REDIS_PORT=6379

# JWT
JWT_SECRET=your-super-secret-jwt-key-change-in-production

# Application
PORT=3000
NODE_ENV=development
```

## 📚 API Documentation

Once the application is running, visit:
- **Swagger UI**: http://localhost:3000/api

The API documentation includes:
- Authentication endpoints
- Workspace endpoints
- Channel endpoints
- Message endpoints
- WebSocket event documentation

## 🔌 WebSocket Events

### Client → Server Events

| Event | Payload | Description |
|-------|---------|-------------|
| `join_channel` | `{ channelId: string }` | Join a channel to receive messages |
| `leave_channel` | `{ channelId: string }` | Leave a channel |
| `send_message` | `{ content: string, channelId: string }` | Send a message to a channel |
| `typing_start` | `{ channelId: string }` | Indicate user started typing |
| `typing_stop` | `{ channelId: string }` | Indicate user stopped typing |
| `mark_read` | `{ messageId: string }` | Mark a message as read |

### Server → Client Events

| Event | Payload | Description |
|-------|---------|-------------|
| `connected` | `{ userId: string }` | Confirmation of successful connection |
| `joined_channel` | `{ channelId: string }` | Confirmation of joining channel |
| `receive_message` | Message object | New message received in channel |
| `user_typing` | `{ userId, channelId, isTyping }` | User typing indicator |
| `read_receipt` | `{ messageId, userId, readAt }` | Read receipt notification |
| `error` | `{ message: string }` | Error occurred |

### WebSocket Connection

Connect to WebSocket endpoint:
```
ws://localhost:3000/ws
```

Authentication: Include JWT token in:
- `auth.token` in handshake
- OR `Authorization: Bearer <token>` header

## 🗄️ Data Models

### Message Model
```typescript
{
  id: string (UUID)
  channelId: string (UUID)
  senderId: string (UUID)
  content: string
  createdAt: Date (timestamp)
}
```

### Database Schema
- **Users**: id, email, password, name, avatar
- **Workspaces**: id, name, description, ownerId
- **Channels**: id, name, description, workspaceId
- **Messages**: id, channelId, senderId, content, createdAt
- **ReadReceipts**: id, messageId, userId, channelId, readAt
- **Relations**: Many-to-many (User ↔ Workspace, User ↔ Channel)

## 🏗️ Architecture Decisions

### Real-time Architecture
- **WebSocket Gateway**: Socket.IO for bidirectional communication
- **Redis Pub/Sub**: Enables horizontal scaling across multiple app instances
- **Message Ordering**: Guaranteed by database timestamps and ordered queries

### Security
- **JWT Authentication**: Stateless token-based auth for REST and WebSocket
- **Authorization Checks**: All endpoints verify user permissions
- **Rate Limiting**: 100 requests/minute per IP (configurable)

### Scalability
- **Redis Pub/Sub**: Messages broadcast via Redis for multi-instance support
- **Database Indexing**: Indexed on (channelId, createdAt) for fast message queries
- **Connection Management**: Tracks user-channel mappings for efficient broadcasting

### Data Consistency
- **Transaction Safety**: Message creation and persistence are atomic
- **Read Receipts**: Unique constraint prevents duplicate receipts

See [DESIGN.md](./DESIGN.md) for detailed architecture and tradeoffs.

## ✅ Assumptions & Limitations

### Assumptions
1. Single workspace owner per workspace
2. Channel members inherit workspace membership (can be extended)
3. JWT tokens expire after 7 days (configurable)
4. Messages are soft-deleted (can be extended with soft-delete pattern)
5. Typing indicators are ephemeral (not persisted)

### Current Limitations
1. No file upload support (can be added with multer)
2. No direct messaging (DMs) - only channel-based
3. No message editing/deletion endpoints
4. No user presence status (online/offline) tracking
5. No message search functionality
6. Read receipts are per-message (not per-channel last-read position)

## 🔮 Future Improvements

Given more time, I would implement:

1. **Enhanced Features**
   - Direct messaging (DM) support
   - Message editing and deletion
   - File/image uploads with storage
   - Rich text formatting (markdown)
   - Message reactions/emojis
   - Thread replies to messages

2. **Scalability**
   - Horizontal sharding for messages by workspace/channel
   - Message queue (BullMQ) for async processing
   - CDN integration for file storage
   - Database read replicas for read-heavy workloads

3. **Observability**
   - Structured logging (Winston/Pino)
   - Application performance monitoring (APM)
   - Metrics collection (Prometheus)
   - Distributed tracing

4. **Testing**
   - Unit tests for all services
   - Integration tests for API endpoints
   - E2E tests for WebSocket flows
   - Load testing for scalability validation

5. **Security Enhancements**
   - Rate limiting per user (not just IP)
   - Message encryption at rest
   - Audit logging for sensitive operations
   - 2FA support

6. **Performance**
   - Message caching layer (Redis)
   - Connection pooling optimization
   - Database query optimization
   - WebSocket connection pooling

## 🧪 Testing the API

### 1. Register a User
```bash
curl -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "password123"
  }'
```

### 2. Login
```bash
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "password123"
  }'
```

### 3. Create a Workspace
```bash
curl -X POST http://localhost:3000/workspaces \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <your-token>" \
  -d '{
    "name": "My Workspace",
    "description": "Team workspace"
  }'
```

### 4. Create a Channel
```bash
curl -X POST http://localhost:3000/channels \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <your-token>" \
  -d '{
    "name": "general",
    "workspaceId": "<workspace-id>",
    "description": "General discussion"
  }'
```

### 5. Get Messages
```bash
curl -X GET "http://localhost:3000/messages/channel/<channel-id>?limit=50" \
  -H "Authorization: Bearer <your-token>"
```

## 📝 License

MIT

## 👤 Author

Built as a technical assessment demonstrating real-time backend architecture, scalability patterns, and production-ready code structure.
