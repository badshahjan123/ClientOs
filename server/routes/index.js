const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const authorizeRoles = require('../middleware/authorizeRoles');

const authController = require('../controllers/authController');
const clientController = require('../controllers/clientController');
const projectController = require('../controllers/projectController');
const taskController = require('../controllers/taskController');
const activityController = require('../controllers/activityController');
const fileController = require('../controllers/fileController');
const invoiceController = require('../controllers/invoiceController');
const analyticsController = require('../controllers/analyticsController');

// Auth
router.post('/auth/signup', authController.signup);
router.post('/auth/login', authController.login);
router.post('/auth/forgot-password', authController.forgotPassword);
router.get('/auth/invitation/:token', authController.getInvitation);
router.post('/auth/accept-invite', authController.acceptInvitation);

// Analytics (Only Admin/Manager can view general analytics)
router.get('/analytics/stats', auth, authorizeRoles('Admin', 'Manager'), analyticsController.getStats);

// Clients
router.get('/clients', auth, authorizeRoles('Admin', 'Manager', 'Developer', 'Viewer'), clientController.getClients);
router.post('/clients', auth, authorizeRoles('Admin', 'Manager'), clientController.createClient);
router.patch('/clients/:id', auth, authorizeRoles('Admin', 'Manager'), clientController.updateClient);
router.delete('/clients/:id', auth, authorizeRoles('Admin', 'Manager'), clientController.deleteClient);

// Projects
router.get('/projects', auth, authorizeRoles('Admin', 'Manager', 'Developer', 'Viewer'), projectController.getProjects);
router.post('/projects', auth, authorizeRoles('Admin', 'Manager'), projectController.createProject);
router.patch('/projects/:id', auth, authorizeRoles('Admin', 'Manager'), projectController.updateProject);
router.delete('/projects/:id', auth, authorizeRoles('Admin', 'Manager'), projectController.deleteProject);

// Tasks
router.get('/tasks', auth, authorizeRoles('Admin', 'Manager', 'Developer', 'Viewer'), taskController.getTasks);
router.post('/tasks', auth, authorizeRoles('Admin', 'Manager'), taskController.createTask);
router.patch('/tasks/:id', auth, authorizeRoles('Admin', 'Manager', 'Developer'), taskController.updateTask);
router.delete('/tasks/:id', auth, authorizeRoles('Admin', 'Manager'), taskController.deleteTask);

// Files
router.get('/files', auth, authorizeRoles('Admin', 'Manager', 'Developer', 'Viewer'), fileController.getFiles);
router.post('/files', auth, authorizeRoles('Admin', 'Manager', 'Developer'), fileController.uploadFile);
router.delete('/files/:id', auth, authorizeRoles('Admin', 'Manager'), fileController.deleteFile);

// Invoices (Only Admin)
router.get('/invoices', auth, authorizeRoles('Admin'), invoiceController.getInvoices);
router.post('/invoices', auth, authorizeRoles('Admin'), invoiceController.createInvoice);
router.patch('/invoices/:id/pay', auth, authorizeRoles('Admin'), invoiceController.markAsPaid);

// Activity Logs
router.get('/activities', auth, authorizeRoles('Admin', 'Manager', 'Developer', 'Viewer'), activityController.getActivities);

const teamController = require('../controllers/teamController');

// Team Management (Only Admin)
router.get('/team', auth, authorizeRoles('Admin'), teamController.getTeamMembers);
router.post('/team', auth, authorizeRoles('Admin'), teamController.addTeamMember);
router.patch('/team/:id', auth, authorizeRoles('Admin'), teamController.updateTeamMemberRole);
router.delete('/team/:id', auth, authorizeRoles('Admin'), teamController.deleteTeamMember);

// Global Search
router.get('/search', auth, authorizeRoles('Admin', 'Manager', 'Developer', 'Viewer'), analyticsController.globalSearch);

module.exports = router;
