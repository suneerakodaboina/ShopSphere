
const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema(
  {
    orderNumber: {
      type: String,
      required: true,
      unique: true
    },

    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    orderItems: [
      {
        productId: {
          type: Number,
          required: true
        },
        name: {
          type: String,
          required: true
        },
        image: {
          type: String,
          default: ""
        },
        category: {
          type: String,
          default: ""
        },
        price: {
          type: Number,
          required: true,
          min: 0
        },
        quantity: {
          type: Number,
          required: true,
          min: 1
        }
      }
    ],

    shippingAddress: {
      name: { type: String, required: true },
      phone: { type: String, required: true },
      pincode: { type: String, required: true },
      city: { type: String, required: true },
      state: { type: String, required: true },
      address: { type: String, required: true },
      type: { type: String, default: "Home" }
    },

    paymentMethod: {
      type: String,
      enum: [
        "UPI",
        "Credit/Debit Card",
        "Net Banking",
        "Wallets",
        "Cash on Delivery"
      ],
      required: true
    },

    paymentStatus: {
      type: String,
      default: "Pending"
    },

    subtotal: {
      type: Number,
      required: true,
      min: 0
    },

    deliveryCharge: {
      type: Number,
      required: true,
      min: 0
    },

    total: {
      type: Number,
      required: true,
      min: 0
    },

    status: {
      type: String,
      enum: [
        "Order Placed",
        "Confirmed",
        "Shipped",
        "Out for Delivery",
        "Delivered",
        "Cancelled"
      ],
      default: "Order Placed"
    },

    estimatedDeliveryDate: {
      type: Date
    },

    trackingHistory: [
      {
        status: { type: String, required: true },
        date: { type: Date, default: Date.now },
        description: { type: String, default: "" }
      }
    ]
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model("Order", orderSchema);
