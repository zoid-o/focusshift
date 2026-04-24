// =============================
// FocusShift - Main Server File
// =============================

const express = require("express");
const path = require("path");
require("dotenv").config();
var session = require ('express-session')
const basePath = process.env.APP_BASE_PATH || "";
const errorHandler = require("./middleware/errorHandler");

const app = express();
const PORT = process.env.PORT || 8000;

// ----------------
// Middleware
// ----------------
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

app.use(session({
    secret: process.env.SESSION_SECRET || "devsecret",
    resave: false,
    saveUninitialized: false,
    cookie: { 
        maxAge: 600000 
    }
})
);

// expose session to views later
app.use((req, res, next) => {
    res.locals.session = req.session;
    res.locals.basePath = basePath;
    res.basePath = basePath;
    next();
});

// ----------------
// View Engine
// ----------------
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

app.use(express.static(path.join(__dirname, "public")));

// ----------------
// Routes
// ----------------
app.use("/", require("./routes/main"));
app.use("/", require("./routes/auth"));
app.use("/", require("./routes/profile"));
app.use("/tasks", require("./routes/tasks"));
app.use("/focus", require("./routes/focus"));
app.use("/distraction", require("./routes/distraction"));

console.log("ENV BASE PATH:", basePath);

// TEMP TEST ROUTE
app.get("/health", (req, res) => {
    res.send("FocusShift server running ✅");
});

// ----------------
// Error Handler
// ----------------
app.use(errorHandler);

// ----------------
// Start Server
// ----------------
app.listen(PORT, () => {
    console.log(`FocusShift running at http://localhost:${PORT}`);
});