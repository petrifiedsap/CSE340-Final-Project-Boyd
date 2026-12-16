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

![Entity Relationship Diagram](public/images/ERD.png)

Roles:
User test email: user2@example.com
User when logged in can view own account information, and edit it.  Add to and delete from cart, change order address on orders that are in the submitted status. 
Employee test email: user1@example.com
Employee when loggen in can do all that a user can for themselves.  In addition can view all orders of any status and update order status.  View contact form submissions.
Admin test email: admin@example.com
Admin when logged in can do all that user can do for themselves, all that Employee can do and then in addition can edit all users including changing roles for all users, add, edit and delete products.   

Setup and Run Locally
1. Install Node.js/npm and PostgreSQL. Use Node 20.6+ because the development script uses Node’s --env-file option.
2. Clone the repository and run npm install.
3. Create a PostgreSQL database, then create a local .env file in the project root. It should define:
 DB_URL=postgresql://<user>:<password>@localhost:5432/<database>
SESSION_SECRET=<a-long-random-secret>
NODE_ENV=development
PORT is optional locally; the app defaults to 3000. 
4. Start the development server with npm run dev, then visit http://localhost:3000.
5. Setup.js runs the SQL files when the server starts, creating and seeding the tables.
6. For deployment, configure DB_URL and SESSION_SECRET in the hosting provider’s environment settings and start the app with npm start. The host supplies PORT.


Didn't get to: edit products - made the view, didn't finish it out
contact form responses - I wanted users to be able to submit a contact form without having to be logged in, but that makes responses difficult.
AddToCart route purposefully does not have requireLogin so that when you are not logged in, you can add something to the cart, get redirected to log in, then go back to your cart and it is there.  If it has the requireLogin, then it doesn't add to cart and that's annoying.
CSS - the nav is a mess.  There are other places that are begging for better styling, but that's a rabbit hole I could not afford to fall down, so I'm hoping that since this is a backend class, you won't hold it against me.

