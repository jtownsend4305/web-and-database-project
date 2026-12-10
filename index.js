const express = require('express');
const path = require('path');
require('dotenv').config();

const userRoutes = require('./server/routes/user');
const noteRoutes = require('./server/routes/note');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

// CORS middleware for local browser/frontend requests
app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', '*');
    res.header(
        'Access-Control-Allow-Headers',
        'Origin, X-Requested-With, Content-Type, Accept, Authorization'
    );
    res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    if (req.method === 'OPTIONS') {
        return res.sendStatus(200);
    }
    next();
});

// Serve static frontend files from public/
app.use(express.static(path.join(__dirname, 'public')));

// Mount entity routers
app.use('/users', userRoutes);
app.use('/notes', noteRoutes);

// Fallback to login page for unmatched non-API routes
app.use((req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'login.html'));
});

app.listen(PORT, () => {
    console.log(`Server started on port ${PORT}!`);
});