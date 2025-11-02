# EzyNotes - Study Material Download Portal

EzyNotes is a full-stack application that allows college students to download and manage study notes. The application consists of a Spring Boot backend and a React frontend.

## 📋 Features

### User Panel
- Browse subjects by semester
- View and download notes for each subject
- Responsive design for mobile and desktop

### Admin Panel
- Manage subjects (Create, Read, Update, Delete)
- Upload and manage notes (Create, Read, Update, Delete)
- Dashboard with overview statistics

## 🛠 Technology Stack

### Backend
- Java 17+
- Spring Boot 3
- Spring Data JPA
- PostgreSQL
- File upload/download functionality

### Frontend
- React.js
- React Router
- Axios for API calls
- Tailwind CSS for styling
- Responsive design

## 🚀 Getting Started

### Prerequisites
- Node.js and npm
- Java 17+ and Maven
- PostgreSQL database

### Backend Setup
1. Navigate to the backend directory:
   ```
   cd ezynotes-backend
   ```

2. Configure the database in `src/main/resources/application.properties`:
   ```
   spring.datasource.url=jdbc:postgresql://localhost:5432/ezynotes
   spring.datasource.username=your_username
   spring.datasource.password=your_password
   ```

3. Run the Spring Boot application:
   ```
   ./mvnw spring-boot:run
   ```
   Or on Windows:
   ```
   mvnw.cmd spring-boot:run
   ```

4. The backend will start on `http://localhost:8080`

### Frontend Setup
1. Navigate to the frontend directory:
   ```
   cd ezynotes-frontend
   ```

2. Install dependencies:
   ```
   npm install
   ```

3. Run the development server:
   ```
   npm run dev
   ```

4. The frontend will start on `http://localhost:3000`

## 📄 API Endpoints

### Public Endpoints
- `GET /api/subjects` - Get all subjects
- `GET /api/subjects/{id}/notes` - Get all notes for a subject

### Admin Endpoints
- `POST /api/subjects` - Create a new subject
- `PUT /api/subjects/{id}` - Update a subject
- `DELETE /api/subjects/{id}` - Delete a subject
- `POST /api/notes` - Upload a new note
- `PUT /api/notes/{id}` - Update a note
- `DELETE /api/notes/{id}` - Delete a note

## 🔐 Admin Login
Use the following credentials to log in to the admin panel:
- Username: `admin`
- Password: `admin123`

## 📁 Project Structure

### Backend Structure
```
ezynotes-backend/
├── src/
│   ├── main/
│   │   ├── java/
│   │   │   └── com/
│   │   │       └── javvy/
│   │   │           └── ezynotesbackend/
│   │   │               ├── config/
│   │   │               ├── controller/
│   │   │               ├── dto/
│   │   │               ├── model/
│   │   │               ├── repository/
│   │   │               ├── service/
│   │   │               └── EzynotesBackendApplication.java
│   │   └── resources/
│   │       └── application.properties
│   └── test/
└── pom.xml
```

### Frontend Structure
```
ezynotes-frontend/
├── public/
├── src/
│   ├── assets/
│   ├── components/
│   ├── pages/
│   │   └── admin/
│   ├── services/
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── index.html
├── package.json
└── vite.config.js
``` 