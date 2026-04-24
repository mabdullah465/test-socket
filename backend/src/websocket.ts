import { Server as SocketIOServer, Socket } from 'socket.io';
import { Server as HttpServer } from 'http';
import { messages } from './store';
import { v4 as uuidv4 } from 'uuid';

export function setupWebSocket(server: HttpServer) {
  const io = new SocketIOServer(server, {
    cors: {
      origin: '*', // For demo, allow all
      methods: ['GET', 'POST']
    }
  });

  io.on('connection', (socket: Socket) => {
    console.log('Client connected:', socket.id);

    // Subscribe to order chat
    socket.on('subscribe', (data) => {
      if (data && data.order_id) {
        const roomName = `order_${data.order_id}`;
        socket.join(roomName);
        console.log(`Socket ${socket.id} joined room ${roomName}`);
      }
    });

    // Handle incoming messages
    socket.on('send_message', (data) => {
      const message = {
        id: uuidv4(),
        order_id: data.order_id,
        sender_id: data.sender_id,
        sender_name: data.sender_name,
        sender_role: data.sender_role || 'system',
        type: 'chat' as const,
        text: data.text,
        timestamp: new Date()
      };
      
      messages.push(message);

      // Broadcast to all users in this order's chat
      io.to(`order_${data.order_id}`).emit('message', message);
    });

    // Handle order placed event
    socket.on('order_placed', (data) => {
      const message = {
        id: uuidv4(),
        order_id: data.order_id,
        sender_id: 'system',
        sender_name: 'System',
        sender_role: 'system' as const,
        type: 'order_placed' as const,
        order_data: data.order,
        timestamp: new Date()
      };
      
      messages.push(message);
      io.to(`order_${data.order_id}`).emit('message', message);
    });

    // Handle order accepted event
    socket.on('order_accepted', (data) => {
      const message = {
        id: uuidv4(),
        order_id: data.order_id,
        sender_id: 'system',
        sender_name: 'System',
        sender_role: 'system' as const,
        type: 'order_accepted' as const,
        text: `Order accepted by Rider: ${data.rider_name}`,
        timestamp: new Date()
      };
      
      messages.push(message);
      io.to(`order_${data.order_id}`).emit('message', message);
    });

    // Handle order cancelled event
    socket.on('order_cancelled', (data) => {
      const message = {
        id: uuidv4(),
        order_id: data.order_id,
        sender_id: 'system',
        sender_name: 'System',
        sender_role: 'system' as const,
        type: 'order_cancelled' as const,
        text: `Order cancelled by ${data.canceller_role}`,
        timestamp: new Date()
      };
      
      messages.push(message);
      io.to(`order_${data.order_id}`).emit('message', message);
    });

    socket.on('disconnect', () => {
      console.log('Client disconnected:', socket.id);
    });
  });
}
