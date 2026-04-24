import express from "express";
import { v4 as uuidv4 } from "uuid";
import axios from "axios";
import { users, orders, messages, menuItems } from "./store.js";

const router = express.Router();

/**
 * HELPER: Send notification to the third-party Socket Service
 */
const sendSocketNotification = async (
  userId: string,
  type: string,
  title: string,
  body: string,
) => {
  try {
    await axios.post(
      `${process.env.SOCKET_SERVICE_URL}/api/event/notification`,
      {
        project_id: process.env.MY_PROJECT_ID, // Your Dashboard UUID
        user_id: userId,
        type: type,
        data: {
          title: title,
          body: body,
        },
      },
    );
  } catch (err: any) {
    console.error("Socket Service Relay Error:", err.message);
  }
};

/**
 * 1. SOCKET AUTH VERIFICATION
 * Your Socket Server calls this to verify the user via token.
 */
router.get(
  "/verify-socket-auth",
  (req: express.Request, res: express.Response): any => {
    const authHeader = req.headers.authorization;
    if (!authHeader) return res.status(401).json({ error: "No token" });

    const token = authHeader.split(" ")[1];
    const user = users.find((u) => u.token === token);

    if (!user) return res.status(401).json({ error: "Invalid session" });

    res.json({ id: user.id, name: user.name, role: user.role });
  },
);

/**
 * 2. AUTH (LOGIN)
 */
router.post("/login", (req: express.Request, res: express.Response): any => {
  const { name, role } = req.body;
  if (!name || !role)
    return res.status(400).json({ error: "Name and role required" });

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
 * 3. MENU
 */
router.get("/menu", (req: express.Request, res: express.Response) => {
  res.json(menuItems);
});

/**
 * 4. ORDERS - PLACING AN ORDER
 */
router.post("/orders", async (req: express.Request, res: express.Response) => {
  const { customer_id, customer_name, items, delivery_address } = req.body;

  let total_price = 0;
  const orderItems = items.map((item: any) => {
    const menuItem = menuItems.find((m) => m.id === item.menu_item_id);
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
    status: "pending" as const,
    created_at: new Date(),
  };

  orders.push(order);

  // Notify the customer that the order is placed
  await sendSocketNotification(
    customer_id,
    "success",
    "Order Placed!",
    `Order #${order.id.slice(0, 5)} is pending.`,
  );

  res.json({ order_id: order.id, status: "pending", order });
});

/**
 * 5. ORDERS - LIST AVAILABLE (For Riders)
 */
router.get(
  "/orders/available",
  (req: express.Request, res: express.Response) => {
    const availableOrders = orders.filter((o) => o.status === "pending");
    res.json(availableOrders);
  },
);

/**
 * 6. ORDERS - ACCEPT ORDER (Rider Action)
 */
router.patch(
  "/orders/:id/accept",
  async (req: express.Request, res: express.Response): any => {
    const { id } = req.params;
    const { rider_id } = req.body;

    const order = orders.find((o) => o.id === id);
    if (!order) return res.status(404).json({ error: "Order not found" });

    order.status = "accepted";
    order.rider_id = rider_id;

    // Notify the Customer that a rider is coming
    await sendSocketNotification(
      order.customer_id,
      "info",
      "Rider Found!",
      "A rider has accepted your order!",
    );

    res.json({ order_id: order.id, rider_id, status: "accepted" });
  },
);

/**
 * 7. ORDERS - CANCEL
 */
router.patch(
  "/orders/:id/cancel",
  (req: express.Request, res: express.Response): any => {
    const { id } = req.params;
    const order = orders.find((o) => o.id === id);

    if (!order) return res.status(404).json({ error: "Order not found" });
    order.status = "cancelled";

    res.json({ order_id: order.id, status: "cancelled" });
  },
);

/**
 * 8. ORDERS - GET BY ID
 */
router.get(
  "/orders/:id",
  (req: express.Request, res: express.Response): any => {
    const { id } = req.params;
    const order = orders.find((o) => o.id === id);
    if (!order) return res.status(404).json({ error: "Order not found" });
    res.json(order);
  },
);

/**
 * 9. MESSAGES - SEND CHAT
 */
router.post(
  "/messages",
  async (req: express.Request, res: express.Response): any => {
    const { order_id, sender_id, text } = req.body;

    // DEBUG: Log the order_id we are looking for
    console.log("Searching for Order ID:", order_id);
    console.log(
      "Current Orders in Store:",
      orders.map((o) => o.id),
    );

    const order = orders.find((o) => o.id === order_id);

    if (!order) {
      return res.status(404).json({ error: "Order not found" });
    }

    // Find the sender user to get their name/role
    const sender = users.find((u) => u.id === sender_id);

    const message = {
      id: uuidv4(),
      order_id,
      sender_id,
      sender_name: sender?.name || "Unknown",
      sender_role: sender?.role || "customer",
      text,
      timestamp: new Date(),
    };

    messages.push(message);

    const receiverId =
      sender_id === order.customer_id ? order.rider_id : order.customer_id;

    if (receiverId) {
      await sendSocketNotification(receiverId, "info", "New Message", text);
    }

    res.json({ status: "sent", message });
  },
);

/**
 * 10. MESSAGES - GET HISTORY
 */
router.get(
  "/orders/:id/messages",
  (req: express.Request, res: express.Response) => {
    const { id } = req.params;
    const orderMessages = messages.filter((m) => m.order_id === id);
    res.json(orderMessages);
  },
);

export default router;
