const express = require("express");
const path = require("path");
const helmet = require("helmet");

const Product = require("./models/Product");
const connectDB = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const authMiddleware = require("./middleware/authMiddleware");

const app = express();
const port = process.env.PORT || 5500;

// Allowed product fields for creation and updates
const allowedProductFields = [
    "name",
    "sku",
    "category",
    "price",
    "currency",
    "stock",
    "rating",
    "tags",
    "inStock",
    "imageUrl",
    "imageAlt",
    "imageSource",
    "imageCreditUrl",
    "pricing",
    "country",
    "totalQuantitySold",
    "transactionCount"
];

// Escape HTML to prevent HTML injection in generated pages
function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => {
        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        };

        return entities[character];
    });
}

// Validate a numeric product ID
function getValidProductId(value) {
    if (!/^[1-9]\d*$/.test(String(value))) {
        return null;
    }

    const id = Number(value);

    return Number.isSafeInteger(id) ? id : null;
}

// Return only permitted product fields
function getAllowedProductFields(body) {
    const result = {};

    for (const field of allowedProductFields) {
        if (Object.prototype.hasOwnProperty.call(body, field)) {
            result[field] = body[field];
        }
    }

    return result;
}

// Validate product data
function validateProductData(data, creating = false) {
    if (creating) {
        const requiredFields = [
            "name",
            "sku",
            "category",
            "price",
            "currency"
        ];

        for (const field of requiredFields) {
            if (
                data[field] === undefined ||
                data[field] === null ||
                data[field] === ""
            ) {
                return `${field} is required`;
            }
        }
    }

    if (
        data.name !== undefined &&
        (typeof data.name !== "string" || !data.name.trim())
    ) {
        return "Product name must be a non-empty string";
    }

    if (
        data.sku !== undefined &&
        (typeof data.sku !== "string" || !data.sku.trim())
    ) {
        return "SKU must be a non-empty string";
    }

    if (
        data.category !== undefined &&
        (typeof data.category !== "string" || !data.category.trim())
    ) {
        return "Category must be a non-empty string";
    }

    if (data.price !== undefined) {
        if (
            typeof data.price !== "number" ||
            !Number.isFinite(data.price) ||
            data.price < 0
        ) {
            return "Price must be a valid non-negative number";
        }
    }

    if (
        data.currency !== undefined &&
        (typeof data.currency !== "string" || !data.currency.trim())
    ) {
        return "Currency must be a non-empty string";
    }

    if (data.stock !== undefined && data.stock !== null) {
        if (
            typeof data.stock !== "number" ||
            !Number.isFinite(data.stock) ||
            data.stock < 0
        ) {
            return "Stock must be a non-negative number";
        }
    }

    if (data.rating !== undefined && data.rating !== null) {
        if (
            typeof data.rating !== "number" ||
            !Number.isFinite(data.rating) ||
            data.rating < 0 ||
            data.rating > 5
        ) {
            return "Rating must be between 0 and 5";
        }
    }

    if (data.tags !== undefined && !Array.isArray(data.tags)) {
        return "Tags must be an array";
    }

    if (
        data.inStock !== undefined &&
        data.inStock !== null &&
        typeof data.inStock !== "boolean"
    ) {
        return "inStock must be true, false, or null";
    }

    if (data.pricing !== undefined) {
        if (
            !data.pricing ||
            typeof data.pricing !== "object" ||
            Array.isArray(data.pricing)
        ) {
            return "Pricing must be an object";
        }

        const pricingFields = Object.keys(data.pricing);

        if (pricingFields.some(field =>
            !["amount", "currency"].includes(field)
        )) {
            return "Pricing contains an unsupported field";
        }

        if (
            data.pricing.amount !== undefined &&
            (
                typeof data.pricing.amount !== "number" ||
                !Number.isFinite(data.pricing.amount) ||
                data.pricing.amount < 0
            )
        ) {
            return "Pricing amount must be a non-negative number";
        }

        if (
            data.pricing.currency !== undefined &&
            typeof data.pricing.currency !== "string"
        ) {
            return "Pricing currency must be a string";
        }
    }

    for (const field of ["totalQuantitySold", "transactionCount"]) {
        if (data[field] !== undefined) {
            if (
                typeof data[field] !== "number" ||
                !Number.isFinite(data[field]) ||
                data[field] < 0
            ) {
                return `${field} must be a non-negative number`;
            }
        }
    }

    return null;
}

// Log incoming requests
app.use((req, res, next) => {
    console.log(`${req.method} ${req.url}`);
    next();
});

