# Design Document: Slack Clone Backend

## Architecture Overview

This document outlines the architectural decisions, tradeoffs, and scaling strategies for the Slack Clone messaging backend.

## System Architecture

### High-Level Architecture

```
┌─────────────┐
│   Client    │
│  (Browser)  │
└──────┬──────┘
       │ HTTP/WebSocket
       │
┌──────▼──────────────────────────────────┐
│        NestJS Application               │
│  ┌──────────────────────────────────┐   │
│  │   REST API (Express)             │   │
│  │   - Auth                         │   │
│  │   - Workspaces                   │   │
│  │   - Channels                     │   │
│  │   - Messages                     │   │
│  └──────────────────────────────────┘   │
│  ┌──────────────────────────────────┐   │
│  │   WebSocket Gateway (Socket.IO)  │   │
│  │   - Real-time messaging          │   │
│  │   - Typing indicators            │   │
│  │   - Read receipts                │   │
│  └──────────────────────────────────┘   │
└──────┬──────────────────┬────────────────┘
       │                  │
   ┌───▼───┐         ┌───▼───┐
   │ Redis │         │  PG   │
   │Pub/Sub│         │  DB   │
   └───────┘         └───────┘
```

### Multi-Instance Architecture

```
┌─────────┐         ┌─────────┐
│ App 1   │         │ App 2   │
│         │         │         │
│  WS     │         │  WS     │
└────┬────┘         └────┬────┘
     │                   │
     └─────────┬─────────┘
               │
          ┌────▼────┐
          │  Redis  │
          │  Pub/Sub│
          └────┬────┘
               │
          ┌────▼────┐
          │   PG    │
          │   DB    │
          └─────────┘
```

## Real-Time Flow

### Message Sending Flow

1. **Client sends message via WebSocket**
   ```
   Client → Gateway: send_message { content, channelId }
   ```

2. **Gateway validates and persists**
   ```
   Gateway → MessagesService.create()
   MessagesService → Database (PostgreSQL)
   ```

3. **Message published to Redis**
   ```
   MessagesService → Redis.publish(`channel:${channelId}`, messageData)
   ```

4. **Redis broadcasts to all instances**
   ```
   Redis → All app instances subscribed to channel:*
   ```

5. **Each instance broadcasts to connected clients**
   ```
   Instance → Socket.IO: emit('receive_message', messageData)
   → All clients in channel room
   ```

### Benefits of Redis Pub/Sub

- **Horizontal Scalability**: Multiple app instances can handle WebSocket connections
- **Message Distribution**: Ensures all instances receive and broadcast messages
- **Decoupling**: App instances don't need to know about each other
- **Reliability**: Redis handles message delivery across instances

### Alternative Approaches Considered

1. **Direct Socket.IO Broadcast**
   - ❌ Doesn't scale across instances
   - ❌ Requires sticky sessions or shared state

2. **Database Polling**
   - ❌ High latency
   - ❌ High database load
   - ❌ Poor user experience

3. **Message Queue (RabbitMQ/Kafka)**
   - ✅ Could work but adds complexity
   - ✅ Overkill for this use case
   - ✅ Redis pub/sub simpler for real-time messaging

## Data Modeling

### Entity Relationships

```
User ←───┐
         │ Many-to-Many
         │
Workspace ──→ Channels
         │
         └──→ Owner (User)
                 
Channel ──→ Messages ──→ Sender (User)
              │
              └──→ ReadReceipts ──→ User
```

### Database Indexes

**Critical Indexes:**
- `messages(channelId, createdAt)` - For ordered message queries
- `read_receipts(messageId, userId)` - Unique constraint + fast lookups
- `read_receipts(channelId, userId)` - For last-read tracking

### Message Ordering Guarantee

1. **Database-level ordering**: `ORDER BY createdAt DESC` ensures consistent ordering
2. **Timestamp precision**: PostgreSQL `timestamp` provides microsecond precision
3. **Client-side handling**: Messages received via WebSocket are ordered by timestamp
4. **Pagination**: Cursor-based pagination maintains order across pages

## Scaling Approach

### Vertical Scaling (Single Instance)

**Current Implementation:**
- Single database connection pool
- In-memory user-channel mapping
- Socket.IO default configuration

**Limitations:**
- WebSocket connection limit (~10k-50k per instance)
- Single point of failure
- Memory constraints

### Horizontal Scaling (Multi-Instance)

**Implemented Features:**
- Redis pub/sub for message distribution
- Stateless JWT authentication
- Shared database for persistence

**Required for Production:**
- Load balancer (nginx/HAProxy) with sticky sessions OR
- Socket.IO Redis adapter for room synchronization
- Shared session storage (if needed)
- Database connection pooling per instance

### Database Scaling

**Read Replicas:**
- Message queries (read-heavy) → Read replicas
- Message creation (write) → Primary database
- Read receipts → Primary (eventual consistency acceptable)

**Sharding Strategy (Future):**
- Shard by workspaceId or channelId
- Cross-shard queries for user's all messages (complex)
- Or: Single shard per workspace (simpler)

## Security Architecture

### Authentication Flow

1. **REST API**: JWT in `Authorization: Bearer <token>` header
2. **WebSocket**: JWT in handshake `auth.token` or `Authorization` header
3. **Token Validation**: Passport JWT strategy validates on each request

### Authorization Checks

