import { showCart, addToCart, removeFromCart, getCart } from '../cart/cart.js';
import { body, validationResult } from 'express-validator';
import { Router } from 'express';
import { createOrder, getOrdersByUser, getOrderById, addStatusHistory, getOrderItems, getOrderHistory, updateOrderAddress, deleteOrder } from '../../models/orders/orders.js'; 

const processCheckout = async (req, res) => { 
    const errors = validationResult(req); 
    if (!errors.isEmpty()) { 
        errors.array().forEach(error => req.flash('error', error.msg)); 
        return res.redirect('/checkout'); 
    } 

    const { cartItems, grandTotal } = await getCart(req); 
    if (cartItems.length === 0) { 
        req.flash('error', 'Your cart is empty.'); 
        return res.redirect('/cart'); 
    } 
  
    const orderId = await createOrder(req.session.user.id, req.body.deliveryAddress, cartItems); 
    req.session.cart = []; 
    req.flash('success', 'Thank you! Your order was submitted.'); 
    res.redirect(`/orders/${orderId}`); 
}; 

const showCheckout = async (req, res) => {
    const { cartItems, grandTotal } = await getCart(req);
     
    res.render('orders/checkout', {
        title: 'Checkout',
        cartItems,
        grandTotal
    });
}

const showMyOrders = async (req, res) => {
    const orders = await getOrdersByUser(req.session.user.id);
    const currency = new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD'
    });

    const formattedOrders = orders.map(order => ({
        ...order,
        formattedTotal: currency.format(order.total)
    }));

    res.render('orders/list', {
        title: 'Orders',
        orders: formattedOrders
    });
};

const showOrderDetail = async (req, res) => {
    const orderId = req.params.id;
    const order = await getOrderById(orderId);
    if (!order) {
        req.flash('error', 'Order not found.');
        return res.redirect('/orders');
    } else if (order.userId !== req.session.user.id) {
        req.flash('error', 'You do not have permission to view this order.');
        return res.redirect('/orders');
    }
    const orderItems = await getOrderItems(orderId);
    const currency = new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD'
    });

    const formattedOrderItems = orderItems.map(item => ({
        ...item,
        formattedPrice: currency.format(item.unitPrice)
    }));

    const history = await getOrderHistory(orderId);

    res.render('orders/detail', {
        title: 'Order Details',
        order,
        formattedOrderItems,
        history
    });
};

const processEditOrder = async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        errors.array().forEach(error => req.flash('error', error.msg));
        return res.redirect(`/orders/${req.params.id}`);
    } else {
        const orderId = req.params.id;
        const { deliveryAddress } = req.body;
        const update = await updateOrderAddress(orderId, req.session.user.id, deliveryAddress);
        if (!update) {
             req.flash('error', 'Problem updating order address');
            return res.redirect(`/orders/${orderId}`);
        }
        req.flash('success', 'Order updated successfully.');
        res.redirect(`/orders/${orderId}`);
    };

    
};

const processDeleteOrder = async (req, res) => {
    const orderId = req.params.id;
    const deleteOrderResult = await deleteOrder(orderId, req.session.user.id);
    if (!deleteOrderResult) {
        req.flash('error', 'Problem deleting order');
        return res.redirect(`/orders/${orderId}`);
    }
    req.flash('success', 'Order deleted successfully.');
    res.redirect('/orders');    
    return;
};

export { showCheckout, processCheckout, showMyOrders, showOrderDetail, processEditOrder, processDeleteOrder };