// Security headers
app.use(helmet());

// Parse form data and JSON
app.use(express.urlencoded({
    extended: true,
    limit: "10kb"
}));

app.use(express.json({
    limit: "10kb"
}));

// Configure EJS
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// Serve static files
app.use(express.static(path.join(__dirname, "public")));

// Home page
app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "public", "index.html"));
});

// Health check
app.get("/api/health", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Product Inventory Explorer API is running"
    });
});

// About page
app.get("/about", (req, res) => {
    res.sendFile(path.join(__dirname, "public", "about.html"));
});

// GET all products
app.get("/data", async (req, res, next) => {
    try {
        const products = await Product.find();

        res.status(200).json({
            success: true,
            count: products.length,
            data: products
        });
    } catch (error) {
        next(error);
    }
});

// GET one product by ID
app.get("/data/:id", async (req, res, next) => {
    try {
        const id = getValidProductId(req.params.id);

        if (!id) {
            return res.status(400).json({
                success: false,
                error: "Invalid product ID"
            });
        }

        const product = await Product.findOne({ id });

        if (!product) {
            return res.status(404).json({
                success: false,
                error: "Product not found"
            });
        }

        res.status(200).json({
            success: true,
            product
        });
    } catch (error) {
        next(error);
    }
});

// Search products by name
app.get("/search", async (req, res, next) => {
    try {
        const keyword = req.query.keyword;

        if (
            typeof keyword !== "string" ||
            !keyword.trim()
        ) {
            return res.status(400).json({
                success: false,
                error: "Please provide a search keyword"
            });
        }

        const safeKeyword = keyword.trim().replace(
            /[.*+?^${}()|[\]\\]/g,
            "\\$&"
        );

        const results = await Product.find({
            name: {
                $regex: safeKeyword,
                $options: "i"
            }
        });

        res.status(200).json({
            success: true,
            count: results.length,
            data: results
        });
    } catch (error) {
        next(error);
    }
});

// Filter products by category, currency and tags
app.get("/filter", async (req, res, next) => {
    try {
        const { category, currency, tag } = req.query;

        if (!category && !currency && !tag) {
            return res.status(400).json({
                success: false,
                error: "Provide a category, currency, or tag"
            });
        }

        const filter = {};

        if (category) {
            if (typeof category !== "string") {
                return res.status(400).json({
                    success: false,
                    error: "Invalid category"
                });
            }

            filter.category = {
                $regex: `^${category.trim()}$`,
                $options: "i"
            };
        }

        if (currency) {
            if (typeof currency !== "string") {
                return res.status(400).json({
                    success: false,
                    error: "Invalid currency"
                });
            }

            filter.$or = [
                {
                    currency: {
                        $regex: `^${currency.trim()}$`,
                        $options: "i"
                    }
                },
                {
                    "pricing.currency": {
                        $regex: `^${currency.trim()}$`,
                        $options: "i"
                    }
                }
            ];
        }

        if (tag) {
            if (typeof tag !== "string") {
                return res.status(400).json({
                    success: false,
                    error: "Invalid tag"
                });
            }

            filter.tags = {
                $regex: `^${tag.trim()}$`,
                $options: "i"
            };
        }

        const results = await Product.find(filter);

        res.status(200).json({
            success: true,
            count: results.length,
            data: results
        });
    } catch (error) {
        next(error);
    }
});

// Random product
app.get("/random", async (req, res, next) => {
    try {
        const count = await Product.countDocuments();

        if (count === 0) {
            return res.status(404).json({
                success: false,
                error: "No products available"
            });
        }

        const randomIndex = Math.floor(Math.random() * count);

        const product = await Product.findOne().skip(randomIndex);

        res.status(200).json({
            success: true,
            product
        });
    } catch (error) {
        next(error);
    }
});

