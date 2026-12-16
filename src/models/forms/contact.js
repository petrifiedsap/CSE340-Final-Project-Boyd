import db from '../db.js';

/**
 * Inserts a new contact form submission into the database.
 * 
 * @param {string} subject - The subject of the contact message
 * @param {string} message - The message content
 * @returns {Promise<Object>} The newly created contact form record
 */

// TODO change contact_for DB stuff to Order form
const createContactForm = async (name, email, subject, message) => {
    const query = `
        INSERT INTO contact (name, email, subject, message)
        VALUES ($1, $2, $3, $4)
        RETURNING *
    `;
    const result = await db.query(query, [name, email, subject, message]);
    return result.rows[0];
};

/**
 * Retrieves all contact form submissions, ordered by most recent first.
 * 
 * @returns {Promise<Array>} Array of contact form records
 */
const getAllContactForms = async () => {
    const query = `
        SELECT id, name, email, subject, message, created_at
        FROM contact
        ORDER BY created_at DESC
    `;
    const result = await db.query(query);
    return result.rows;
};

export { createContactForm, getAllContactForms };