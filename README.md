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
order_products (id, order id (fk), product id(FK), quantity)

![Entity Relationship Diagram](public/images/ERD.png)
