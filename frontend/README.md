# SwiftDrop Logistics — Backend Architecture Overview

**Project:** SwiftDrop Logistics Platform
**Developer:** Ayush Saxena
**Backend Stack:** NestJS Microservices Architecture
**Frontend:** React.js + Tailwind CSS
**Database:** MongoDB

---

# 1. System Overview

SwiftDrop Logistics is a shipment management platform that allows customers to create delivery orders, admins to manage shipments, and drivers to complete deliveries.

The backend is built using **NestJS with Microservices Architecture**, which separates the system into independent services responsible for specific functionalities such as authentication and order management.

This architecture improves **scalability, reliability, and maintainability** compared to traditional monolithic systems.

---

# 2. Backend Architecture Design

The backend consists of three main components:

### API Gateway

The API Gateway acts as the **single entry point** for all client requests. It handles request routing, authentication verification, and communication with internal microservices.

Responsibilities:

* Receive requests from frontend
* Validate JWT tokens
* Apply role-based authorization
* Forward requests to appropriate services

Example Flow:

Frontend → API Gateway → Microservice → Database → Response

---

### Authentication Service (Auth Service)

The Auth Service manages all user authentication and account-related functionality.

Responsibilities:

* User registration and login
* Password hashing using bcrypt
* JWT token generation
* OTP-based password reset
* Role management (Customer, Admin, Driver)

Security Features:

* Password hashing using bcrypt
* Secure JWT authentication
* OTP verification with expiry

---

### Order Service

The Order Service manages shipment orders and delivery workflow.

Responsibilities:

* Create shipment orders
* Approve orders
* Assign drivers
* Update delivery status
* Track order lifecycle

Order Lifecycle:

PENDING → APPROVED → ASSIGNED → OUT_FOR_DELIVERY → DELIVERED

Each order maintains a **timeline history** that records status changes, timestamps, and responsible users.

---

# 3. Microservice Communication

The services communicate internally using **NestJS TCP Transport**.

Communication Flow:

React Frontend (Port 3000)
↓
API Gateway (Port 8080)
↓
Auth Service (Port 3001) / Order Service (Port 3002)
↓
MongoDB Database

Each microservice owns its own logic and database operations, ensuring service independence.

---

# 4. Backend Folder Structure

backend/

api-gateway/
• auth module
• orders module
• guards
• controllers

auth-service/
• authentication controllers
• authentication services
• user schema

order-service/
• order controllers
• order services
• order schema

This modular structure improves **code organization, scalability, and maintainability**.

---

# 5. Security Implementation

The backend implements multiple security mechanisms to protect user data and system operations.

JWT Authentication
Secure token-based authentication for user sessions.

bcrypt Password Hashing
Passwords are hashed before storing in the database.

Role-Based Access Control
Different permissions for Customer, Admin, and Driver roles.

OTP Email Verification
Used for secure password reset functionality.

Service Isolation
Microservices are not directly accessible from the internet.

---

# 6. Technology Stack

NestJS
Backend framework built on Node.js with TypeScript support.

TypeScript
Strongly typed JavaScript for better maintainability.

MongoDB
NoSQL document-based database for flexible data storage.

Mongoose
Schema modeling and query management for MongoDB.

JWT (JSON Web Token)
Authentication and user identity verification.

bcrypt
Password hashing for secure storage.

Nodemailer
Email service used to send OTP verification emails.

TCP Transport
Internal communication protocol between microservices.

---

# 7. Why Microservices Architecture

Microservices architecture was chosen for the following reasons:

Independent Scaling
Each service can scale separately based on demand.

Fault Isolation
Failure in one service does not affect the entire system.

Maintainability
Code is organized into smaller independent modules.

Faster Development
Teams can develop services independently.

Better Performance
Heavy services like order processing can scale independently.

---

# 8. Conclusion

The SwiftDrop Logistics backend is designed using **NestJS microservices architecture**, enabling modular development, secure authentication, and efficient order management. The use of API Gateway, dedicated microservices, and secure authentication mechanisms ensures the platform remains scalable, secure, and maintainable for real-world logistics operations.

---

SwiftDrop Logistics Backend
Developed by Ayush Saxena
