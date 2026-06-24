# Store Rating System - API Documentation

This document describes the full-stack REST API endpoints for the Store Rating System. All endpoints are prefixed with `/api`.

---

## 🔑 Authentication Service (`/api/auth`)

### 1. Register Account
* **Method**: `POST`
* **Route**: `/api/auth/signup`
* **Description**: Creates a new user in the database (supports normal user, store owner, and admin roles). Includes dual validations.
* **Request Body**:
```json
{
  "name": "Alexander John Storeowner", 
  "email": "owner1@store-rating.com",
  "password": "Password123!",
  "address": "123 Store Owner Lane, Market District, San Francisco",
  "role": "store_owner"
}
```
* **Success Response (201 Created)**:
```json
{
  "success": true,
  "message": "User signed up successfully.",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": "usr_9x7z2q5r1",
      "name": "Alexander John Storeowner",
      "email": "owner1@store-rating.com",
      "address": "123 Store Owner Lane, Market District, San Francisco",
      "role": "store_owner"
    }
  }
}
```
* **Error Response (400 Bad Request)**:
```json
{
  "success": false,
  "message": "Validation failed.",
  "errors": [
    { "field": "name", "message": "Name must be between 20 and 60 characters long." },
    { "field": "password", "message": "Password must contain at least one uppercase letter." }
  ]
}
```

### 2. User Login
* **Method**: `POST`
* **Route**: `/api/auth/login`
* **Description**: Authenticates users and returns a JWT bearer session token.
* **Request Body**:
```json
{
  "email": "owner1@store-rating.com",
  "password": "Password123!"
}
```
* **Success Response (200 OK)**:
```json
{
  "success": true,
  "message": "Login successful.",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": "usr_owner_1",
      "name": "Alexander John Storeowner",
      "email": "owner1@store-rating.com",
      "address": "123 Store Owner Lane, Market District, San Francisco",
      "role": "store_owner"
    }
  }
}
```

### 3. Change Password
* **Method**: `POST`
* **Route**: `/api/auth/change-password`
* **Headers**: `Authorization: Bearer <jwt_token>`
* **Description**: Updates the password for the active authenticated session.
* **Request Body**:
```json
{
  "oldPassword": "Password123!",
  "newPassword": "NewStrongPassword123!"
}
```
* **Success Response (200 OK)**:
```json
{
  "success": true,
  "message": "Password updated successfully."
}
```

### 4. Fetch Current Session User Profile
* **Method**: `GET`
* **Route**: `/api/auth/me`
* **Headers**: `Authorization: Bearer <jwt_token>`
* **Success Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "usr_user_1",
      "name": "Jonathan David NormalUser",
      "email": "user1@store-rating.com",
      "address": "789 Regular Customer Road, Resident Zone",
      "role": "user"
    }
  }
}
```

---

## 🛡️ System Administrator Service (`/api/admin`)
*All endpoints below require a JWT Token with the `admin` role.*

### 1. Dashboard Metrics Overview
* **Method**: `GET`
* **Route**: `/api/admin/stats`
* **Success Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "totalUsers": 5,
    "totalStores": 3,
    "totalRatings": 3
  }
}
```

### 2. Register Store Outlet
* **Method**: `POST`
* **Route**: `/api/admin/stores`
* **Request Body**:
```json
{
  "name": "Elite Fashion Boutique",
  "email": "fashion@eliteboutique.com",
  "address": "Luxury Retail Avenue, Fashion District, New York",
  "ownerId": "usr_owner_1"
}
```
* **Success Response (210 Created)**:
```json
{
  "success": true,
  "message": "Store created successfully.",
  "data": {
    "id": "str_q2x8r4e9w",
    "name": "Elite Fashion Boutique",
    "email": "fashion@eliteboutique.com",
    "address": "Luxury Retail Avenue, Fashion District, New York",
    "ownerId": "usr_owner_1",
    "createdAt": "2026-06-24T03:52:00.000Z"
  }
}
```

### 3. Register Administrative User / Owner Account
* **Method**: `POST`
* **Route**: `/api/admin/users`
* **Request Body**:
```json
{
  "name": "Christopher Michael Owner",
  "email": "owner2@store-rating.com",
  "password": "Password123!",
  "address": "456 Store Owner Blvd, Shopping District",
  "role": "store_owner"
}
```
* **Success Response (201 Created)**:
```json
{
  "success": true,
  "message": "User created successfully.",
  "data": {
    "id": "usr_u3e8r9o1w",
    "name": "Christopher Michael Owner",
    "email": "owner2@store-rating.com",
    "address": "456 Store Owner Blvd, Shopping District",
    "role": "store_owner"
  }
}
```

