INSERT INTO products (name, price, category)
SELECT catalog.name, catalog.price, catalog.category::product_category
FROM (VALUES
  (1, 'Espresso doble', 40.00, 'drinks'),
  (2, 'Mocha', 62.00, 'drinks'),
  (3, 'Matcha latte', 60.00, 'drinks'),
  (4, 'Frappé de caramelo', 68.00, 'drinks'),
  (5, 'Jugo de naranja', 35.00, 'drinks'),
  (6, 'Smoothie de fresa', 55.00, 'drinks'),
  (7, 'Muffin de arándano', 40.00, 'food'),
  (8, 'Galleta de chispas', 25.00, 'food'),
  (9, 'Dona glaseada', 28.00, 'food'),
  (10, 'Torta de chilaquiles', 70.00, 'food')
) AS catalog (menu_position, name, price, category)
ORDER BY catalog.menu_position
ON CONFLICT (name) DO NOTHING;
