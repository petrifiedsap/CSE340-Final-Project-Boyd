import { Router } from 'express'; 
import { requireRole } from '../../middleware/auth.js'; 
import { productValidation, orderStatusValidation } from '../../middleware/validation/forms.js';
import { showAdminDashboard, showAllOrders, processStatusChange, showNewProductForm, processNewProduct, showEditProductForm, processDeleteProduct } from '../../models/orders/orders.js'; 

const router = Router(); 
  
// Everything under /admin needs admin or employee 
router.use(requireRole(3)); 
  
// Product management is admin-only, so it gets an extra check 
router.get('/products/new', requireRole(3), showNewProductForm); 
router.post('/products/new', requireRole(3), productValidation, processNewProduct); 

// admin stuff
router.get('/products/:id/edit', requireRole(3), showEditProductForm); 
router.post('/products/:id/delete', requireRole(3), processDeleteProduct); 
router.get('/', showAdminDashboard); 
router.get('/orders', showAllOrders); 
router.post('/orders/:id/status', orderStatusValidation, processStatusChange); 
  
export default router; 