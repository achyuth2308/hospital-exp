const mysql = require('mysql2/promise');
const config = require('../config');
const fs = require('fs');
const path = require('path');

async function migrate() {
    console.log('🚀 Starting database migration...');

    // Connect without database to create it if needed
    const connection = await mysql.createConnection({
        host: config.db.host,
        port: config.db.port,
        user: config.db.user,
        password: config.db.password,
    });

    // Create database if not exists
    await connection.execute(`CREATE DATABASE IF NOT EXISTS ${config.db.name}`);
    await connection.execute(`USE ${config.db.name}`);

    console.log(`✅ Database '${config.db.name}' ready`);

    // SQL statements for table creation
    const tables = [
        // Roles
        `CREATE TABLE IF NOT EXISTS roles (
      id INT PRIMARY KEY AUTO_INCREMENT,
      name ENUM('admin', 'doctor', 'receptionist', 'lab_technician', 'patient') NOT NULL UNIQUE,
      description VARCHAR(255),
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )`,

        // Users
        `CREATE TABLE IF NOT EXISTS users (
      id INT PRIMARY KEY AUTO_INCREMENT,
      email VARCHAR(255) NOT NULL UNIQUE,
      password_hash VARCHAR(255) NOT NULL,
      role_id INT NOT NULL,
      is_active BOOLEAN DEFAULT TRUE,
      last_login TIMESTAMP NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      created_by INT,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      updated_by INT,
      deleted_at TIMESTAMP NULL,
      FOREIGN KEY (role_id) REFERENCES roles(id)
    )`,

        // Refresh Tokens
        `CREATE TABLE IF NOT EXISTS refresh_tokens (
      id INT PRIMARY KEY AUTO_INCREMENT,
      user_id INT NOT NULL,
      token VARCHAR(500) NOT NULL,
      expires_at TIMESTAMP NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    )`,

        // Departments
        `CREATE TABLE IF NOT EXISTS departments (
      id INT PRIMARY KEY AUTO_INCREMENT,
      name VARCHAR(100) NOT NULL UNIQUE,
      description TEXT,
      is_active BOOLEAN DEFAULT TRUE,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      created_by INT,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      updated_by INT
    )`,

        // Patients
        `CREATE TABLE IF NOT EXISTS patients (
      id INT PRIMARY KEY AUTO_INCREMENT,
      user_id INT UNIQUE,
      patient_code VARCHAR(20) NOT NULL UNIQUE,
      first_name VARCHAR(100) NOT NULL,
      last_name VARCHAR(100) NOT NULL,
      date_of_birth DATE NOT NULL,
      gender ENUM('male', 'female', 'other') NOT NULL,
      blood_group ENUM('A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'),
      phone VARCHAR(20) NOT NULL,
      email VARCHAR(255),
      address TEXT,
      emergency_contact_name VARCHAR(200),
      emergency_contact_phone VARCHAR(20),
      medical_notes TEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      created_by INT,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      updated_by INT,
      deleted_at TIMESTAMP NULL,
      FOREIGN KEY (user_id) REFERENCES users(id),
      INDEX idx_patient_code (patient_code),
      INDEX idx_phone (phone)
    )`,

        // Doctors
        `CREATE TABLE IF NOT EXISTS doctors (
      id INT PRIMARY KEY AUTO_INCREMENT,
      user_id INT NOT NULL UNIQUE,
      employee_code VARCHAR(20) NOT NULL UNIQUE,
      first_name VARCHAR(100) NOT NULL,
      last_name VARCHAR(100) NOT NULL,
      department_id INT NOT NULL,
      specialization VARCHAR(200),
      qualification VARCHAR(500),
      experience_years INT,
      consultation_fee DECIMAL(10,2) NOT NULL,
      phone VARCHAR(20),
      bio TEXT,
      profile_image VARCHAR(500),
      is_available BOOLEAN DEFAULT TRUE,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      created_by INT,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      updated_by INT,
      FOREIGN KEY (user_id) REFERENCES users(id),
      FOREIGN KEY (department_id) REFERENCES departments(id)
    )`,

        // Doctor Schedules
        `CREATE TABLE IF NOT EXISTS doctor_schedules (
      id INT PRIMARY KEY AUTO_INCREMENT,
      doctor_id INT NOT NULL,
      day_of_week ENUM('monday','tuesday','wednesday','thursday','friday','saturday','sunday') NOT NULL,
      start_time TIME NOT NULL,
      end_time TIME NOT NULL,
      slot_duration_minutes INT DEFAULT 15,
      max_patients INT DEFAULT 20,
      is_active BOOLEAN DEFAULT TRUE,
      FOREIGN KEY (doctor_id) REFERENCES doctors(id) ON DELETE CASCADE,
      UNIQUE KEY unique_doctor_day (doctor_id, day_of_week)
    )`,

        // Appointments
        `CREATE TABLE IF NOT EXISTS appointments (
      id INT PRIMARY KEY AUTO_INCREMENT,
      appointment_code VARCHAR(20) NOT NULL UNIQUE,
      patient_id INT NOT NULL,
      doctor_id INT NOT NULL,
      appointment_date DATE NOT NULL,
      appointment_time TIME NOT NULL,
      token_number INT,
      status ENUM('booked', 'checked_in', 'in_progress', 'completed', 'cancelled', 'no_show') DEFAULT 'booked',
      type ENUM('new', 'follow_up') DEFAULT 'new',
      symptoms TEXT,
      notes TEXT,
      checked_in_at TIMESTAMP NULL,
      consultation_started_at TIMESTAMP NULL,
      consultation_ended_at TIMESTAMP NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      created_by INT,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      updated_by INT,
      FOREIGN KEY (patient_id) REFERENCES patients(id),
      FOREIGN KEY (doctor_id) REFERENCES doctors(id),
      INDEX idx_date_doctor (appointment_date, doctor_id),
      INDEX idx_status (status)
    )`,

        // Consultations
        `CREATE TABLE IF NOT EXISTS consultations (
      id INT PRIMARY KEY AUTO_INCREMENT,
      appointment_id INT NOT NULL UNIQUE,
      patient_id INT NOT NULL,
      doctor_id INT NOT NULL,
      chief_complaint TEXT,
      diagnosis TEXT,
      clinical_notes TEXT,
      vital_signs JSON,
      follow_up_date DATE,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      created_by INT,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      updated_by INT,
      FOREIGN KEY (appointment_id) REFERENCES appointments(id),
      FOREIGN KEY (patient_id) REFERENCES patients(id),
      FOREIGN KEY (doctor_id) REFERENCES doctors(id)
    )`,

        // Prescriptions
        `CREATE TABLE IF NOT EXISTS prescriptions (
      id INT PRIMARY KEY AUTO_INCREMENT,
      prescription_code VARCHAR(20) NOT NULL UNIQUE,
      consultation_id INT NOT NULL,
      patient_id INT NOT NULL,
      doctor_id INT NOT NULL,
      notes TEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      created_by INT,
      FOREIGN KEY (consultation_id) REFERENCES consultations(id),
      FOREIGN KEY (patient_id) REFERENCES patients(id),
      FOREIGN KEY (doctor_id) REFERENCES doctors(id)
    )`,

        // Prescription Items
        `CREATE TABLE IF NOT EXISTS prescription_items (
      id INT PRIMARY KEY AUTO_INCREMENT,
      prescription_id INT NOT NULL,
      medicine_name VARCHAR(200) NOT NULL,
      dosage VARCHAR(100),
      frequency VARCHAR(100),
      duration VARCHAR(100),
      instructions TEXT,
      FOREIGN KEY (prescription_id) REFERENCES prescriptions(id) ON DELETE CASCADE
    )`,

        // Lab Test Catalog
        `CREATE TABLE IF NOT EXISTS lab_test_catalog (
      id INT PRIMARY KEY AUTO_INCREMENT,
      test_code VARCHAR(20) NOT NULL UNIQUE,
      test_name VARCHAR(200) NOT NULL,
      description TEXT,
      price DECIMAL(10,2) NOT NULL,
      turnaround_hours INT DEFAULT 24,
      is_active BOOLEAN DEFAULT TRUE,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )`,

        // Lab Orders
        `CREATE TABLE IF NOT EXISTS lab_orders (
      id INT PRIMARY KEY AUTO_INCREMENT,
      order_code VARCHAR(20) NOT NULL UNIQUE,
      consultation_id INT NOT NULL,
      patient_id INT NOT NULL,
      ordered_by_doctor_id INT NOT NULL,
      status ENUM('ordered', 'sample_collected', 'processing', 'completed', 'cancelled') DEFAULT 'ordered',
      priority ENUM('routine', 'urgent', 'stat') DEFAULT 'routine',
      notes TEXT,
      ordered_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      created_by INT,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      updated_by INT,
      FOREIGN KEY (consultation_id) REFERENCES consultations(id),
      FOREIGN KEY (patient_id) REFERENCES patients(id),
      FOREIGN KEY (ordered_by_doctor_id) REFERENCES doctors(id)
    )`,

        // Lab Order Items
        `CREATE TABLE IF NOT EXISTS lab_order_items (
      id INT PRIMARY KEY AUTO_INCREMENT,
      lab_order_id INT NOT NULL,
      test_id INT NOT NULL,
      status ENUM('pending', 'processing', 'completed') DEFAULT 'pending',
      assigned_to INT,
      result_value TEXT,
      result_file_path VARCHAR(500),
      result_notes TEXT,
      completed_at TIMESTAMP NULL,
      completed_by INT,
      FOREIGN KEY (lab_order_id) REFERENCES lab_orders(id) ON DELETE CASCADE,
      FOREIGN KEY (test_id) REFERENCES lab_test_catalog(id),
      FOREIGN KEY (assigned_to) REFERENCES users(id)
    )`,

        // Invoices
        `CREATE TABLE IF NOT EXISTS invoices (
      id INT PRIMARY KEY AUTO_INCREMENT,
      invoice_number VARCHAR(20) NOT NULL UNIQUE,
      patient_id INT NOT NULL,
      appointment_id INT,
      subtotal DECIMAL(10,2) NOT NULL,
      tax_percent DECIMAL(5,2) DEFAULT 18.00,
      tax_amount DECIMAL(10,2) NOT NULL,
      discount_amount DECIMAL(10,2) DEFAULT 0,
      total_amount DECIMAL(10,2) NOT NULL,
      status ENUM('draft', 'pending', 'paid', 'cancelled', 'refunded') DEFAULT 'pending',
      due_date DATE,
      notes TEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      created_by INT,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      updated_by INT,
      FOREIGN KEY (patient_id) REFERENCES patients(id),
      FOREIGN KEY (appointment_id) REFERENCES appointments(id),
      INDEX idx_invoice_number (invoice_number)
    )`,

        // Invoice Items
        `CREATE TABLE IF NOT EXISTS invoice_items (
      id INT PRIMARY KEY AUTO_INCREMENT,
      invoice_id INT NOT NULL,
      item_type ENUM('consultation', 'lab_test', 'procedure', 'other') NOT NULL,
      description VARCHAR(500) NOT NULL,
      quantity INT DEFAULT 1,
      unit_price DECIMAL(10,2) NOT NULL,
      total_price DECIMAL(10,2) NOT NULL,
      reference_id INT,
      FOREIGN KEY (invoice_id) REFERENCES invoices(id) ON DELETE CASCADE
    )`,

        // Payments
        `CREATE TABLE IF NOT EXISTS payments (
      id INT PRIMARY KEY AUTO_INCREMENT,
      payment_code VARCHAR(20) NOT NULL UNIQUE,
      invoice_id INT NOT NULL,
      amount DECIMAL(10,2) NOT NULL,
      payment_method ENUM('cash', 'card', 'upi', 'netbanking', 'mock_gateway') NOT NULL,
      status ENUM('initiated', 'processing', 'success', 'failed', 'refunded') DEFAULT 'initiated',
      transaction_id VARCHAR(100),
      gateway_response JSON,
      paid_at TIMESTAMP NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      created_by INT,
      FOREIGN KEY (invoice_id) REFERENCES invoices(id)
    )`,

        // System Config
        `CREATE TABLE IF NOT EXISTS system_config (
      id INT PRIMARY KEY AUTO_INCREMENT,
      config_key VARCHAR(100) NOT NULL UNIQUE,
      config_value TEXT NOT NULL,
      description VARCHAR(500),
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      updated_by INT
    )`,

        // Audit Logs
        `CREATE TABLE IF NOT EXISTS audit_logs (
      id BIGINT PRIMARY KEY AUTO_INCREMENT,
      user_id INT,
      action VARCHAR(100) NOT NULL,
      entity_type VARCHAR(100) NOT NULL,
      entity_id INT,
      old_values JSON,
      new_values JSON,
      ip_address VARCHAR(45),
      user_agent TEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      INDEX idx_user_action (user_id, action),
      INDEX idx_entity (entity_type, entity_id),
      INDEX idx_created (created_at)
    )`,
    ];

    // Execute each table creation
    for (const sql of tables) {
        try {
            await connection.execute(sql);
            const tableMatch = sql.match(/CREATE TABLE IF NOT EXISTS (\w+)/);
            if (tableMatch) {
                console.log(`  ✅ Table '${tableMatch[1]}' ready`);
            }
        } catch (error) {
            console.error(`  ❌ Error:`, error.message);
        }
    }

    await connection.end();
    console.log('\n🎉 Migration completed successfully!');
}

migrate().catch(console.error);
