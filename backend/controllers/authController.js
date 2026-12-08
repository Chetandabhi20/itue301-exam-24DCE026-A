const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const Customer = require('../models/Customer');
const asyncHandler = require('../utils/asyncHandler');

const JWT_SECRET = process.env.JWT_SECRET || 'default_secret_change_in_production';

// POST /api/v1/auth/register
const register = asyncHandler(async (req, res) => {
  const { name, email, password, phone } = req.body;

  // Hash password with bcrypt (10 rounds)
  const hashedPassword = await bcrypt.hash(password, 10);

  // Create customer - role is always "customer" regardless of what client sends
  const customer = await Customer.create({
    name,
    email,
    password: hashedPassword,
    phone,
    role: 'customer'
  });

  // Return response without password
  res.status(201).json({
    success: true,
    data: {
      _id: customer._id,
      name: customer.name,
      email: customer.email,
      phone: customer.phone,
      role: customer.role
    }
  });
});

// POST /api/v1/auth/login
const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  // Find customer and include password for comparison
  const customer = await Customer.findOne({ email }).select('+password');

  if (!customer) {
    return res.status(401).json({
      success: false,
      message: 'Invalid email or password'
    });
  }

  // Compare passwords
  const isMatch = await bcrypt.compare(password, customer.password);

  if (!isMatch) {
    return res.status(401).json({
      success: false,
      message: 'Invalid email or password'
    });
  }

  // Generate JWT token with id and role
  const token = jwt.sign(
    { id: customer._id, role: customer.role },
    JWT_SECRET,
    { expiresIn: '1h' }
  );

  // Return response without password
  res.status(200).json({
    success: true,
    data: {
      token,
      customer: {
        _id: customer._id,
        name: customer.name,
        email: customer.email,
        phone: customer.phone,
        role: customer.role
      }
    }
  });
});

module.exports = { register, login };