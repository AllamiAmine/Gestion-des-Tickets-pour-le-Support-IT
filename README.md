# Gestion des Tickets pour le Support IT

A comprehensive IT Helpdesk Ticket Management System built with Spring Boot and Next.js.

## 🚀 Features

- **User Authentication**: JWT-based authentication with role-based access control (Admin, Technician, User)
- **Ticket Management**: Create, update, assign, and track support tickets
- **Priority & Status Tracking**: Categorize tickets by priority and monitor status changes
- **Comments System**: Public and internal comments on tickets
- **SLA Monitoring**: Track response and resolution times
- **File Attachments**: Upload and manage file attachments for tickets
- **Audit Trail**: Complete history of ticket changes and actions
- **Dashboard**: Real-time statistics and analytics
- **Responsive UI**: Modern, user-friendly interface

## 🛠️ Tech Stack

### Backend
- Java 17
- Spring Boot 3.1.5
- Spring Security with JWT
- Spring Data JPA
- MySQL Database
- Maven

### Frontend
- Next.js 13
- React 18
- TypeScript
- Material-UI
- Axios

## 📋 Prerequisites

- Java 17 or higher
- Node.js 18 or higher
- MySQL 8.0 or higher
- Maven 3.6 or higher

## 🔧 Installation

### 1. Clone the repository
```bash
git clone https://github.com/AllamiAmine/Gestion-des-Tickets-pour-le-Support-IT.git
cd Gestion-des-Tickets-pour-le-Support-IT
```

### 2. Database Setup
Create a MySQL database:
```sql
CREATE DATABASE helpdesk_db;
```

Update database credentials in `helpdesk-app/backend/src/main/resources/application.properties`

### 3. Backend Setup
```bash
cd helpdesk-app/backend
./mvnw spring-boot:run
```
The backend will start on `http://localhost:8080`

### 4. Frontend Setup
```bash
cd helpdesk-app/frontend
npm install
npm run dev
```
The frontend will start on `http://localhost:3000`

## 🔐 Default Credentials

- **Username**: `admin`
- **Password**: `admin123`

## 📁 Project Structure

```
├── helpdesk-app/
│   ├── backend/              # Spring Boot backend
│   │   ├── src/
│   │   │   └── main/
│   │   │       ├── java/
│   │   │       └── resources/
│   │   └── pom.xml
│   └── frontend/             # Next.js frontend
│       ├── app/              # Next.js app directory
│       ├── components/       # React components
│       ├── contexts/         # React contexts
│       ├── hooks/           # Custom hooks
│       └── lib/             # Utility functions
```

## 🌐 API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration

### Tickets
- `GET /api/tickets` - Get all tickets
- `GET /api/tickets/{id}` - Get ticket by ID
- `POST /api/tickets` - Create new ticket
- `PUT /api/tickets/{id}` - Update ticket
- `DELETE /api/tickets/{id}` - Delete ticket

### Comments
- `GET /api/tickets/{id}/comments` - Get ticket comments
- `POST /api/tickets/{id}/comments` - Add comment

## 👥 User Roles

- **ADMIN**: Full access to all features
- **TECHNICIAN**: Can view, update, and assign tickets
- **USER**: Can create and view own tickets

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

This project is open source and available under the MIT License.

## 👨‍💻 Author

**Amine Allami**
- GitHub: [@AllamiAmine](https://github.com/AllamiAmine)

## 📧 Support

For support, please create an issue in the GitHub repository.

