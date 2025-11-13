# 🚕 CabifyX Backend

A production-grade backend system for a **Cab Hailing and Sharing Platform** built with Spring Boot 3, Java 17, PostgreSQL (Supabase), and JWT authentication.

## 🌟 Features

- 🔐 **JWT Authentication** - Secure user and driver authentication
- 🚗 **Cab Hailing** - Book private cab rides
- 🤝 **Cab Sharing** - Share rides with others on similar routes
- 💬 **Real-time Chat** - WebSocket-based chat for shared rides
- 💳 **Payment System** - Wallet-based payment with fare splitting
- 📊 **Admin Dashboard** - Analytics and platform management
- 🔔 **Notifications** - Real-time ride updates
- 📱 **RESTful APIs** - Well-documented REST endpoints

## 🛠️ Tech Stack

- **Java**: 17
- **Framework**: Spring Boot 3.2.0
- **Database**: PostgreSQL (Supabase)
- **Security**: Spring Security + JWT
- **Real-time**: WebSocket (STOMP)
- **Build Tool**: Maven
- **API Docs**: Swagger/OpenAPI 3
- **ORM**: Spring Data JPA (Hibernate)

## 📋 Prerequisites

- Java JDK 17 or higher
- Maven 3.6+
- PostgreSQL (Supabase account recommended)
- VS Code with Java extensions (or any Java IDE)

## 🚀 Quick Start

### 1. Clone the repository

```bash
git clone <repository-url>
cd cabifyx/backend
```

### 2. Configure Database

Update `src/main/resources/application.yml`:

```yaml
spring:
  datasource:
    url: jdbc:postgresql://db.YOUR_PROJECT.supabase.co:5432/postgres
    username: postgres
    password: YOUR_PASSWORD
```

### 3. Build the project

```bash
mvn clean install
```

### 4. Run the application

```bash
mvn spring-boot:run
```

### 5. Access the application

- **Base URL**: http://localhost:8080/api
- **Swagger UI**: http://localhost:8080/api/swagger-ui.html
- **API Docs**: http://localhost:8080/api/v3/api-docs

## 📁 Project Structure

```
src/main/java/com/cabifyx/
├── config/              # Security, WebSocket, Swagger configurations
├── controller/          # REST API controllers
├── dto/                 # Data Transfer Objects
├── entity/              # JPA entities
├── enums/               # Enumeration types
├── exception/           # Custom exceptions and global handler
├── repository/          # JPA repositories
├── security/            # JWT authentication components
├── service/             # Business logic services
└── util/                # Utility classes (fare, distance calculators)
```

## 🔌 API Endpoints

### Authentication
- `POST /auth/register` - Register new user/driver
- `POST /auth/login` - User login
- `GET /auth/me` - Get current user

### Ride Management
- `POST /ride/book` - Book a new ride
- `GET /ride/status/{id}` - Get ride status
- `PUT /ride/complete/{id}` - Complete ride
- `DELETE /ride/cancel/{id}` - Cancel ride

### Shared Rides
- `POST /share/join` - Join shared ride bench
- `GET /share/bench/{id}` - Get bench details
- `POST /share/confirm/{id}` - Confirm shared ride
- `DELETE /share/leave/{id}` - Leave bench

### Payment
- `POST /payment/initiate` - Process payment
- `GET /payment/history` - Payment history

### Admin (Admin role required)
- `GET /admin/stats` - Platform statistics
- `GET /admin/rides` - All rides
- `GET /admin/drivers` - All drivers

### WebSocket
- **Endpoint**: `/ws`
- **Subscribe**: `/topic/bench/{benchId}` - Chat messages
- **Send**: `/app/chat/send` - Send message

## 💾 Database Schema

### Core Tables
- `users` - User accounts with wallet
- `drivers` - Driver details and availability
- `rides` - All ride records
- `share_benches` - Shared ride waiting rooms
- `messages` - Chat messages
- `payments` - Payment transactions
- `notifications` - User notifications

## 🔒 Security

- JWT-based authentication
- Password encryption with BCrypt
- Role-based access control (USER, DRIVER, ADMIN)
- CORS configuration for frontend integration

## 🧪 Testing

Run tests with:

```bash
mvn test
```

## 📊 Sample API Requests

### Register User
```bash
curl -X POST http://localhost:8080/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "password123",
    "role": "USER"
  }'
```

### Book Ride
```bash
curl -X POST http://localhost:8080/api/ride/book \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "pickup": "Airport",
    "destination": "Downtown",
    "vehicleType": "CAR",
    "rideType": "HAIL"
  }'
```

## 🌐 Environment Variables

Create `.env` file for sensitive data:

```properties
SUPABASE_URL=jdbc:postgresql://db.xxxxx.supabase.co:5432/postgres
SUPABASE_USERNAME=postgres
SUPABASE_PASSWORD=your_password
JWT_SECRET=your-secret-key
```

## 🐛 Troubleshooting

### Port already in use
Change port in `application.yml`:
```yaml
server:
  port: 8081
```

### Database connection failed
- Verify Supabase credentials
- Check if project is active (not paused)
- Ensure correct connection string format

### JWT token expired
Token expires after 24 hours. Login again to get new token.

## 📚 Documentation

- Full API documentation available at `/swagger-ui.html` when running
- Postman collection: [Link to collection]

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Open Pull Request

## 📝 License

This project is licensed under the MIT License.

## 👥 Authors

- Your Name - Initial work

## 🙏 Acknowledgments

- Spring Boot Team
- Supabase
- All contributors

---

**Happy Coding! 🚀**