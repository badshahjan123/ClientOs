const { Invoice, ActivityLog } = require('../models');

exports.getInvoices = async (req, res) => {
  try {
    const invoices = await Invoice.find({ userId: req.user.id }).populate('clientId', 'name company').sort({ createdAt: -1 });
    res.json(invoices.map(i => ({
      ...i.toObject(),
      id: i._id,
      clientName: i.clientId?.name || 'Unknown',
      company: i.clientId?.company || ''
    })));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.createInvoice = async (req, res) => {
  try {
    const { clientId, amount, dueDate } = req.body;
    const invoice = new Invoice({ clientId, amount, dueDate, userId: req.user.id });
    await invoice.save();

    await ActivityLog.create({
      userId: req.user.id,
      clientId: clientId,
      actionType: 'Invoice Created',
      description: `Created invoice for $${amount}`
    });

    res.status(201).json({ ...invoice.toObject(), id: invoice._id });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.markAsPaid = async (req, res) => {
  try {
    const invoice = await Invoice.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.id },
      { status: 'Paid' },
      { new: true }
    );
    
    await ActivityLog.create({
      userId: req.user.id,
      clientId: invoice.clientId,
      actionType: 'Invoice Paid',
      description: `Invoice for $${invoice.amount} was marked as Paid`
    });

    res.json({ ...invoice.toObject(), id: invoice._id });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
