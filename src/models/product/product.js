import db from '../db.js';

/**
 * Core function to get a single product item by ID or slug.
 * This pattern (one function with a type parameter) reduces duplicate code.
 * 
 * @param {string|number} identifier - Product ID or slug
 * @param {string} identifierType - 'id' or 'slug' (default: 'id')
 * @returns {Promise<Object>} product object with product info, or empty object if not found
 */
const getProducts = async (identifier, identifierType = 'id') => {
    // Build WHERE clause dynamically - search by slug or id
    const whereClause = identifierType === 'slug' ? 'p.slug = $1' : 'p.id = $1';
    
    const query = `
        SELECT p.id, p.name, p.description, p.color, p.premium, 
        p.price, p.slug
        FROM products p
        WHERE ${whereClause}
    `;
    
    const result = await db.query(query, [identifier]);
    
    // Return empty object if faculty member not found
    if (result.rows.length === 0) return {};
    
    const product = result.rows[0];
    return {
        id: product.id,
        name: product.name,
        description: product.description,
        color: product.color,
        premium: product.premium,
        price: product.price,
        slug: product.slug
    };
};

/**
 * Get all product items with optional sorting.
 * 
 * @param {string} sortBy - Sort option: 'department' (default), 'name', 'title'
 * @returns {Promise<Array>} Array of faculty objects sorted by the specified field
 */
const getSortedProducts = async (sortBy = 'color') => {
    /**
     * Build ORDER BY clause - notice we sort by last_name, then first_name for names.
     * This is the standard way to alphabetize people's names.
     */
    const orderByClause = sortBy === 'name' ? 'p.name, p.color' :
                          sortBy === 'title' ? 'p.id, p.name' :
                          'p.name, p.price';
    
    const query = `
        SELECT p.id, p.name, p.description, p.color, p.premium, 
               p.price, p.slug
        FROM products p
        ORDER BY ${orderByClause}
    `;
    
    const result = await db.query(query);
    
    // Transform each row from database format to JavaScript format
    return result.rows.map(product => ({
        id: product.id,
        name: product.name,
        description: product.description,
        color: product.color,
        premium: product.premium,
        price: product.price,
        slug: product.slug
    }));
};

/**
 * Get all product items by sort.
 * 
 * @param {number} departmentId - The ID of the department
 * @param {string} sortBy - Sort option: 'name' (default), 'department', 'title'
 * @returns {Promise<Array>} Array of faculty objects in the specified department
 */
const getProductsByPrice = async (productId, sortBy = 'price') => {
    const orderByClause = sortBy === 'price' ? 'p.price' :
                          sortBy === 'title' ? 'p.id, p.name' :
                          'p.name, p.price';
    
    // WHERE clause filters to only products specified
    const query = `
         SELECT p.id, p.name, p.description, p.color, p.premium, 
               p.price, p.slug
        FROM products p
        ORDER BY ${orderByClause}
    `;
    
    const result = await db.query(query, [productId]);
    
    return result.rows.map(product => ({
        id: product.id,
        name: product.name,
        description: product.description,
        color: product.color,
        premium: product.premium,
        price: product.price,
        slug: product.slug
    }));
};


const createProduct = async ({ name, description, color, premium, basePrice, priceInstalled, slug }) => { 
    const result = await db.query( 
        `INSERT INTO products (name, description, color, premium, base_price, price_installed, slug) 
         VALUES ($1, $2, $3, $4, $5, $6, $7) 
         RETURNING id, slug`, 
        [name, description, color, premium, basePrice, priceInstalled, slug] 
    ); 
    return result.rows[0]; 
}; 

const updateProduct = async (id, { name, description, color, premium, basePrice, priceInstalled, slug }) => { 
    const result = await db.query( 
        `UPDATE products
         SET name = $1, description = $2, color = $3, premium = $4, base_price = $5, price_installed = $6, slug = $7 
         WHERE id = $8 
         RETURNING id, slug`, 
        [name, description, color, premium, basePrice, priceInstalled, slug, id] 
    ); 
    return result.rows[0]; 
};

const deleteProduct = async (id) => {
    const result = await db.query(
        `DELETE FROM products WHERE id = $1 RETURNING id`,  
        [id]
    );
    return result.rows[0];
};

const getProductById = (productId) => getProducts(productId, 'id');
const getProductBySlug = (productSlug) => getProducts(productSlug, 'slug');

export { getProductById, getProductBySlug, getSortedProducts, getProductsByPrice, createProduct, updateProduct, deleteProduct };