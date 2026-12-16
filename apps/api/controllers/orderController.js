
const Order = require("../models/Order");
const Product = require("../models/Product");

// Restore reserved stock if order creation fails
const restoreStock = async (reservedItems) => {
  for (const item of reservedItems) {
    await Product.updateOne(
      { id: item.productId },
      { $inc: { stock: item.quantity } }
    );
  }
};

// @desc    Place a new order
// @route   POST /api/orders
// @access  Private
const createOrder = async (req, res) => {
  const reservedItems = [];
  let orderCreated = false;

  try {
    const {
      orderItems,
      shippingAddress,
      paymentMethod
    } = req.body;

    // Validate cart
    if (!Array.isArray(orderItems) || orderItems.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Your cart is empty."
      });
    }

    // Validate product IDs and quantities
    const validItems = orderItems.every((item) =>
      item &&
      Number.isInteger(item.productId) &&
      Number.isInteger(item.quantity) &&
      item.quantity > 0
    );

    if (!validItems) {
      return res.status(400).json({
        success: false,
        message: "One or more order items are invalid."
      });
    }

    // Prevent duplicate product entries
    const productIds = orderItems.map((item) => item.productId);

    if (new Set(productIds).size !== productIds.length) {
      return res.status(400).json({
        success: false,
        message: "Duplicate products are not allowed."
      });
    }

    // Validate delivery address
    if (
      !shippingAddress ||
      !shippingAddress.name ||
      !shippingAddress.phone ||
      !shippingAddress.pincode ||
      !shippingAddress.city ||
      !shippingAddress.state ||
      !shippingAddress.address
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide a complete delivery address."
      });
    }

    // Validate payment method
    const validPaymentMethods = [
      "UPI",
      "Credit/Debit Card",
      "Net Banking",
      "Wallets",
      "Cash on Delivery"
    ];

    if (!validPaymentMethods.includes(paymentMethod)) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment method."
      });
    }

    // Fetch actual products from MongoDB
    const products = await Product.find({
      id: { $in: productIds }
    });

    if (products.length !== productIds.length) {
      return res.status(404).json({
        success: false,
        message: "One or more products could not be found."
      });
    }

    const productMap = new Map(
      products.map((product) => [product.id, product])
    );

    // Check available stock before reserving
    for (const item of orderItems) {
      const product = productMap.get(item.productId);

      if (!product || product.stock < item.quantity) {
        return res.status(409).json({
          success: false,
          message: `Insufficient stock for ${product?.name || "a product"}.`
        });
      }
    }

    // Reserve stock atomically and use database product details
    const verifiedOrderItems = [];

    for (const item of orderItems) {
      const product = await Product.findOneAndUpdate(
        {
          id: item.productId,
          stock: { $gte: item.quantity }
        },
        {
          $inc: { stock: -item.quantity }
        },
        {
          new: true
        }
      );

      if (!product) {
        await restoreStock(reservedItems);
        reservedItems.length = 0;

        return res.status(409).json({
          success: false,
          message: "Product stock changed. Please refresh your cart."
        });
      }

      reservedItems.push({
        productId: item.productId,
        quantity: item.quantity
      });

      verifiedOrderItems.push({
        productId: product.id,
        name: product.name,
        image: product.image || "",
        category: product.category || "",
        price: product.price,
        quantity: item.quantity
      });
    }

    // Calculate prices using MongoDB data only
    const calculatedSubtotal = verifiedOrderItems.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );

    const calculatedDeliveryCharge =
      calculatedSubtotal >= 999 ? 0 : 49;

    const calculatedTotal =
      calculatedSubtotal + calculatedDeliveryCharge;

    const orderDate = new Date();

    const estimatedDeliveryDate = new Date(orderDate);
    estimatedDeliveryDate.setDate(
      estimatedDeliveryDate.getDate() + 5
    );

    const orderNumber = `SS${Date.now()}`;

    // Create order
    const order = await Order.create({
      orderNumber,
      user: req.userId,

      orderItems: verifiedOrderItems,

      shippingAddress: {
        name: shippingAddress.name,
        phone: shippingAddress.phone,
        pincode: shippingAddress.pincode,
        city: shippingAddress.city,
        state: shippingAddress.state,
        address: shippingAddress.address,
        type: shippingAddress.type || "Home"
      },

      paymentMethod,

      paymentStatus:
        paymentMethod === "Cash on Delivery"
          ? "Pay on delivery"
          : "Pending",

      subtotal: calculatedSubtotal,
      deliveryCharge: calculatedDeliveryCharge,
      total: calculatedTotal,

      status: "Order Placed",
      estimatedDeliveryDate,

      trackingHistory: [
        {
          status: "Order Placed",
          date: orderDate,
          description: "Your order has been successfully placed."
        }
      ]
    });

    orderCreated = true;

    return res.status(201).json({
      success: true,
      message: "Order placed successfully.",
      order
    });

  } catch (error) {
    console.error("Create order error:", error);

    // Restore stock if order creation failed
    if (!orderCreated && reservedItems.length > 0) {
      try {
        await restoreStock(reservedItems);
      } catch (restoreError) {
        console.error("Stock restoration error:", restoreError);
      }
    }

    return res.status(500).json({
      success: false,
      message: "Unable to place your order."
    });
  }
};


// @desc    Get logged-in user's orders
// @route   GET /api/orders/myorders
// @access  Private
const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({
      user: req.userId
    }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: orders.length,
      orders
    });

  } catch (error) {
    console.error("Get orders error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to fetch your orders."
    });
  }
};


// @desc    Get one order belonging to logged-in user
// @route   GET /api/orders/:id
// @access  Private
const getOrderById = async (req, res) => {
  try {
    const order = await Order.findOne({
      _id: req.params.id,
      user: req.userId
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found."
      });
    }

    res.status(200).json({
      success: true,
      order
    });

  } catch (error) {
    console.error("Get order error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to fetch order details."
    });
  }
};


module.exports = {
  createOrder,
  getMyOrders,
  getOrderById
};
