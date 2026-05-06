const { Client, Project, Task, Invoice } = require('../models');

exports.getStats = async (req, res) => {
  try {
    const userId = req.user.id;
    
    const [clientsCount, projectsCount, pendingTasksCount, invoices] = await Promise.all([
      Client.countDocuments({ userId }),
      Project.countDocuments({ userId, status: { $ne: 'Completed' } }),
      Task.countDocuments({ userId, status: 'Pending' }),
      Invoice.find({ userId })
    ]);

    const pendingRevenue = invoices
      .filter(i => i.status === 'Unpaid')
      .reduce((sum, i) => sum + (i.amount || 0), 0);

    const unpaidInvoices = invoices.filter(i => i.status === 'Unpaid').length;

    const now = new Date();
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    const sixtyDaysAgo = new Date(now.getTime() - 60 * 24 * 60 * 60 * 1000);

    const [
      clientsLast30, clientsPrev30,
      projectsLast30, projectsPrev30,
      tasksLast30, tasksPrev30,
      invoicesLast30, invoicesPrev30
    ] = await Promise.all([
      Client.countDocuments({ userId, createdAt: { $gte: thirtyDaysAgo } }),
      Client.countDocuments({ userId, createdAt: { $gte: sixtyDaysAgo, $lt: thirtyDaysAgo } }),
      Project.countDocuments({ userId, status: { $ne: 'Completed' }, createdAt: { $gte: thirtyDaysAgo } }),
      Project.countDocuments({ userId, status: { $ne: 'Completed' }, createdAt: { $gte: sixtyDaysAgo, $lt: thirtyDaysAgo } }),
      Task.countDocuments({ userId, status: 'Pending', createdAt: { $gte: thirtyDaysAgo } }),
      Task.countDocuments({ userId, status: 'Pending', createdAt: { $gte: sixtyDaysAgo, $lt: thirtyDaysAgo } }),
      Invoice.find({ userId, createdAt: { $gte: thirtyDaysAgo } }),
      Invoice.find({ userId, createdAt: { $gte: sixtyDaysAgo, $lt: thirtyDaysAgo } })
    ]);

    const calcPct = (curr, prev) => {
      if (prev === 0) return curr > 0 ? `+${curr * 100}%` : '0%';
      const pct = ((curr - prev) / prev) * 100;
      return pct >= 0 ? `+${pct.toFixed(0)}%` : `${pct.toFixed(0)}%`;
    };

    const revLast30 = invoicesLast30.filter(i => i.status === 'Unpaid').reduce((sum, i) => sum + (i.amount || 0), 0);
    const revPrev30 = invoicesPrev30.filter(i => i.status === 'Unpaid').reduce((sum, i) => sum + (i.amount || 0), 0);

    res.json({
      totalClients: clientsCount.toString(),
      activeProjects: projectsCount.toString(),
      pendingTasks: pendingTasksCount.toString(),
      pendingRevenue: pendingRevenue.toString(),
      unpaidInvoices: unpaidInvoices.toString(),
      clientsChange: calcPct(clientsLast30, clientsPrev30),
      projectsChange: calcPct(projectsLast30, projectsPrev30),
      tasksChange: calcPct(tasksLast30, tasksPrev30),
      revenueChange: calcPct(revLast30, revPrev30)
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.globalSearch = async (req, res) => {
  try {
    const { q } = req.query;
    if (!q) return res.json({ clients: [], projects: [], tasks: [] });

    const regex = new RegExp(q, 'i');
    
    const [clients, projects, tasks] = await Promise.all([
      Client.find({ userId: req.user.id, $or: [{ name: regex }, { company: regex }] }).limit(5),
      Project.find({ userId: req.user.id, name: regex }).limit(5),
      Task.find({ userId: req.user.id, title: regex }).limit(5)
    ]);

    res.json({
      clients: clients.map(c => ({ id: c._id, name: c.name, type: 'client' })),
      projects: projects.map(p => ({ id: p._id, name: p.name, type: 'project' })),
      tasks: tasks.map(t => ({ id: t._id, name: t.title, type: 'task' }))
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
