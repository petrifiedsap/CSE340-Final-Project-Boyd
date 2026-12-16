// import statements from controllers and middleware
import { homePage, aboutPage, aboutMulch } from './index.js';
import { showDashboard } from './dashboard.js';
import { productListPage, productDetailPage } from './product/product.js';
import contactRoutes from './forms/contact.js';
import registrationRoutes from './forms/registration.js';
import loginRoutes from './forms/login.js';
import adminRoutes from './admin/admin.js';
import { processLogout } from './forms/login.js';
import { requireLogin, requireRole } from '../middleware/auth.js';
import { showCart, addToCart, removeFromCart, getCart } from './cart/cart.js';
import { showCheckout, processCheckout, showMyOrders, showOrderDetail, processEditOrder, processDeleteOrder } from './orders/orders.js';
import { Router } from 'express';
import { checkoutValidation, cartAddValidation, cartDeleteValidation } from '../middleware/validation/forms.js';

// Create a new router instance
const router = Router();

// Router middleware
// Add page-specific styles to all routes
router.use('/product', (req, res, next) => {
    res.addStyle('<link rel="stylesheet" href="/css/product.css">');
    next();
});

router.use('/register', (req, res, next) => {
    res.addStyle('<link rel="stylesheet" href="/css/registration.css">');
    next();
});

router.use('/contact', (req, res, next) => {
    res.addStyle('<link rel="stylesheet" href="/css/contact.css">');
    next();
});

router.use('/login', (req, res, next) => {
    res.addStyle('<link rel="stylesheet" href="/css/login.css">');
    next();
});

// Route definitions
// Home and basic pages
router.get('/', homePage);
router.get('/about_us', aboutPage);
router.get('/about_mulch', aboutMulch);

// Authentication-related routes at root level
router.get('/logout', processLogout);
router.get('/dashboard', requireLogin, showDashboard);

// Mulch info routes
router.get('/product', productListPage);
router.get('/product/:productSlug', productDetailPage);

//cart routes
router.get('/cart', requireLogin, showCart);
router.post('/cart/add', cartAddValidation, addToCart);
router.post('/cart/remove', requireLogin, cartDeleteValidation, removeFromCart);

// order routes 
router.get('/checkout', requireLogin, showCheckout); 
router.post('/checkout', requireLogin, checkoutValidation, processCheckout);
router.get('/orders', requireLogin, showMyOrders);
router.get('/orders/:id', requireLogin, showOrderDetail);
router.post('/orders/:id/edit', requireLogin, checkoutValidation, processEditOrder);
router.post('/orders/:id/delete', requireLogin, processDeleteOrder);

// Contact form routes
router.use('/contact', contactRoutes);

// Registration routes
router.use('/register', registrationRoutes);

// Login routes (form and submission)
router.use('/login', loginRoutes);

// admin routes
router.use('/admin', adminRoutes);

export default router;