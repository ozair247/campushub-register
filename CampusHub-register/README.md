# CampusHub - Event Registration System

A university event registration system where students can register for events, receive QR codes, and get email confirmations with calendar invites.

## Tech Stack

### Backend
- Node.js + Express
- Prisma ORM with SQLite (development)
- JWT Authentication
- Nodemailer with ethereal.email for email testing
- QR Code generation

### Frontend
- React + Vite
- Tailwind CSS
- React Router

## Setup Instructions

### Prerequisites
- Node.js (v18 or higher)
- npm or yarn

### Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables (already created in `.env`):
```
PORT=3001
JWT_SECRET=your-super-secret-jwt-key-change-in-production
DATABASE_URL="file:./prisma/dev.db"
```

4. Run Prisma migrations:
```bash
npx prisma migrate dev --name init
```

5. Seed the database with sample data:
```bash
npx prisma db seed
```

6. Start the backend server:
```bash
npm run dev
```

The backend will run on `http://localhost:3001`

### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

The frontend will run on `http://localhost:5173`

## Demo Credentials

The database is seeded with the following test accounts:

- **Email:** john.doe@campushub.edu
- **Password:** password123

- **Email:** jane.smith@campushub.edu
- **Password:** password123

## Sample Events

The database includes 3 sample events:
1. Tech Career Fair 2026 (50 spots)
2. AI Workshop: Machine Learning Basics (30 spots)
3. Startup Pitch Competition (100 spots)

## API Endpoints

### Public Endpoints
- `GET /api/events` - Get all events
- `GET /api/health` - Health check

### Protected Endpoints (require JWT token)
- `POST /api/events/:id/register` - Register for an event
- `GET /api/students/me/registrations` - Get student's registrations
- `POST /api/auth/login` - Login and get JWT token

## Feature Overview

### Student Registration Flow
1. Student logs in with university credentials
2. Browse available events on the event feed
3. Click "Register" on an event with available spots
4. System creates registration record, decrements available spots
5. QR code is generated for the student-event pair
6. Confirmation email is sent with event details and .ics calendar invite
7. Button changes to "Registered ✓" immediately
8. Student can view QR codes in "My Events" page

### Key Features Implemented
- ✅ JWT-based authentication
- ✅ Atomic database transactions for registration
- ✅ QR code generation for each registration
- ✅ Email confirmation with calendar invite (.ics)
- ✅ Duplicate registration prevention
- ✅ Capacity enforcement
- ✅ Real-time UI updates without page reload
- ✅ QR code display in My Events page

## Email Testing

The system uses ethereal.email for email testing. When emails are sent, the preview URL will be logged in the backend console. You can use this URL to view the sent emails.

## Project Structure

```
campushub-register/
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma
│   │   ├── seed.js
│   │   └── dev.db
│   ├── src/
│   │   ├── middleware/
│   │   │   └── auth.js
│   │   ├── repositories/
│   │   │   ├── EventRepository.js
│   │   │   ├── RegistrationRepository.js
│   │   │   └── StudentRepository.js
│   │   ├── routes/
│   │   │   ├── auth.js
│   │   │   ├── events.js
│   │   │   └── students.js
│   │   ├── services/
│   │   │   ├── AuthService.js
│   │   │   ├── NotificationService.js
│   │   │   ├── QRCodeService.js
│   │   │   └── RegistrationService.js
│   │   └── server.js
│   ├── package.json
│   └── .env
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── EventFeed.jsx
    │   │   ├── Login.jsx
    │   │   └── MyEvents.jsx
    │   ├── App.jsx
    │   ├── main.jsx
    │   └── index.css
    ├── index.html
    ├── package.json
    ├── tailwind.config.js
    └── vite.config.js
```

## Running the Application

1. Start the backend server (in one terminal):
```bash
cd backend
npm run dev
```

2. Start the frontend server (in another terminal):
```bash
cd frontend
npm run dev
```

3. Open your browser to `http://localhost:5173`

4. Login with demo credentials and test the registration feature.

## Notes

- The backend uses SQLite for development. For production, switch to PostgreSQL.
- Email service uses ethereal.email for testing. Replace with a real SMTP service for production.
- JWT secret should be changed in production.
- The system follows the exact order of operations specified in the feature spec (Section 9).
