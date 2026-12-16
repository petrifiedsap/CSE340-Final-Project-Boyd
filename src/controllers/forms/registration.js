import { Router } from 'express';
import { validationResult } from 'express-validator';
import bcrypt from 'bcrypt';
import { emailExists, saveUser, getAllUsers, getUserById, updateUser, updateUserRole, deleteUser, stopUserSession } from '../../models/forms/registration.js';
import { requireLogin, requireRole } from '../../middleware/auth.js';
import { registrationValidation, editValidation, roleValidation } from '../../middleware/validation/forms.js';

const router = Router();

/**
 * Display the registration form page.
 */
const showRegistrationForm = (req, res) => {
    res.render ('forms/registration/form', {
        title: 'User Registration'
    });
};

/**
 * Handle user registration with validation and password hashing.
 */
const processRegistration = async (req, res) => {
    // Check for validation errors
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        errors.array().forEach(error => {
            req.flash('error', error.msg);
        });
        res.redirect('/register');
        return;
    }

    // Extract validated data from request body
    const { name, email, password } = req.body;

    try {
        // Check if email already exists in database
        const exists = await emailExists(email);
        // TODO: Call emailExists(email) and store the result in a variable

        if (exists) {
            req.flash('warning', 'We already have one of you here!');
            res.redirect('/register');
            return;
        }

        // Hash the password before saving to database
        const hashedPassword = await bcrypt.hash(password, 10);
        // Save user to database with hashed password
        await saveUser(name, email, hashedPassword);
        // Log success message to console
        req.flash('success', 'Registration form submitted successfully');
        // redirect to show success
        res.redirect('/login');
        // NOTE: Later when we add authentication, we'll change this to require login first
    } catch (error) {
        //Log error to console
        console.error('Error saving registration form:', error);
        req.flash('error', 'Error saving user registration, better luck next time');
        res.redirect('/contact');
        return;
    }
};   

/**
 * Display all registered users.
 */
const showAllUsers = async (req, res) => {
    let users = [];

    try {
        users = await getAllUsers();
    } catch (error) {
        console.error('Error retrieving users:', error);
    }

    res.render('forms/registration/list', {
        title: 'Registered Users',
        users,
        user: req.session && req.session.user ? req.session.user : null
    });
};



/**
 * Display the edit account form
 * Users can edit their own account, admins can edit any account
 */
const showEditAccountForm = async (req, res) => {
    const targetUserId = parseInt(req.params.id);
    const currentUser = req.session.user;

    const targetUser = await getUserById(targetUserId);

    if (!targetUser) {
        req.flash('error', 'User not found.');
        return res.redirect('/register/list');
    }

    // Check permissions: users can edit themselves, admins can edit anyone
    const canEdit = currentUser.id === targetUserId || currentUser.roleId === 3;

    if (!canEdit) {
        req.flash('error', 'You do not have permission to edit this account.');
        return res.redirect('/register/list');
    }

    res.render('forms/registration/edit', {
        title: 'Edit Account',
        user: targetUser
    });
};

/**
 * Process account edit form submission
 */
