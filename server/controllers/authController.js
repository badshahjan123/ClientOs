const { User, Invitation } = require('../models');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const emailService = require('../services/emailService');

exports.signup = async (req, res) => {
  try {
    const { email, password, businessName } = req.body;

    // Robust Password Complexity Validations (End-to-End Security)
    if (!password || password.length < 6 || !/[A-Z]/.test(password) || !/\d/.test(password)) {
      return res.status(400).json({ message: 'Password must be at least 6 characters long and contain at least 1 capital letter and 1 number.' });
    }

    let user = await User.findOne({ email });
    if (user) return res.status(400).json({ message: 'User already exists' });

    user = new User({ email, password, businessName });
    await user.save();

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });
    res.status(201).json({ token, user: { email, businessName, role: user.role } });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: 'Invalid credentials' });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ message: 'Invalid credentials' });

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });
    res.json({ token, user: { email: user.email, businessName: user.businessName, role: user.role } });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: 'No registered account found with this email' });

    // Generate a secure, 1-hour password reset token
    const resetToken = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '1h' });
    
    // Construct real-world reset URL (works perfectly on localhost or Vercel production deployments)
    const clientUrl = process.env.NODE_ENV === 'production' ? 'https://clientos.net' : 'http://localhost:5173';
    const resetUrl = `${clientUrl}/reset-password?token=${resetToken}`;

    // Dispatch secure Resend HTML email
    await emailService.sendResetPasswordEmail(email, resetUrl);

    res.json({ message: 'Password recovery email dispatched successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getInvitation = async (req, res) => {
  try {
    const { token } = req.params;
    const invite = await Invitation.findOne({ token });
    if (!invite) return res.status(404).json({ message: 'This invitation link is invalid or has expired.' });

    res.json({ email: invite.email, businessName: invite.businessName, role: invite.role });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.acceptInvitation = async (req, res) => {
  try {
    const { token, password } = req.body;

    // Validate password complexity
    if (!password || password.length < 6 || !/[A-Z]/.test(password) || !/\d/.test(password)) {
      return res.status(400).json({ message: 'Password must be at least 6 characters long and contain at least 1 capital letter and 1 number.' });
    }

    const invite = await Invitation.findOne({ token });
    if (!invite) return res.status(404).json({ message: 'This invitation link is invalid or has expired.' });

    // Ensure they don't already exist in User schema
    let user = await User.findOne({ email: invite.email });
    if (user) {
      await Invitation.findOneAndDelete({ token });
      return res.status(400).json({ message: 'This account is already registered.' });
    }

    // Create permanent user account
    user = new User({
      email: invite.email,
      password,
      businessName: invite.businessName,
      role: invite.role
    });
    await user.save();

    // Clean up the invitation token
    await Invitation.findOneAndDelete({ token });

    const jwtToken = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });
    res.status(201).json({ token: jwtToken, user: { email: user.email, businessName: user.businessName, role: user.role } });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
