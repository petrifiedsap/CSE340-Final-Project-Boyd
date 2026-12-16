import { body } from 'express-validator';

/**
 * Validation rules for login form
 */
const loginValidation = [
    body('email')
        .trim()
        .isEmail()
        .withMessage('Please provide a valid email address')
        .normalizeEmail()
        .isLength({ max: 255 })
        .withMessage('Email address is too long'),

    body('password')
        .notEmpty()
        .withMessage('Password is required')
        .isLength({ min: 8, max: 128 })
        .withMessage('Password must be between 8 and 128 characters')
];

/**
 * Validation rules for user registration
 */
const registrationValidation = [
    body('name')
        .trim()
        .isLength({ min: 2, max: 100 })
        .withMessage('Name must be between 2 and 100 characters')
        .matches(/^[a-zA-Z\s'-]+$/)
        .withMessage('Name can only contain letters, spaces, hyphens, and apostrophes'),
    body('email')
        .trim()
        .isEmail()
        .normalizeEmail()
        .withMessage('Must be a valid email address')
        .isLength({ max: 255 })
        .withMessage('Email address is too long'),
    body('emailConfirm')
        .trim()
        .custom((value, { req }) => value === req.body.email)
        .withMessage('Email addresses must match'),
    body('password')
        .isLength({ min: 8, max: 128 })
        .withMessage('Password must be between 8 and 128 characters')
        .matches(/[0-9]/)
        .withMessage('Password must contain at least one number')
        .matches(/[a-z]/)
        .withMessage('Password must contain at least one lowercase letter')
        .matches(/[A-Z]/)
        .withMessage('Password must contain at least one uppercase letter')
        .matches(/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/)
        .withMessage('Password must contain at least one special character'),
    body('passwordConfirm')
        .custom((value, { req }) => value === req.body.password)
        .withMessage('Passwords must match')
];


/**
 * Validation rules for editing user accounts
 */
const editValidation = [
    body('name')
        .trim()
        .isLength({ min: 2, max: 100 })
        .withMessage('Name must be between 2 and 100 characters')
        .matches(/^[a-zA-Z\s'-]+$/)
        .withMessage('Name can only contain letters, spaces, hyphens, and apostrophes'),
    body('email')
        .trim()
        .isEmail()
        .normalizeEmail()
        .withMessage('Must be a valid email address')
        .isLength({ max: 255 })
        .withMessage('Email address is too long')
];

const roleValidation = [
    body('role')
        .isIn(['1', '2', '3'])
        .withMessage('Invalid role selected')
];

const contactValidation = [
    body('name')
        .trim()
        .isLength({ min: 2, max: 100 })
        .withMessage('Name must be between 2 and 100 characters')
        .matches(/^[a-zA-Z\s'-]+$/)
        .withMessage('Name can only contain letters, spaces, hyphens, and apostrophes'),
    body('email')
        .trim()
        .isEmail()
        .normalizeEmail()
        .withMessage('Must be a valid email address')
        .isLength({ max: 255 })
        .withMessage('Email address is too long'),
    body('subject')
        .trim()
        .isLength({ min: 2, max: 255 })
        .withMessage('Subject must be between 2 and 255 characters')
        .matches(/^[a-zA-Z0-9\s\-.,!?]+$/)
        .withMessage('Subject contains invalid characters'),
    body('message')
        .trim()
        .isLength({ min: 10, max: 2000 })
        .withMessage('Message must be between 10 and 2000 characters')
        .custom((value) => {
            // Check for spam patterns (excessive repetition)
            const words = value.split(/\s+/);
            const uniqueWords = new Set(words);
            if (words.length > 20 && uniqueWords.size / words.length < 0.3) {
                throw new Error('Message appears to be spam');
            }
            return true;
        })
];

const checkoutValidation = [ 
    body('deliveryAddress') 
        .trim() 
        .isLength({ min: 5, max: 255 }) 
        .withMessage('Please enter a delivery address (5 to 255 characters)') 
]; 

const productValidation = [ 
    body('name').trim().isLength({ min: 2, max: 25 }) 
        .withMessage('Name must be 2 to 25 characters'), 
    body('description').trim().isLength({ min: 10, max: 1000 }) 
        .withMessage('Description must be between 10 and 1000 characters'), 
    body('color').trim().isLength({ min: 2, max: 25 }) 
        .withMessage('Color must be 2 to 25 characters'), 
    body('price').isInt({ min: 1 }).withMessage('Price must be a whole number above 0').toInt(), 
    body('slug').trim().matches(/^[a-z0-9_-]{2,20}$/) 
        .withMessage('Slug must be 2 to 20 lowercase letters, numbers, _ or -'), 
    body('premium').toBoolean() 
]; 

const orderStatusValidation = [ 
    body('status').isIn(['Submitted', 'Confirmed', 'Delivered', 'Spread', 'Cancelled']) 
        .withMessage('Please choose a valid status'), 
    body('note').trim().isLength({ max: 500 }).withMessage('Note is too long') 
]; 

const cartAddValidation = [
    body('productId').isInt({ min: 1 }).withMessage('Invalid product ID').toInt(),
    body('quantity').isInt({ min: 1 }).withMessage('Quantity must be at least 1').toInt()
];

const cartDeleteValidation = [
    body('productId').isInt({ min: 1 }).withMessage('Invalid product ID').toInt()
];


export { contactValidation, registrationValidation, loginValidation, editValidation, checkoutValidation, productValidation, orderStatusValidation, roleValidation, cartAddValidation, cartDeleteValidation };