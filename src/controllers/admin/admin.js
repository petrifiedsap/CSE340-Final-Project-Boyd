import { Router } from 'express'; 
import { validationResult } from 'express-validator';
import { requireRole } from '../../middleware/auth.js'; 
import { productValidation, orderStatusValidation } from '../../middleware/validation/forms.js';
import { showAdminDashboard, showAllOrders, processStatusChange, showNewProductForm, processNewProduct, showEditProductForm, processDeleteProduct } from '../../models/orders/orders.js'; 

const router = Router(); 
  
const changeStatus = async (req, res) => {
    // Check for validation errors
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        errors.array().forEach(error => {
            req.flash('error', error.msg);
        });
        // Log validation errors for developer debugging
        // Redirect back to form without saving
        return res.redirect('/admin/orders');
    }
   

    // Extract validated data
    const { status, note } = req.body;
    const orderId = req.params.id;
    const changedBy = req.session.user.id;

    try {
        // Save to database
        const statusChange = await processStatusChange(orderId, status, changedBy, note);
            if (!statusChange) {
            req.flash('error', 'Order failed to update. Please try again.');
            res.redirect('/admin/orders');
            return;
        }
        console.log('Order status updated successfully');
        // Redirect to responses page on success
        res.redirect('/admin/orders');
    } catch (error) {

        console.error('Error updating order status:', error);
        res.redirect('/admin/orders');
    }
};

const showOrders = async (req, res) => {
    try {
        const orders = await showAllOrders();
        res.render('admin/orders', {
            title: 'All Orders',
            orders
        });
    } catch (error) {
        console.error('Error fetching all orders:', error);
        res.redirect('/admin');
    }
};

router.get('/orders', requireRole(2), showOrders); 
router.post('/orders/:id/status', requireRole(2), orderStatusValidation, changeStatus); 

// Everything under /admin needs admin or employee 
router.use(requireRole(3)); 
  
// Product management is admin-only, so it gets an extra check 
router.get('/products/new', requireRole(3), showNewProductForm); 
router.post('/products/new', requireRole(3), productValidation, processNewProduct); 

// admin stuff
router.get('/products/:id/edit', requireRole(3), showEditProductForm); 
router.post('/products/:id/delete', requireRole(3), processDeleteProduct); 
router.get('/', showAdminDashboard); 

  
export default router; 