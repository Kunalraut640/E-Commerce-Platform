import ErrorHandler from "../middlewares/errorMiddleware.js";
import { catchAsyncErrors } from "../middlewares/catchAsyncError.js";
import database from "../Database/db.js";
//kya hota hia and kya karta hai......???
/* ================= PLACE ORDER ================= */
export const placeNewOrder = catchAsyncErrors(async (req, res, next) => {
  const {
    full_name,
    state,
    city,
    country,
    address,
    pincode,
    phone,
    orderedItems,
  } = req.body;

  // ✅ Validation
  if (!full_name || !state || !city || !country || !address || !pincode || !phone) {
    return next(new ErrorHandler("Complete shipping details required", 400));
  }

  const items = Array.isArray(orderedItems)
    ? orderedItems
    : JSON.parse(orderedItems);

  if (!items || items.length === 0) {
    return next(new ErrorHandler("Cart is empty", 400));
  }

  // ✅ Fetch products
  const productIds = items.map(i => i.product.id);

  const { rows: products } = await database.query(
    `SELECT id, price, stock, name FROM products WHERE id = ANY($1::uuid[])`,
    [productIds]
  );

  let total_price = 0;
  const values = [];
  const placeholders = [];

  // ✅ Build order items
  items.forEach((item, index) => {
    const product = products.find(p => p.id === item.product.id);

    if (!product) throw new ErrorHandler("Product not found", 404);
    if (item.quantity > product.stock)
      throw new ErrorHandler(`Stock insufficient for ${product.name}`, 400);

    total_price += product.price * item.quantity;

    values.push(
      null, // order_id (later replace)
      product.id,
      item.quantity,
      product.price,
      "", // image
      product.name
    );

    const offset = index * 6;
    placeholders.push(
      `($${offset+1},$${offset+2},$${offset+3},$${offset+4},$${offset+5},$${offset+6})`
    );
  });

  // ✅ Price calculation
  const tax_price = 0.18;
  const shipping_price = total_price >= 50 ? 0 : 2;

  total_price = Math.round(
    total_price + total_price * tax_price + shipping_price
  );

  // ✅ CREATE ORDER
  const orderRes = await database.query(
    `
    INSERT INTO orders
    (buyer_id, total_price, tax_price, shipping_price, paid_at)
    VALUES ($1,$2,$3,$4,NOW())
    RETURNING *
    `,
    [req.user.id, total_price, tax_price, shipping_price]
  );

  const orderId = orderRes.rows[0].id;

  // ✅ Attach orderId to order_items
  for (let i = 0; i < values.length; i += 6) {
    values[i] = orderId;
  }

  // ✅ INSERT ORDER ITEMS
  await database.query(
    `
    INSERT INTO order_items
    (order_id, product_id, quantity, price, image, title)
    VALUES ${placeholders.join(",")}
    `,
    values
  );

  // ✅ SHIPPING INFO
  await database.query(
    `
    INSERT INTO shipping_info
    (order_id, full_name, state, city, country, address, pincode, phone)
    VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
    `,
    [orderId, full_name, state, city, country, address, pincode, phone]
  );

  // ✅ STOCK UPDATE
  for (const item of items) {
    await database.query(
      `UPDATE products SET stock = stock - $1 WHERE id = $2`,
      [item.quantity, item.product.id]
    );
  }

  // ✅ PAYMENT INSERT (FIXED POSITION)
  await database.query(
    `
    INSERT INTO payments (order_id, payment_type, payment_status)
    VALUES ($1, $2, $3)
    `,
    [orderId, "Online", "Paid"]
  );

  // ✅ RESPONSE
  res.status(201).json({
    success: true,
    message: "Order placed & payment simulated successfully",
    order: orderRes.rows[0],
  });
});
/* ================= FETCH SINGLE ================= */
export const fetchSingleOrder = catchAsyncErrors(async (req, res) => {
  const { orderId } = req.params;

  const { rows } = await database.query(
    `
    SELECT o.*, 
    COALESCE(json_agg(oi.*) FILTER (WHERE oi.id IS NOT NULL),'[]') AS order_items
    FROM orders o
    LEFT JOIN order_items oi ON o.id = oi.order_id
    WHERE o.id = $1
    GROUP BY o.id
    `,
    [orderId]
  );

  res.json({ success: true, order: rows[0] });
});

/* ================= FETCH MY ORDERS ================= */
export const fetchMyOrders = catchAsyncErrors(async (req, res) => {
  const { rows } = await database.query(
    `
    SELECT o.*, 
    COALESCE(json_agg(oi.*) FILTER (WHERE oi.id IS NOT NULL),'[]') AS order_items
    FROM orders o
    LEFT JOIN order_items oi ON o.id = oi.order_id
    WHERE o.buyer_id = $1
    GROUP BY o.id
    ORDER BY o.created_at DESC
    `,
    [req.user.id]
  );

  res.json({ success: true, myOrders: rows });
});
/* ================= ADMIN ================= */
export const fetchAllOrders = catchAsyncErrors(async (_, res) => {
  const { rows } = await database.query(
    `
    SELECT o.*, 
    COALESCE(json_agg(oi.*) FILTER (WHERE oi.id IS NOT NULL),'[]') AS order_items
    FROM orders o
    LEFT JOIN order_items oi ON o.id = oi.order_id
    GROUP BY o.id
    `
  );

  res.json({ success: true, orders: rows });
});

export const updateOrderStatus = catchAsyncErrors(async (req, res) => {
  const { status } = req.body;
  const { orderId } = req.params;

  const { rows } = await database.query(
    `UPDATE orders SET order_status=$1 WHERE id=$2 RETURNING *`,
    [status, orderId]
  );

  res.json({ success: true, order: rows[0] });
});

export const deleteOrder = catchAsyncErrors(async (req, res) => {
  const { orderId } = req.params;

  const { rows } = await database.query(
    `DELETE FROM orders WHERE id=$1 RETURNING *`,
    [orderId]
  );

  res.json({ success: true, deleted: rows[0] });
});

// export const createOrder = async (req, res) => {
//   const { productId, quantity } = req.body;

//   const order = await Order.create({
//     user: req.user.id,
//     orderItems: [
//       {
//         product: productId,
//         quantity,
//       },
//     ],
//     paymentInfo: {
//       status: "Pending", // later Razorpay
//       method: "COD",
//     },
//     totalPrice: 349,
//     orderStatus: "Processing",
//   });

//   res.status(201).json({
//     success: true,
//     message: "Order placed successfully",
//     order,
//   });
// };
export const createOrder = async (req, res) => {
  try {
    const { productId, quantity } = req.body;

    console.log("Incoming:", productId, quantity);

    // Simple response for now (no DB insert)
    res.status(201).json({
      success: true,
      message: "Order placed successfully",
      order: {
        productId,
        quantity,
      },
    });

  } catch (error) {
    console.error("CREATE ORDER ERROR:", error);
    res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};