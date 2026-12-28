-- Sinh từ backend/db/schema.sql (PostgreSQL) sang cú pháp MySQL 8, chỉ dùng để vẽ sơ đồ.
-- Hệ thống thật chạy PostgreSQL. Tệp này chỉ tạo một CSDL mới, không xóa gì.
CREATE DATABASE carbon_so_do CHARACTER SET utf8mb4;
USE carbon_so_do;

CREATE TABLE `app_users` (
  `wallet_address` VARCHAR(42) PRIMARY KEY,
  `role` VARCHAR(20) NOT NULL CHECK (`role` IN ('ADMIN', 'VERIFIER', 'PROJECT_OWNER', 'BUYER')),
  `organization` VARCHAR(255),
  `email` VARCHAR(255),
  `token_version` INT NOT NULL DEFAULT 0,
  `created_at` DATETIME NOT NULL DEFAULT NOW()
) ENGINE=InnoDB;

CREATE TABLE `auth_nonces` (
  `nonce` VARCHAR(64) PRIMARY KEY,
  `wallet_address` VARCHAR(42) NOT NULL,
  `message` TEXT NOT NULL,
  `expires_at` DATETIME NOT NULL
) ENGINE=InnoDB;

CREATE TABLE `audit_logs` (
  `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
  `actor` VARCHAR(42),
  `action` VARCHAR(50) NOT NULL,
  `target` VARCHAR(255),
  `detail` TEXT,
  `ip` VARCHAR(45),
  `created_at` DATETIME NOT NULL DEFAULT NOW(),
  INDEX `audit_logs_actor_idx` (`actor`, `action`, `created_at`)
) ENGINE=InnoDB;

CREATE TABLE `projects` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `project_id` VARCHAR(100) NOT NULL UNIQUE,
  `origin_project_id` VARCHAR(100),
  `registry_of_origin` VARCHAR(100) NOT NULL DEFAULT 'DATN Carbon Registry',
  `current_registry` VARCHAR(100) NOT NULL DEFAULT 'DATN Carbon Registry',
  `program` VARCHAR(100),
  `project_name` VARCHAR(255) NOT NULL,
  `project_link` VARCHAR(500),
  `project_developer` VARCHAR(255),
  `sector` VARCHAR(100),
  `project_type` VARCHAR(100),
  `covered_by_ndc` VARCHAR(50),
  `methodology` VARCHAR(100),
  `project_status` VARCHAR(30) NOT NULL DEFAULT 'Listed' CHECK (`project_status` IN ('Listed', 'Validated', 'Registered', 'Completed', 'Withdrawn')),
  `owner_address` VARCHAR(42) NOT NULL,
  `description` TEXT,
  `created_at` DATETIME NOT NULL DEFAULT NOW(),
  `updated_at` DATETIME NOT NULL DEFAULT NOW(),
  FOREIGN KEY (`owner_address`) REFERENCES `app_users` (`wallet_address`)
) ENGINE=InnoDB;

CREATE TABLE `project_locations` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `project_id` INT NOT NULL,
  `country` VARCHAR(100) NOT NULL DEFAULT 'Viet Nam',
  `in_country_region` VARCHAR(255),
  `geographic_identifier` VARCHAR(255),
  FOREIGN KEY (`project_id`) REFERENCES `projects` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE `stakeholders` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `project_id` INT NOT NULL,
  `organization` VARCHAR(255) NOT NULL,
  `stakeholder_role` VARCHAR(100) NOT NULL,
  FOREIGN KEY (`project_id`) REFERENCES `projects` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE `validations` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `project_id` INT NOT NULL,
  `validation_body` VARCHAR(255) NOT NULL,
  `validation_date` DATE,
  `document_hash` VARCHAR(66),
  FOREIGN KEY (`project_id`) REFERENCES `projects` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE `verifications` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `project_id` INT NOT NULL,
  `verification_body` VARCHAR(255) NOT NULL,
  `verifier_address` VARCHAR(42) NOT NULL,
  `verification_date` DATE NOT NULL,
  `reporting_period_start` DATE,
  `reporting_period_end` DATE,
  `document_hash` VARCHAR(66) NOT NULL UNIQUE,
  FOREIGN KEY (`project_id`) REFERENCES `projects` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE `issuances` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `project_id` INT NOT NULL,
  `verification_id` INT,
  `token_id` INT NOT NULL UNIQUE,
  `vintage_year` INT NOT NULL,
  `unit_block_start` BIGINT NOT NULL,
  `unit_block_end` BIGINT NOT NULL,
  `unit_count` BIGINT NOT NULL,
  `document_hash` VARCHAR(66) NOT NULL UNIQUE,
  `issuer_address` VARCHAR(42) NOT NULL,
  `tx_hash` VARCHAR(66) NOT NULL,
  `issued_at` DATETIME NOT NULL DEFAULT NOW(),
  FOREIGN KEY (`project_id`) REFERENCES `projects` (`id`),
  FOREIGN KEY (`verification_id`) REFERENCES `verifications` (`id`)
) ENGINE=InnoDB;

CREATE TABLE `units` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `issuance_id` INT NOT NULL,
  `token_id` INT NOT NULL,
  `unit_owner` VARCHAR(42),
  `unit_block_start` BIGINT NOT NULL,
  `unit_block_end` BIGINT NOT NULL,
  `unit_count` BIGINT NOT NULL,
  `vintage_year` INT NOT NULL,
  `unit_status` VARCHAR(20) NOT NULL CHECK (`unit_status` IN ('Held', 'Retired')),
  `in_pool` BOOLEAN NOT NULL DEFAULT FALSE,
  `unit_status_reason` VARCHAR(500),
  `retirement_beneficiary` VARCHAR(255),
  `retirement_date` DATETIME,
  `certificate_id` INT UNIQUE,
  `updated_at` DATETIME NOT NULL DEFAULT NOW(),
  FOREIGN KEY (`issuance_id`) REFERENCES `issuances` (`id`)
) ENGINE=InnoDB;

CREATE TABLE `documents` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `sha3_hash` VARCHAR(66) NOT NULL UNIQUE,
  `file_name` VARCHAR(255) NOT NULL,
  `storage_path` VARCHAR(500) NOT NULL,
  `uploaded_by` VARCHAR(42) NOT NULL,
  `uploaded_at` DATETIME NOT NULL DEFAULT NOW()
) ENGINE=InnoDB;

CREATE TABLE `issuance_requests` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `project_id` INT NOT NULL,
  `requested_by` VARCHAR(42) NOT NULL,
  `vintage_year` INT NOT NULL,
  `quantity` BIGINT NOT NULL CHECK (`quantity` > 0),
  `reporting_period_start` DATE,
  `reporting_period_end` DATE,
  `monitoring_doc_hash` VARCHAR(66) NOT NULL,
  `verification_doc_hash` VARCHAR(66),
  `status` VARCHAR(20) NOT NULL DEFAULT 'SUBMITTED' CHECK (`status` IN ('SUBMITTED', 'APPROVED', 'REJECTED', 'MINTED')),
  `reviewer_address` VARCHAR(42),
  `review_note` TEXT,
  `serial_from` BIGINT,
  `token_id` INT,
  `created_at` DATETIME NOT NULL DEFAULT NOW(),
  `updated_at` DATETIME NOT NULL DEFAULT NOW(),
  FOREIGN KEY (`project_id`) REFERENCES `projects` (`id`)
) ENGINE=InnoDB;

CREATE TABLE `retirements` (
  `certificate_id` INT PRIMARY KEY,
  `token_id` INT NOT NULL,
  `retiree_address` VARCHAR(42) NOT NULL,
  `amount` BIGINT NOT NULL,
  `serial_from` BIGINT NOT NULL,
  `serial_to` BIGINT NOT NULL,
  `beneficiary` VARCHAR(255) NOT NULL,
  `reason` VARCHAR(500),
  `tx_hash` VARCHAR(66) NOT NULL,
  `retired_at` DATETIME NOT NULL DEFAULT NOW()
) ENGINE=InnoDB;

CREATE TABLE `emission_declarations` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `wallet_address` VARCHAR(42) NOT NULL,
  `year` INT NOT NULL,
  `emissions_tco2e` BIGINT NOT NULL CHECK (`emissions_tco2e` >= 0),
  `allowance_tco2e` BIGINT NOT NULL DEFAULT 0 CHECK (`allowance_tco2e` >= 0),
  FOREIGN KEY (`wallet_address`) REFERENCES `app_users` (`wallet_address`),
  UNIQUE (`wallet_address`, `year`)
) ENGINE=InnoDB;

CREATE TABLE `chain_events` (
  `tx_hash` VARCHAR(66) NOT NULL,
  `log_index` INT NOT NULL,
  `block_number` BIGINT NOT NULL,
  `contract_name` VARCHAR(50) NOT NULL,
  `event_name` VARCHAR(50) NOT NULL,
  `payload` TEXT NOT NULL,
  `error` TEXT,
  PRIMARY KEY (`tx_hash`, `log_index`)
) ENGINE=InnoDB;

CREATE TABLE `sync_state` (
  `id` INT PRIMARY KEY,
  `last_block` BIGINT NOT NULL
) ENGINE=InnoDB;
