import { Router } from 'express'; 
import { validationResult } from 'express-validator';
import { requireRole } from '../../middleware/auth.js'; 
import { productValidation, orderStatusValidation, checkoutValidation } from '../../middleware/validation/forms.js';
import { showAllOrders, employeeUpdateOrderAddress, getNumbers, processStatusChange, saveNewProduct, deleteProduct } from '../../models/orders/orders.js'; 
import { getSortedProducts } from '../../models/product/product.js';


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
                    req.flash('success', 'Order status updated successfully.');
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

const processAddressChange = async (req, res) => {
     const errors = validationResult(req);

    if (!errors.isEmpty()) {
        errors.array().forEach(error => {
            req.flash('error', error.msg);
        });
        // Log validation errors for developer debugging
        // Redirect back to form without saving
        return res.redirect('/admin/orders');
    }

    const orderId = req.params.id;
 try {
        const addressChange = await employeeUpdateOrderAddress( orderId, req.body.deliveryAddress );
            if (!addressChange) {
            req.flash('error', 'Order failed to update. Please try again.');
            res.redirect('/admin/orders');
            return;
        }
        console.log('Order address updated successfully');
        // Redirect to responses page on success
        res.redirect('/admin/orders');
    } catch (error) {

        console.error('Error updating order address:', error);
        res.redirect('/admin/orders');
    }
};

const showNewProductForm = async (req, res) => {
      res.render('admin/new', {
        title: 'Add New Product'
    });
};


const processNewProduct = async (req, res) => {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        errors.array().forEach(error => {
            req.flash('error', error.msg);
        });
        res.redirect('/admin/products/new');
        return;
    }

    // Extract validated data from request body
    const { name, description, color, price, slug, premium } = req.body;

    try {
        // TODO Check if product already exists in database
        //const exists = await emailExists(email);

        //if (exists) {
          //  req.flash('warning', 'We already have one of you here!');
          //  res.redirect('/admin/products/new');
          //  return;
        //}
        await saveNewProduct(name, description, color, price, slug, premium);
        req.flash('success', 'New product created successfully');
        res.redirect('/admin/products/new');
    } catch (error) {
        req.flash('error', 'Error saving new product, better luck next time');
        res.redirect('/admin/products/new');
        return;
    }
    
};

const showEditProductForm = async (req, res) => {
     res.render('admin/product-edit', {
        title: 'Edit Product'
    });
};

const showAdminDashboard = async (req, res) => {
    try {
        const numbers = await getNumbers();

        res.render('admin/dashboard', {
            title: 'Admin Dashboard',
            numbers
        });
    } catch (error) {
        console.error('Error fetching admin dashboard data:', error);
        req.flash('error', 'Error fetching admin dashboard data');
        res.redirect('/admin');
    }
};

const processDeleteProduct = async (req, res) => {
    const productId = req.params.id;

    try {
        await deleteProduct(productId);
        req.flash('success', 'Product deleted successfully');
        res.redirect('/admin/products');
    } catch (error) {
        console.error('Error deleting product:', error);
        req.flash('error', 'Error deleting product');
        res.redirect('/admin/products');
    }
};

const adminProductListPage = async (req, res) => {
    const sort = req.query.sort || 'name';
    const products = await getSortedProducts(sort);
console.log(sort);
    res.render('admin/product-list', {
        title: 'Product List',
        products,
        currentSort: sort
    });
};

router.get('/orders', requireRole(2), showOrders); 
router.post('/orders/:id/status', requireRole(2), orderStatusValidation, changeStatus);
router.post('/orders/:id/address', requireRole(2), checkoutValidation, processAddressChange);

// Everything under /admin needs admin or employee 
router.use(requireRole(3)); 
  
// Product management is admin-only, so it gets an extra check 
router.get('/products/new', requireRole(3), showNewProductForm); 
router.post('/products/new', requireRole(3), productValidation, processNewProduct); 

// admin stuff

router.get('/products/:id/edit', requireRole(3), showEditProductForm); 
router.post('/products/:id/delete', requireRole(3), processDeleteProduct); 
router.get('/products', requireRole(3), adminProductListPage); 
router.get('/', requireRole(3), showAdminDashboard); 

  
export default router; 