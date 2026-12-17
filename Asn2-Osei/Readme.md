# Product Inventory Explorer – Secure REST API

## 1. Project Overview

The Product Inventory Explorer is a secure REST API developed for the ITE5315 Individual Final Project at Humber Polytechnic.

The application extends the original Product Inventory Explorer by providing database-backed product management, RESTful API endpoints, pagination, filtering, sorting, user authentication, and authorization.

The API uses Node.js and Express.js, with MongoDB Atlas as the cloud database and Mongoose for database operations. JWT authentication protects restricted operations and ensures users can only modify products they own.

## 2. Technologies Used

- Node.js
- Express.js
- MongoDB Atlas
- Mongoose
- JavaScript
- bcryptjs
- JSON Web Token (JWT)
- Helmet
- express-rate-limit
- EJS
- Postman
- Vercel

## 3. Project Links

- **GitHub Repository:** https://github.com/KDespite/ITE5315-Final-Project
- **Deployed Application:** https://asn2-osei.vercel.app
- **API Health Check:** https://asn2-osei.vercel.app/api/health
- **Products Endpoint:** https://asn2-osei.vercel.app/api/products

## 4. Dataset

The project uses the Online Retail dataset (`Online Retail.xlsx`).

A Python extraction script was used to prepare a product catalogue from the original retail transaction records.

The prepared product records contain information such as:

- Product ID
- Product name
- Stock Keeping Unit (SKU)
- Price
- Quantity sold
- Transaction count
- Country
- Currency

The prepared data is stored in JSON format and imported into MongoDB Atlas.

## 5. Database Configuration

The application uses MongoDB Atlas.

**Database:** `ITE5315_FinalProject`

**Collections:**
- `products`
- `users`

Mongoose defines the database schemas and manages database operations.

Database credentials and authentication secrets are stored in environment variables. The `.env` file is excluded from Git using `.gitignore`.

## 6. Implemented Features

### Product Management
- Retrieve all products.
- Retrieve an individual product.
- Create products.
- Update products.
- Delete products.
- Pagination.
- Filtering by category and currency.
- Combined filtering.
- Sorting by supported product fields.
- Input validation and error responses.

### Authentication and Security
- User registration.
- Password hashing using bcryptjs.
- User login.
- JWT token generation and verification.
- Protected API endpoints.
- Authenticated user profile endpoint.
- Product ownership authorization.
- Prevention of unauthorized product modifications.
- Security headers using Helmet.
- Rate limiting for authentication endpoints.

## 7. API Documentation

### Health and Product Endpoints

| Method | Endpoint | Purpose | Access |
|---|---|---|---|
| GET | `/api/health` | Check API availability | Public |
| GET | `/api/products` | Retrieve products with pagination and filtering | Public |
| GET | `/api/products/:id` | Retrieve a product by ID | Public |
| POST | `/api/products` | Create a product | Authenticated |
| PUT | `/api/products/:id` | Update a product | Product owner |
| DELETE | `/api/products/:id` | Delete a product | Product owner |

### Authentication Endpoints

| Method | Endpoint | Purpose | Access |
|---|---|---|---|
| POST | `/api/auth/register` | Register a new user | Public |
| POST | `/api/auth/login` | Authenticate a user and generate a JWT | Public |
| GET | `/api/auth/me` | Retrieve authenticated user information | Authenticated |

### Query Parameters

| Parameter | Description | Example |
|---|---|---|
| `page` | Page number | `page=1` |
| `limit` | Number of products per page (maximum 50) | `limit=10` |
| `category` | Filter products by category | `category=Electronics` |
| `currency` | Filter products by currency | `currency=CAD` |
| `sort` | Field used for sorting | `sort=price` |
| `order` | Sorting direction | `order=desc` |

### Authentication

Protected endpoints require a Bearer token in the Authorization header.

```http
Authorization: Bearer YOUR_JWT_TOKEN
```

Users must be authenticated to create products. Only the owner of a user-created product can update or delete that product.

### Common HTTP Responses

| Status | Meaning |
|---|---|
| 200 | Request successful |
| 201 | Resource created successfully |
| 400 | Invalid request or validation error |
| 401 | Authentication required or invalid token |
| 403 | Authenticated user does not have permission |
| 404 | Resource not found |
| 500 | Internal server error |

## 8. Environment Variables

Create a `.env` file in the project root for local development.

Example:

```env
MONGODB_URI=your_mongodb_connection_string
MONGO_DB_NAME=ITE5315_FinalProject
JWT_SECRET=your_jwt_secret
JWT_EXPIRES_IN=1d
```

Never commit the actual `.env` file, database credentials, JWT secrets, or real authentication tokens to GitHub.

For deployment, configure the same environment variables in the Vercel project settings.

A `.env.example` file is included to show the required environment variable names without exposing private credentials.

## 9. Running the Project Locally

### Step 1: Clone the repository

```bash
git clone https://github.com/KDespite/ITE5315-Final-Project.git
```

### Step 2: Open the project directory

```bash
cd Asn2-Osei
```

If the repository already opens directly inside the project folder, skip this command.

### Step 3: Install dependencies

```bash
npm install
```

### Step 4: Configure environment variables

Create a `.env` file and provide your MongoDB Atlas connection string and JWT configuration.

### Step 5: Start the application

```bash
npm start
```

The local application runs at:

```text
http://localhost:5500
```

### Step 6: Test the API

Health endpoint:

```text
http://localhost:5500/api/health
```

Products endpoint:

```text
http://localhost:5500/api/products
```

Postman can be used to test the API endpoints.

## 10. Deployment

The application is deployed using Vercel.

**Production URL:**

https://asn2-osei.vercel.app

