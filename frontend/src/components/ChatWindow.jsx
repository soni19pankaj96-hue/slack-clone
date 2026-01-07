import React, { useState, useEffect, useRef } from 'react';
import { io } from 'socket.io-client';
import { messagesAPI } from '../services/api';
import './ChatWindow.css';

function ChatWindow({ channel, user, token }) {
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [typingUsers, setTypingUsers] = useState(new Set());
  const [socket, setSocket] = useState(null);
  const [loading, setLoading] = useState(true);
  const messagesEndRef = useRef(null);
  const typingTimeoutRef = useRef(null);

  useEffect(() => {
    // Initialize socket connection
    const newSocket = io('http://localhost:3000/ws', {
      auth: { token },
    });

    newSocket.on('connect', () => {
      console.log('Connected to WebSocket');
      newSocket.emit('join_channel', { channelId: channel.id });
    });

    newSocket.on('joined_channel', () => {
      console.log('Joined channel:', channel.id);
      loadMessages();
    });

    newSocket.on('receive_message', (message) => {
      setMessages((prev) => [...prev, message]);
      scrollToBottom();
    });

    newSocket.on('user_typing', (data) => {
      if (data.userId !== user.id) {
        if (data.isTyping) {
          setTypingUsers((prev) => new Set([...prev, data.userId]));
        } else {
          setTypingUsers((prev) => {
            const newSet = new Set(prev);
            newSet.delete(data.userId);
            return newSet;
          });
        }
      }
    });

    setSocket(newSocket);

    return () => {
      if (newSocket) {
        newSocket.emit('leave_channel', { channelId: channel.id });
        newSocket.disconnect();
      }
    };
  }, [channel.id, token, user.id]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const loadMessages = async () => {
    try {
      const data = await messagesAPI.getAll(channel.id);
      setMessages(data);
      setLoading(false);
    } catch (error) {
      console.error('Failed to load messages:', error);
      setLoading(false);
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !socket) return;

    try {
      socket.emit('send_message', {
        content: newMessage.trim(),
        channelId: channel.id,
      });
      setNewMessage('');
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
      socket.emit('typing_stop', { channelId: channel.id });
    } catch (error) {
      console.error('Failed to send message:', error);
    }
  };

  const handleTyping = () => {
    if (!socket) return;

    socket.emit('typing_start', { channelId: channel.id });

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    typingTimeoutRef.current = setTimeout(() => {
      socket.emit('typing_stop', { channelId: channel.id });
    }, 3000);
  };

  const formatTime = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
  };

  return (
    <div className="chat-window">
      <div className="chat-header">
        <div className="channel-info">
          <span className="channel-icon">#</span>
          <h2>{channel.name}</h2>
        </div>
        {channel.description && <p className="channel-description">{channel.description}</p>}
      </div>

      <div className="messages-container">
        {loading ? (
          <div className="loading-messages">Loading messages...</div>
        ) : messages.length === 0 ? (
          <div className="empty-messages">No messages yet. Start the conversation!</div>
        ) : (
          <>
            {messages.map((message) => (
              <div key={message.id} className="message">
                <div className="message-avatar">
                  {message.sender?.name?.[0]?.toUpperCase() || message.senderId[0]?.toUpperCase() || 'U'}
                </div>
                <div className="message-content">
                  <div className="message-header">
                    <span className="message-sender">{message.sender?.name || 'Unknown'}</span>
                    <span className="message-time">{formatTime(message.createdAt)}</span>
                  </div>
                  <div className="message-text">{message.content}</div>
                </div>
              </div>
            ))}
            {typingUsers.size > 0 && (
              <div className="typing-indicator">
                {Array.from(typingUsers).length} user{Array.from(typingUsers).length > 1 ? 's' : ''} typing...
              </div>
            )}
            <div ref={messagesEndRef} />
          </>
        )}
      </div>

      <form className="message-input-form" onSubmit={handleSendMessage}>
        <input
          type="text"
          value={newMessage}
          onChange={(e) => {
            setNewMessage(e.target.value);
            handleTyping();
          }}
          placeholder={`Message #${channel.name}`}
          className="message-input"
        />
        <button type="submit" disabled={!newMessage.trim()} className="send-button">
          Send
        </button>
      </form>
    </div>
  );
}

export default ChatWindow;
