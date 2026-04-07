# LogisticV2

Logistics platform with a React frontend, a NestJS API gateway, and NestJS microservices for auth, orders, and tracking.

## Services

- `frontend`: React app, usually served on port `3000`
- `backend/api-gateway`: HTTP gateway on port `8080`
- `backend/auth-service`: TCP microservice on port `3001`
- `backend/order-service`: TCP microservice on port `3002`
- `backend/tracking-service`: RabbitMQ-backed tracking service
- `rabbitmq`: required for order and tracking events

## Required Environment Variables

### `backend/api-gateway/.env`

```env
JWT_SECRET=change_me
RABBITMQ_URL=amqp://localhost:5672
CORS_ORIGIN=http://localhost:3000,http://your-ec2-public-ip:3000
```

### `frontend/.env`

```env
REACT_APP_API_URL=http://your-ec2-public-ip:8080
```

### `backend/auth-service/.env`

```env
MONGO_URI_AUTH=mongodb+srv://<user>:<password>@<cluster>/<db>?retryWrites=true&w=majority
JWT_SECRET=change_me
EMAIL_USER=your_gmail@gmail.com
EMAIL_PASS=your_app_password
```

### `backend/order-service/.env`

```env
MONGO_URI_ORDER=mongodb+srv://<user>:<password>@<cluster>/<db>?retryWrites=true&w=majority
JWT_SECRET=change_me
RABBITMQ_URL=amqp://localhost:5672
```

### `backend/tracking-service/.env`

```env
JWT_SECRET=change_me
RABBITMQ_URL=amqp://localhost:5672
PORT=3003
```

## EC2 Notes

1. Install Node.js 20 or newer. Nest 11 and the MongoDB stack in this repo require a modern Node version.
2. Start RabbitMQ before `order-service` or `tracking-service`.
3. If you use MongoDB Atlas, add your EC2 public IP to Atlas Network Access.
4. Open these EC2 inbound ports if you need remote access:
   - `3000` for the frontend
   - `8080` for the API gateway
   - `15672` only if you want the RabbitMQ dashboard

## Common Signup Failure Causes

- Weak password: the auth service requires at least 8 characters with uppercase, lowercase, number, and special character.
- MongoDB Atlas not allowing the EC2 IP.
- `MONGO_URI_AUTH` or `JWT_SECRET` missing in `backend/auth-service/.env`.
- Frontend still pointing to `localhost:8080` instead of the EC2 public IP.
- `auth-service` not running, which now returns a clearer `502` or `503` through the gateway.
