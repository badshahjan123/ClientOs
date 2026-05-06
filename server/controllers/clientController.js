const { Client, ActivityLog } = require('../models');

exports.getClients = async (req, res) => {
  try {
    const clients = await Client.find({ userId: req.user.id }).sort({ createdAt: -1 });
    res.json(clients.map(c => ({ ...c.toObject(), id: c._id })));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.createClient = async (req, res) => {
  try {
    const { name, email, phone, company, notes } = req.body;
    const client = new Client({ name, email, phone, company, notes, userId: req.user.id });
    await client.save();
    
    await ActivityLog.create({
      userId: req.user.id,
      clientId: client._id,
      actionType: 'Client Added',
      description: `Added new client: ${name}`
    });

    res.status(201).json({ ...client.toObject(), id: client._id });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.updateClient = async (req, res) => {
  try {
    const client = await Client.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.id },
      req.body,
      { new: true }
    );
    res.json({ ...client.toObject(), id: client._id });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.deleteClient = async (req, res) => {
  try {
    await Client.findOneAndDelete({ _id: req.params.id, userId: req.user.id });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
