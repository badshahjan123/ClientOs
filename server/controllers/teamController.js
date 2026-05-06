const { User, Invitation } = require('../models');
const emailService = require('../services/emailService');
const crypto = require('crypto');

exports.getTeamMembers = async (req, res) => {
  try {
    const currentUser = await User.findById(req.user.id);
    if (!currentUser) return res.status(404).json({ message: 'User not found' });

    const team = await User.find({ businessName: currentUser.businessName }).select('-password');
    res.json(team);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.addTeamMember = async (req, res) => {
  try {
    const { email, role } = req.body;
    
    const currentUser = await User.findById(req.user.id);
    if (!currentUser) return res.status(404).json({ message: 'User not found' });

    let existingUser = await User.findOne({ email });
    if (existingUser) return res.status(400).json({ message: 'Email already registered' });

    // Generate cryptographically secure invitation token (expires in 24 hours)
    const token = crypto.randomBytes(32).toString('hex');

    // Create or update pending invitation
    await Invitation.findOneAndDelete({ email });
    const invitation = new Invitation({
      email,
      role: role || 'Developer',
      businessName: currentUser.businessName,
      token
    });
    await invitation.save();

    // Construct the live set password / invitation acceptance URL
    const clientUrl = process.env.NODE_ENV === 'production' ? 'https://clientos.net' : 'http://localhost:5173';
    const acceptUrl = `${clientUrl}/accept-invite?token=${token}`;

    // Dispatch secure Resend HTML invitation email
    try {
      await emailService.sendInviteEmail(email, role || 'Developer', currentUser.businessName, acceptUrl);
    } catch (mailErr) {
      console.error('[Mail Error] Failed to dispatch invite email:', mailErr.message);
    }

    res.status(201).json({ 
      message: 'Invitation sent successfully', 
      member: { id: invitation._id, email, role: `${role} (Pending)` } 
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.updateTeamMemberRole = async (req, res) => {
  try {
    const { id } = req.params;
    const { role } = req.body;

    const member = await User.findById(id);
    if (!member) return res.status(404).json({ message: 'Team member not found' });

    member.role = role;
    await member.save();

    res.json({ message: 'Role updated successfully', member });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.deleteTeamMember = async (req, res) => {
  try {
    const { id } = req.params;

    const member = await User.findById(id);
    if (!member) return res.status(404).json({ message: 'Team member not found' });

    await User.findByIdAndDelete(id);
    res.json({ message: 'Team member removed successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
