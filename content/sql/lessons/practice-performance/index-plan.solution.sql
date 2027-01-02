CREATE INDEX idx_items_product ON order_items (product_id);
CREATE INDEX idx_orders_status_date ON orders (status, created_at);
CREATE INDEX idx_products_category ON products (category_id);
