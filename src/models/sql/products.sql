
-- This file creates tables and inserts all initial data

-- Create products table
CREATE TABLE IF NOT EXISTS products (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    color VARCHAR(255) NOT NULL,
    premium BOOLEAN NOT NULL DEFAULT FALSE,
    price INTEGER NOT NULL CHECK (price > 0),
    slug VARCHAR(255) UNIQUE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);


-- Insert products
INSERT INTO products (name, description, color, premium, price, slug) VALUES
    ('Hardwood Mulch', 'Lovely brown hardwood mulch ideal for your garden, delivered to your home!', 'Brown', FALSE, 5, 'brown_reg'),
    ('Hardwood Mulch - Spread', 'Lovely brown hardwood mulch ideal for your garden, delivered and spread by our scouts!', 'Brown', FALSE, 7, 'brown_reg_spread'),
    ('Hardwood Mulch', 'Lovely black hardwood mulch ideal for your garden, delivered to your home!', 'Black', FALSE, 5, 'black_reg'),
    ('Hardwood Mulch - Spread', 'Lovely black hardwood mulch ideal for your garden, delivered and spread by our scouts!', 'Black', FALSE, 7, 'black_reg_spread'),
    ('Hardwood Mulch', 'Lovely red hardwood mulch ideal for your garden, delivered to your home!', 'Red', FALSE, 5, 'red_reg'),
    ('Hardwood Mulch - Spread', 'Lovely red hardwood mulch ideal for your garden, delivered and spread by our scouts!', 'Red', FALSE, 7, 'red_reg_spread'),
    ('Premium Hardwood Mulch', 'Premium brown hardwood mulch ideal for your garden, delivered to your home!', 'Brown', TRUE, 7, 'brown_prem'),
    ('Premium Hardwood Mulch - Spread', 'Premium brown hardwood mulch ideal for your garden, delivered and spread by our scouts!', 'Brown', TRUE, 9, 'brown_prem_spread'),
    ('Premium Hardwood Mulch', 'Premium black hardwood mulch ideal for your garden, delivered to your home!', 'Black', TRUE, 7, 'black_prem'),
    ('Premium Hardwood Mulch - Spread', 'Premium black hardwood mulch ideal for your garden, delivered and spread by our scouts!', 'Black', TRUE, 9, 'black_prem_spread'),
    ('Premium Cedar Mulch', 'Premium red cedar mulch ideal for your garden, delivered to your home!', 'Red', TRUE, 7, 'cedar'),
    ('Premium Cedar Mulch - Spread', 'Premium red cedar mulch ideal for your garden, delivered and spread by our scouts!', 'Red', TRUE, 9, 'cedar_spread'),
    ('American Flag', 'American Flag exchange', 'Red, White and Blue, delivered to your home!', FALSE, 10, 'flag'),
    ('American Flag - Installed', 'American Flag exchange', 'Red, White and Blue, delivered and installed on your flag pole by our scouts!', FALSE, 15, 'flag_installed')
    ON CONFLICT (slug) DO NOTHING;


