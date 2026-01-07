/**
 * Example WebSocket client for testing the Slack Clone backend
 * 
 * Usage:
 * 1. Start the server: npm run start:dev
 * 2. Get a JWT token by logging in via REST API
 * 3. Update TOKEN and CHANNEL_ID below
 * 4. Run: node examples/websocket-test.js
 */

const io = require('socket.io-client');

// Configuration - Update these values
const SERVER_URL = 'http://localhost:3000';
const TOKEN = 'your-jwt-token-here';
const CHANNEL_ID = 'your-channel-id-here';

// Connect to WebSocket server
const socket = io(`${SERVER_URL}/ws`, {
  auth: {
    token: TOKEN,
  },
  transports: ['websocket'],
});

// Connection events
socket.on('connect', () => {
  console.log('✅ Connected to WebSocket server');
  console.log('Socket ID:', socket.id);

  // Join a channel
  socket.emit('join_channel', { channelId: CHANNEL_ID });
});

socket.on('connected', (data) => {
  console.log('✅ Server confirmed connection:', data);
});

socket.on('joined_channel', (data) => {
  console.log('✅ Joined channel:', data.channelId);
});

socket.on('disconnect', () => {
  console.log('❌ Disconnected from server');
});

socket.on('error', (error) => {
  console.error('❌ Error:', error);
});

// Message events
socket.on('receive_message', (message) => {
  console.log('\n📨 New message received:');
  console.log('  From:', message.sender?.name || message.senderId);
  console.log('  Content:', message.content);
  console.log('  Timestamp:', new Date(message.createdAt).toLocaleString());
});

socket.on('user_typing', (data) => {
  const status = data.isTyping ? 'is typing...' : 'stopped typing';
  console.log(`⌨️  User ${data.userId} ${status}`);
});

socket.on('read_receipt', (data) => {
  console.log(`✓ Message ${data.messageId} read by user ${data.userId}`);
});

// Example: Send a message
function sendMessage(content) {
  socket.emit('send_message', {
    channelId: CHANNEL_ID,
    content: content,
  });
  console.log('📤 Sent message:', content);
}

// Example: Start typing indicator
function startTyping() {
  socket.emit('typing_start', { channelId: CHANNEL_ID });
}

// Example: Stop typing indicator
function stopTyping() {
  socket.emit('typing_stop', { channelId: CHANNEL_ID });
}

// Example: Mark message as read
function markAsRead(messageId) {
  socket.emit('mark_read', { messageId });
}

// Test commands (uncomment to use)
// setTimeout(() => {
//   sendMessage('Hello from WebSocket client!');
// }, 2000);

// setTimeout(() => {
//   startTyping();
//   setTimeout(() => {
//     stopTyping();
//   }, 3000);
// }, 5000);

console.log('WebSocket client started. Waiting for connection...');
console.log('Update TOKEN and CHANNEL_ID in this file to test.');