MongoDB Atlas is used as the cloud database. Environment variables are configured through Vercel project settings rather than committed to the repository.

The deployed API was tested to verify:

- API health check.
- Product retrieval.
- User registration.
- User authentication.
- Product creation.
- Product updating.
- Product deletion.
- Pagination and filtering.
- Unauthorized request handling.
- Product ownership authorization.

### Deployment Issue and Resolution

During deployment, the application initially returned a database connection error because the deployed environment could not establish a connection to MongoDB Atlas.

The issue was investigated using Vercel deployment logs and MongoDB Atlas network access settings. After resolving the database connectivity configuration, the deployed health endpoint returned a successful response and the product API became accessible.

## 11. Project Structure

```text
Asn2-Osei/
│
├── api/
│   └── index.js
│
├── config/
│   └── db.js
│
├── data/
│   ├── dataset-final.json
│   └── products.json
│
├── middleware/
│   └── authMiddleware.js
│
├── models/
│   ├── Product.js
│   └── User.js
│
├── public/
├── routes/
├── views/
├── tools/
│
├── server.js
├── importProducts.js
├── package.json
├── package-lock.json
├── vercel.json
├── .env.example
├── .gitignore
└── README.md
```

## 12. Testing

Postman was used to test the local and deployed API.

Testing included:

- Successful user registration.
- Successful user login.
- Product retrieval.
- Product creation.
- Product updating.
- Product deletion.
- Pagination and filtering.
- Invalid product ID.
- Invalid pagination parameters.
- Requests without authentication.
- Unauthorized product modification.
- Product ownership verification.

The deployed API returned successful responses for the tested operations. Negative tests also verified that unauthorized requests were rejected.

The final Postman collection and test results are provided separately as part of the project submission.

## 13. Project Reflection

Throughout this project, I developed a better understanding of REST API development, database integration, authentication, authorization, and deployment.

I learned how to use Mongoose to manage MongoDB records, implement CRUD operations, apply pagination and filtering, and protect API endpoints using JWT authentication.

One of the important challenges was deploying the application and establishing a successful connection between Vercel and MongoDB Atlas. Troubleshooting the deployment logs and database network configuration helped me understand the differences between local development and a cloud-hosted environment.

Testing with Postman also helped me verify successful operations and identify how the API responds to invalid and unauthorized requests.

Overall, this project improved my practical understanding of backend development, database management, API security, and application deployment.

## 14. Academic Integrity and AI Use

AI tools were used as learning and development support during parts of this project, including troubleshooting, understanding technical concepts, and improving documentation. The implementation and testing were reviewed as part of the project development process.

## Final API Test Matrix – Phase 4

The following test cases were executed against the deployed Vercel API using Postman.

| No. | Test Case | HTTP Method | Endpoint | Expected Status | Actual Status | Result |
|---:|---|---|---|---:|---:|---|
| 1 | API health check | GET | `/api/health` | 200 | 200 | PASS |
| 2 | Retrieve products with pagination | GET | `/api/products?page=1&limit=10` | 200 | 200 | PASS |
| 3 | Register first test user | POST | `/api/auth/register` | 201 | 201 | PASS |
| 4 | Register second test user | POST | `/api/auth/register` | 201 | 201 | PASS |
| 5 | Create a product with authentication | POST | `/api/products` | 201 | 201 | PASS |
| 6 | Update a product owned by the authenticated user | PUT | `/api/products/:id` | 200 | 200 | PASS |
| 7 | Delete a product owned by the authenticated user | DELETE | `/api/products/:id` | 200 | 200 | PASS |
| 8 | Attempt to update another user's product | PUT | `/api/products/:id` | 403 | 403 | PASS |
| 9 | Attempt product creation without authentication | POST | `/api/products` | 401 | 401 | PASS |
| 10 | Submit an invalid product ID | GET | `/api/products/invalid-id` | 400 | 400 | PASS |
| 11 | Submit invalid pagination parameters | GET | `/api/products?page=0&limit=100` | 400 | 400 | PASS |
| 12 | Attempt to update a product that does not exist | PUT | `/api/products/999007` | 404 | 404 | PASS |

### Test Summary

- Total test cases: 12
- Passed: 12
- Failed: 0

### Testing Reflection

The deployed API was tested using Postman to verify its functionality, database operations, authentication, and authorization.

The tests confirmed that users could register and authenticate, retrieve products, and perform authorized product operations.

Security testing also confirmed that unauthenticated requests were rejected with HTTP 401 and that users attempting to modify products belonging to another user received HTTP 403.

Invalid product IDs, invalid pagination parameters, and missing products returned appropriate error responses.

These tests demonstrate that the deployed API supports the main product management and security requirements of the project.


## Project Reflection – Product Inventory Explorer

Developing the Product Inventory Explorer helped me strengthen my understanding of REST API development using Node.js, Express, MongoDB, and Mongoose.

Throughout this project, I implemented product management functionality, including creating, retrieving, updating, and deleting products. I also added pagination, filtering, sorting, user registration, JWT authentication, and ownership-based authorization to protect users' data.

One of the major challenges I encountered was deploying the application to Vercel and establishing a reliable connection to MongoDB Atlas. I investigated the deployment logs and resolved the database connectivity issue by correcting the Atlas network access configuration.

Testing the API with Postman also helped me understand how to verify successful requests and handle errors such as unauthorized access, invalid IDs, and forbidden operations.

Overall, this project improved my confidence in backend development, database integration, API security, testing, and cloud deployment. It also taught me the importance of troubleshooting, documenting technical work, and testing applications in a production environment.

I believe the knowledge and practical experience gained from this project will be valuable in my continued development as a software developer.