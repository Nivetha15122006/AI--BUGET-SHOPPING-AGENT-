-- Budget Shopping Assistant Database Schema

-- Create database
CREATE DATABASE IF NOT EXISTS budget_shopping_assistant;
USE budget_shopping_assistant;

-- Products table
CREATE TABLE products (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    category ENUM('groceries', 'vegetables', 'fruits', 'electronics', 'electricals', 'home decor', 'clothes', 'accessories', 'supermarket', 'gifts') NOT NULL,
    price DECIMAL(10, 2) NOT NULL,
    rating DECIMAL(2, 1) NOT NULL CHECK (rating >= 1 AND rating <= 5),
    delivery_days INT NOT NULL CHECK (delivery_days > 0),
    brand VARCHAR(100) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Shopping history table
CREATE TABLE shopping_history (
    id INT AUTO_INCREMENT PRIMARY KEY,
    date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    budget_used DECIMAL(10, 2) NOT NULL,
    amount_spent DECIMAL(10, 2) NOT NULL,
    balance_leftover DECIMAL(10, 2) NOT NULL,
    products JSON NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert sample products
INSERT INTO products (name, category, price, rating, delivery_days, brand) VALUES
('Basmati Rice 5kg', 'groceries', 1200.00, 4.6, 2, 'India Gate'),
('Organic Bananas 1kg', 'fruits', 80.00, 4.2, 1, 'Fresh Farm'),
('Samsung Galaxy Buds', 'electronics', 8999.00, 4.4, 3, 'Samsung'),
('LED Bulb 9W', 'electricals', 150.00, 4.1, 2, 'Philips'),
('Cotton T-Shirt', 'clothes', 599.00, 4.3, 4, 'H&M'),
('Wall Clock', 'home decor', 899.00, 4.0, 3, 'Ajanta'),
('Leather Wallet', 'accessories', 1299.00, 4.5, 2, 'Wildcraft'),
('Perfume 100ml', 'gifts', 2500.00, 4.7, 2, 'Fogg'),
('Tomatoes 1kg', 'vegetables', 40.00, 4.0, 1, 'Local Farm'),
('Apples 1kg', 'fruits', 180.00, 4.4, 1, 'Kashmir'),
('Washing Powder 1kg', 'supermarket', 180.00, 4.2, 2, 'Surf Excel'),
('Onions 2kg', 'vegetables', 60.00, 3.9, 1, 'Local Farm'),
('Bluetooth Speaker', 'electronics', 1999.00, 4.3, 3, 'JBL'),
('Table Lamp', 'electricals', 799.00, 4.2, 2, 'Havells'),
('Jeans', 'clothes', 1899.00, 4.4, 4, 'Levi\'s'),
('Wheat Flour 10kg', 'groceries', 450.00, 4.5, 2, 'Aashirvaad'),
('Carrots 1kg', 'vegetables', 50.00, 4.1, 1, 'Fresh Farm'),
('Oranges 1kg', 'fruits', 120.00, 4.3, 1, 'Nagpur'),
('Wireless Mouse', 'electronics', 899.00, 4.2, 2, 'Logitech'),
('Extension Cord', 'electricals', 299.00, 4.0, 2, 'Anchor'),
('Cushion Cover', 'home decor', 399.00, 4.1, 3, 'Urban Ladder'),
('Formal Shirt', 'clothes', 1299.00, 4.4, 4, 'Arrow'),
('Sunglasses', 'accessories', 1599.00, 4.3, 3, 'Ray-Ban'),
('Chocolate Box', 'gifts', 599.00, 4.5, 1, 'Cadbury'),
('Detergent Liquid', 'supermarket', 299.00, 4.3, 2, 'Ariel'),
('Potatoes 2kg', 'vegetables', 80.00, 4.0, 1, 'Local Farm'),
('Grapes 500g', 'fruits', 150.00, 4.4, 1, 'Maharashtra'),
('Headphones', 'electronics', 2499.00, 4.5, 3, 'Sony'),
('Smart Bulb', 'electricals', 799.00, 4.3, 2, 'Wipro'),
('Photo Frame', 'home decor', 299.00, 4.0, 2, 'Nilkamal');

-- Create indexes for better performance
CREATE INDEX idx_products_category ON products(category);
CREATE INDEX idx_products_price ON products(price);
CREATE INDEX idx_products_rating ON products(rating);
CREATE INDEX idx_shopping_history_date ON shopping_history(date);