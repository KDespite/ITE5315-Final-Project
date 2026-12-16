# Product Inventory Explorer – Secure REST API

## Project Overview

This project extends the Product Inventory Explorer developed in Assignment 2 into a secure REST API using Node.js, Express, MongoDB Atlas, and Mongoose.

The application manages product information and provides API endpoints for retrieving and creating product records. Future development will introduce JWT authentication and additional security features.

## Technologies Used

- Node.js
- Express.js
- MongoDB Atlas
- Mongoose
- JavaScript
- Postman
- JSON

## Project Links

- **GitHub Repository:** https://github.com/KDespite/ITE5315-Final-Project

## Dataset

The project uses the Online Retail dataset (`Online Retail.xlsx`).

The original dataset contains retail transaction records. A Python script (`extract_products.py`) was used to prepare a catalogue of 150 unique products based on StockCode.

The prepared dataset contains:

- Product ID
- Product name
- Average price
- Total quantity sold
- Transaction count
- Country
- Currency

The prepared product records are stored in `data/products.json`.

## Database Configuration

MongoDB Atlas is used as the cloud database.

Database name: `ITE5315_FinalProject`

Collection name: `products`

Mongoose is used to define the Product schema and interact with MongoDB.

Database credentials are stored in the `.env` file and are excluded from Git using `.gitignore`.

## Current Implementation – Phase 1

### Completed

- Prepared a catalogue containing 150 unique products.
- Created the MongoDB Atlas database and `products` collection.
- Installed Mongoose and dotenv.
- Configured the MongoDB Atlas connection.
- Created the Product Mongoose model.
- Imported 150 product records into MongoDB Atlas.
- Implemented `GET /api/products`.
- Tested the GET endpoint successfully, returning HTTP 200 OK and 150 products.

### In Progress

- `POST /api/products` has been implemented but currently returns HTTP 404 Not Found in testing. Further debugging is required.

### Pending

- Debug and verify the POST endpoint.
- Implement `GET /api/products/:id`.
- Complete the Postman collection.
- Test successful and unsuccessful API requests.
- Implement JWT authentication and authorization.
- Complete the remaining security requirements.
- Deploy the completed secure REST API.

## API Endpoints

| Method | Endpoint | Description | Status |
|---|---|---|---|
| GET | `/api/products` | Retrieve all products from MongoDB | Tested – HTTP 200 |
| POST | `/api/products` | Create a new product | Implemented – debugging required |
| GET | `/api/products/:id` | Retrieve a product by ID | Pending |

## Running the Project Locally

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

Create a `.env` file in the project root:

```env
MONGODB_URI=your_mongodb_connection_string
MONGO_DB_NAME=ITE5315_FinalProject
```

Do not commit your actual database credentials to GitHub.

### 3. Start the server

```bash
node server.js
```

The application runs locally at:

```text
http://localhost:5500
```

### 4. Test the GET endpoint

```text
http://localhost:5500/api/products
```

The verified response currently contains 150 product records.

## Project Structure

```text
Asn2-Osei/
│
├── config/
│   └── db.js
│
├── data/
│   ├── dataset-final.json
│   ├── products.json
│   └── Online Retail.xlsx
│
├── models/
│   └── Product.js
│
├── public/
├── views/
│
├── importProducts.js
├── server.js
├── .env
├── .gitignore
└── README.md
```

## Development Progress

Development is being completed in phases according to the ITE5315 Individual Final Project requirements.

The current focus is database integration, REST API functionality, API testing, and preparation for JWT-based security implementation.


## Phase 2 – Database Integration and REST API

### Project Progress

Phase 2 focuses on implementing persistent CRUD operations using Node.js, Express, Mongoose and MongoDB Atlas.

### Database
- Database: `ITE5315_FinalProject`
- Collection: `products`
- Total imported product records: 150

### Implemented API Features
- Retrieve all products.
- Retrieve a single product by ID.
- Create a new product.
- Update an existing product.
- Delete a product.
- Pagination with a default limit of 10 and maximum limit of 50.
- Filtering by category and currency.
- Combined filtering.
- Sorting by supported product fields.

### Testing
The API was tested using Postman. Tests confirmed successful product creation, retrieval, updating and deletion. Pagination, filtering, sorting and several invalid query scenarios were also tested.

### Remaining Work
- Complete malformed ID and request-body validation.
- Implement centralized error-handling middleware.
- Organize routes, controllers and services into separate files.
- Export the updated Postman collection.
- Complete final project documentation.


## Phase 2 Progress Reflection

During Phase 2, I focused on connecting my Product Inventory Explorer API to MongoDB Atlas and implementing CRUD operations using Node.js, Express and Mongoose.

I successfully imported 150 product records into MongoDB Atlas and implemented endpoints to create, retrieve, update and delete products. I also tested pagination, filtering by category and currency, combined filtering, and sorting by price.

Postman helped me test the API endpoints and verify database operations. I also learned how to troubleshoot validation issues and confirm that updates and deletions were reflected in the database.

I still need to complete some validation and error-handling improvements, organize routes, controllers and services into separate files, and finalize the Postman collection.

Overall, this phase has improved my understanding of REST API development, MongoDB persistence, Mongoose and API testing.


## Phase 2 API Route Documentation

| HTTP Method | Endpoint | Description | Expected Status |
|---|---|---|---|
| GET | `/api/products` | Retrieve all products with pagination, filtering and sorting | 200 |
| GET | `/api/products/:id` | Retrieve a product by ID | 200 / 404 |
| POST | `/api/products` | Create a new product | 201 / 400 |
| PUT | `/api/products/:id` | Update an existing product | 200 / 400 / 404 |
| DELETE | `/api/products/:id` | Delete an existing product | 200 / 404 |

### Query Parameters

| Parameter | Description | Example |
|---|---|---|
| `page` | Page number, starting at 1 | `page=1` |
| `limit` | Products per page, maximum 50 | `limit=10` |
| `category` | Filter by product category | `category=general merchandise` |
| `currency` | Filter by currency | `currency=GBP` |
| `sort` | Field used to sort products | `sort=price` |
| `order` | Sorting direction | `order=desc` |

### API Base URL

`http://localhost:5500`


# Phase 3 – Authentication and Security

Implemented user registration and login using bcryptjs password hashing and JWT authentication.

### Completed
- Created User Mongoose model.
- Implemented secure password hashing.
- Implemented user registration and login.
- Created JWT authentication middleware.
- Added protected user profile endpoint.
- Implemented product ownership protection for create, update and delete operations.

### Testing
Used Postman and MongoDB Compass to verify registration, login, authentication and product ownership.

### Technologies
Node.js, Express.js, MongoDB Atlas, Mongoose, bcryptjs, JWT and Postman.

### Future Work
Update existing route, Complete final documentation, Postman collection export and deployment.