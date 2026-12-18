# ShopSphere – Full-Stack E-Commerce Platform

ShopSphere is a full-stack, multi-category e-commerce web application built using React, TypeScript, Node.js, Express.js, and MongoDB. It provides shopping functionality for customers and administrative features for managing products, orders, and customers.

## Live Demo & Deployment Links

| Service | URL |
|---|---|
| GitHub Repository | https://github.com/suneerakodaboina/ShopSphere |
| Frontend (Vercel) | https://shopsphere-web-eta.vercel.app/ |
| Backend (Render) | https://shopsphere-68c7.onrender.com |
| Backend Health Check | https://shopsphere-68c7.onrender.com/api/health |
| Products API | https://shopsphere-68c7.onrender.com/api/products |

**Deployment platforms:**
- Frontend: Vercel
- Backend: Render
- Database: MongoDB Atlas

**Deployment note:** The backend health endpoint responds successfully. Production frontend-to-backend connectivity and production product data still require verification.

---

## Project Overview

ShopSphere demonstrates the development of a full-stack e-commerce application with frontend and backend integration, database management, authentication, authorization, and order processing.

The application supports customer shopping activities, secure account access, cart and wishlist management, order placement, stock validation, and administrative operations.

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
- View total orders, customers, and products.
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
| Deployment | Vercel, Render |

---

## Project Architecture

ShopSphere follows a modular client-server architecture. The frontend communicates with the backend through REST APIs, while the backend processes business logic and interacts with MongoDB through Mongoose models.

### System Architecture Flowchart

```mermaid
flowchart TB
    USERS["Users: Customer / Admin"]

    subgraph FRONTEND["Presentation Layer"]
        UI["React + TypeScript UI"]
        ROUTER["React Router"]
        COMPONENTS["Pages and Components"]
        CONTEXT["Cart and Wishlist Context"]

        UI --> ROUTER
        ROUTER --> COMPONENTS
        COMPONENTS <--> CONTEXT
    end

    subgraph BACKEND["Application Layer"]
        API["Express.js REST API"]
        AUTH["JWT Authentication and Authorization"]

        subgraph CONTROLLERS["Business Logic"]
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

    subgraph DATA["Data Access Layer"]
        USERMODEL["User Model"]
        PRODUCTMODEL["Product Model"]
        ORDERMODEL["Order Model"]
    end

    subgraph DATABASE["Database Layer"]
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
4. Controllers process authentication, product, order, and administrative operations.
5. Mongoose models communicate with MongoDB collections.
6. The backend returns JSON responses.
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
│   │   ├── controllers/
│   │   │   ├── authController.js
│   │   │   ├── productController.js
│   │   │   ├── orderController.js
│   │   │   └── adminController.js
│   │   ├── middleware/
│   │   │   ├── authMiddleware.js
│   │   │   └── adminMiddleware.js
│   │   ├── models/
│   │   │   ├── User.js
│   │   │   ├── Product.js
│   │   │   └── Order.js
│   │   ├── routes/
│   │   ├── scripts/
│   │   ├── server.js
│   │   └── package.json
│   │
│   └── web/
│       ├── public/
│       ├── src/
│       │   ├── assets/
│       │   ├── components/
│       │   ├── context/
│       │   ├── data/
│       │   ├── pages/
│       │   ├── App.tsx
│       │   ├── App.css
│       │   └── main.tsx
│       ├── index.html
│       └── package.json
│
├── screenshots/
├── .gitignore
└── README.md
```

---

## Installation and Setup

Follow these steps to run ShopSphere locally.

### Prerequisites

Install the following:

- Node.js and npm
- MongoDB Community Server or a MongoDB Atlas database
- Git
- Visual Studio Code

### Step 1: Clone the Repository

```bash
git clone https://github.com/suneerakodaboina/ShopSphere.git
cd ShopSphere
```

### Step 2: Install Backend Dependencies

```bash
cd apps/api
npm install
```

### Step 3: Configure Backend Environment Variables

Create a `.env` file inside the `apps/api/` directory.

Add the following configuration:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/shopsphere
JWT_SECRET=your_secure_secret_key
NODE_ENV=development
```

Use your own MongoDB connection string if you are using MongoDB Atlas.

Never upload actual passwords, database credentials, JWT secrets, or `.env` files to GitHub.

### Step 4: Start the Backend Server

From the `apps/api` directory, run:

```bash
npm run dev
```

The backend runs at:

```text
http://localhost:5000
```

### Step 5: Configure Frontend Environment Variables

Open another terminal and navigate to the frontend directory:

```bash
cd ShopSphere/apps/web
```

Create a `.env` file inside `apps/web/` and add:

```env
VITE_API_URL=http://localhost:5000
```

### Step 6: Install Frontend Dependencies

```bash
npm install
```

### Step 7: Start the Frontend

```bash
npm run dev
```

Open the local URL displayed by Vite in the terminal.

**Important:** Ensure MongoDB is running and the backend server has connected successfully before testing frontend API functionality.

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

The following functionality was tested during development:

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
- Backend health endpoint response.

Local functionality and production deployment are separate testing environments. Production integration should be verified independently.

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

- Payment methods are demonstration options; a live payment gateway is not integrated.
- Authentication tokens are stored in browser local storage.
- Additional production security enhancements are required.
- Production frontend-to-backend connectivity requires further verification.
- The currently deployed products API returns an empty product list.
- Automated test coverage needs improvement.

## Future Enhancements

- Integrate a real payment gateway.
- Add product search and advanced filtering.
- Implement pagination.
- Improve admin product creation and editing workflows.
- Add automated backend and frontend testing.
- Improve production security and performance.
- Add product reviews and ratings management.

---

## Application Screenshots

Screenshots of the ShopSphere application are available in the `screenshots/` directory.

### Home Page

![ShopSphere Home Page](screenshots/home.png)

### Products Page

![ShopSphere Products Page](screenshots/products.png)

### Cart Page

![ShopSphere Cart Page](screenshots/carts.png)

### Checkout Page

![ShopSphere Checkout Page](screenshots/checkout.png)

### Admin Dashboard

![ShopSphere Admin Dashboard](screenshots/admin.png)

### Login Page

![ShopSphere Login Page](screenshots/login.png)

### Profile Page

![ShopSphere Profile Page](screenshots/profile.png)

### Contact Page

![ShopSphere Contact Page](screenshots/contact.png)

---

## AI-Assisted Development Experience

Code0, an AI-powered development tool, was used during ShopSphere development for code reviewing.

- Used Code0 to review project code.
- Used its review feedback to identify possible areas for improvement.
- Considered the suggestions while reviewing the application.
- Used AI assistance as a support tool for understanding and improving code quality.

AI assistance was used as a development support tool. The project implementation and functionality were also worked on and tested during development.

## Author

**ShopSphere – Full-Stack E-Commerce Project**

GitHub: [suneerakodaboina](https://github.com/suneerakodaboina)

Developed using React, TypeScript, Node.js, Express.js, and MongoDB.

