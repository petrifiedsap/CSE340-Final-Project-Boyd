// used AI for help with this file
import { Router } from 'express';
import { getCartProducts } from '../../models/cart/cart.js';
import { contactValidation } from '../../middleware/validation/forms.js';
import { validationResult } from 'express-validator';

const router = Router();

// GET /cart - Display the shopping cart
const showCart = async (req, res) => {
    const { cartItems, grandTotal } = await getCart(req);

    res.render('cart/index', {
        title: 'Your Shopping Cart',
        cartItems,
        grandTotal
    });
};

// POST /cart/add - Add an item to the session cart
const addToCart = (req, res) => {
 const errors = validationResult(req);

    if (!errors.isEmpty()) {
        errors.array().forEach(error => {
            req.flash('error', error.msg);
        });
        res.redirect('/product');
        return;
    }

    const productId = parseInt(req.body.productId, 10);
    const quantity = Math.max(1, parseInt(req.body.quantity, 10) || 1);

    if (!req.session.cart) {
        req.session.cart = [];
    }

    // Check if the exact same product + installation option is already in the cart
    const existingItem = req.session.cart.find(
        item => item.productId === productId
    );

    if (existingItem) {
        existingItem.quantity += quantity;
    } else {
        req.session.cart.push({ productId, quantity });
    }

    if (!req.session.user) {
        req.session.redirectAfterLogin = '/cart';
        req.flash('success', 'Item added to your cart. Please log in to view cart and checkout.');
        return res.redirect('/login');
    }
    req.flash('success', 'Item added to your cart.');
    return res.redirect('/cart');
};

// POST /cart/remove - Remove a specific line item
const removeFromCart = (req, res) => {
const errors = validationResult(req);

    if (!errors.isEmpty()) {
        errors.array().forEach(error => {
            req.flash('error', error.msg);
        });
        res.redirect('/cart');
        return;
    }

    const productId = parseInt(req.body.productId, 10);

    if (req.session.cart) {
        req.session.cart = req.session.cart.filter(
            item => !(item.productId === productId)
        );
    }

    req.flash('success', 'Item removed from your cart.');
    res.redirect('/cart');
};

// makes the cart, returns cartItems and grandTotal
const getCart = async (req) => {
    const sessionCart = req.session.cart || [];

    // Extract unique product IDs from the session cart
    const productIds = [...new Set(sessionCart.map(item => item.productId))];
    let products = [];

    products = await getCartProducts(productIds);
   
    let grandTotal = 0;
    // Combine session quantities/options with fresh database prices
    const cartItems = sessionCart.map(item => {
        const product = products.find(p => p.id === item.productId);
        if (!product) return null;

        const unitPrice = product.price;
        const lineTotal = unitPrice * item.quantity;
        grandTotal += lineTotal;

        return {
            productId: product.id,
            name: product.name,
            slug: product.slug,
            color: product.color,
            unitPrice: Number(product.price),
            quantity: item.quantity,
            lineTotal
        };
    }).filter(Boolean); // Removes any item if the product was deleted from DB
    
    return { cartItems, grandTotal };
};


export { showCart, addToCart, removeFromCart, getCart };
