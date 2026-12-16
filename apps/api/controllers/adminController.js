
const Order = require("../models/Order");
const Product = require("../models/Product");
const User = require("../models/User");

// DASHBOARD STATISTICS
const getDashboardStats = async (req, res) => {
  try {
    const [
      totalOrders,
      totalCustomers,
      totalProducts,
      pendingOrders,
      revenueResult
    ] = await Promise.all([
      Order.countDocuments(),
      User.countDocuments({ role: "user" }),
      Product.countDocuments(),
      Order.countDocuments({
        status: { $in: ["Order Placed", "Confirmed"] }
      }),
      Order.aggregate([
        { $match: { status: { $ne: "Cancelled" } } },
        { $group: { _id: null, revenue: { $sum: "$total" } } }
      ])
    ]);

    res.status(200).json({
      success: true,
      stats: {
        totalOrders,
        totalCustomers,
        totalProducts,
        pendingOrders,
        totalRevenue: revenueResult[0]?.revenue || 0
      }
    });
  } catch (error) {
    console.error("Dashboard stats error:", error.message);
    res.status(500).json({
      success: false,
      message: "Unable to fetch dashboard statistics."
    });
  }
};

// GET ALL ORDERS
const getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find()
      .populate("user", "name email")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: orders.length,
      orders
    });
  } catch (error) {
    console.error("Admin orders error:", error.message);
    res.status(500).json({
      success: false,
      message: "Unable to fetch orders."
    });
  }
};

// UPDATE ORDER STATUS
const updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;

    const validStatuses = [
      "Order Placed",
      "Confirmed",
      "Shipped",
      "Out for Delivery",
      "Delivered",
      "Cancelled"
    ];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order status."
      });
    }

    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found."
      });
    }

    order.status = status;

    order.trackingHistory.push({
      status,
      date: new Date(),
      description: `Your order status has been updated to ${status}.`
    });

    await order.save();

    res.status(200).json({
      success: true,
      message: "Order status updated successfully.",
      order
    });
  } catch (error) {
    console.error("Update order status error:", error.message);
    res.status(500).json({
      success: false,
      message: "Unable to update order status."
    });
  }
};

// GET ALL CUSTOMERS
const getAllCustomers = async (req, res) => {
  try {
    const customers = await User.find({ role: "user" })
      .select("-password")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: customers.length,
      customers
    });
  } catch (error) {
    console.error("Admin customers error:", error.message);
    res.status(500).json({
      success: false,
      message: "Unable to fetch customers."
    });
  }
};

// GET ALL PRODUCTS
const getAllProducts = async (req, res) => {
  try {
    const products = await Product.find().sort({ id: 1 });

    res.status(200).json({
      success: true,
      count: products.length,
      products
    });
  } catch (error) {
    console.error("Admin products error:", error.message);
    res.status(500).json({
      success: false,
      message: "Unable to fetch products."
    });
  }
};

// ADD PRODUCT
const createProduct = async (req, res) => {
  try {
    const {
      name,
      category,
      price,
      rating,
      image,
      tag,
      description,
      reviews,
      stock
    } = req.body;

    if (!name || !category || price === undefined || !image) {
      return res.status(400).json({
        success: false,
        message: "Name, category, price and image are required."
      });
    }

    const numericPrice = Number(price);

    if (!Number.isFinite(numericPrice) || numericPrice < 0) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid product price."
      });
    }

    const lastProduct = await Product.findOne().sort({ id: -1 });
    const nextId = lastProduct ? lastProduct.id + 1 : 1;

    const product = await Product.create({
      id: nextId,
      name: name.trim(),
      category,
      price: numericPrice,
      rating: rating === undefined ? 0 : Number(rating),
      image,
      tag: tag || "",
      description: description || "",
      reviews: reviews === undefined ? 0 : Number(reviews),
      stock: stock === undefined ? 0 : Number(stock)
    });

    res.status(201).json({
      success: true,
      message: "Product added successfully.",
      product
    });
  } catch (error) {
    console.error("Create product error:", error.message);
    res.status(400).json({
      success: false,
      message: "Unable to add product. Check the product details."
    });
  }
};

// UPDATE PRODUCT
const updateProduct = async (req, res) => {
  try {
    const productId = Number(req.params.id);

    if (!Number.isInteger(productId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID."
      });
    }

    const allowedFields = [
      "name",
      "category",
      "price",
      "rating",
      "image",
      "tag",
      "description",
      "reviews",
      "stock"
    ];

    const updates = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid product updates provided."
      });
    }

    if (updates.name !== undefined) {
      updates.name = String(updates.name).trim();
    }

    if (updates.price !== undefined) {
      updates.price = Number(updates.price);

      if (!Number.isFinite(updates.price) || updates.price < 0) {
        return res.status(400).json({
          success: false,
          message: "Invalid product price."
        });
      }
    }

    const product = await Product.findOneAndUpdate(
      { id: productId },
      updates,
      { new: true, runValidators: true }
    );

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found."
      });
    }

    res.status(200).json({
      success: true,
      message: "Product updated successfully.",
      product
    });
  } catch (error) {
    console.error("Update product error:", error.message);
    res.status(400).json({
      success: false,
      message: "Unable to update product."
    });
  }
};

// DELETE PRODUCT
const deleteProduct = async (req, res) => {
  try {
    const productId = Number(req.params.id);

    if (!Number.isInteger(productId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID."
      });
    }

    const product = await Product.findOneAndDelete({
      id: productId
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found."
      });
    }

    res.status(200).json({
      success: true,
      message: "Product deleted successfully."
    });
  } catch (error) {
    console.error("Delete product error:", error.message);
    res.status(500).json({
      success: false,
      message: "Unable to delete product."
    });
  }
};

module.exports = {
  getDashboardStats,
  getAllOrders,
  updateOrderStatus,
  getAllCustomers,
  getAllProducts,
  createProduct,
  updateProduct,
  deleteProduct
};
