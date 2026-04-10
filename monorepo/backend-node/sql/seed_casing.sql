-- Default casing % rows (adjust to your business rules)
INSERT INTO casing_percent_master (item_name, percent_value, created_at, updated_at) VALUES
  ('DUST', 10.0000, NOW(3), NOW(3)),
  ('MIX', 15.0000, NOW(3), NOW(3)),
  ('15MM', 12.0000, NOW(3), NOW(3)),
  ('30MM', 18.0000, NOW(3), NOW(3)),
  ('40MM', 20.0000, NOW(3), NOW(3)),
  ('60MM', 25.0000, NOW(3), NOW(3))
ON DUPLICATE KEY UPDATE percent_value = VALUES(percent_value), updated_at = NOW(3);
