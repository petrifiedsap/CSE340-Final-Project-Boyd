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

    const { cartItems } = await getCart(req.session.cart || []); 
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
    const cart = await getCart()
     
    res.render('orders/checkout', {
        title: 'Checkout'
});
}

const showMyOrders = async (req, res) => {
    const orders = await getOrdersByUser(req.session.user.id);
    res.render('orders/list', {
        title: 'Orders'
    });
};

const showOrderDetail = async (req, res) => {
    res.render('orders/detail', {
        title: 'Order Details'
    });
};

const processEditOrder = async (req, res) => {
    return;
};

const processDeleteOrder = async (req, res) => {
    return;
};

export { showCheckout, processCheckout, showMyOrders, showOrderDetail, processEditOrder, processDeleteOrder };