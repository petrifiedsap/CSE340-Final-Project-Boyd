// used AI for help with this file
import { Router } from 'express';
import { getCartProducts } from '../../models/cart/cart.js';

const router = Router();

// GET /cart - Display the shopping cart
const showCart = async (req, res) => {
    const cartItems = getCartProducts(req.session.cart || [])

    res.render('cart/index', {
        title: 'Your Shopping Cart',
        cartItems,
        grandTotal
    });
};

// POST /cart/add - Add an item to the session cart
const addToCart = (req, res) => {
    const productId = parseInt(req.body.productId, 10);
    console.log(productId);
    const quantity = Math.max(1, parseInt(req.body.quantity, 10) || 1);
console.log(quantity);
    // Whitelist allowed price fields
    const allowedFields = ['price'];
    const priceField = allowedFields.includes(req.body.priceField)
        ? req.body.priceField
        : 'price';

    if (!req.session.cart) {
        req.session.cart = [];
    }

    // Check if the exact same product + installation option is already in the cart
    const existingItem = req.session.cart.find(
        item => item.productId === productId && item.priceField === priceField
    );

    if (existingItem) {
        existingItem.quantity += quantity;
    } else {
        req.session.cart.push({ productId, quantity, priceField });
    }

    req.flash('success', 'Item added to your cart.');
    res.redirect('/cart');
};

// POST /cart/remove - Remove a specific line item
const removeFromCart = (req, res) => {
    const productId = parseInt(req.body.productId, 10);
    const priceField = req.body.priceField;

    if (req.session.cart) {
        req.session.cart = req.session.cart.filter(
            item => !(item.productId === productId && item.priceField === priceField)
        );
    }

    req.flash('success', 'Item removed from your cart.');
    res.redirect('/cart');
};

// makes the cart, returns cartItems and grandTotal
const getCart = async (req, res) => {
    const sessionCart = req.session.cart || [];

    // Extract unique product IDs from the session cart
    const productIds = [...new Set(sessionCart.map(item => item.productId))];
    let products = [];

    try {
        products = await getCartProducts(productIds);
    } catch (error) {
        console.error('Error retrieving cart products:', error);
    }

    let grandTotal = 0;
    // Combine session quantities/options with fresh database prices
    const cartItems = sessionCart.map(item => {
        const product = products.find(p => p.id === item.productId);
        if (!product) return null;

        const unitPrice = product[item.priceField] || product.price;
        const lineTotal = unitPrice * item.quantity;
        grandTotal += lineTotal;

        return {
            productId: product.id,
            name: product.name,
            slug: product.slug,
            color: product.color,
            priceField: item.priceField,
            quantity: item.quantity,
            lineTotal
        };
    }).filter(Boolean); // Removes any item if the product was deleted from DB
    
    return { cartItems, grandTotal };
};


export { showCart, addToCart, removeFromCart, getCart };
