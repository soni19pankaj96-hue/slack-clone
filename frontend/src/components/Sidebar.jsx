import React, { useState } from 'react';
import './Sidebar.css';

function Sidebar({
  user,
  workspaces,
  channels,
  selectedWorkspace,
  selectedChannel,
  onSelectWorkspace,
  onSelectChannel,
  onCreateWorkspace,
  onCreateChannel,
  onLogout,
}) {
  const [showCreateWorkspace, setShowCreateWorkspace] = useState(false);
  const [showCreateChannel, setShowCreateChannel] = useState(false);
  const [newWorkspaceName, setNewWorkspaceName] = useState('');
  const [newChannelName, setNewChannelName] = useState('');

  const handleCreateWorkspace = (e) => {
    e.preventDefault();
    if (newWorkspaceName.trim()) {
      onCreateWorkspace(newWorkspaceName.trim());
      setNewWorkspaceName('');
      setShowCreateWorkspace(false);
    }
  };

  const handleCreateChannel = (e) => {
    e.preventDefault();
    if (newChannelName.trim() && selectedWorkspace) {
      onCreateChannel(newChannelName.trim(), selectedWorkspace.id);
      setNewChannelName('');
      setShowCreateChannel(false);
    }
  };

  return (
    <div className="sidebar">
      <div className="sidebar-header">
        <h2>Slack Clone</h2>
        <div className="user-info">
          <div className="user-avatar">{user.name?.[0]?.toUpperCase() || 'U'}</div>
          <div className="user-details">
            <div className="user-name">{user.name || user.email}</div>
            <button onClick={onLogout} className="logout-btn">Logout</button>
          </div>
        </div>
      </div>

      <div className="sidebar-content">
        <div className="workspaces-section">
          <div className="section-header">
            <h3>Workspaces</h3>
            <button
              onClick={() => setShowCreateWorkspace(!showCreateWorkspace)}
              className="add-btn"
              title="Create workspace"
            >
              +
            </button>
          </div>
          {showCreateWorkspace && (
            <form onSubmit={handleCreateWorkspace} className="create-form">
              <input
                type="text"
                value={newWorkspaceName}
                onChange={(e) => setNewWorkspaceName(e.target.value)}
                placeholder="Workspace name"
                autoFocus
              />
              <div className="form-actions">
                <button type="submit">Create</button>
                <button type="button" onClick={() => setShowCreateWorkspace(false)}>
                  Cancel
                </button>
              </div>
            </form>
          )}
          <div className="workspace-list">
            {workspaces.map((workspace) => (
              <div
                key={workspace.id}
                className={`workspace-item ${selectedWorkspace?.id === workspace.id ? 'active' : ''}`}
                onClick={() => onSelectWorkspace(workspace)}
              >
                <span className="workspace-icon">#</span>
                <span className="workspace-name">{workspace.name}</span>
              </div>
            ))}
          </div>
        </div>

        {selectedWorkspace && (
          <div className="channels-section">
            <div className="section-header">
              <h3>Channels</h3>
              <button
                onClick={() => setShowCreateChannel(!showCreateChannel)}
                className="add-btn"
                title="Create channel"
              >
                +
              </button>
            </div>
            {showCreateChannel && (
              <form onSubmit={handleCreateChannel} className="create-form">
                <input
                  type="text"
                  value={newChannelName}
                  onChange={(e) => setNewChannelName(e.target.value)}
                  placeholder="Channel name"
                  autoFocus
                />
                <div className="form-actions">
                  <button type="submit">Create</button>
                  <button type="button" onClick={() => setShowCreateChannel(false)}>
                    Cancel
                  </button>
                </div>
              </form>
            )}
            <div className="channel-list">
              {channels.map((channel) => (
                <div
                  key={channel.id}
                  className={`channel-item ${selectedChannel?.id === channel.id ? 'active' : ''}`}
                  onClick={() => onSelectChannel(channel)}
                >
                  <span className="channel-icon">#</span>
                  <span className="channel-name">{channel.name}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default Sidebar;
