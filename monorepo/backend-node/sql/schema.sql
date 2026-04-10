-- Minetrack — MySQL 8 schema (utf8mb4 for Hindi / Unicode)
-- Apply to a database created with: CREATE DATABASE minetrack CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- ---------------------------------------------------------------------------
-- Core
-- ---------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS sites (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  type ENUM('mines', 'crusher', 'kechar') NOT NULL,
  address TEXT NULL,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS users (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('super_admin', 'admin', 'manager', 'user') NOT NULL,
  site_id BIGINT UNSIGNED NULL,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  UNIQUE KEY uq_users_email (email),
  KEY idx_users_site (site_id),
  CONSTRAINT fk_users_site FOREIGN KEY (site_id) REFERENCES sites (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS user_site_access (
  user_id BIGINT UNSIGNED NOT NULL,
  site_id BIGINT UNSIGNED NOT NULL,
  PRIMARY KEY (user_id, site_id),
  KEY idx_usa_site (site_id),
  CONSTRAINT fk_usa_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
  CONSTRAINT fk_usa_site FOREIGN KEY (site_id) REFERENCES sites (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------------
-- Masters
-- ---------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS staff_master (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  site_id BIGINT UNSIGNED NOT NULL,
  name VARCHAR(255) NOT NULL,
  father_name VARCHAR(255) NULL,
  aadhar_number VARCHAR(32) NULL,
  address TEXT NULL,
  license_number VARCHAR(128) NULL,
  license_validity DATE NULL,
  license_scan_url VARCHAR(512) NULL,
  aadhar_scan_url VARCHAR(512) NULL,
  role VARCHAR(64) NOT NULL DEFAULT 'driver',
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  KEY idx_staff_site (site_id),
  CONSTRAINT fk_staff_site FOREIGN KEY (site_id) REFERENCES sites (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS machine_truck_master (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  site_id BIGINT UNSIGNED NOT NULL,
  name VARCHAR(255) NOT NULL,
  opening_reading DECIMAL(14, 2) NULL,
  opening_diesel DECIMAL(14, 2) NULL,
  insurance_details TEXT NULL,
  insurance_scan_url VARCHAR(512) NULL,
  tax_details TEXT NULL,
  tax_scan_url VARCHAR(512) NULL,
  pollution_details TEXT NULL,
  pollution_scan_url VARCHAR(512) NULL,
  fitness_details TEXT NULL,
  fitness_scan_url VARCHAR(512) NULL,
  permit_details TEXT NULL,
  permit_scan_url VARCHAR(512) NULL,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  KEY idx_machine_site (site_id),
  CONSTRAINT fk_machine_site FOREIGN KEY (site_id) REFERENCES sites (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS item_master (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(64) NOT NULL,
  opening_stock DECIMAL(14, 3) NOT NULL DEFAULT 0,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  UNIQUE KEY uq_item_name (name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS tyre_master (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  number VARCHAR(64) NOT NULL,
  purchase_date DATE NULL,
  vehicle_id BIGINT UNSIGNED NOT NULL,
  company_name VARCHAR(255) NULL,
  reading DECIMAL(14, 2) NULL,
  shop_name VARCHAR(255) NULL,
  status ENUM('running', 'rejected') NOT NULL DEFAULT 'running',
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  KEY idx_tyre_vehicle (vehicle_id),
  CONSTRAINT fk_tyre_vehicle FOREIGN KEY (vehicle_id) REFERENCES machine_truck_master (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS casing_percent_master (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  item_name VARCHAR(32) NOT NULL,
  percent_value DECIMAL(7, 4) NOT NULL,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  UNIQUE KEY uq_casing_item (item_name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS work_master (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  site_id BIGINT UNSIGNED NULL,
  name VARCHAR(255) NOT NULL,
  sort_order INT NOT NULL DEFAULT 0,
  active TINYINT(1) NOT NULL DEFAULT 1,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  KEY idx_work_site (site_id),
  CONSTRAINT fk_work_site FOREIGN KEY (site_id) REFERENCES sites (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------------
-- Daily reports
-- ---------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS staff_attendance (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  date DATE NOT NULL,
  site_id BIGINT UNSIGNED NOT NULL,
  staff_id BIGINT UNSIGNED NOT NULL,
  shift ENUM('day', 'night') NOT NULL,
  status ENUM('P', 'A', 'H', 'N') NOT NULL,
  created_by BIGINT UNSIGNED NOT NULL,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  UNIQUE KEY uq_attendance (site_id, date, staff_id, shift),
  KEY idx_attendance_site_date (site_id, date),
  CONSTRAINT fk_att_site FOREIGN KEY (site_id) REFERENCES sites (id) ON DELETE CASCADE,
  CONSTRAINT fk_att_staff FOREIGN KEY (staff_id) REFERENCES staff_master (id) ON DELETE CASCADE,
  CONSTRAINT fk_att_user FOREIGN KEY (created_by) REFERENCES users (id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS vehicle_work_report (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  date DATE NOT NULL,
  site_id BIGINT UNSIGNED NOT NULL,
  shift ENUM('day', 'night') NOT NULL,
  vehicle_id BIGINT UNSIGNED NOT NULL,
  driver_id BIGINT UNSIGNED NULL,
  opening_reading DECIMAL(14, 2) NOT NULL,
  closing_reading DECIMAL(14, 2) NULL,
  total_running DECIMAL(14, 2) NULL,
  diesel_qty DECIMAL(14, 3) NULL,
  diesel_at_reading DECIMAL(14, 2) NULL,
  diesel_avg DECIMAL(14, 6) NULL,
  work_master_id BIGINT UNSIGNED NULL,
  work_top VARCHAR(255) NULL,
  remark TEXT NULL,
  maintenance_notes TEXT NULL,
  created_by BIGINT UNSIGNED NOT NULL,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  UNIQUE KEY uq_vwr (site_id, date, shift, vehicle_id),
  KEY idx_vwr_site_date (site_id, date),
  CONSTRAINT fk_vwr_site FOREIGN KEY (site_id) REFERENCES sites (id) ON DELETE CASCADE,
  CONSTRAINT fk_vwr_vehicle FOREIGN KEY (vehicle_id) REFERENCES machine_truck_master (id) ON DELETE CASCADE,
  CONSTRAINT fk_vwr_driver FOREIGN KEY (driver_id) REFERENCES staff_master (id) ON DELETE SET NULL,
  CONSTRAINT fk_vwr_work FOREIGN KEY (work_master_id) REFERENCES work_master (id) ON DELETE SET NULL,
  CONSTRAINT fk_vwr_user FOREIGN KEY (created_by) REFERENCES users (id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS machine_work_report (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  date DATE NOT NULL,
  site_id BIGINT UNSIGNED NOT NULL,
  shift ENUM('day', 'night') NOT NULL,
  machine_id BIGINT UNSIGNED NOT NULL,
  driver_id BIGINT UNSIGNED NULL,
  opening_reading DECIMAL(14, 2) NOT NULL,
  closing_reading DECIMAL(14, 2) NULL,
  total_running DECIMAL(14, 2) NULL,
  diesel_qty DECIMAL(14, 3) NULL,
  diesel_at_reading DECIMAL(14, 2) NULL,
  diesel_avg DECIMAL(14, 6) NULL,
  work_details JSON NULL,
  khadam_work JSON NULL,
  kechar_work JSON NULL,
  compressor_work JSON NULL,
  maintenance_notes TEXT NULL,
  created_by BIGINT UNSIGNED NOT NULL,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  UNIQUE KEY uq_mwr (site_id, date, shift, machine_id),
  KEY idx_mwr_site_date (site_id, date),
  CONSTRAINT fk_mwr_site FOREIGN KEY (site_id) REFERENCES sites (id) ON DELETE CASCADE,
  CONSTRAINT fk_mwr_machine FOREIGN KEY (machine_id) REFERENCES machine_truck_master (id) ON DELETE CASCADE,
  CONSTRAINT fk_mwr_driver FOREIGN KEY (driver_id) REFERENCES staff_master (id) ON DELETE SET NULL,
  CONSTRAINT fk_mwr_user FOREIGN KEY (created_by) REFERENCES users (id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS mines_daily_report (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  date DATE NOT NULL,
  site_id BIGINT UNSIGNED NOT NULL,
  male_labour INT NULL,
  female_labour INT NULL,
  total_blast_small_holes INT NULL,
  total_blast_big_holes INT NULL,
  gunpowder_stock JSON NULL,
  diesel_info JSON NULL,
  boulder_stock_mines DECIMAL(14, 3) NULL,
  boulder_stock_plat DECIMAL(14, 3) NULL,
  other_work_notes TEXT NULL,
  created_by BIGINT UNSIGNED NOT NULL,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  UNIQUE KEY uq_mines (site_id, date),
  KEY idx_mines_site_date (site_id, date),
  CONSTRAINT fk_mines_site FOREIGN KEY (site_id) REFERENCES sites (id) ON DELETE CASCADE,
  CONSTRAINT fk_mines_user FOREIGN KEY (created_by) REFERENCES users (id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS crusher_site_report (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  date DATE NOT NULL,
  site_id BIGINT UNSIGNED NOT NULL,
  casing_bunker_opening DECIMAL(14, 3) NULL,
  casing_bunker_received DECIMAL(14, 3) NULL,
  casing_bunker_total DECIMAL(14, 3) NULL,
  casing_bunker_used DECIMAL(14, 3) NULL,
  casing_bunker_balance DECIMAL(14, 3) NULL,
  casing_plat_opening DECIMAL(14, 3) NULL,
  casing_plat_received DECIMAL(14, 3) NULL,
  casing_plat_total DECIMAL(14, 3) NULL,
  casing_plat_used DECIMAL(14, 3) NULL,
  casing_plat_balance DECIMAL(14, 3) NULL,
  diesel_info JSON NULL,
  stock_info JSON NULL,
  parts_oil_stock JSON NULL,
  tyre_info JSON NULL,
  work_summary TEXT NULL,
  other_work_notes TEXT NULL,
  created_by BIGINT UNSIGNED NOT NULL,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  UNIQUE KEY uq_crusher (site_id, date),
  KEY idx_crusher_site_date (site_id, date),
  CONSTRAINT fk_crusher_site FOREIGN KEY (site_id) REFERENCES sites (id) ON DELETE CASCADE,
  CONSTRAINT fk_crusher_user FOREIGN KEY (created_by) REFERENCES users (id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS diesel_tanker_report (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  site_id BIGINT UNSIGNED NOT NULL,
  date DATE NOT NULL,
  opening_stock DECIMAL(14, 3) NULL,
  received_qty DECIMAL(14, 3) NULL,
  vehicle_distributions JSON NULL,
  closing_stock DECIMAL(14, 3) NULL,
  created_by BIGINT UNSIGNED NOT NULL,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  UNIQUE KEY uq_diesel_tanker (site_id, date),
  KEY idx_dt_site_date (site_id, date),
  CONSTRAINT fk_dt_site FOREIGN KEY (site_id) REFERENCES sites (id) ON DELETE CASCADE,
  CONSTRAINT fk_dt_user FOREIGN KEY (created_by) REFERENCES users (id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS maintenance_report (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  date DATE NOT NULL,
  oil_type ENUM(
    'engine_oil', 'kaun_oil', 'gear_oil', 'hydraulic_68', 'hydraulic_32',
    'grease', 'coolant', 'battery_water', 'steering_oil', 'urea_water', 'lube_oil'
  ) NOT NULL,
  vehicle_id BIGINT UNSIGNED NOT NULL,
  opening_stock DECIMAL(14, 3) NULL,
  received_qty DECIMAL(14, 3) NULL,
  total DECIMAL(14, 3) NULL,
  used_qty DECIMAL(14, 3) NULL,
  balance DECIMAL(14, 3) NULL,
  created_by BIGINT UNSIGNED NOT NULL,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  UNIQUE KEY uq_maint (date, oil_type, vehicle_id),
  KEY idx_maint_date_vehicle (date, vehicle_id),
  CONSTRAINT fk_maint_vehicle FOREIGN KEY (vehicle_id) REFERENCES machine_truck_master (id) ON DELETE CASCADE,
  CONSTRAINT fk_maint_user FOREIGN KEY (created_by) REFERENCES users (id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

SET FOREIGN_KEY_CHECKS = 1;
