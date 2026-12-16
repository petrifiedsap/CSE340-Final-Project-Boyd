# CSE340-Final-Project-Boyd
This will be my final project for my CSE340 class.

It will be a mulch sales website for the mulch fundraiser that our scout troop does every spring.

Static pages:
Home page
About our troop page
Benefits of mulch page
Database pages:
Products page (sortable)
Forms:
Contact page
Registration page
Login page
Restricted access:
logged-in user:
Account Dashboard page
View order history
logged-in employee:
View contact responses
View orders page
logged-in admin, all employee plus:
Manage orders 
Manage users 

Database: 
PostresSql
Tables:
products (id, name....)
users (id, name, ...)
contact (id, name, message, ..)
orders (id, user id(FK), status)
order_product (id, order id (fk), product id(FK), quantity)

![Entity Relationship Diagram](public/images/ERD.png)

Roles:
User test email: user2@example.com
User when logged in can view own account information, edit and delete it.  Add to and delete from cart, change order address on orders that are in the submitted status. 
Employee test email: user1@example.com
Employee when loggen in can do all that a user cn for themselves.  In addition can view all orders of any status and update order status.  View contact form submissions.
Admin test email: admin@example.com
Admin when logged in can do all that user can do for themselves, all that Employee can do and then in addition can edit all users including changing roles for all users, add, edit and delete products.   