// Product table using JavaScript
app.get("/table-js", async (req, res, next) => {
    try {
        const products = await Product.find();

        let html = `
        <html>
        <head>
            <title>Product Inventory Explorer</title>
        </head>
        <body>
            <h1>Product Inventory Explorer</h1>
            <table border="1">
                <tr>
                    <th>ID</th>
                    <th>Product Name</th>
                    <th>Category</th>
                    <th>Price</th>
                    <th>Rating</th>
                    <th>Tags</th>
                    <th>Image</th>
                </tr>
        `;

        products.forEach(product => {
            html += `
                <tr>
                    <td>${escapeHTML(product.id)}</td>
                    <td>${escapeHTML(product.name)}</td>
                    <td>${escapeHTML(product.category)}</td>
                    <td>
                        ${escapeHTML(
                            product.pricing?.amount ?? product.price ?? ""
                        )}
                        ${escapeHTML(
                            product.pricing?.currency ??
                            product.currency ?? ""
                        )}
                    </td>
                    <td>${escapeHTML(product.rating ?? "")}</td>
                    <td>${escapeHTML((product.tags || []).join(", "))}</td>
                    <td>
                        <img
                            src="${escapeHTML(product.imageUrl || "")}"
                            alt="${escapeHTML(product.imageAlt || "")}"
                            width="80"
                        >
                    </td>
                </tr>
            `;
        });

        html += `
            </table>
        </body>
        </html>
        `;

        res.type("html").send(html);
    } catch (error) {
        next(error);
    }
});

// Product Inventory Table using EJS
app.get("/table", async (req, res, next) => {
    try {
        const products = await Product.find();

        res.render("table", {
            pageTitle: "Product Inventory Explorer",
            records: products
        });
    } catch (error) {
        next(error);
    }
});

// Display Add Product form
app.get("/add", (req, res) => {
    res.sendFile(path.join(__dirname, "public", "add.html"));
});

// Process submitted product form
app.post("/add", (req, res) => {
    const { name, category, price } = req.body;

    if (
        typeof name !== "string" ||
        typeof category !== "string" ||
        !name.trim() ||
        !category.trim() ||
        price === undefined ||
        price === ""
    ) {
        return res.status(400).send("All fields are required.");
    }

    const numericPrice = Number(price);

    if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
        return res.status(400).send(
            "Price must be a valid number greater than zero."
        );
    }

    res.send(`
        <h1>Product Submitted Successfully!</h1>
        <p>Product Name: ${escapeHTML(name)}</p>
        <p>Category: ${escapeHTML(category)}</p>
        <p>Price: ${escapeHTML(numericPrice)}</p>
        <a href="/add">Add Another Product</a>
    `);
});

// GET all products with pagination, filtering and sorting
app.get("/api/products", async (req, res, next) => {
    try {
        const page = req.query.page === undefined
            ? 1
            : Number(req.query.page);

        const limit = req.query.limit === undefined
            ? 10
            : Number(req.query.limit);

        if (
            !Number.isInteger(page) ||
            !Number.isInteger(limit) ||
            page < 1 ||
            limit < 1 ||
            limit > 50
        ) {
            return res.status(400).json({
                success: false,
                error: "Invalid page or limit. Page must be at least 1 and limit must be between 1 and 50."
            });
        }

        const filter = {};

        if (req.query.category !== undefined) {
            if (
                typeof req.query.category !== "string" ||
                !req.query.category.trim()
            ) {
                return res.status(400).json({
                    success: false,
                    error: "Invalid category filter"
                });
            }

            filter.category = {
                $regex: `^${req.query.category.trim()}$`,
                $options: "i"
            };
        }

        if (req.query.currency !== undefined) {
            if (
                typeof req.query.currency !== "string" ||
                !req.query.currency.trim()
            ) {
                return res.status(400).json({
                    success: false,
                    error: "Invalid currency filter"
                });
            }

            const currency = req.query.currency.trim();

            filter.$or = [
                {
                    currency: {
                        $regex: `^${currency}$`,
                        $options: "i"
                    }
                },
                {
                    "pricing.currency": {
                        $regex: `^${currency}$`,
                        $options: "i"
                    }
                }
            ];
        }

        const sortField = req.query.sort || "id";
        const order = req.query.order || "asc";

        const allowedFields = [
            "id",
            "name",
            "price",
            "category",
            "rating"
        ];

        if (!allowedFields.includes(sortField)) {
            return res.status(400).json({
                success: false,
                error: "Invalid sorting field"
            });
        }

        if (!["asc", "desc"].includes(order)) {
            return res.status(400).json({
                success: false,
                error: "Order must be asc or desc"
            });
        }

        const sort = {
            [sortField]: order === "desc" ? -1 : 1
        };

        // Stable secondary sort
        if (sortField !== "id") {
            sort.id = 1;
        }

        const total = await Product.countDocuments(filter);

        const products = await Product.find(filter)
            .sort(sort)
            .skip((page - 1) * limit)
            .limit(limit);

        res.status(200).json({
            success: true,
            data: products,
            pagination: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit)
            }
        });
    } catch (error) {
        next(error);
    }
});

