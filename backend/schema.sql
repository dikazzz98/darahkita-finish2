-- phpMyAdmin SQL Dump
-- version 5.2.2
-- https://www.phpmyadmin.net/
--
-- Host: localhost:3306
-- Generation Time: Apr 12, 2026 at 08:16 AM
-- Server version: 8.4.3
-- PHP Version: 8.5.1

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `darahmu`
--

DELIMITER $$
--
-- Procedures
--
CREATE DEFINER=`root`@`localhost` PROCEDURE `sp_donor_statistics_by_blood_type` ()   BEGIN
    SELECT 
        CONCAT(blood_type, rhesus) as blood_group,
        COUNT(*) as total_donors,
        SUM(total_donations) as total_donations,
        ROUND(AVG(total_donations), 2) as avg_donations_per_donor,
        COUNT(CASE WHEN last_donation >= DATE_SUB(NOW(), INTERVAL 90 DAY) THEN 1 END) as active_donors
    FROM users
    WHERE role = 'pendonor' 
      AND is_active = true 
      AND blood_type IS NOT NULL
    GROUP BY blood_type, rhesus
    ORDER BY blood_type, rhesus;
END$$

CREATE DEFINER=`root`@`localhost` PROCEDURE `sp_find_donors_by_location` (IN `p_lat` DECIMAL(10,8), IN `p_lng` DECIMAL(11,8), IN `p_blood_type` VARCHAR(2), IN `p_radius_km` INT)   BEGIN
    SELECT 
        u.id,
        u.full_name,
        u.blood_type,
        u.rhesus,
        u.phone,
        u.address,
        u.last_donation,
        (6371 * ACOS(COS(RADIANS(p_lat)) * COS(RADIANS(u.latitude)) * 
         COS(RADIANS(u.longitude) - RADIANS(p_lng)) + 
         SIN(RADIANS(p_lat)) * SIN(RADIANS(u.latitude)))) AS distance,
        DATEDIFF(NOW(), u.last_donation) as days_since_last_donation
    FROM users u
    WHERE u.role = 'pendonor'
      AND u.is_active = true
      AND u.is_verified = true
      AND CONCAT(u.blood_type, u.rhesus) = p_blood_type
      AND u.latitude IS NOT NULL
      AND u.longitude IS NOT NULL
      AND (u.last_donation IS NULL OR DATEDIFF(NOW(), u.last_donation) >= 90)
    HAVING distance <= p_radius_km
    ORDER BY 
        CASE WHEN days_since_last_donation IS NULL THEN 0 ELSE days_since_last_donation END DESC,
        distance ASC;
END$$

CREATE DEFINER=`root`@`localhost` PROCEDURE `sp_find_nearest_hospitals` (IN `p_lat` DECIMAL(10,8), IN `p_lng` DECIMAL(11,8), IN `p_radius_km` INT)   BEGIN
    SELECT 
        h.id,
        h.name,
        h.address,
        h.city,
        h.province,
        h.phone,
        h.latitude,
        h.longitude,
        (6371 * ACOS(COS(RADIANS(p_lat)) * COS(RADIANS(h.latitude)) * 
         COS(RADIANS(h.longitude) - RADIANS(p_lng)) + 
         SIN(RADIANS(p_lat)) * SIN(RADIANS(h.latitude)))) AS distance,
        COALESCE(SUM(bs.quantity), 0) as total_blood_stock
    FROM hospitals h
    LEFT JOIN blood_stock bs ON h.id = bs.hospital_id
    WHERE h.latitude IS NOT NULL 
      AND h.longitude IS NOT NULL
      AND h.is_active = true
    GROUP BY h.id
    HAVING distance <= p_radius_km
    ORDER BY distance;
END$$

CREATE DEFINER=`root`@`localhost` PROCEDURE `sp_monthly_donation_trend` (IN `p_months` INT)   BEGIN
    SET p_months = IFNULL(p_months, 6);
    
    SELECT 
        DATE_FORMAT(donation_date, '%Y-%m') as month,
        COUNT(*) as total_donations,
        SUM(quantity) as total_blood,
        COUNT(DISTINCT donor_id) as unique_donors,
        ROUND(AVG(quantity), 2) as avg_quantity_per_donation
    FROM donation_history
    WHERE donation_date >= DATE_SUB(NOW(), INTERVAL p_months MONTH)
      AND status = 'berhasil'
    GROUP BY DATE_FORMAT(donation_date, '%Y-%m')
    ORDER BY month ASC;
END$$

CREATE DEFINER=`root`@`localhost` PROCEDURE `sp_pending_requests_with_matches` ()   BEGIN
    SELECT 
        dr.*,
        u.full_name as patient_name,
        u.phone as patient_phone,
        h.name as hospital_name,
        COUNT(DISTINCT donor.id) as matched_donors,
        GROUP_CONCAT(DISTINCT CONCAT(donor.full_name, ' (', donor.blood_type, donor.rhesus, ')') SEPARATOR ', ') as donor_list
    FROM donation_requests dr
    JOIN users u ON dr.patient_id = u.id
    LEFT JOIN hospitals h ON dr.hospital_id = h.id
    LEFT JOIN users donor ON donor.role = 'pendonor' 
        AND donor.is_active = true 
        AND donor.is_verified = true
        AND donor.blood_type = dr.blood_type 
        AND donor.rhesus = dr.rhesus
        AND (donor.last_donation IS NULL OR DATEDIFF(NOW(), donor.last_donation) >= 90)
    WHERE dr.status = 'menunggu'
    GROUP BY dr.id
    ORDER BY 
        CASE dr.urgency 
            WHEN 'darurat' THEN 1 
            WHEN 'urgent' THEN 2 
            ELSE 3 
        END,
        dr.created_at ASC;
END$$

DELIMITER ;

-- --------------------------------------------------------

--
-- Table structure for table `appointments`
--

