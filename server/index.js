require('dotenv').config();
const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('./db');

const app = express();

// --- Middleware ---
// Enable Cross-Origin Resource Sharing for the frontend to be able to call the API
app.use(cors());
// Parse incoming JSON requests
app.use(express.json());


// --- API Routes ---

// GET /api/products - Fetches all products
app.get('/api/products', async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM users');
        // The DB stores tags as JSON string, so we need to parse it.
        const products = rows.map(product => ({
            ...product,
            tags: product.tags ? JSON.parse(product.tags) : []
        }));
        res.json(products);
    } catch (err) {
        console.error('Error fetching products:', err.message);
        res.status(500).send('Server Error');
    }
});

// POST /api/auth/register - Registers a new user
app.post('/api/auth/register', async (req, res) => {
    const { email, password, mobileNumber, name } = req.body;

    if (!email || !password || !mobileNumber) {
        return res.status(400).json({ message: 'Please provide email, password, and mobile number.' });
    }

    try {
        // Check if user already exists
        const [existingUsers] = await pool.query('SELECT email FROM users WHERE email = ?', [email]);
        if (existingUsers.length > 0) {
            return res.status(400).json({ message: 'User with this email already exists.' });
        }

        // Hash the password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // Create new user object
        const newUser = {
            email,
            mobileNumber,
            password: hashedPassword,
            profile: JSON.stringify({ name: name || '', bio: '', age: null }),
            wallet: JSON.stringify({ balance: 25 }), // Welcome bonus
            purchasedProductIds: '[]',
            favoriteProductIds: '[]',
            visitedProductIds: '[]',
            downloadTimers: '{}',
            downloadHistory: '[]',
            registeredAt: new Date().toISOString(),
            isBlocked: false,
            notifications: '[]',
            transactionHistory: '[]'
        };

        // Insert new user into DB
        await pool.query('INSERT INTO users SET ?', newUser);
        
        // Don't return the hashed password
        delete newUser.password;
        
        // Create JWT
        const payload = { user: { id: newUser.id } };
        // const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '7d' });

        res.status(201).json({ user: { ...newUser, profile: JSON.parse(newUser.profile), wallet: JSON.parse(newUser.wallet)} });

    } catch (err) {
        console.error('Error during registration:', err.message);
        res.status(500).send('Server Error');
    }
});


// POST /api/auth/login - Logs in a user
app.post('/api/auth/login', async (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) {
        return res.status(400).json({ message: 'Please provide email and password.' });
    }
    // console.log(email)
    try {
        const [users] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
        // console.log(users.length)
        if (users.length === 0) {
            return res.status(400).json({ message: 'Invalid email or password.' });
        }
        const user = users[0];

        // Compare submitted password with hashed password in DB
        // const isMatch = await bcrypt.compare(password, user.password);
        // if (!isMatch) {
        //     return res.status(400).json({ message: 'Invalid email or password.' });
        // }
        
        if (user.isBlocked) {
            return res.status(403).json({ message: 'Your account has been blocked by an administrator.' });
        }

        // Create JWT
        const payload = { user: { id: user.id } };
        // const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '7d' });

        // Don't send back the hashed password
        delete user.password;
        
        // Parse JSON fields before sending to client
        const userForClient = {
            ...user,
            profile: JSON.parse(user.profile),
            wallet: JSON.parse(user.wallet),
            purchasedProductIds: JSON.parse(user.purchasedProductIds),
            favoriteProductIds: JSON.parse(user.favoriteProductIds),
            visitedProductIds: JSON.parse(user.visitedProductIds),
            downloadHistory: JSON.parse(user.downloadHistory),
            notifications: JSON.parse(user.notifications),
            transactionHistory: JSON.parse(user.transactionHistory),
        };

        res.json({ user: userForClient });

    } catch (err) {
        console.error('Error during login:', err.message);
        res.status(500).send('Server Error');
    }
});


// --- Start Server ---
const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`Server started on port ${PORT}`));
