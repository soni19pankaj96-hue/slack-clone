import React, { useState, useEffect } from 'react';
import Sidebar from './Sidebar';
import ChatWindow from './ChatWindow';
import './ChatApp.css';

function ChatApp({ user, token, onLogout }) {
  const [workspaces, setWorkspaces] = useState([]);
  const [selectedWorkspace, setSelectedWorkspace] = useState(null);
  const [channels, setChannels] = useState([]);
  const [selectedChannel, setSelectedChannel] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadWorkspaces();
  }, []);

  useEffect(() => {
    if (selectedWorkspace) {
      loadChannels(selectedWorkspace.id);
    }
  }, [selectedWorkspace]);

  const loadWorkspaces = async () => {
    try {
      const { workspacesAPI } = await import('../services/api');
      const data = await workspacesAPI.getAll();
      setWorkspaces(data);
      if (data.length > 0 && !selectedWorkspace) {
        setSelectedWorkspace(data[0]);
      }
    } catch (error) {
      console.error('Failed to load workspaces:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadChannels = async (workspaceId) => {
    try {
      const { channelsAPI } = await import('../services/api');
      const data = await channelsAPI.getAll(workspaceId);
      setChannels(data);
      if (data.length > 0 && !selectedChannel) {
        setSelectedChannel(data[0]);
      }
    } catch (error) {
      console.error('Failed to load channels:', error);
    }
  };

  const handleCreateWorkspace = async (name) => {
    try {
      const { workspacesAPI } = await import('../services/api');
      const newWorkspace = await workspacesAPI.create({ name });
      setWorkspaces([...workspaces, newWorkspace]);
      setSelectedWorkspace(newWorkspace);
    } catch (error) {
      console.error('Failed to create workspace:', error);
    }
  };

  const handleCreateChannel = async (name, workspaceId) => {
    try {
      const { channelsAPI } = await import('../services/api');
      const newChannel = await channelsAPI.create({ name, workspaceId });
      setChannels([...channels, newChannel]);
      setSelectedChannel(newChannel);
    } catch (error) {
      console.error('Failed to create channel:', error);
    }
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Loading...</p>
      </div>
    );
  }

  return (
    <div className="chat-app">
      <Sidebar
        user={user}
        workspaces={workspaces}
        channels={channels}
        selectedWorkspace={selectedWorkspace}
        selectedChannel={selectedChannel}
        onSelectWorkspace={setSelectedWorkspace}
        onSelectChannel={setSelectedChannel}
        onCreateWorkspace={handleCreateWorkspace}
        onCreateChannel={handleCreateChannel}
        onLogout={onLogout}
      />
      {selectedChannel ? (
        <ChatWindow channel={selectedChannel} user={user} token={token} />
      ) : (
        <div className="empty-state">
          <h2>Select a channel to start chatting</h2>
        </div>
      )}
    </div>
  );
}

export default ChatApp;
