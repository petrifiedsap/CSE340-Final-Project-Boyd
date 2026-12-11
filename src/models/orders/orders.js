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
             VALUES ($1, $2, $3, $4, $5)`, 
            [orderId, item.productId, item.quantity, item.priceField] 
        ); 
    } 

    await addStatusHistory(orderId, 'Submitted', userId, 'Order placed'); 
    return orderId; 
}; 

// All orders for one user, newest first, with their total 

const getOrdersByUser = async (userId) => { 

    const result = await db.query( 

        `SELECT o.id, o.created_at, s.status_name AS "statusName", 

                COALESCE(SUM(oi.quantity * oi.unit_price), 0) AS total 

         FROM orders o 

         JOIN order_statuses s ON o.status_id = s.id 

         LEFT JOIN order_items oi ON oi.order_id = o.id 

         WHERE o.user_id = $1 

         GROUP BY o.id, s.status_name 

         ORDER BY o.created_at DESC`, 

        [userId] 

    ); 

    return result.rows; 

}; 

  

export { createOrder, getOrdersByUser, addStatusHistory }; 