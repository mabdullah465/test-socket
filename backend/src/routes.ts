import { Router, Request, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { users, orders, messages, menuItems } from './store';

const router = Router();

// Auth (dummy)
router.post('/login', (req: Request, res: Response): any => {
  const { name, role } = req.body;
  if (!name || !role) {
    return res.status(400).json({ error: 'Name and role are required' });
  }
  
  const user = { id: uuidv4(), name, role };
  users.push(user);
  
  res.json({ user_id: user.id, jwt_token: 'dummy_token' });
});

// Menu
router.get('/menu', (req: Request, res: Response) => {
  res.json(menuItems);
});

// Orders
router.post('/orders', (req: Request, res: Response) => {
  const { customer_id, customer_name, items, delivery_address } = req.body;
  
  let total_price = 0;
  const orderItems = items.map((item: any) => {
    const menuItem = menuItems.find(m => m.id === item.menu_item_id);
    if (menuItem) {
      total_price += menuItem.price * item.quantity;
      return { ...item, name: menuItem.name, price: menuItem.price };
    }
    return item;
  });

  const order = {
    id: uuidv4(),
    customer_id,
    customer_name,
    items: orderItems,
    total_price,
    delivery_address,
    status: 'pending' as const,
    created_at: new Date()
  };

  orders.push(order);
  res.json({ order_id: order.id, status: 'pending', order });
});

router.get('/orders/available', (req: Request, res: Response) => {
  const availableOrders = orders.filter(o => o.status === 'pending');
  res.json(availableOrders);
});

router.patch('/orders/:id/accept', (req: Request, res: Response): any => {
  const { id } = req.params;
  const { rider_id } = req.body;
  
  const order = orders.find(o => o.id === id);
  if (!order) return res.status(404).json({ error: 'Order not found' });
  
  order.status = 'accepted';
  order.rider_id = rider_id;
  
  res.json({ order_id: order.id, rider_id, status: 'accepted' });
});

router.patch('/orders/:id/cancel', (req: Request, res: Response): any => {
  const { id } = req.params;
  const { user_role } = req.body; // who cancelled it
  
  const order = orders.find(o => o.id === id);
  if (!order) return res.status(404).json({ error: 'Order not found' });
  
  if (order.status === 'cancelled') {
    return res.status(400).json({ error: 'Order is already cancelled' });
  }

  order.status = 'cancelled';
  
  res.json({ order_id: order.id, status: 'cancelled' });
});

router.get('/orders/:id', (req: Request, res: Response): any => {
  const { id } = req.params;
  const order = orders.find(o => o.id === id);
  if (!order) return res.status(404).json({ error: 'Order not found' });
  res.json(order);
});

// Messages
router.post('/messages', (req: Request, res: Response) => {
  const { order_id, sender_id, sender_name, sender_role, type, text, order_data } = req.body;
  
  const message = {
    id: uuidv4(),
    order_id,
    sender_id,
    sender_name,
    sender_role,
    type,
    text,
    order_data,
    timestamp: new Date()
  };
  
  messages.push(message);
  res.json({ message_id: message.id, status: 'sent' });
});

router.get('/orders/:id/messages', (req: Request, res: Response) => {
  const { id } = req.params;
  const orderMessages = messages.filter(m => m.order_id === id);
  res.json(orderMessages);
});

export default router;
