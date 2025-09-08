const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  }
});

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname)));

// Store active rooms and users
const activeRooms = new Map();
const userSessions = new Map();

// Routes
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.get('/music-room', (req, res) => {
  res.sendFile(path.join(__dirname, 'music-room.html'));
});

app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    message: 'ZoroBeats Socket.IO server is running!',
    timestamp: new Date().toISOString(),
    activeRooms: activeRooms.size,
    totalUsers: userSessions.size
  });
});

// Socket.IO connection handling
io.on('connection', (socket) => {
  console.log('User connected:', socket.id);
  
  let currentUser = null;
  let currentRoom = null;

  // Join room
  socket.on('join-room', (roomId) => {
    try {
      // Leave previous room if any
      if (currentRoom) {
        socket.leave(currentRoom);
        removeUserFromRoom(currentRoom, socket.id);
      }

      // Join new room
      socket.join(roomId);
      currentRoom = roomId;
      
      // Initialize room if it doesn't exist
      if (!activeRooms.has(roomId)) {
        activeRooms.set(roomId, {
          users: new Map(),
          messages: [],
          currentVideo: null
        });
      }
      
      const room = activeRooms.get(roomId);
      
      // Add user to room
      const userInfo = {
        id: socket.id,
        joinedAt: new Date(),
        username: currentUser?.name || 'Anonymous'
      };
      
      room.users.set(socket.id, userInfo);
      userSessions.set(socket.id, { roomId, userInfo });
      
      console.log(`User ${socket.id} joining room: ${roomId}`);
      
      // Notify room about new user
      const onlineUsers = room.users.size;
      socket.to(roomId).emit('user-joined', {
        username: userInfo.username,
        onlineUsers: onlineUsers
      });
      
      // Send current room info to the user
      socket.emit('online-users', { count: onlineUsers });
      
      // Send recent messages to the user
      if (room.messages.length > 0) {
        const recentMessages = room.messages.slice(-50); // Last 50 messages
        socket.emit('chat-history', recentMessages);
      }
      
      console.log(`User ${socket.id} successfully joined room: ${roomId}`);
      
    } catch (error) {
      console.error('Error joining room:', error);
      socket.emit('error', { message: 'Failed to join room' });
    }
  });

  // Handle chat messages
  socket.on('chat-message', (data) => {
    try {
      const { room, message, username, userId } = data;
      
      if (!room || !message || !username) {
        return;
      }
      
      const roomData = activeRooms.get(room);
      if (!roomData) {
        return;
      }
      
      const messageData = {
        id: Date.now().toString(),
        message: message,
        username: username,
        userId: userId,
        timestamp: new Date().toISOString(),
        socketId: socket.id
      };
      
      // Store message in room history
      roomData.messages.push(messageData);
      
      // Keep only last 100 messages
      if (roomData.messages.length > 100) {
        roomData.messages = roomData.messages.slice(-100);
      }
      
      // Broadcast message to all users in the room
      io.to(room).emit('chat-message', messageData);
      
      console.log(`Chat message in room ${room}: ${username}: ${message}`);
      
    } catch (error) {
      console.error('Error handling chat message:', error);
    }
  });

  // YouTube sync events
  socket.on('sync-play-youtube', (roomId) => {
    console.log(`Play sync requested in room: ${roomId} by user: ${socket.id}`);
    socket.to(roomId).emit('play-youtube');
  });

  socket.on('sync-pause-youtube', (roomId) => {
    console.log(`Pause sync requested in room: ${roomId} by user: ${socket.id}`);
    socket.to(roomId).emit('pause-youtube');
  });

  // Handle user authentication
  socket.on('authenticate', (userData) => {
    currentUser = userData;
    console.log(`User authenticated: ${userData.name} (${userData.email})`);
  });

  // Handle disconnection
  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
    
    if (currentRoom) {
      removeUserFromRoom(currentRoom, socket.id);
    }
    
    userSessions.delete(socket.id);
  });

  // Helper function to remove user from room
  function removeUserFromRoom(roomId, socketId) {
    const room = activeRooms.get(roomId);
    if (room) {
      const userInfo = room.users.get(socketId);
      if (userInfo) {
        room.users.delete(socketId);
        
        // Notify other users
        socket.to(roomId).emit('user-left', {
          username: userInfo.username,
          onlineUsers: room.users.size
        });
        
        console.log(`User ${userInfo.username} left room: ${roomId}`);
        
        // Remove room if empty
        if (room.users.size === 0) {
          activeRooms.delete(roomId);
          console.log(`Room ${roomId} deleted (empty)`);
        }
      }
    }
  }
});

// Error handling
io.on('error', (error) => {
  console.error('Socket.IO error:', error);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down gracefully');
  server.close(() => {
    console.log('Server closed');
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  console.log('SIGINT received, shutting down gracefully');
  server.close(() => {
    console.log('Server closed');
    process.exit(0);
  });
});

const PORT = process.env.PORT || 3000;

server.listen(PORT, () => {
  console.log(`🚀 ZoroBeats server running on port ${PORT}`);
  console.log(`📱 Login page: http://localhost:${PORT}`);
  console.log(`🎵 Music room: http://localhost:${PORT}/music-room`);
  console.log(`🔌 Socket.IO endpoint: http://localhost:${PORT}`);
  console.log(`📊 Health check: http://localhost:${PORT}/api/health`);
});