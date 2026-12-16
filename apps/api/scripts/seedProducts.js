
const mongoose = require("mongoose");
const dotenv = require("dotenv");
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const Product = require("../models/Product");

dotenv.config({ path: path.resolve(__dirname, "../.env") });

const importProducts = async () => {
  try {
    // Read the existing frontend product file
    const filePath = path.resolve(
      __dirname,
      "../../web/src/data/products.ts"
    );

    const fileContent = fs.readFileSync(filePath, "utf8");

    // Extract the products array
    const match = fileContent.match(
      /export const products:\s*Product\[\]\s*=\s*(\[[\s\S]*?\]);/
    );

    if (!match) {
      throw new Error("Could not find the products array.");
    }

    // Convert the JavaScript array into data
    const products = vm.runInNewContext("(" + match[1] + ")");

    console.log(`Found ${products.length} products.`);

    // Connect to MongoDB
    await mongoose.connect(process.env.MONGO_URI);

    console.log("MongoDB connected!");

    // Insert or update products using their existing IDs
    const operations = products.map((product) => ({
      updateOne: {
        filter: { id: product.id },
        update: { $set: product },
        upsert: true
      }
    }));

    await Product.bulkWrite(operations);

    console.log("Products imported successfully!");

    const totalProducts = await Product.countDocuments();

    console.log(`Total products in MongoDB: ${totalProducts}`);
  } catch (error) {
    console.error("Product import failed:", error.message);
  } finally {
    await mongoose.disconnect();
  }
};

importProducts();
