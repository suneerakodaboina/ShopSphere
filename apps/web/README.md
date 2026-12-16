# ShopSphere – Full-Stack E-Commerce Platform

**ShopSphere** is a full-stack, multi-category e-commerce web application developed using React, TypeScript, Node.js, Express.js and MongoDB. It provides a shopping experience for customers and an administration dashboard for managing products, orders and customers.

---

## Project Overview

ShopSphere is designed to demonstrate the development of a complete e-commerce application with frontend and backend integration, database management, authentication, authorization and order processing.

The application supports customer shopping activities, secure account access, cart and wishlist management, order placement, stock validation and administrative operations.

## Key Features

### Customer Features

- User registration and login.
- Guest browsing without logging in.
- Browse multiple product categories.
- View product details and availability.
- Add and remove products from wishlist.
- Add products to cart.
- Update product quantities.
- Manage delivery addresses.
- Checkout and place orders.
- Multiple demonstration payment options.
- View order history.
- Track order status.
- Backend stock availability validation.

### Admin Features

- Admin authentication and role-based access.
- Admin dashboard with statistics.
- View total orders, customers and products.
- View and manage customer orders.
- Update order status.
- View product information.
- View customer information.

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React, TypeScript, CSS |
| Build Tool | Vite |
| Routing | React Router |
| Backend | Node.js, Express.js |
| Database | MongoDB |
| ODM | Mongoose |
| Authentication | JSON Web Token (JWT) |
| Password Security | bcryptjs |
| API Communication | REST API, HTTP, JSON |
| Development Tools | VS Code, PowerShell |
| Version Control | Git, GitHub |

---

## Project Architecture

ShopSphere follows a modular client-server architecture. The frontend communicates with the backend through REST APIs, while the backend processes business logic and interacts with MongoDB through Mongoose models.

### System Architecture Flowchart

```mermaid
flowchart TB
    USERS["USERS<br/>Customer | Admin"]

    subgraph FRONTEND["PRESENTATION LAYER"]
        direction TB
        UI["React + TypeScript UI"]
        ROUTER["React Router"]
        COMPONENTS["Pages & Components"]
        CONTEXT["Cart & Wishlist Context"]

        UI --> ROUTER
        ROUTER --> COMPONENTS
        COMPONENTS <--> CONTEXT
    end

    subgraph BACKEND["APPLICATION LAYER"]
        direction TB
        API["Express.js REST API"]
        AUTH["JWT Authentication<br/>Authorization Middleware"]

        subgraph CONTROLLERS["BUSINESS LOGIC"]
            direction LR
            AUTHC["Auth Controller"]
            PRODC["Product Controller"]
            ORDERC["Order Controller"]
            ADMINC["Admin Controller"]
        end

        API --> AUTH
        AUTH --> AUTHC
        AUTH --> PRODC
        AUTH --> ORDERC
        AUTH --> ADMINC
    end

    subgraph DATA["DATA ACCESS LAYER"]
        direction LR
        USERMODEL["User Model"]
        PRODUCTMODEL["Product Model"]
        ORDERMODEL["Order Model"]
    end

    subgraph DATABASE["DATABASE LAYER"]
        direction LR
        USERSDB[("Users")]
        PRODUCTSDB[("Products")]
        ORDERSDB[("Orders")]
    end

    USERS --> UI
    COMPONENTS <-->|"HTTP Requests / JSON Responses"| API

    AUTHC <--> USERMODEL
    PRODC <--> PRODUCTMODEL
    ORDERC <--> PRODUCTMODEL
    ORDERC <--> ORDERMODEL
    ADMINC <--> USERMODEL
    ADMINC <--> PRODUCTMODEL
    ADMINC <--> ORDERMODEL

    USERMODEL <--> USERSDB
    PRODUCTMODEL <--> PRODUCTSDB
    ORDERMODEL <--> ORDERSDB
```

### Application Data Flow

1. Customers and administrators interact with the React frontend.
2. The frontend sends HTTP requests to the Express.js REST API.
3. Authentication middleware verifies protected requests and user permissions.
4. Controllers process authentication, product, order and administrative operations.
5. Mongoose models communicate with MongoDB collections.
6. The backend returns appropriate JSON responses.
7. The frontend updates the interface based on the received responses.

---

## Project Folder Structure

