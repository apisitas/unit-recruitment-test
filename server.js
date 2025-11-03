require('dotenv').config();
const path = require('path');
const express = require('express');
const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const bodyParser = require('body-parser');
const cors = require('cors');

const prisma = new PrismaClient();
const app = express();
const PORT = process.env.PORT || 3000;
const SECRET = process.env.JWT_SECRET || 'fallback_secret'; // Use env or fallback

// --- Middleware ---
app.use(cors());
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, 'public'))); // serve HTML/CSS/JS

// --- Helpers ---
const sendError = (res, code = 400, msg = 'Something went wrong') =>
  res.status(code).json({ error: msg });

// --- REGISTER ---
app.post('/register', async (req, res) => {
  try {
    const {
      contactFirstName,
      contactLastName,
      contactPrefix,
      district,
      fullName,
      houseNumber,
      moo,
      password,
      postalCode,
      province,
      referralCode,
      road,
      soi,
      subDistrict,
      userType,
      username,
      village
    } = req.body;

    // ✅ Basic validation
    if (
      !contactFirstName || !contactLastName || !contactPrefix || !district ||
      !fullName || !houseNumber || !moo || !password || !postalCode ||
      !province || !referralCode || !road || !soi || !subDistrict ||
      !userType || !username || !village
    ) {
      throw new Error('Validation failed');
    }

    // ✅ Check duplicate username
    const existing = await prisma.companyUser.findUnique({ where: { username } });
    if (existing) throw new Error('Duplicate username');

    // ✅ Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // ✅ Create new record
    await prisma.companyUser.create({
      data: {
        username,
        password: hashedPassword,
        fullName,
        userType,
        contactFirstName,
        contactLastName,
        contactPrefix,
        district,
        houseNumber,
        moo,
        postalCode,
        province,
        referralCode,
        road,
        soi,
        subDistrict,
        village
      },
    });

    res.status(201).json({ message: 'User registered successfully' });
  } catch (error) {
    console.error('Register error:', error);
    // ✅ Always respond the same way
    res.status(500).json({ error: 'Unable to register user' });
  }
});

// --- LOGIN ---
app.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) return sendError(res, 400, 'Username and password required');

    const user = await prisma.companyUser.findUnique({ where: { username } });

    // Always return same message to avoid user enumeration
    if (!user) return sendError(res, 401, 'Invalid credentials');

    const isValid = await bcrypt.compare(password, user.password);
    if (!isValid) return sendError(res, 401, 'Invalid credentials');

    const token = jwt.sign({ userId: user.id }, SECRET, { expiresIn: '1h' });

    res.json({ message: 'Login successful', token });
  } catch (error) {
    console.error('Login error:', error);
    sendError(res, 500, 'Login failed');
  }
});

// --- PROFILE ---
app.get('/profile', async (req, res) => {
  try {
    const auth = req.headers.authorization;
    if (!auth?.startsWith('Bearer ')) return sendError(res, 401, 'Unauthorized');

    const token = auth.split(' ')[1];
    const decoded = jwt.verify(token, SECRET);

    const user = await prisma.companyUser.findUnique({
      where: { id: decoded.userId },
      select: {
        id: true,
        username: true,
        idCardNumber: true,
        fullName: true,
        houseNumber: true,
        moo: true,
        village: true,
        soi: true,
        road: true,
        subDistrict: true,
        district: true,
        province: true,
        postalCode: true,
        userType: true,
        contactPrefix: true,
        contactFirstName: true,
        contactLastName: true,
        contactPhone: true,
        contactEmail: true,
        referralCode: true,
        createdAt: true,
        updatedAt: true
      }
    });

    if (!user) return sendError(res, 404, 'User not found');

    res.json(user);
  } catch (error) {
    console.error('Profile error:', error);
    sendError(res, 401, 'Unauthorized');
  }
});

// --- UPDATE PROFILE (with JWT) ---
app.patch('/profile', async (req, res) => {
  try {
    const auth = req.headers.authorization;
    if (!auth?.startsWith('Bearer ')) return sendError(res, 401, 'Unauthorized');

    const token = auth.split(' ')[1];
    const decoded = jwt.verify(token, SECRET);
    const updates = req.body;

    // Prevent updating username or password via this endpoint
    delete updates.username;
    delete updates.password;

    const updatedUser = await prisma.companyUser.update({
      where: { id: decoded.userId }, // use userId from JWT
      data: updates,
      select: {
        id: true,
        username: true,
        idCardNumber: true,
        fullName: true,
        houseNumber: true,
        moo: true,
        village: true,
        soi: true,
        road: true,
        subDistrict: true,
        district: true,
        province: true,
        postalCode: true,
        userType: true,
        contactPrefix: true,
        contactFirstName: true,
        contactLastName: true,
        contactPhone: true,
        contactEmail: true,
        referralCode: true,
        createdAt: true,
        updatedAt: true
      }
    });

    res.json({ message: 'Profile updated successfully', user: updatedUser });
  } catch (error) {
    console.error('Update profile error:', error);
    if (error.name === 'JsonWebTokenError') return sendError(res, 401, 'Invalid token');
    sendError(res, 500, 'Unable to update profile');
  }
});



// --- 404 handler ---
app.use((req, res) => sendError(res, 404, 'Not found'));

// --- Start Server ---
app.listen(PORT, () => console.log(`✅ Server running at http://localhost:${PORT}`));
