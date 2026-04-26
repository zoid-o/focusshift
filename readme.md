# FocusShift – Final Project
FocusShift is a server-rendered web application that helps users manage tasks, track progress, and improve productivity through focus sessions and structured task breakdown.

---

## Stack
- Node.js
- Express
- EJS
- MySQL
- express-session
- express-validator
- bcrypt
- Bootstrap 5

---

## Features

### Authentication & Sessions
- User registration with validation
- Secure login with hashed passwords
- Session-based authentication
- Logout functionality
- Protected routes for authenticated users

---

### Task Management
- Create and delete tasks
- Set deadlines and priority levels
- View tasks in a structured layout
- Mark tasks as completed, in progress, or pending

---

### Subtasks
- Break tasks into smaller steps
- Mark subtasks as complete or undo
- Automatic progress calculation
- Visual progress tracking

---

### Focus Sessions
- Start focus sessions linked to tasks
- Multiple modes:
  - Free mode
  - Pomodoro (25 minutes)
  - Quick session
- Pause and resume sessions
- Automatic duration tracking
- Sessions saved on completion

---

### Distraction Logging
- Log distractions during focus sessions
- Linked to the current task
- Displayed during active sessions

---

### Dashboard
- Overview of:
  - Total tasks
  - Completed tasks
  - Completion percentage
- Weekly progress tracking
- Focus session history

---

### Calendar
- Displays tasks grouped by deadline
- Helps organise upcoming work

---

### UX & Error Handling
- Centralised error handler
- User-friendly error messages
- Session-based feedback messages
- Form validation and sanitisation
- Responsive design for mobile and desktop

---

## Project Structure
```
focusshift
│
├── controllers/
│   ├── authController.js
│   ├── distractionController.js
│   ├── focusController.js
│   ├── profileController.js
│   └── taskController.js
│
├── logs/
│   └── app.log
│
├── middleware/
│   ├── auth.js
│   └── errorHandler.js
│
├── models/
│   ├── db.js
│   ├── distractionModel.js
│   ├── focusModel.js
│   ├── taskModel.js
│   └── userModel.js
│
├── public/
│   ├── css/
│   │   └── styles.css
│   ├── js/
│   │   └── timer.js
│   └── favicon.ico
│
├── routes/
│   ├── auth.js
│   ├── distraction.js
│   ├── focus.js
│   ├── main.js
│   ├── profile.js
│   └── tasks.js
│
├── sql/
│   └── focusshift_schema.sql
│
├── utils/
│   └── logger.js
│
├── views/
│   ├── partials/
│   │   ├── footer.ejs
│   │   ├── header.ejs
│   │   └── navbar.ejs
│   │
│   ├── calendar.ejs
│   ├── change-password.ejs
│   ├── dashboard.ejs
│   ├── edit-profile.ejs
│   ├── error.ejs
│   ├── login.ejs
│   ├── new-task.ejs
│   ├── profile.ejs
│   ├── register.ejs
│   ├── task-detail.ejs
│   └── tasks.ejs
│
├── .env.example
├── .gitignore
├── index.js
├── package.json
├── package-lock.json
└── README.md
```

---

## How to Run the App (Local)

### 1. Install dependencies
```
npm install
```

---

### 2. Setup environment variables

Copy `.env.example` and rename it to `.env`, then update values:

```
APP_HOST=localhost
APP_USER=your_db_user
APP_PASSWORD=your_db_password
APP_DATABASE=your_database
APP_BASE_PATH=http://localhost:8000
SESSION_SECRET=your_secret_here
```

---

### 3. Setup database

Run the SQL scripts:
```
focusshift_schema.sql
```

---

### 4. Start the server
```
node index.js
```

---

### 5. Open in browser
```
http://localhost:8000
```

---

## Test Account
You can create an account via the register page.

---

## Known Limitations
- No real-time updates (requires manual refresh)
- No notifications or reminders
- No drag-and-drop task organisation
- No password reset via email
- Focus sessions are session-based only (lost on server restart)

- Calendar is not a full interactive calendar (no month/week grid view)
- Tasks are grouped by date rather than displayed in a true calendar layout
- No integration with external calendars (e.g. Google Calendar)

- Timer runs client-side and may become inaccurate if the tab is inactive
- Focus sessions are not synced across devices or browsers

- No advanced analytics (only basic progress tracking)
- No productivity insights or historical comparisons

- No external integrations (e.g. YouTube, Spotify for focus sessions)

- Limited task management features:
  - No editing tasks after creation
  - No subtask editing or reordering
  - No nested subtasks

- No soft delete or recovery (deleted tasks are permanent)
- No data export or backup functionality

- Mobile experience is responsive but not fully optimised for native interactions

---

## Notes
- All data is scoped per authenticated user
- Passwords are securely hashed using bcrypt
- Input validation is handled using express-validator
- Errors are logged server-side (`logs/app.log`)
- The app is running on a vps located at: https://www.doc.gold.ac.uk/usr/312/dashboard