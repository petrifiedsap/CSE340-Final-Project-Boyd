import db from '../db.js'; 

// Adds a row to order_status_history 
const addStatusHistory = async (orderId, statusName, changedBy, note = null) => { 
    const query = `
        INSERT INTO order_status_history (order_id, status_id, changed_by, note)
        VALUES ($1, (SELECT id FROM order_status WHERE status_name = $2), $3, $4) 
        RETURNING order_id, status_id, changed_by, note
    `;
    const result = await db.query(query, [orderId, statusName, changedBy, note]);
    return result.rows[0];
}; 

// Saves a new order and its items. Returns the new order id. 
const createOrder = async (userId, deliveryAddress, cartItems) => { 
    const orderResult = await db.query( 
        `INSERT INTO orders (user_id, status_id, delivery_address) 
         VALUES ($1, (SELECT id FROM order_status WHERE status_name = 'Submitted'), $2) 
         RETURNING id`, 
        [userId, deliveryAddress] 
    ); 
    const orderId = orderResult.rows[0].id; 

    for (const item of cartItems) { 
        await db.query( 
            `INSERT INTO order_product (order_id, product_id, quantity, unit_price) 
             VALUES ($1, $2, $3, $4)`, 
            [orderId, item.productId, item.quantity, item.unitPrice] 
        ); 
    } 

    await addStatusHistory(orderId, 'Submitted', userId, 'Order placed'); 
    return orderId; 
}; 

// All orders for one user, newest first, with their total 

const getOrdersByUser = async (userId) => { 

    const result = await db.query( 
        `SELECT o.id, o.created_at, s.status_name AS "statusName", 
            COALESCE(SUM(op.quantity * op.unit_price), 0) AS total 
         FROM orders o 
         JOIN order_status s ON o.status_id = s.id 
         LEFT JOIN order_product op ON op.order_id = o.id 
         WHERE o.user_id = $1 
         GROUP BY o.id, s.status_name 
         ORDER BY o.created_at DESC`, 
        [userId] 
    ); 
    return result.rows.map(order => ({
        ...order,
        total: Number(order.total)
    })); 
}; 

const getOrderById = async (orderId) => { 

    const result = await db.query( 
        `SELECT 
        o.id AS "orderId",
        o.user_id AS "userId",
        o.status_id AS "status",
        o.delivery_address AS "deliveryAddress",
        o.created_at,
        s.status_name AS "statusName" 
        FROM orders o 
        JOIN order_status s ON o.status_id = s.id 
        WHERE o.id = $1`, 
        [orderId] 
    ); 
    return result.rows[0] || null; 
}; 

const getOrderItems = async (orderId) => {
    const result = await db.query(
        `SELECT 
        p.name,
        op.unit_price AS "unitPrice",
        op.quantity
        FROM products p
        JOIN order_product op ON p.id = op.product_id
        WHERE op.order_id = $1`,
        [orderId]
    );
    return result.rows;
};

const getOrderHistory = async (orderId) => {
    const result = await db.query(
        `SELECT 
        os.status_name AS "statusName",
        u.name AS "changedByName",
        osh.note,
        osh.updated_at AS "updatedAt"
        FROM order_status_history osh
        JOIN order_status os ON osh.status_id = os.id
        JOIN users u ON osh.changed_by = u.id
        WHERE order_id = $1
        ORDER BY osh.updated_at ASC`,
        [orderId]
    );
    return result.rows;
};

const updateOrderAddress = async (orderId, userId, address) => {
    const query = `
        UPDATE orders 
        SET delivery_address = $1, updated_at = CURRENT_TIMESTAMP
        WHERE id = $2
            AND user_id = $3
            AND status_id = (SELECT id FROM order_status WHERE status_name = 'Submitted')
        RETURNING id
        `;
    const result = await db.query(query, [address, orderId, userId ]);
    return result.rows[0] || null;
};

const employeeUpdateOrderAddress = async (orderId, address) => {
    const query = `
        UPDATE orders 
        SET delivery_address = $1, updated_at = CURRENT_TIMESTAMP
        WHERE id = $2
            AND status_id = (SELECT id FROM order_status WHERE status_name = 'Submitted')
        RETURNING id
        `;
    const result = await db.query(query, [address, orderId ]);
    return result.rows[0] || null;
};

const deleteOrder = async (orderId, userId) => {
    const query = `DELETE FROM orders WHERE id = $1 AND user_id = $2
        AND status_id = (SELECT id FROM order_status WHERE status_name = 'Submitted')`;
    const result = await db.query(query, [orderId, userId]);
    return result.rowCount > 0;
}

const updateOrderStatus = async (orderId, statusName, changedBy, note) => { 
    const result = await db.query( 
        `UPDATE orders 
         SET status_id = (SELECT id FROM order_statuses WHERE status_name = $1), 
             updated_at = CURRENT_TIMESTAMP 
         WHERE id = $2 
         RETURNING id`, 
        [statusName, orderId] 
    ); 
    if (result.rowCount === 0) return false; 
    await addStatusHistory(orderId, statusName, changedBy, note); 
    return true; 
}; 



const showAllOrders = async () => {
    const result = await db.query(
        `SELECT o.id AS "orderId",  
         o.delivery_address AS "deliveryAddress",
         o.created_at,
         u.name AS "userName",
         s.status_name AS "statusName"
         FROM orders o
         JOIN order_status s ON o.status_id = s.id
         JOIN users u ON o.user_id = u.id
         ORDER BY o.created_at DESC`
    );
    return result.rows;
};

const processStatusChange = async (orderId, statusName, changedBy, note) => {
    const result = await db.query(
        `UPDATE orders
         SET status_id = (SELECT id FROM order_status WHERE status_name = $1),
             updated_at = CURRENT_TIMESTAMP
         WHERE id = $2
         RETURNING id`,
        [statusName, orderId]
    );
    if (result.rowCount === 0) return false;
    await addStatusHistory(orderId, statusName, changedBy, note);
    return true;
};

const showAdminDashboard = async () => {
    const result = await db.query(
        `SELECT s.status_name, COUNT(DISTINCT o.id) AS order_count, 
                COALESCE(SUM(oi.quantity * oi.unit_price), 0) AS "total"
         FROM order_statuses s 
         LEFT JOIN orders o ON o.status_id = s.id 
         LEFT JOIN order_items oi ON oi.order_id = o.id 
         GROUP BY s.id, s.status_name 
         ORDER BY s.sort_order`
    );
    return result.rows;
};

const saveNewProduct = async (name, description, color, price, slug, premium) => {
    const result = await db.query(
        `INSERT INTO products (name, description, color, price, slug, premium)
         VALUES ($1, $2, $3, $4, $5, $6)
         RETURNING id`,
        [name, description, color, price, slug, premium]
    );
    return result.rows[0];
};

const showEditProductForm = async (productId) => {
    const result = await db.query(
        `SELECT * FROM products WHERE id = $1`,
        [productId]
    );
    return result.rows[0];
};

const processDeleteProduct = async (productId) => {
    const result = await db.query(
        `DELETE FROM products WHERE id = $1`,
        [productId]
    );
    return result.rowCount > 0;
};

export { createOrder, getOrdersByUser, getOrderById, addStatusHistory, getOrderItems, getOrderHistory, updateOrderAddress, deleteOrder, updateOrderStatus, showAllOrders, processStatusChange, showAdminDashboard, saveNewProduct, showEditProductForm, processDeleteProduct, employeeUpdateOrderAddress }; 