```text
ShopSphere/
│
├── apps/
│   │
│   ├── api/
│   │   ├── config/
│   │   │
│   │   ├── controllers/
│   │   │   ├── authController.js
│   │   │   ├── productController.js
│   │   │   ├── orderController.js
│   │   │   └── adminController.js
│   │   │
│   │   ├── middleware/
│   │   │   ├── authMiddleware.js
│   │   │   └── adminMiddleware.js
│   │   │
│   │   ├── models/
│   │   │   ├── User.js
│   │   │   ├── Product.js
│   │   │   └── Order.js
│   │   │
│   │   ├── routes/
│   │   ├── scripts/
│   │   ├── server.js
│   │   └── package.json
│   │
│   └── web/
│       ├── public/
│       ├── src/
│       │   ├── components/
│       │   ├── context/
│       │   ├── data/
│       │   ├── pages/
│       │   ├── App.tsx
│       │   ├── App.css
│       │   └── main.tsx
│       │
│       ├── index.html
│       └── package.json
│
├── .gitignore
└── README.md
```

---

## Installation and Setup

Follow these steps to run ShopSphere locally.

### Prerequisites

Install the following:

- Node.js and npm
- MongoDB Community Server
- Git
- Visual Studio Code

### Step 1: Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd ShopSphere
```

Replace `YOUR_GITHUB_REPOSITORY_URL` with your actual GitHub repository URL.

### Step 2: Install Backend Dependencies

```bash
cd apps/api
npm install
```

### Step 3: Configure Environment Variables

Create a `.env` file inside the `apps/api/` directory.

Add the following configuration:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/shopsphere
JWT_SECRET=your_secure_secret_key
```

Use a strong, private JWT secret. Never upload your actual `.env` file or credentials to GitHub.

### Step 4: Start the Backend Server

From the `apps/api` directory, run:

```bash
npm run dev
```

Backend API:

`http://localhost:5000`

### Step 5: Install Frontend Dependencies

Open another terminal and navigate to:

```bash
cd ShopSphere/apps/web
npm install
```

### Step 6: Start the Frontend

```bash
npm run dev
```

Open the local URL displayed by Vite in the terminal.

**Note:** Ensure MongoDB is running before starting the backend.

---

## API Endpoints

The following are the main implemented API endpoints.

| HTTP Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register a new user |
| POST | `/api/auth/login` | Authenticate a user |
| GET | `/api/products` | Retrieve products |
| POST | `/api/orders` | Create an order |
| GET | `/api/orders/myorders` | Retrieve customer orders |
| GET | `/api/admin/stats` | Retrieve admin dashboard statistics |

Protected endpoints require valid authentication and appropriate permissions.

---

## Testing and Validation

The application has been tested during development for the following functionality:

- User registration and login.
- Guest shopping access.
- Customer and admin authorization.
- Product browsing across categories.
- Cart and wishlist operations.
- Checkout and order placement.
- Order history and tracking.
- Backend stock availability validation.
- Prevention of orders exceeding available stock.
- Admin dashboard statistics and management sections.
- Frontend production build.

---

## Security and Validation

ShopSphere incorporates:

- JWT-based authentication.
- Password hashing using bcryptjs.
- Role-based authorization for administrators.
- Protected frontend routes.
- Backend request validation.
- Server-side product price and stock verification during order creation.
- Environment variables for sensitive configuration.
- Git ignore rules to prevent committing environment files and dependencies.

---

## Known Limitations

- Payment methods are currently demonstrations; a live payment gateway is not integrated.
- Authentication tokens are stored in browser local storage.
- Additional production security enhancements are required.
- The application still needs production deployment and automated test coverage.

---

## Future Enhancements

- Integrate a real payment gateway.
- Add product search and advanced filtering.
- Implement pagination.
- Improve admin product creation and editing workflows.
- Add automated backend and frontend testing.
- Improve production security and performance.
- Deploy the application with a live frontend and backend.
- Add product reviews and ratings management.

---

## AI-Assisted Development Experience

AI-assisted development tools were used to support code review, debugging, implementation planning and understanding application architecture.

Code0 was used for a code review to identify areas requiring improvement, including authentication, order validation and stock management.

Suggested changes were reviewed, implemented and independently tested during development rather than accepted without verification.

---

## Author

**ShopSphere – Full-Stack E-Commerce Project**

Developed using React, TypeScript, Node.js, Express.js and MongoDB.

