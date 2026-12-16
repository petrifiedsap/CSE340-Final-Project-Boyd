import { Router } from 'express';
import { validationResult } from 'express-validator';
import { createContactForm, getAllContactForms } from '../../models/forms/contact.js';
import { requireLogin, requireRole } from '../../middleware/auth.js';
import { contactValidation } from '../../middleware/validation/forms.js';

const router = Router();

/**
 * Display the order form page.
 */
const showContactForm = (req, res) => {
    res.render('forms/contact/form', {
        title: 'Contact Us'
    });
};

/**
 * Handle contact form submission with validation.
 * If validation passes, save to database and redirect.
 * If validation fails, log errors and redirect back to form.
 */
const handleContactSubmission = async (req, res) => {
    // Check for validation errors
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        // Log validation errors for developer debugging
        console.error('Validation errors:', errors.array());
        // Redirect back to form without saving
        return res.redirect('/contact');
    }

    // Extract validated data
    const { name, email, subject, message } = req.body;

    try {
        // Save to database
        await createContactForm(name, email, subject, message);
        req.flash('success', 'Message submitted!');
        return res.redirect('/contact');
        // Redirect to responses page on success
    } catch (error) {
        console.error('Error saving contact form:', error);
        res.redirect('/contact');
    }
};

/**
 * Display all contact form submissions.
 */
const showContactResponses = async (req, res) => {
    let contactForms = [];

    try {
        contactForms = await getAllContactForms();
    } catch (error) {
        console.error('Error retrieving contact forms:', error);
    }

    res.render('forms/contact/responses', {
        title: 'Contact Form Submissions',
        contactForms
    });
};

/**
 * GET /contact - Display the contact form
 */
router.get('/', showContactForm);

/**
 * POST /contact - Handle contact form submission with validation
 */
router.post('/', contactValidation, handleContactSubmission);

/**
 * GET /contact/responses - Display all contact form submissions
 */
router.get('/responses', requireLogin, requireRole(2), showContactResponses);

export default router;