### 4. Fetch Stores List with Filtering & Sorting
* **Method**: `GET`
* **Route**: `/api/admin/stores`
* **Query Parameters** (Optional):
  * `searchName`: Search string for store name
  * `searchEmail`: Search string for store email
  * `searchAddress`: Search string for store address
  * `sortBy`: `name` | `email` | `address` | `overallRating` (default: `name`)
  * `sortOrder`: `asc` | `desc` (default: `asc`)
* **Success Response (200 OK)**:
```json
{
  "success": true,
  "data": [
    {
      "id": "str_store_1",
      "name": "Premium Electronics Emporium",
      "email": "electronics@emporium.com",
      "address": "Building B, Tech Plaza, Downtown Area",
      "ownerId": "usr_owner_1",
      "createdAt": "2026-06-24T03:50:30.000Z",
      "overallRating": 4.5
    }
  ]
}
```

### 5. Fetch Users List with Filtering & Sorting
* **Method**: `GET`
* **Route**: `/api/admin/users`
* **Query Parameters** (Optional):
  * `searchName`, `searchEmail`, `searchAddress`
  * `searchRole`: `admin` | `store_owner` | `user`
  * `sortBy`: `name` | `email` | `role` (default: `name`)
  * `sortOrder`: `asc` | `desc` (default: `asc`)
* **Success Response (200 OK)**:
```json
{
  "success": true,
  "data": [
    {
      "id": "usr_user_1",
      "name": "Jonathan David NormalUser",
      "email": "user1@store-rating.com",
      "address": "789 Regular Customer Road",
      "role": "user",
      "createdAt": "2026-06-24T03:50:15.000Z"
    }
  ]
}
```

### 6. User Profile Detail Page
* **Method**: `GET`
* **Route**: `/api/admin/users/:userId`
* **Success Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "id": "usr_owner_1",
    "name": "Alexander John Storeowner",
    "email": "owner1@store-rating.com",
    "address": "123 Store Owner Lane, Market District",
    "role": "store_owner",
    "createdAt": "2026-06-24T03:50:10.000Z",
    "store": {
      "id": "str_store_1",
      "name": "Premium Electronics Emporium",
      "email": "electronics@emporium.com",
      "address": "Building B, Tech Plaza, Downtown Area",
      "averageRating": 4.5,
      "totalRatingsCount": 2
    }
  }
}
```

---

## 🛒 Customer Service (`/api/user`)
*All endpoints below require a JWT Token with the `user` role.*

### 1. View Store Listings with Ratings
* **Method**: `GET`
* **Route**: `/api/user/stores`
* **Query Parameters** (Optional):
  * `searchName`, `searchAddress`
* **Success Response (200 OK)**:
```json
{
  "success": true,
  "data": [
    {
      "id": "str_store_1",
      "name": "Premium Electronics Emporium",
      "email": "electronics@emporium.com",
      "address": "Building B, Tech Plaza, Downtown Area",
      "overallRating": 4.5,
      "userSubmittedRating": 5
    }
  ]
}
```

### 2. Submit or Update Store Rating
* **Method**: `POST`
* **Route**: `/api/user/rate`
* **Description**: Submits a score (1-5) for a store. If the user previously rated this store, the rating is updated in place. Single vote is strictly locked down.
* **Request Body**:
```json
{
  "storeId": "str_store_1",
  "rating": 4
}
```
* **Success Response (200 OK)**:
```json
{
  "success": true,
  "message": "Rating submitted successfully.",
  "data": {
    "id": "rat_123x98",
    "userId": "usr_user_1",
    "storeId": "str_store_1",
    "rating": 4,
    "createdAt": "2026-06-24T03:56:00.000Z"
  }
}
```

---

## 📈 Store Owner Service (`/api/store-owner`)
*All endpoints below require a JWT Token with the `store_owner` role.*

### 1. Store Owner Dashboard Metrics
* **Method**: `GET`
* **Route**: `/api/store-owner/dashboard`
* **Success Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "hasStore": true,
    "storeId": "str_store_1",
    "storeName": "Premium Electronics Emporium",
    "storeEmail": "electronics@emporium.com",
    "storeAddress": "Building B, Tech Plaza, Downtown Area",
    "averageRating": 4.5,
    "totalRatingsCount": 2,
    "ratings": [
      {
        "ratingId": "rat_1",
        "userName": "Jonathan David NormalUser",
        "userEmail": "user1@store-rating.com",
        "submittedRating": 5,
        "createdAt": "2026-06-24T03:50:35.000Z"
      },
      {
        "ratingId": "rat_2",
        "userName": "Elizabeth Susan NormalUser",
        "userEmail": "user2@store-rating.com",
        "submittedRating": 4,
        "createdAt": "2026-06-24T03:50:40.000Z"
      }
    ]
  }
}
```
