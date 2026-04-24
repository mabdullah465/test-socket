import express from "express";
import { v4 as uuidv4 } from "uuid";
import axios from "axios";
import { users, orders, messages, menuItems } from "./store.js";

const router = express.Router();

// Helper for sending notifications to the third-party service
const sendSocketNotification = async (
  userId: string,
  type: string,
  title: string,
  body: string,
) => {
  try {
    await axios.post(
      `https://notificationservicefrontend.onrender.com/api/event/notification`,
      {
        user_id: userId,
        type: type, // e.g., 'info', 'success'
        data: {
          title: title,
          body: body,
          at: new Date().toISOString(),
        },
      },
    );
  } catch (err: any) {
    console.error(
      "Failed to relay notification to Socket Service:",
      err.message,
    );
  }
};

/**
 * 1. AUTH VERIFICATION (For your Socket Server)
 */
router.get(
  "/verify-socket-auth",
  (req: express.Request, res: express.Response): any => {
    const authHeader = req.headers.authorization;
    if (!authHeader)
      return res.status(401).json({ error: "Authorization header missing" });

    const token = authHeader.split(" ")[1];
    const user = users.find((u) => u.token === token);

    if (!user) return res.status(401).json({ error: "Invalid token" });

    res.json({ id: user.id, name: user.name, role: user.role });
  },
);

/**
 * 2. LOGIN (Dummy Site Login)
 */
router.post("/login", (req: express.Request, res: express.Response): any => {
  const { name, role } = req.body;
  if (!name || !role) return res.status(400).json({ error: "Missing fields" });

  const user = {
    id: uuidv4(),
    name,
    role: role as "customer" | "rider",
    token: `test_token_${uuidv4().split("-")[0]}`,
  };

  users.push(user);
  res.json({ user_id: user.id, jwt_token: user.token });
});

/**
 * 3. PLACING ORDERS
 */
router.post("/orders", async (req: express.Request, res: express.Response) => {
  const { customer_id, customer_name, items, delivery_address } = req.body;

  const order = {
    id: uuidv4(),
    customer_id,
    customer_name,
    items, // Simplified for brevity
    total_price: 100, // Dummy price
    delivery_address,
    status: "pending" as const,
    created_at: new Date(),
  };

  orders.push(order);

  // Relay Notification via Third-Party Socket
  await sendSocketNotification(
    customer_id,
    "success",
    "Order Placed!",
    `Your order #${order.id.slice(0, 5)} is now pending.`,
  );

  res.json({ order_id: order.id, status: "pending" });
});

/**
 * 4. ACCEPTING ORDERS (Rider Action)
 */
router.patch(
  "/orders/:id/accept",
  async (req: express.Request, res: express.Response): any => {
    const { id } = req.params;
    const order = orders.find((o) => o.id === id);

    if (!order) return res.status(404).json({ error: "Order not found" });
    order.status = "accepted";

    // Notify the Customer that a rider has accepted
    await sendSocketNotification(
      order.customer_id,
      "info",
      "Rider Found!",
      "A rider has accepted your order and is moving.",
    );

    res.json({ order_id: order.id, status: "accepted" });
  },
);

/**
 * 5. MESSAGING (Chat)
 */
router.post(
  "/messages",
  async (req: express.Request, res: express.Response) => {
    const { order_id, sender_id, text } = req.body;
    const order = orders.find((o) => o.id === order_id);

    if (!order) return res.status(404).json({ error: "Order not found" });

    // If rider sends a message, notify customer, and vice-versa
    const receiverId =
      sender_id === order.customer_id ? order.rider_id : order.customer_id;

    if (receiverId) {
      await sendSocketNotification(receiverId, "info", "New Message", text);
    }

    res.json({ status: "sent" });
  },
);

export default router;