// GET one product by ID
app.get("/api/products/:id", async (req, res, next) => {
    try {
        const id = getValidProductId(req.params.id);

        if (!id) {
            return res.status(400).json({
                success: false,
                error: "Invalid product ID"
            });
        }

        const product = await Product.findOne({ id });

        if (!product) {
            return res.status(404).json({
                success: false,
                error: "Product not found"
            });
        }

        res.status(200).json({
            success: true,
            product
        });
    } catch (error) {
        next(error);
    }
});

// POST a new product
// Authentication required
app.post("/api/products", authMiddleware, async (req, res, next) => {
    try {
        const id = getValidProductId(req.body.id);

        if (!id) {
            return res.status(400).json({
                success: false,
                error: "Product ID must be a positive integer"
            });
        }

        const productData = getAllowedProductFields(req.body);

        const validationError = validateProductData(productData, true);

        if (validationError) {
            return res.status(400).json({
                success: false,
                error: validationError
            });
        }

        // Explicitly set ownership from the authenticated token
        const newProduct = await Product.create({
            id,
            ...productData,
            name: productData.name.trim(),
            sku: productData.sku.trim(),
            category: productData.category.trim(),
            currency: productData.currency.trim(),
            owner: req.userId
        });

        res.status(201).json({
            success: true,
            message: "Product created successfully",
            product: newProduct
        });
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                error: "Product ID or SKU already exists"
            });
        }

        next(error);
    }
});

// PUT - Update a product
// Authentication required
// Users can only update their own products
app.put("/api/products/:id", authMiddleware, async (req, res, next) => {
    try {
        const id = getValidProductId(req.params.id);

        if (!id) {
            return res.status(400).json({
                success: false,
                error: "Invalid product ID"
            });
        }

        const product = await Product.findOne({ id });

        if (!product) {
            return res.status(404).json({
                success: false,
                error: "Product not found"
            });
        }

        if (
            !product.owner ||
            String(product.owner) !== String(req.userId)
        ) {
            return res.status(403).json({
                success: false,
                error: "Forbidden. You can only update products you own."
            });
        }

        const updates = getAllowedProductFields(req.body);

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                success: false,
                error: "No valid product fields provided for update"
            });
        }

        const validationError = validateProductData(updates);

        if (validationError) {
            return res.status(400).json({
                success: false,
                error: validationError
            });
        }

        const updatedProduct = await Product.findOneAndUpdate(
            {
                id,
                owner: req.userId
            },
            {
                $set: updates
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!updatedProduct) {
            return res.status(404).json({
                success: false,
                error: "Product not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Product updated successfully",
            product: updatedProduct
        });
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                error: "Product ID or SKU already exists"
            });
        }

        next(error);
    }
});

// DELETE - Remove a product
// Authentication required
// Users can only delete their own products
app.delete("/api/products/:id", authMiddleware, async (req, res, next) => {
    try {
        const id = getValidProductId(req.params.id);

        if (!id) {
            return res.status(400).json({
                success: false,
                error: "Invalid product ID"
            });
        }

        const product = await Product.findOne({ id });

        if (!product) {
            return res.status(404).json({
                success: false,
                error: "Product not found"
            });
        }

        if (
            !product.owner ||
            String(product.owner) !== String(req.userId)
        ) {
            return res.status(403).json({
                success: false,
                error: "Forbidden. You can only delete products you own."
            });
        }

        await Product.deleteOne({
            id,
            owner: req.userId
        });

        res.status(200).json({
            success: true,
            message: "Product deleted successfully"
        });
    } catch (error) {
        next(error);
    }
});

// Authentication routes
app.use("/api/auth", authRoutes);

// JSON 404 handler
app.use((req, res) => {
    res.status(404).json({
        success: false,
        error: "Route not found"
    });
});

// Centralized error handler
app.use((error, req, res, next) => {
    console.error("Application error:", error);

    if (res.headersSent) {
        return next(error);
    }

    if (error.type === "entity.parse.failed") {
        return res.status(400).json({
            success: false,
            error: "Invalid JSON request body"
        });
    }

    if (error.type === "entity.too.large") {
        return res.status(413).json({
            success: false,
            error: "Request body is too large"
        });
    }

    res.status(500).json({
        success: false,
        error: "An unexpected server error occurred"
    });
});

// Start the server locally only
if (require.main === module) {
    connectDB()
        .then(() => {
            const PORT = process.env.PORT || 5500;

            app.listen(PORT, () => {
                console.log(`Server running at http://localhost:${PORT}`);
            });
        })
        .catch((error) => {
            console.error("Server startup failed:", error);
            process.exit(1);
        });
}

// Export Express app for Vercel
module.exports = app;