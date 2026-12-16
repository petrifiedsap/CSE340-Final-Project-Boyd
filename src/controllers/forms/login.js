import { validationResult } from 'express-validator';
import { findUserByEmail, verifyPassword } from '../../models/forms/login.js';
import { Router } from 'express';
import { loginValidation } from '../../middleware/validation/forms.js';
import { requireLogin } from '../../middleware/auth.js';

const router = Router();

/**
 * Display the login form.
 */
const showLoginForm = (req, res) => {
    res.render('forms/login/form', {
        title: 'User Login'   
    });
};

/**
 * Process login form submission.
 */
const processLogin = async (req, res) => {
    // Check for validation errors
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        errors.array().forEach(error => {
            req.flash('error, error.msg');
        });
        res.redirect('/login');
        return;
    }

    const { email, password } = req.body;
    try {
        const user = await findUserByEmail(email);
        if (!user) {
            req.flash('error', 'Invalid email or password');
            res.redirect('/login');
            return;
        }

        const correct = await verifyPassword(password, user.password);
        if (!correct) {
            req.flash('error', 'Invalid Email or Password');
            res.redirect('/login');
            return;
        }

        // SECURITY: Remove password from user object before storing in session
        delete user.password;

        req.session.user = user;

        const redirectTo = req.session.redirectAfterLogin || '/dashboard';
        delete req.session.redirectAfterLogin;

        req.flash('success', `Welcome ${user.name}!`);
        res.redirect(redirectTo);
    } catch (error) {
        // Model functions do not catch errors, so handle them here
        console.error('Error logging in', error);
        req.flash('error', 'nope.');
        res.redirect('/login');
    }
};

/**
 * Handle user logout.
 * 
 * NOTE: connect.sid is the default session cookie name since we did not
 * specify a custom name when creating the session in server.js.
 */
const processLogout = (req, res) => {
    // First, check if there is a session object on the request
    if (!req.session) {
        // If no session exists, there's nothing to destroy,
        // so we just redirect the user back to the home page
        return res.redirect('/');
    }

    // Call destroy() to remove this session from the store (PostgreSQL in our case)
    req.session.destroy((err) => {
        if (err) {
            // If something goes wrong while removing the session from the database:
            console.error('Error destroying session:', err);

            /**
             * Clear the session cookie from the browser anyway, so the client
             * does not keep sending an invalid session ID.
             */
            res.clearCookie('connect.sid');

            /** 
             * Normally we would respond with a 500 error since logout did not fully succeed.
             * Example: return res.status(500).send('Error logging out');
             * 
             * Since this is a practice site, we will redirect to the home page anyway.
             */
            return res.redirect('/');
        }

        // If session destruction succeeded, clear the session cookie from the browser
        res.clearCookie('connect.sid');

        // Redirect the user to the home page
        res.redirect('/');
    });
};

// Routes
router.get('/', showLoginForm);
router.post('/', loginValidation, processLogin);

// Export router as default, and specific functions for root-level routes
export default router;
export { processLogout };