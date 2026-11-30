# University Student Management and Academic Support System

## 1. Project Overview

The University Student Management and Academic Support System is a web-based application developed using the MERN stack.

The system provides a central platform for managing university students, courses, attendance, assignments and academic announcements.

It supports three user roles: Administrator, Lecturer and Student. Each role has access to functions based on its permissions.

## 2. Technologies Used

### Frontend
- React.js
- JavaScript
- Bootstrap 5
- Bootstrap Icons
- Axios
- React Router
- Chart.js

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- JSON Web Token
- bcryptjs
- Helmet
- Express Rate Limit

### Development Tools
- Visual Studio Code
- Git
- GitHub
- MongoDB Atlas

## 3. Main Features

### User Authentication
- Student registration
- User login
- JWT-based authentication
- Password hashing
- Role-based access control

### Student Management
- Add student records
- View student information
- Update student details
- Delete student records
- Search student records

### Course Management
- Create courses
- View available courses
- Update course information
- Delete courses

### Attendance Management
- Record attendance
- Track present, absent and late records
- Search attendance information
- View attendance statistics

### Assignment Management
- Publish assignments
- Associate assignments with courses
- Set submission deadlines
- Edit and delete assignments
- View upcoming and overdue assignments

### Announcement Management
- Publish academic announcements
- Categorise announcements
- Search announcements
- Edit and delete announcements

### Dashboard
- Display application statistics
- View recent announcements
- View upcoming assignments
- Display attendance charts
- Display assignment charts

### User Profile
- View account details
- Display user role
- View account information

## 4. User Roles

| Role | Permissions |
|---|---|
| Administrator | Manage students, courses, attendance, assignments and announcements |
| Lecturer | View students, manage attendance, assignments and announcements |
| Student | View courses, assignments, announcements and personal account information |

## 5. Project Structure

```text
UniversityStudentManagementSystem/
│
├── client/
│   └── React frontend application
│
├── server/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   └── scripts/
│
├── .gitignore
└── README.md
```

## 6. Installation Requirements

Install the following software before running the project:

- Node.js
- npm
- Visual Studio Code
- MongoDB Atlas account

## 7. Backend Installation

Open a terminal and navigate to the server directory.

```bash
cd server
npm install
```

Create a `.env` file inside the server directory.

Add the following configuration:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_jwt_secret
CLIENT_URL=http://localhost:5173

ADMIN_NAME=System Administrator
ADMIN_EMAIL=admin@university.com
ADMIN_PASSWORD=your_secure_admin_password
```

Replace the example values with your own configuration.

Create the administrator account:

```bash
npm run create-admin
```

Create missing student profiles:

```bash
npm run create-student-profiles
```

Start the backend:

```bash
npm run dev
```

The backend runs at:

http://localhost:5000

## 8. Frontend Installation

Open another terminal and navigate to the client directory.

```bash
cd client
npm install
npm run dev
```

The frontend runs at:

http://localhost:5173

## 9. Database

The application uses MongoDB Atlas to store application data.

The database contains collections for:

- Users
- Students
- Courses
- Attendance
- Assignments
- Announcements

## 10. Security

The application includes:

- Password hashing using bcryptjs
- JWT authentication
- Role-based authorisation
- Protected API routes
- CORS configuration
- Helmet security headers
- Authentication rate limiting
- Environment-based configuration

## 11. Development

Project: University Student Management and Academic Support System

Module: CCO5011-20 Web Apps

Development tools: MERN Stack