const processEditAccount = async (req, res) => {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        errors.array().forEach(error => {
            req.flash('error', error.msg);
        });
        return res.redirect(`/register/${req.params.id}/edit`);
    }

    const targetUserId = parseInt(req.params.id);
    const currentUser = req.session.user;
    const { name, email } = req.body;

    try {
        const targetUser = await getUserById(targetUserId);

        if (!targetUser) {
            req.flash('error', 'User not found.');
            return res.redirect('/dashboard');
        }

        // Check permissions
        const isAdmin = res.locals.userRoleId >= 3; 
        const canEdit = currentUser.id === targetUserId || isAdmin;

        if (!canEdit) {
            req.flash('error', 'You do not have permission to edit this account.');
            return res.redirect('/dashboard');
        }

        // Check if new email already exists (and belongs to different user)
        const emailTaken = await emailExists(email);
        if (emailTaken && targetUser.email !== email) {
            req.flash('error', 'An account with this email already exists.');
            return res.redirect(`/register/${targetUserId}/edit`);
        }
        
        // Update the user
        const updatedUser = await updateUser(targetUserId, name, email);
        if (!updatedUser) {
            req.flash('error', 'Unable to update account.');
            return res.redirect(`/register/${targetUserId}/edit`);
        }

        // If user edited their own account, update session
        if (currentUser.id === targetUserId) {
            req.session.user.name = updatedUser.name;
            req.session.user.email = updatedUser.email;
        }

        req.flash('success', 'Account updated successfully.');
        return res.redirect('/dashboard');
    } catch (error) {
        console.error('Error updating account:', error);
        req.flash('error', 'An error occurred while updating the account.');
        res.redirect(`/register/${targetUserId}/edit`);
    }
};

const processRoleChange = async (req, res, next) => {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        errors.array().forEach(error => {
            req.flash('error', error.msg);
        });
        return res.redirect('/register/list');
    }
    const targetUserId = parseInt(req.params.id);
    const { role } = req.body;
    const currentUser = req.session.user;
    if (currentUser.roleId !== 3) {
        req.flash('error', 'You do not have permission to change roles.');
        return res.redirect('/register/list');
    }
    const changed = await updateUserRole(targetUserId, role);
        if (changed) {
            if (String(currentUser.id) === String(targetUserId)) {
                req.session.user.roleId = changed.role_id;
                return req.session.save((err) => {
                    if (err) return next(err);
                    return res.redirect ('/register/list');
                });
            } else {
                const stoppedSession = await stopUserSession(targetUserId);
                if (!stoppedSession) {
                    console.error('Failed to stop session for user ID:', targetUserId);
                    req.flash('error', 'Failed to stop user session.');
                    return res.redirect ('/register/list');

                }
                req.flash('success', 'User role updated successfully.');
            }
        } else {
            req.flash('error', 'User not found or role update failed.');
        }
    return res.redirect('/register/list');

};

/**
 * Process account deletion
 * Only admins can delete accounts, and they cannot delete themselves
 */
const processDeleteAccount = async (req, res) => {
    const targetUserId = parseInt(req.params.id);
    const currentUser = req.session.user;

    // Only admins can delete accounts
    if (currentUser.roleId !== 3) {
        req.flash('error', 'You do not have permission to delete accounts.');
        return res.redirect('/register/list');
    }

    // Prevent admins from deleting their own account
    if (currentUser.id === targetUserId) {
        req.flash('error', 'You cannot delete your own account.');
        return res.redirect('/register/list');
    }

    try {
        const deleted = await deleteUser(targetUserId);

        if (deleted) {
            req.flash('success', 'User account deleted successfully.');
        } else {
            req.flash('error', 'User not found or already deleted.');
        }
    } catch (error) {
        console.error('Error deleting user:', error);
        req.flash('error', 'An error occurred while deleting the account.');
    }

    res.redirect('/register/list');
};

/**
 * GET /register - Display the registration form
 */
router.get('/', showRegistrationForm);

/**
 * POST /register - Handle registration form submission with validation
 */
router.post('/', registrationValidation, processRegistration);

/**
 * GET /register/list - Display all registered users
 */
router.get('/list', requireLogin, requireRole(3), showAllUsers);

/**
 * GET /register/:id/edit - Display edit account form
 */
router.get('/:id/edit', requireLogin, showEditAccountForm);

/**
 * POST /register/:id/edit - Process account edit
 */
router.post('/:id/edit', requireLogin, editValidation, processEditAccount);
router.post('/:id/role', requireLogin, requireRole(3), roleValidation, processRoleChange);
/**
 * POST /register/:id/delete - Delete user account
 */
router.post('/:id/delete', requireLogin, requireRole(3), processDeleteAccount);

export default router;