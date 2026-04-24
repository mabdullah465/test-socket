export interface User {
  id: string;
  name: string;
  role: 'customer' | 'rider';
  token?: string; // Added to store the session token
}

export interface MenuItem {
  id: string;
  name: string;
  price: number;
  description: string;
}

export interface OrderItem {
  menu_item_id: string;
  name: string;
  quantity: number;
  price: number;
}

export interface Order {
  id: string;
  customer_id: string;
  customer_name: string;
  rider_id?: string;
  items: OrderItem[];
  total_price: number;
  delivery_address: string;
  status: 'pending' | 'accepted' | 'delivered' | 'cancelled';
  created_at: Date;
}

export interface Message {
  id: string;
  order_id: string;
  sender_id: string;
  sender_name: string;
  sender_role: 'customer' | 'rider' | 'system';
  type: 'chat' | 'order_placed' | 'order_accepted' | 'order_cancelled';
  text?: string;
  order_data?: Order;
  timestamp: Date;
}

// Hardcoded Menu
export const menuItems: MenuItem[] = [
  { id: '1', name: 'Margherita Pizza', price: 300, description: 'Classic cheese pizza' },
  { id: '2', name: 'Pepperoni Pizza', price: 350, description: 'With pepperoni' },
  { id: '3', name: 'Veggie Pizza', price: 280, description: 'Fresh vegetables' },
  { id: '4', name: 'BBQ Chicken Pizza', price: 380, description: 'Smoky BBQ chicken' },
  { id: '5', name: 'Garlic Bread', price: 100, description: 'Crispy garlic bread' },
  { id: '6', name: 'Caesar Salad', price: 150, description: 'Fresh greens' },
  { id: '7', name: 'Coke', price: 50, description: 'Cold drink' },
  { id: '8', name: 'Sprite', price: 50, description: 'Cold drink' },
  { id: '9', name: 'Ice Cream', price: 100, description: 'Vanilla ice cream' },
  { id: '10', name: 'Brownie', price: 120, description: 'Chocolate brownie' }
];

// In-Memory Data Store
export const users: User[] = [];
export const orders: Order[] = [];
export const messages: Message[] = [];