**Layered Authorization:**
1. **JWT Guard**: Validates token on protected routes
2. **Service-level checks**: Each service verifies user permissions
   - Workspace membership checked before channel access
   - Channel membership checked before message access

**Example:**
```typescript
// Channel access requires workspace access
await this.workspacesService.findOne(workspaceId, userId);
await this.channelsService.findOne(channelId, userId);
```

### Rate Limiting

- **Implementation**: NestJS Throttler module
- **Default**: 100 requests/minute per IP
- **Limitation**: IP-based (not user-based) - can be enhanced

## Tradeoffs Made

### 1. TypeORM Synchronize

**Decision**: Enable `synchronize: true` in development

**Tradeoff:**
- ✅ Fast development iteration
- ❌ Not suitable for production
- **Future**: Use migrations (TypeORM migrations)

### 2. In-Memory User-Channel Mapping

**Decision**: Track user-channel subscriptions in memory

**Tradeoff:**
- ✅ Fast lookups
- ❌ Lost on server restart
- **Alternative**: Redis Set for persistent tracking

### 3. Typing Indicators Not Persisted

**Decision**: Typing indicators are ephemeral events

**Tradeoff:**
- ✅ Simple implementation
- ❌ Users joining channel don't see active typers
- **Alternative**: Store in Redis with TTL

### 4. Read Receipts Per Message

**Decision**: Track read receipts per message, not last-read position

**Tradeoff:**
- ✅ Accurate per-message tracking
- ❌ More database writes for bulk reads
- **Alternative**: Track last-read timestamp per user per channel

### 5. No Message Queue

**Decision**: Direct database writes for messages

**Tradeoff:**
- ✅ Simple and fast for single instance
- ❌ Database becomes bottleneck at scale
- **Alternative**: BullMQ queue for async message processing

## WebSocket Connection Management

### Connection Lifecycle

1. **Connect**: Client authenticates with JWT
2. **Join Channel**: Client subscribes to channel room
3. **Receive Messages**: Server broadcasts to room
4. **Disconnect**: Clean up user-channel mappings

### Graceful Disconnect Handling

- **On Disconnect**: Remove user from all channel mappings
- **Room Cleanup**: Socket.IO automatically removes from rooms
- **No Message Loss**: Messages persisted before broadcast

### Connection Limits

**Considerations:**
- Socket.IO handles ~10k-50k connections per instance
- Memory usage: ~10-50MB per 1k connections
- Horizontal scaling required beyond single instance limits

## Performance Considerations

### Message Query Optimization

**Pagination Strategy:**
- Cursor-based pagination (timestamp)
- Index on (channelId, createdAt)
- Limit: 50 messages per query (configurable)

**Query Pattern:**
```sql
SELECT * FROM messages 
WHERE channelId = ? AND createdAt < ?
ORDER BY createdAt DESC 
LIMIT 50
```

### Redis Pub/Sub Performance

- **Latency**: < 1ms for local Redis
- **Throughput**: 100k+ messages/second
- **Network**: Minimal overhead with message serialization

### Database Connection Pooling

**TypeORM Default:**
- Max connections: 10
- Idle timeout: 10000ms
- **Production**: Adjust based on instance count and load

## Monitoring & Observability

### Recommended Metrics

1. **WebSocket Metrics**
   - Active connections
   - Messages per second
   - Connection duration

2. **Database Metrics**
   - Query latency
   - Connection pool usage
   - Slow queries

3. **Redis Metrics**
   - Pub/sub message rate
   - Memory usage
   - Connection count

4. **Application Metrics**
   - Request rate
   - Error rate
   - Response times

### Logging Strategy

**Current**: Console logging
**Recommended**:
- Structured logging (Winston/Pino)
- Log levels (debug, info, warn, error)
- Request ID correlation
- User ID in logs (sanitized)

## Deployment Considerations

### Container Orchestration

**Docker Compose** (current):
- ✅ Good for development
- ✅ Single machine deployment
- ❌ No automatic scaling

**Production Options:**
- Kubernetes with horizontal pod autoscaling
- Docker Swarm for simpler orchestration
- ECS/Fargate on AWS

### Environment Configuration

- **Development**: Local PostgreSQL and Redis
- **Staging**: Containerized with docker-compose
- **Production**: Managed services (RDS, ElastiCache) recommended

### Database Migrations

**Current**: TypeORM synchronize (development only)
**Production**: 
- TypeORM migrations
- Schema versioning
- Rollback strategy

## Testing Strategy

### Unit Tests
- Service layer logic
- Authentication/authorization
- Message ordering

### Integration Tests
- API endpoints
- Database operations
- Redis pub/sub

### E2E Tests
- Full user flows
- WebSocket event sequences
- Multi-user scenarios

### Load Tests
- WebSocket connection capacity
- Message throughput
- Concurrent user simulation

## Future Enhancements

### Short-term (1-2 weeks)
1. Database migrations
2. Enhanced error handling
3. Comprehensive logging
4. Unit test coverage

### Medium-term (1-2 months)
1. Message search (Elasticsearch)
2. File uploads (S3)
3. User presence status
4. Direct messaging

### Long-term (3+ months)
1. Message queue integration
2. Database sharding
3. CDN for static assets
4. Advanced analytics

## Conclusion

This architecture prioritizes:
- **Real-time performance** through WebSocket and Redis
- **Scalability** via horizontal scaling support
- **Maintainability** with clean NestJS structure
- **Security** through JWT and authorization layers

The design balances simplicity with scalability, making it suitable for both MVP and production scaling.