CREATE TABLE `appointments` (
  `id` int NOT NULL,
  `patient_id` int NOT NULL,
  `doctor_id` int NOT NULL,
  `hospital_id` int NOT NULL,
  `appointment_date` datetime NOT NULL,
  `status` enum('pending','confirmed','cancelled','completed','rescheduled') COLLATE utf8mb4_unicode_ci DEFAULT 'pending',
  `purpose` text COLLATE utf8mb4_unicode_ci,
  `notes` text COLLATE utf8mb4_unicode_ci,
  `cancellation_reason` text COLLATE utf8mb4_unicode_ci,
  `rescheduled_from` int DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `blood_requests`
--

CREATE TABLE `blood_requests` (
  `id` int NOT NULL,
  `user_id` int NOT NULL,
  `donor_id` int DEFAULT NULL,
  `request_code` varchar(20) DEFAULT NULL,
  `patient_name` varchar(255) DEFAULT NULL,
  `blood_type` enum('A','B','AB','O') NOT NULL,
  `rhesus` enum('+','-') NOT NULL,
  `quantity` int DEFAULT '1',
  `urgency` enum('normal','darurat','sangat_darurat') DEFAULT 'normal',
  `hospital_name` varchar(255) DEFAULT NULL,
  `city` varchar(100) DEFAULT NULL,
  `notes` text,
  `status` enum('pending','responded','agreed','completed','rejected') DEFAULT 'pending',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- --------------------------------------------------------

--
-- Table structure for table `blood_stock`
--

CREATE TABLE `blood_stock` (
  `id` int NOT NULL,
  `hospital_id` int NOT NULL,
  `blood_type` enum('A','B','AB','O') COLLATE utf8mb4_unicode_ci NOT NULL,
  `rhesus` enum('+','-') COLLATE utf8mb4_unicode_ci NOT NULL,
  `quantity` int NOT NULL DEFAULT '0',
  `minimum_stock` int NOT NULL DEFAULT '10',
  `last_updated` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `updated_by` int DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `blood_stock`
--

INSERT INTO `blood_stock` (`id`, `hospital_id`, `blood_type`, `rhesus`, `quantity`, `minimum_stock`, `last_updated`, `updated_by`) VALUES
(1, 1, 'A', '+', 50, 10, '2026-04-06 15:17:10', NULL),
(2, 1, 'B', '+', 45, 10, '2026-04-06 15:17:10', NULL),
(3, 1, 'O', '+', 60, 10, '2026-04-06 15:17:10', NULL),
(4, 1, 'AB', '+', 30, 10, '2026-04-06 15:17:10', NULL),
(5, 2, 'A', '+', 40, 10, '2026-04-06 15:17:10', NULL),
(6, 2, 'B', '+', 35, 10, '2026-04-06 15:17:10', NULL),
(7, 2, 'O', '+', 55, 10, '2026-04-06 15:17:10', NULL),
(8, 2, 'AB', '+', 25, 10, '2026-04-06 15:17:10', NULL),
(9, 3, 'A', '+', 45, 10, '2026-04-06 15:17:10', NULL),
(10, 3, 'B', '+', 40, 10, '2026-04-06 15:17:10', NULL),
(11, 3, 'O', '+', 50, 10, '2026-04-06 15:17:10', NULL),
(12, 3, 'AB', '+', 28, 10, '2026-04-06 15:17:10', NULL),
(13, 4, 'A', '+', 35, 10, '2026-04-06 15:17:10', NULL),
(14, 4, 'B', '+', 30, 10, '2026-04-06 15:17:10', NULL),
(15, 4, 'O', '+', 45, 10, '2026-04-06 15:17:10', NULL),
(16, 4, 'AB', '+', 20, 10, '2026-04-06 15:17:10', NULL),
(17, 5, 'A', '+', 55, 10, '2026-04-06 15:17:10', NULL),
(18, 5, 'B', '+', 50, 10, '2026-04-06 15:17:10', NULL),
(19, 5, 'O', '+', 65, 10, '2026-04-06 15:17:10', NULL),
(20, 5, 'AB', '+', 35, 10, '2026-04-06 15:17:10', NULL);

--
-- Triggers `blood_stock`
--
DELIMITER $$
CREATE TRIGGER `after_blood_stock_update` AFTER UPDATE ON `blood_stock` FOR EACH ROW BEGIN
    IF OLD.quantity != NEW.quantity THEN
        INSERT INTO blood_stock_history (
            blood_stock_id, 
            previous_quantity, 
            new_quantity, 
            change_amount, 
            change_type,
            changed_by
        ) VALUES (
            NEW.id,
            OLD.quantity,
            NEW.quantity,
            NEW.quantity - OLD.quantity,
            CASE 
                WHEN NEW.quantity > OLD.quantity THEN 'addition'
                WHEN NEW.quantity < OLD.quantity THEN 'reduction'
                ELSE 'update'
            END,
            NEW.updated_by
        );
        
        -- Notify if stock becomes critical
        IF NEW.quantity < NEW.minimum_stock AND OLD.quantity >= NEW.minimum_stock THEN
            INSERT INTO notifications (user_id, title, message, type, related_id)
            SELECT 
                u.id,
                'Alert Stok Darah Kritis',
                CONCAT('Stok darah ', NEW.blood_type, NEW.rhesus, 
                       ' di ', (SELECT name FROM hospitals WHERE id = NEW.hospital_id),
                       ' sekarang kritis (', NEW.quantity, ' kantong). Segera lakukan penambahan stok.'),
                'stock_alert',
                NEW.id
            FROM users u
            WHERE u.role = 'pmi' AND u.is_active = true;
        END IF;
    END IF;
END
$$
DELIMITER ;

-- --------------------------------------------------------

--
-- Table structure for table `blood_stock_history`
--

CREATE TABLE `blood_stock_history` (
  `id` int NOT NULL,
  `blood_stock_id` int NOT NULL,
  `previous_quantity` int NOT NULL,
  `new_quantity` int NOT NULL,
  `change_amount` int NOT NULL,
  `change_type` enum('addition','reduction','update') COLLATE utf8mb4_unicode_ci NOT NULL,
  `reason` text COLLATE utf8mb4_unicode_ci,
  `changed_by` int DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `campaigns`
--

CREATE TABLE `campaigns` (
  `id` int NOT NULL,
  `title` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` text COLLATE utf8mb4_unicode_ci,
  `blood_type_needed` enum('A','B','AB','O') COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `rhesus_needed` enum('+','-') COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `quantity_needed` int DEFAULT NULL,
  `current_quantity` int DEFAULT '0',
  `start_date` date DEFAULT NULL,
  `end_date` date DEFAULT NULL,
  `hospital_id` int DEFAULT NULL,
  `status` enum('active','completed','cancelled') COLLATE utf8mb4_unicode_ci DEFAULT 'active',
  `created_by` int DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `chat_messages`
--

CREATE TABLE `chat_messages` (
  `id` int NOT NULL,
  `sender_id` int NOT NULL,
  `receiver_id` int NOT NULL,
  `message` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `is_read` tinyint(1) DEFAULT '0',
  `read_at` datetime DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `doctor_hospitals`
--

CREATE TABLE `doctor_hospitals` (
  `id` int NOT NULL,
  `doctor_id` int NOT NULL,
  `hospital_id` int NOT NULL,
  `is_active` tinyint(1) DEFAULT '1',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `doctor_schedules`
--

CREATE TABLE `doctor_schedules` (
  `id` int NOT NULL,
  `doctor_id` int NOT NULL,
  `week_start` date NOT NULL,
  `day_of_week` tinyint NOT NULL COMMENT '0=Sunday, 1=Monday, ..., 6=Saturday',
  `start_time` time NOT NULL,
  `end_time` time NOT NULL,
  `is_available` tinyint(1) DEFAULT '1',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `doctor_specializations`
--

CREATE TABLE `doctor_specializations` (
  `id` int NOT NULL,
  `name` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` text COLLATE utf8mb4_unicode_ci,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `doctor_specializations`
--

INSERT INTO `doctor_specializations` (`id`, `name`, `description`, `created_at`) VALUES
(1, 'Dokter Umum', 'Pelayanan kesehatan umum untuk semua usia', '2026-04-06 15:17:09'),
(2, 'Spesialis Dalam', 'Penyakit dalam dan gangguan organ dalam', '2026-04-06 15:17:09'),
(3, 'Spesialis Anak', 'Kesehatan dan penyakit anak', '2026-04-06 15:17:09'),
(4, 'Spesialis Jantung', 'Kardiologi dan penyakit jantung', '2026-04-06 15:17:09'),
(5, 'Spesialis Saraf', 'Neurologi dan gangguan saraf', '2026-04-06 15:17:09'),
(6, 'Spesialis Bedah', 'Tindakan bedah umum', '2026-04-06 15:17:09'),
(7, 'Spesialis Kandungan', 'Kesehatan ibu dan kandungan', '2026-04-06 15:17:09'),
(8, 'Spesialis Mata', 'Kesehatan mata dan gangguan penglihatan', '2026-04-06 15:17:09'),
(9, 'Spesialis THT', 'Telinga, hidung, dan tenggorokan', '2026-04-06 15:17:09'),
(10, 'Spesialis Kulit', 'Dermatologi dan kelamin', '2026-04-06 15:17:09');

-- --------------------------------------------------------

--
-- Table structure for table `donation_history`
--

CREATE TABLE `donation_history` (
  `id` int NOT NULL,
  `donor_id` int NOT NULL,
  `request_id` int DEFAULT NULL,
  `hospital_id` int DEFAULT NULL,
  `donation_date` date NOT NULL,
  `blood_type` enum('A','B','AB','O') COLLATE utf8mb4_unicode_ci NOT NULL,
  `rhesus` enum('+','-') COLLATE utf8mb4_unicode_ci NOT NULL,
  `quantity` int NOT NULL,
  `status` enum('berhasil','gagal','dibatalkan') COLLATE utf8mb4_unicode_ci DEFAULT 'berhasil',
  `notes` text COLLATE utf8mb4_unicode_ci,
  `certificate_url` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `verified_by` int DEFAULT NULL,
  `verified_at` datetime DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Triggers `donation_history`
--
DELIMITER $$
CREATE TRIGGER `after_donation_insert` AFTER INSERT ON `donation_history` FOR EACH ROW BEGIN
    IF NEW.status = 'berhasil' THEN
        -- Update donor statistics
        UPDATE users 
        SET total_donations = total_donations + 1,
            last_donation = NEW.donation_date
        WHERE id = NEW.donor_id;
        
        -- Update request status if applicable
        IF NEW.request_id IS NOT NULL THEN
            UPDATE donation_requests 
            SET status = 'dipenuhi',
                fulfilled_at = NOW()
            WHERE id = NEW.request_id;
        END IF;
        
        -- Update blood stock
        UPDATE blood_stock 
        SET quantity = quantity + NEW.quantity,
            last_updated = NOW(),
            updated_by = NEW.verified_by
        WHERE hospital_id = NEW.hospital_id 
          AND blood_type = NEW.blood_type 
          AND rhesus = NEW.rhesus;
    END IF;
END
$$
DELIMITER ;

-- --------------------------------------------------------

--
-- Table structure for table `donation_requests`
--

CREATE TABLE `donation_requests` (
  `id` int NOT NULL,
  `request_code` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `patient_id` int NOT NULL,
  `hospital_id` int DEFAULT NULL,
  `blood_type` enum('A','B','AB','O') COLLATE utf8mb4_unicode_ci NOT NULL,
  `rhesus` enum('+','-') COLLATE utf8mb4_unicode_ci NOT NULL,
  `quantity` int NOT NULL,
  `urgency` enum('biasa','urgent','darurat') COLLATE utf8mb4_unicode_ci DEFAULT 'biasa',
  `deadline` date DEFAULT NULL,
  `description` text COLLATE utf8mb4_unicode_ci,
  `status` enum('menunggu','diproses','dipenuhi','dibatalkan','selesai') COLLATE utf8mb4_unicode_ci DEFAULT 'menunggu',
  `location_lat` decimal(10,8) DEFAULT NULL,
  `location_lng` decimal(11,8) DEFAULT NULL,
  `fulfilled_at` datetime DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ;

--
-- Triggers `donation_requests`
--
DELIMITER $$
CREATE TRIGGER `after_request_insert` AFTER INSERT ON `donation_requests` FOR EACH ROW BEGIN
    DECLARE donor_id_val INT;
    DECLARE done INT DEFAULT FALSE;
    DECLARE donor_cursor CURSOR FOR 
        SELECT id FROM users 
        WHERE role = 'pendonor' 
          AND is_active = true
          AND is_verified = true
          AND blood_type = NEW.blood_type 
          AND rhesus = NEW.rhesus;
    DECLARE CONTINUE HANDLER FOR NOT FOUND SET done = TRUE;
    
    -- Notify matching donors
    OPEN donor_cursor;
    read_loop: LOOP
        FETCH donor_cursor INTO donor_id_val;
        IF done THEN
            LEAVE read_loop;
        END IF;
        
        INSERT INTO notifications (user_id, title, message, type, related_id)
        VALUES (
            donor_id_val,
            'Permintaan Donor Baru',
            CONCAT('Ada permintaan donor darah ', NEW.blood_type, NEW.rhesus, 
                   ' dengan urgensi ', NEW.urgency, 
                   IFNULL(CONCAT(' di ', (SELECT name FROM hospitals WHERE id = NEW.hospital_id)), '')),
            'request',
            NEW.id
        );
    END LOOP;
    CLOSE donor_cursor;
    
    -- Check and notify about critical stock
    IF EXISTS (
        SELECT 1 FROM blood_stock 
        WHERE hospital_id = NEW.hospital_id 
          AND blood_type = NEW.blood_type 
          AND rhesus = NEW.rhesus 
          AND quantity < minimum_stock
    ) THEN
        INSERT INTO notifications (user_id, title, message, type, related_id)
        SELECT 
            u.id,
            'Stok Darah Kritis',
            CONCAT('Stok darah ', NEW.blood_type, NEW.rhesus, 
                   ' di ', (SELECT name FROM hospitals WHERE id = NEW.hospital_id),
                   ' dalam kondisi kritis. Segera lakukan penambahan stok.'),
            'stock_alert',
            NEW.id
        FROM users u
        WHERE u.role = 'pmi' AND u.is_active = true;
    END IF;
END
$$
DELIMITER ;

-- --------------------------------------------------------

--
-- Table structure for table `donor_responses`
--

CREATE TABLE `donor_responses` (
  `id` int NOT NULL,
  `request_id` int NOT NULL,
  `donor_id` int NOT NULL,
  `status` enum('tersedia','pertimbangan','tidak_tersedia') COLLATE utf8mb4_unicode_ci DEFAULT 'pertimbangan',
  `notes` text COLLATE utf8mb4_unicode_ci,
  `responded_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `hospitals`
--

CREATE TABLE `hospitals` (
  `id` int NOT NULL,
  `name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `address` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `province` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `city` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `latitude` decimal(10,8) DEFAULT NULL,
  `longitude` decimal(11,8) DEFAULT NULL,
  `phone` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `email` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `blood_bank_available` tinyint(1) DEFAULT '1',
  `emergency_available` tinyint(1) DEFAULT '1',
  `operational_hours` json DEFAULT NULL,
  `facilities` json DEFAULT NULL,
  `is_active` tinyint(1) DEFAULT '1',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `hospitals`
--

INSERT INTO `hospitals` (`id`, `name`, `address`, `province`, `city`, `latitude`, `longitude`, `phone`, `email`, `blood_bank_available`, `emergency_available`, `operational_hours`, `facilities`, `is_active`, `created_at`, `updated_at`) VALUES
(1, 'RSUP Dr. Cipto Mangunkusumo', 'Jl. Pangeran Diponegoro No.71, RW.5, Kenari, Kec. Senen, Jakarta Pusat', 'DKI Jakarta', 'Jakarta Pusat', -6.20000000, 106.85000000, '021-31902244', 'info@rscm.co.id', 1, 1, NULL, NULL, 1, '2026-04-06 15:17:10', '2026-04-06 15:17:10'),
(2, 'RS Pusat Pertamina', 'Jl. Kyai Maja No.43, RT.5/RW.6, Gunung, Kec. Kby. Baru, Jakarta Selatan', 'DKI Jakarta', 'Jakarta Selatan', -6.25000000, 106.80000000, '021-7260001', 'info@rspusatpertamina.co.id', 1, 1, NULL, NULL, 1, '2026-04-06 15:17:10', '2026-04-06 15:17:10'),
(3, 'RS Siloam Semanggi', 'Jl. Garnisun Dalam No.2-3, RT.5/RW.1, Karet Semanggi, Kecamatan Setiabudi, Jakarta Selatan', 'DKI Jakarta', 'Jakarta Selatan', -6.22000000, 106.82000000, '021-29966888', 'semanggi@siloamhospitals.com', 1, 1, NULL, NULL, 1, '2026-04-06 15:17:10', '2026-04-06 15:17:10'),
(4, 'RS Hasan Sadikin', 'Jl. Pasteur No.38, Pasteur, Kec. Sukajadi, Bandung', 'Jawa Barat', 'Bandung', -6.89000000, 107.60000000, '022-2034953', 'info@rshs.co.id', 1, 1, NULL, NULL, 1, '2026-04-06 15:17:10', '2026-04-06 15:17:10'),
(5, 'RSUD Dr. Soetomo', 'Jl. Prof. Dr. Moestopo No.6-8, Surabaya', 'Jawa Timur', 'Surabaya', -7.25000000, 112.75000000, '031-5501078', 'info@rsudsoetomo.co.id', 1, 1, NULL, NULL, 1, '2026-04-06 15:17:10', '2026-04-06 15:17:10');

-- --------------------------------------------------------

--
-- Table structure for table `notifications`
--

CREATE TABLE `notifications` (
  `id` int NOT NULL,
  `user_id` int NOT NULL,
  `title` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `message` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `type` enum('request','response','system','reminder','appointment','stock_alert') COLLATE utf8mb4_unicode_ci NOT NULL,
  `is_read` tinyint(1) DEFAULT '0',
  `read_at` datetime DEFAULT NULL,
  `related_id` int DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `reviews`
--

CREATE TABLE `reviews` (
  `id` int NOT NULL,
  `reviewer_id` int NOT NULL,
  `reviewed_id` int NOT NULL,
  `appointment_id` int DEFAULT NULL,
  `rating` tinyint NOT NULL,
  `comment` text COLLATE utf8mb4_unicode_ci,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP
) ;

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

CREATE TABLE `users` (
  `id` int NOT NULL,
  `email` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `password` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `full_name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `role` enum('pasien','pendonor','sukarelawan','pmi','dokter') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'pasien',
  `phone` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `address` text COLLATE utf8mb4_unicode_ci,
  `province` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `city` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `latitude` decimal(10,8) DEFAULT NULL,
  `longitude` decimal(11,8) DEFAULT NULL,
  `blood_type` enum('A','B','AB','O') COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `rhesus` enum('+','-') COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `weight` decimal(5,2) DEFAULT NULL,
  `height` decimal(5,2) DEFAULT NULL,
  `birth_date` date DEFAULT NULL,
  `specialization` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `specialization_id` int DEFAULT NULL,
  `last_donation` date DEFAULT NULL,
  `total_donations` int DEFAULT '0',
  `profile_photo` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `is_verified` tinyint(1) DEFAULT '0',
  `is_active` tinyint(1) DEFAULT '1',
  `refresh_token` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `reset_token` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `reset_token_expiry` datetime DEFAULT NULL,
  `verification_token` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `settings` json DEFAULT NULL,
  `last_login` datetime DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `users`
--

INSERT INTO `users` (`id`, `email`, `password`, `full_name`, `role`, `phone`, `address`, `province`, `city`, `latitude`, `longitude`, `blood_type`, `rhesus`, `weight`, `height`, `birth_date`, `specialization`, `specialization_id`, `last_donation`, `total_donations`, `profile_photo`, `is_verified`, `is_active`, `refresh_token`, `reset_token`, `reset_token_expiry`, `verification_token`, `settings`, `last_login`, `created_at`, `updated_at`) VALUES
(1, 'luthfiabdilah14@gmail.com', '$2a$10$FOhBAc3BuGjkWUyMnOTK1.Jd.fOBhBDSh99Gmg/O4Kt/G24RRhTZm', 'Luthfi Abdillah', 'pendonor', '08140014562', 'jalan bulkoro', 'Jawa Barat', 'Bandung', NULL, NULL, 'O', '+', 56.00, NULL, NULL, NULL, NULL, NULL, 0, NULL, 1, 1, 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MSwiaWF0IjoxNzc1OTYxMzI0LCJleHAiOjE3Nzg1NTMzMjR9.2ortb_BhJD9BnfHLwdlkXDF8UkFTKYwGIfUUCsEYhuA', NULL, NULL, NULL, NULL, NULL, '2026-04-11 13:34:14', '2026-04-12 02:35:24'),
(2, 'kuraoshen@gmail.com', '$2a$10$MnNwSisDGUxazgKfpyIHkOK5g3nHvDTUN/uzBoXBHtKmKFdamuGna', 'Shen Kurao', 'pmi', '081222081400', 'Cidadap Girang Baru no60', 'Jawa Barat', 'Kab. Bandung', NULL, NULL, 'O', '-', 70.00, NULL, NULL, NULL, NULL, NULL, 0, NULL, 1, 1, 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MiwiaWF0IjoxNzc1OTI2ODQxLCJleHAiOjE3Nzg1MTg4NDF9.7VA2SiAX91GUzz2dA1FeVgtcEw5f5wZ4qAt9akyDT2o', NULL, NULL, NULL, NULL, NULL, '2026-04-11 13:38:47', '2026-04-11 17:00:41'),
(3, 'relawan@gmail.com', '$2a$10$t7N1uwmDIDeMwN.7SaUbzeYH70ol/vuW2Nh5W0wYNCo1jjNMn39DG', 'Relawan', 'sukarelawan', '08911233144', 'jalan kikir', 'Jawa Barat', 'banjar', NULL, NULL, 'O', '+', 80.00, NULL, NULL, NULL, NULL, NULL, 0, NULL, 1, 1, 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MywiaWF0IjoxNzc1OTI3ODc4LCJleHAiOjE3Nzg1MTk4Nzh9.o8JCnMc7Ni4dpz-0V-ir3PcTQC8x_1FD3-HkaYc9Q6Q', NULL, NULL, NULL, NULL, NULL, '2026-04-11 17:17:58', '2026-04-11 17:17:58'),
(4, 'uzigyat@gmail.com', '$2a$10$X.HN3szzXLJmZqeMomK29eTFdnguBeXbC8tlusVKLY0KoLSKr4ZWe', 'Lil uzi', 'pendonor', '08774326184', 'Jalan bakar riau', 'Aceh', 'Aceh', NULL, NULL, 'AB', '-', 64.00, NULL, NULL, NULL, NULL, NULL, 0, NULL, 1, 1, 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6NCwiaWF0IjoxNzc1OTI3OTk0LCJleHAiOjE3Nzg1MTk5OTR9.QY7h0NNN7xHr5uzWo5A_myHiXkZ-k8MmkOURyATYdx0', NULL, NULL, NULL, NULL, NULL, '2026-04-11 17:19:54', '2026-04-11 17:19:54'),
(5, 'dika@gmail.com', '$2a$10$c6mbOeFZQ5/W9hEXDrDoquZYQBKJTU92kHSgYirlB.mgg9Vtaui0.', 'Dika', 'pasien', '084465759122', 'jalan laswi', 'Jawa Barat', 'bogor', NULL, NULL, 'A', '+', 50.00, NULL, NULL, NULL, NULL, NULL, 0, NULL, 1, 1, 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6NSwiaWF0IjoxNzc1OTYxNDc0LCJleHAiOjE3Nzg1NTM0NzR9.lBOm88_V5_pI8iPQFkWPXAA569XGXJqPmhaGkm3hGU8', NULL, NULL, NULL, NULL, NULL, '2026-04-12 02:37:54', '2026-04-12 02:37:54');

--
-- Triggers `users`
--
DELIMITER $$
CREATE TRIGGER `after_user_login` AFTER UPDATE ON `users` FOR EACH ROW BEGIN
    IF OLD.last_login IS NULL AND NEW.last_login IS NOT NULL THEN
        INSERT INTO user_activity_logs (user_id, action, entity_type, ip_address)
        VALUES (NEW.id, 'login', 'user', @ip_address);
    END IF;
END
$$
DELIMITER ;

-- --------------------------------------------------------

--
-- Table structure for table `user_activity_logs`
--

CREATE TABLE `user_activity_logs` (
  `id` int NOT NULL,
  `user_id` int NOT NULL,
  `action` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `entity_type` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `entity_id` int DEFAULT NULL,
  `ip_address` varchar(45) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `user_agent` text COLLATE utf8mb4_unicode_ci,
  `details` json DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Stand-in structure for view `view_active_donors`
-- (See below for the actual view)
--
CREATE TABLE `view_active_donors` (
`address` text
,`blood_type` enum('A','B','AB','O')
,`can_donate` int
,`city` varchar(100)
,`days_since_last_donation` int
,`email` varchar(255)
,`full_name` varchar(255)
,`id` int
,`is_verified` tinyint(1)
,`last_donation` date
,`latitude` decimal(10,8)
,`longitude` decimal(11,8)
,`phone` varchar(20)
,`province` varchar(100)
,`rhesus` enum('+','-')
,`total_blood_donated` decimal(32,0)
,`total_donations` int
,`total_donations_history` bigint
);

-- --------------------------------------------------------

--
-- Stand-in structure for view `view_blood_stock_summary`
-- (See below for the actual view)
--
CREATE TABLE `view_blood_stock_summary` (
`blood_type` enum('A','B','AB','O')
,`city` varchar(100)
,`hospital_id` int
,`hospital_name` varchar(255)
,`last_updated` timestamp
,`minimum_stock` int
,`province` varchar(100)
,`quantity` int
,`rhesus` enum('+','-')
,`status_stok` varchar(7)
);

-- --------------------------------------------------------

--
-- Stand-in structure for view `view_hospital_performance`
-- (See below for the actual view)
--
CREATE TABLE `view_hospital_performance` (
`avg_fulfillment_hours` decimal(23,2)
,`city` varchar(100)
,`fulfilled_requests` bigint
,`fulfillment_rate` decimal(26,2)
,`id` int
,`name` varchar(255)
,`province` varchar(100)
,`total_blood_collected` decimal(32,0)
,`total_donations` bigint
,`total_requests` bigint
);

-- --------------------------------------------------------

--
-- Stand-in structure for view `view_request_statistics`
-- (See below for the actual view)
--
CREATE TABLE `view_request_statistics` (
`avg_fulfillment_hours` decimal(23,2)
,`emergency_requests` decimal(23,0)
,`fulfilled_requests` decimal(23,0)
,`pending_requests` decimal(23,0)
,`request_date` date
,`total_requests` bigint
,`urgent_requests` decimal(23,0)
);

--
-- Indexes for dumped tables
--

--
-- Indexes for table `appointments`
--
ALTER TABLE `appointments`
  ADD PRIMARY KEY (`id`),
  ADD KEY `hospital_id` (`hospital_id`),
  ADD KEY `rescheduled_from` (`rescheduled_from`),
  ADD KEY `idx_date` (`appointment_date`),
  ADD KEY `idx_status` (`status`),
  ADD KEY `idx_doctor_date` (`doctor_id`,`appointment_date`),
  ADD KEY `idx_patient` (`patient_id`);

--
-- Indexes for table `blood_requests`
--
ALTER TABLE `blood_requests`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `request_code` (`request_code`),
  ADD KEY `user_id` (`user_id`),
  ADD KEY `donor_id` (`donor_id`);

--
-- Indexes for table `blood_stock`
--
ALTER TABLE `blood_stock`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `unique_stock` (`hospital_id`,`blood_type`,`rhesus`),
  ADD KEY `updated_by` (`updated_by`),
  ADD KEY `idx_blood_type` (`blood_type`,`rhesus`),
  ADD KEY `idx_quantity` (`quantity`),
  ADD KEY `idx_critical` (`quantity`,`minimum_stock`);

--
-- Indexes for table `blood_stock_history`
--
ALTER TABLE `blood_stock_history`
  ADD PRIMARY KEY (`id`),
  ADD KEY `changed_by` (`changed_by`),
  ADD KEY `idx_blood_stock` (`blood_stock_id`),
  ADD KEY `idx_created` (`created_at`);

--
-- Indexes for table `campaigns`
--
ALTER TABLE `campaigns`
  ADD PRIMARY KEY (`id`),
  ADD KEY `hospital_id` (`hospital_id`),
  ADD KEY `created_by` (`created_by`),
  ADD KEY `idx_status` (`status`),
  ADD KEY `idx_dates` (`start_date`,`end_date`);

--
-- Indexes for table `chat_messages`
--
ALTER TABLE `chat_messages`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_conversation` (`sender_id`,`receiver_id`),
  ADD KEY `idx_unread` (`receiver_id`,`is_read`),
  ADD KEY `idx_created` (`created_at`);

--
-- Indexes for table `doctor_hospitals`
--
ALTER TABLE `doctor_hospitals`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `unique_doctor_hospital` (`doctor_id`,`hospital_id`),
  ADD KEY `idx_doctor` (`doctor_id`),
  ADD KEY `idx_hospital` (`hospital_id`);

--
-- Indexes for table `doctor_schedules`
--
ALTER TABLE `doctor_schedules`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_doctor_schedule` (`doctor_id`,`week_start`,`day_of_week`),
  ADD KEY `idx_availability` (`doctor_id`,`is_available`);

--
-- Indexes for table `doctor_specializations`
--
ALTER TABLE `doctor_specializations`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_name` (`name`);

--
-- Indexes for table `donation_history`
--
ALTER TABLE `donation_history`
  ADD PRIMARY KEY (`id`),
  ADD KEY `request_id` (`request_id`),
  ADD KEY `verified_by` (`verified_by`),
  ADD KEY `idx_donor` (`donor_id`),
  ADD KEY `idx_date` (`donation_date`),
  ADD KEY `idx_status` (`status`),
  ADD KEY `idx_hospital` (`hospital_id`);

--
-- Indexes for table `donation_requests`
--
ALTER TABLE `donation_requests`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `request_code` (`request_code`),
  ADD KEY `hospital_id` (`hospital_id`),
  ADD KEY `idx_status` (`status`),
  ADD KEY `idx_urgency` (`urgency`),
  ADD KEY `idx_blood_type` (`blood_type`,`rhesus`),
  ADD KEY `idx_created` (`created_at`),
  ADD KEY `idx_deadline` (`deadline`),
  ADD KEY `idx_patient` (`patient_id`);

--
-- Indexes for table `donor_responses`
--
ALTER TABLE `donor_responses`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `unique_response` (`request_id`,`donor_id`),
  ADD KEY `donor_id` (`donor_id`),
  ADD KEY `idx_status` (`status`),
  ADD KEY `idx_responded` (`responded_at`);

--
-- Indexes for table `hospitals`
--
ALTER TABLE `hospitals`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_location` (`latitude`,`longitude`),
  ADD KEY `idx_city` (`city`),
  ADD KEY `idx_province` (`province`),
  ADD KEY `idx_is_active` (`is_active`);

--
-- Indexes for table `notifications`
--
ALTER TABLE `notifications`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_user_read` (`user_id`,`is_read`),
  ADD KEY `idx_created` (`created_at`),
  ADD KEY `idx_type` (`type`);

--
-- Indexes for table `reviews`
--
ALTER TABLE `reviews`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `unique_review` (`reviewer_id`,`reviewed_id`,`appointment_id`),
  ADD KEY `appointment_id` (`appointment_id`),
  ADD KEY `idx_reviewed` (`reviewed_id`),
  ADD KEY `idx_rating` (`rating`);

--
-- Indexes for table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `email` (`email`),
  ADD KEY `idx_email` (`email`),
  ADD KEY `idx_role` (`role`),
  ADD KEY `idx_blood_type` (`blood_type`,`rhesus`),
  ADD KEY `idx_is_active` (`is_active`),
  ADD KEY `idx_location` (`latitude`,`longitude`),
  ADD KEY `idx_refresh_token` (`refresh_token`),
  ADD KEY `idx_reset_token` (`reset_token`);

--
-- Indexes for table `user_activity_logs`
--
ALTER TABLE `user_activity_logs`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_user` (`user_id`),
  ADD KEY `idx_action` (`action`),
  ADD KEY `idx_created` (`created_at`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `appointments`
--
ALTER TABLE `appointments`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `blood_requests`
--
ALTER TABLE `blood_requests`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `blood_stock`
--
ALTER TABLE `blood_stock`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=21;

--
-- AUTO_INCREMENT for table `blood_stock_history`
--
ALTER TABLE `blood_stock_history`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `campaigns`
--
ALTER TABLE `campaigns`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `chat_messages`
--
ALTER TABLE `chat_messages`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `doctor_hospitals`
--
ALTER TABLE `doctor_hospitals`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `doctor_schedules`
--
ALTER TABLE `doctor_schedules`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `doctor_specializations`
--
ALTER TABLE `doctor_specializations`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=11;

--
-- AUTO_INCREMENT for table `donation_history`
--
ALTER TABLE `donation_history`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `donation_requests`
--
ALTER TABLE `donation_requests`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `donor_responses`
--
ALTER TABLE `donor_responses`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `hospitals`
--
ALTER TABLE `hospitals`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT for table `notifications`
--
ALTER TABLE `notifications`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `reviews`
--
ALTER TABLE `reviews`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `users`
--
ALTER TABLE `users`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT for table `user_activity_logs`
--
ALTER TABLE `user_activity_logs`
  MODIFY `id` int NOT NULL AUTO_INCREMENT;

-- --------------------------------------------------------

--
-- Structure for view `view_active_donors`
--
DROP TABLE IF EXISTS `view_active_donors`;

CREATE ALGORITHM=UNDEFINED DEFINER=`root`@`localhost` SQL SECURITY DEFINER VIEW `view_active_donors`  AS SELECT `u`.`id` AS `id`, `u`.`full_name` AS `full_name`, `u`.`email` AS `email`, `u`.`phone` AS `phone`, `u`.`blood_type` AS `blood_type`, `u`.`rhesus` AS `rhesus`, `u`.`total_donations` AS `total_donations`, `u`.`last_donation` AS `last_donation`, `u`.`latitude` AS `latitude`, `u`.`longitude` AS `longitude`, `u`.`address` AS `address`, `u`.`city` AS `city`, `u`.`province` AS `province`, `u`.`is_verified` AS `is_verified`, (select count(0) from `donation_history` where ((`donation_history`.`donor_id` = `u`.`id`) and (`donation_history`.`status` = 'berhasil'))) AS `total_donations_history`, (select sum(`donation_history`.`quantity`) from `donation_history` where ((`donation_history`.`donor_id` = `u`.`id`) and (`donation_history`.`status` = 'berhasil'))) AS `total_blood_donated`, (to_days(now()) - to_days(`u`.`last_donation`)) AS `days_since_last_donation`, (case when (`u`.`last_donation` is null) then true when ((to_days(now()) - to_days(`u`.`last_donation`)) >= 90) then true else false end) AS `can_donate` FROM `users` AS `u` WHERE ((`u`.`role` = 'pendonor') AND (`u`.`is_active` = true) AND (`u`.`is_verified` = true)) ;

-- --------------------------------------------------------

--
-- Structure for view `view_blood_stock_summary`
--
DROP TABLE IF EXISTS `view_blood_stock_summary`;

CREATE ALGORITHM=UNDEFINED DEFINER=`root`@`localhost` SQL SECURITY DEFINER VIEW `view_blood_stock_summary`  AS SELECT `h`.`id` AS `hospital_id`, `h`.`name` AS `hospital_name`, `h`.`city` AS `city`, `h`.`province` AS `province`, `bs`.`blood_type` AS `blood_type`, `bs`.`rhesus` AS `rhesus`, `bs`.`quantity` AS `quantity`, `bs`.`minimum_stock` AS `minimum_stock`, (case when (`bs`.`quantity` >= (`bs`.`minimum_stock` * 3)) then 'Aman' when (`bs`.`quantity` >= `bs`.`minimum_stock`) then 'Waspada' else 'Kritis' end) AS `status_stok`, `bs`.`last_updated` AS `last_updated` FROM (`blood_stock` `bs` join `hospitals` `h` on((`bs`.`hospital_id` = `h`.`id`))) WHERE (`h`.`is_active` = true) ;

-- --------------------------------------------------------

--
-- Structure for view `view_hospital_performance`
--
DROP TABLE IF EXISTS `view_hospital_performance`;

CREATE ALGORITHM=UNDEFINED DEFINER=`root`@`localhost` SQL SECURITY DEFINER VIEW `view_hospital_performance`  AS SELECT `h`.`id` AS `id`, `h`.`name` AS `name`, `h`.`city` AS `city`, `h`.`province` AS `province`, count(distinct `dr`.`id`) AS `total_requests`, count(distinct (case when (`dr`.`status` in ('dipenuhi','selesai')) then `dr`.`id` end)) AS `fulfilled_requests`, count(distinct `dh`.`id`) AS `total_donations`, sum(`dh`.`quantity`) AS `total_blood_collected`, round(avg(timestampdiff(HOUR,`dr`.`created_at`,`dr`.`fulfilled_at`)),2) AS `avg_fulfillment_hours`, round(((count(distinct (case when (`dr`.`status` in ('dipenuhi','selesai')) then `dr`.`id` end)) / nullif(count(distinct `dr`.`id`),0)) * 100),2) AS `fulfillment_rate` FROM ((`hospitals` `h` left join `donation_requests` `dr` on((`h`.`id` = `dr`.`hospital_id`))) left join `donation_history` `dh` on(((`h`.`id` = `dh`.`hospital_id`) and (`dh`.`status` = 'berhasil')))) WHERE (`h`.`is_active` = true) GROUP BY `h`.`id` ;

-- --------------------------------------------------------

--
-- Structure for view `view_request_statistics`
--
DROP TABLE IF EXISTS `view_request_statistics`;

CREATE ALGORITHM=UNDEFINED DEFINER=`root`@`localhost` SQL SECURITY DEFINER VIEW `view_request_statistics`  AS SELECT cast(`donation_requests`.`created_at` as date) AS `request_date`, count(0) AS `total_requests`, sum((case when (`donation_requests`.`urgency` = 'darurat') then 1 else 0 end)) AS `emergency_requests`, sum((case when (`donation_requests`.`urgency` = 'urgent') then 1 else 0 end)) AS `urgent_requests`, sum((case when (`donation_requests`.`status` = 'menunggu') then 1 else 0 end)) AS `pending_requests`, sum((case when (`donation_requests`.`status` in ('dipenuhi','selesai')) then 1 else 0 end)) AS `fulfilled_requests`, round(avg(timestampdiff(HOUR,`donation_requests`.`created_at`,`donation_requests`.`fulfilled_at`)),2) AS `avg_fulfillment_hours` FROM `donation_requests` GROUP BY cast(`donation_requests`.`created_at` as date) ORDER BY `request_date` DESC ;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `appointments`
--
ALTER TABLE `appointments`
  ADD CONSTRAINT `appointments_ibfk_1` FOREIGN KEY (`patient_id`) REFERENCES `users` (`id`),
  ADD CONSTRAINT `appointments_ibfk_2` FOREIGN KEY (`doctor_id`) REFERENCES `users` (`id`),
  ADD CONSTRAINT `appointments_ibfk_3` FOREIGN KEY (`hospital_id`) REFERENCES `hospitals` (`id`),
  ADD CONSTRAINT `appointments_ibfk_4` FOREIGN KEY (`rescheduled_from`) REFERENCES `appointments` (`id`);

--
-- Constraints for table `blood_requests`
--
ALTER TABLE `blood_requests`
  ADD CONSTRAINT `blood_requests_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`),
  ADD CONSTRAINT `blood_requests_ibfk_2` FOREIGN KEY (`donor_id`) REFERENCES `users` (`id`);

--
-- Constraints for table `blood_stock`
--
ALTER TABLE `blood_stock`
  ADD CONSTRAINT `blood_stock_ibfk_1` FOREIGN KEY (`hospital_id`) REFERENCES `hospitals` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `blood_stock_ibfk_2` FOREIGN KEY (`updated_by`) REFERENCES `users` (`id`);

--
-- Constraints for table `blood_stock_history`
--
ALTER TABLE `blood_stock_history`
  ADD CONSTRAINT `blood_stock_history_ibfk_1` FOREIGN KEY (`blood_stock_id`) REFERENCES `blood_stock` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `blood_stock_history_ibfk_2` FOREIGN KEY (`changed_by`) REFERENCES `users` (`id`);

--
-- Constraints for table `campaigns`
--
ALTER TABLE `campaigns`
  ADD CONSTRAINT `campaigns_ibfk_1` FOREIGN KEY (`hospital_id`) REFERENCES `hospitals` (`id`),
  ADD CONSTRAINT `campaigns_ibfk_2` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`);

--
-- Constraints for table `chat_messages`
--
ALTER TABLE `chat_messages`
  ADD CONSTRAINT `chat_messages_ibfk_1` FOREIGN KEY (`sender_id`) REFERENCES `users` (`id`),
  ADD CONSTRAINT `chat_messages_ibfk_2` FOREIGN KEY (`receiver_id`) REFERENCES `users` (`id`);

--
-- Constraints for table `doctor_hospitals`
--
ALTER TABLE `doctor_hospitals`
  ADD CONSTRAINT `doctor_hospitals_ibfk_1` FOREIGN KEY (`doctor_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `doctor_hospitals_ibfk_2` FOREIGN KEY (`hospital_id`) REFERENCES `hospitals` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `doctor_schedules`
--
ALTER TABLE `doctor_schedules`
  ADD CONSTRAINT `doctor_schedules_ibfk_1` FOREIGN KEY (`doctor_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `donation_history`
--
ALTER TABLE `donation_history`
  ADD CONSTRAINT `donation_history_ibfk_1` FOREIGN KEY (`donor_id`) REFERENCES `users` (`id`),
  ADD CONSTRAINT `donation_history_ibfk_2` FOREIGN KEY (`request_id`) REFERENCES `donation_requests` (`id`),
  ADD CONSTRAINT `donation_history_ibfk_3` FOREIGN KEY (`hospital_id`) REFERENCES `hospitals` (`id`),
  ADD CONSTRAINT `donation_history_ibfk_4` FOREIGN KEY (`verified_by`) REFERENCES `users` (`id`);

--
-- Constraints for table `donation_requests`
--
ALTER TABLE `donation_requests`
  ADD CONSTRAINT `donation_requests_ibfk_1` FOREIGN KEY (`patient_id`) REFERENCES `users` (`id`),
  ADD CONSTRAINT `donation_requests_ibfk_2` FOREIGN KEY (`hospital_id`) REFERENCES `hospitals` (`id`);

--
-- Constraints for table `donor_responses`
--
ALTER TABLE `donor_responses`
  ADD CONSTRAINT `donor_responses_ibfk_1` FOREIGN KEY (`request_id`) REFERENCES `donation_requests` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `donor_responses_ibfk_2` FOREIGN KEY (`donor_id`) REFERENCES `users` (`id`);

--
-- Constraints for table `notifications`
--
ALTER TABLE `notifications`
  ADD CONSTRAINT `notifications_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `reviews`
--
ALTER TABLE `reviews`
  ADD CONSTRAINT `reviews_ibfk_1` FOREIGN KEY (`reviewer_id`) REFERENCES `users` (`id`),
  ADD CONSTRAINT `reviews_ibfk_2` FOREIGN KEY (`reviewed_id`) REFERENCES `users` (`id`),
  ADD CONSTRAINT `reviews_ibfk_3` FOREIGN KEY (`appointment_id`) REFERENCES `appointments` (`id`);

--
-- Constraints for table `user_activity_logs`
--
ALTER TABLE `user_activity_logs`
  ADD CONSTRAINT `user_activity_logs_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
