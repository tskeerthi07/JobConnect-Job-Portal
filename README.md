# JobConnect – Job Portal

JobConnect is a full-stack job portal application developed using React, Spring Boot, Java, and MySQL. It provides a platform where candidates can explore job opportunities and apply for jobs, while administrators can manage job postings and applications.

## Technologies Used

**Frontend**
- React.js
- JavaScript
- HTML5
- CSS3
- Vite

**Backend**
- Java
- Spring Boot
- Spring Data JPA
- REST APIs
- Maven

**Database**
- MySQL

## Key Features

### Candidate Module
- Candidate registration and login.
- Candidate dashboard.
- Browse available job opportunities.
- Search jobs and filter by location.
- Apply for jobs.
- Upload PDF resumes.
- View submitted applications.
- Track application status.

### Admin Module
- Admin registration and login.
- Admin dashboard.
- Add new job postings.
- Edit existing job postings.
- Delete job postings.
- View and manage candidate applications.

## Project Structure

```text
JobConnect/
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── AdminDashboard.jsx
│   │   ├── AdminLogin.jsx
│   │   ├── CandidateDashboard.jsx
│   │   ├── CandidateLogin.jsx
│   │   ├── CandidateRegister.jsx
│   │   └── JobList.jsx
│   └── package.json
│
└── jobconnect/
    ├── src/main/java/com/jobconnect/
    │   ├── config/
    │   ├── controller/
    │   ├── entity/
    │   ├── repository/
    │   └── service/
    ├── src/main/resources/
    │   └── application.properties
    └── pom.xml
```

## How to Run the Project

### 1. Clone the repository

```bash
git clone https://github.com/tskeerthi07/JobConnect-Job-Portal.git
cd JobConnect-Job-Portal
```

### 2. Start the MySQL database

Create a MySQL database named:

```sql
CREATE DATABASE jobconnect;
```

Configure your database username and password using environment variables.

### 3. Run the Spring Boot backend

Open a terminal:

```bash
cd jobconnect
```

Set your database password in the terminal environment, then run:

```bash
./mvnw spring-boot:run
```

On Windows PowerShell, use:

```powershell
.\mvnw.cmd spring-boot:run
```

Backend URL: `http://localhost:8080`

### 4. Run the React frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend URL: `http://localhost:5173`

## Future Enhancements

- Email notifications.
- Advanced job filtering.
- Company profiles.
- Enhanced security features.

## Author

**Keerthi TS**

GitHub: https://github.com/tskeerthi07

## Screenshots

### Candidate Registration
![Candidate Registration](public/screenshots/candidate-register.png)

### Candidate Login
![Candidate Login](public/screenshots/candidate-login.png)

### Candidate Dashboard
![Candidate Dashboard](public/screenshots/candidate-dashboard.png)

### Admin Dashboard
![Admin Dashboard](public/screenshots/admin-dashboard.png)