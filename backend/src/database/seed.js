const bcrypt = require('bcryptjs');
const db = require('../config/database');

async function seed() {
    console.log('🌱 Starting database seeding...\n');

    try {
        // Seed Roles
        console.log('📌 Seeding roles...');
        const roles = ['admin', 'doctor', 'receptionist', 'lab_technician', 'patient'];
        for (const role of roles) {
            await db.query(
                'INSERT IGNORE INTO roles (name, description) VALUES (?, ?)',
                [role, `${role.charAt(0).toUpperCase() + role.slice(1).replace('_', ' ')} role`]
            );
        }
        console.log('  ✅ Roles seeded');

        // Get role IDs
        const roleRecords = await db.query('SELECT * FROM roles');
        const roleMap = roleRecords.reduce((acc, r) => ({ ...acc, [r.name]: r.id }), {});

        // Seed Admin User
        console.log('\n📌 Seeding admin user...');
        const adminPassword = await bcrypt.hash('Admin@123', 12);
        await db.query(
            'INSERT IGNORE INTO users (email, password_hash, role_id, is_active) VALUES (?, ?, ?, TRUE)',
            ['admin@hospital.com', adminPassword, roleMap.admin]
        );
        console.log('  ✅ Admin: admin@hospital.com / Admin@123');

        // Seed Departments
        console.log('\n📌 Seeding departments...');
        const departments = [
            { name: 'General Medicine', description: 'Primary care and internal medicine' },
            { name: 'Cardiology', description: 'Heart and cardiovascular system' },
            { name: 'Orthopedics', description: 'Bones, joints, and muscles' },
            { name: 'Pediatrics', description: 'Child healthcare' },
            { name: 'Gynecology', description: "Women's health" },
            { name: 'Dermatology', description: 'Skin conditions' },
            { name: 'Neurology', description: 'Brain and nervous system' },
            { name: 'ENT', description: 'Ear, nose, and throat' },
        ];

        for (const dept of departments) {
            await db.query(
                'INSERT IGNORE INTO departments (name, description) VALUES (?, ?)',
                [dept.name, dept.description]
            );
        }
        console.log('  ✅ Departments seeded');

        // Get department IDs
        const deptRecords = await db.query('SELECT * FROM departments');
        const deptMap = deptRecords.reduce((acc, d) => ({ ...acc, [d.name]: d.id }), {});

        // Seed Doctors
        console.log('\n📌 Seeding doctors...');
        const doctors = [
            { email: 'dr.smith@hospital.com', first: 'John', last: 'Smith', dept: 'General Medicine', spec: 'Internal Medicine', fee: 500 },
            { email: 'dr.johnson@hospital.com', first: 'Emily', last: 'Johnson', dept: 'Cardiology', spec: 'Interventional Cardiology', fee: 800 },
            { email: 'dr.williams@hospital.com', first: 'Michael', last: 'Williams', dept: 'Orthopedics', spec: 'Sports Medicine', fee: 700 },
        ];

        const doctorPassword = await bcrypt.hash('Doctor@123', 12);
        for (const doc of doctors) {
            // Create user
            const userResult = await db.query(
                'INSERT IGNORE INTO users (email, password_hash, role_id, is_active) VALUES (?, ?, ?, TRUE)',
                [doc.email, doctorPassword, roleMap.doctor]
            );

            if (userResult.insertId) {
                // Create doctor record
                const empCode = `DOC${Date.now().toString(36).toUpperCase()}`;
                await db.query(
                    `INSERT INTO doctors (user_id, employee_code, first_name, last_name, department_id, specialization, consultation_fee, experience_years, qualification)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                    [userResult.insertId, empCode, doc.first, doc.last, deptMap[doc.dept], doc.spec, doc.fee, 10, 'MBBS, MD']
                );

                // Add schedule (Mon-Fri, 9 AM - 5 PM)
                const doctorRecord = await db.queryOne('SELECT id FROM doctors WHERE user_id = ?', [userResult.insertId]);
                const days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'];
                for (const day of days) {
                    await db.query(
                        'INSERT INTO doctor_schedules (doctor_id, day_of_week, start_time, end_time, slot_duration_minutes) VALUES (?, ?, ?, ?, ?)',
                        [doctorRecord.id, day, '09:00:00', '17:00:00', 15]
                    );
                }
            }
        }
        console.log('  ✅ Doctors seeded (password: Doctor@123)');

        // Seed Receptionist
        console.log('\n📌 Seeding receptionist...');
        const receptionistPassword = await bcrypt.hash('Reception@123', 12);
        await db.query(
            'INSERT IGNORE INTO users (email, password_hash, role_id, is_active) VALUES (?, ?, ?, TRUE)',
            ['reception@hospital.com', receptionistPassword, roleMap.receptionist]
        );
        console.log('  ✅ Receptionist: reception@hospital.com / Reception@123');

        // Seed Lab Technician
        console.log('\n📌 Seeding lab technician...');
        const labPassword = await bcrypt.hash('Lab@123456', 12);
        await db.query(
            'INSERT IGNORE INTO users (email, password_hash, role_id, is_active) VALUES (?, ?, ?, TRUE)',
            ['lab@hospital.com', labPassword, roleMap.lab_technician]
        );
        console.log('  ✅ Lab Tech: lab@hospital.com / Lab@123456');

        // Seed Lab Test Catalog
        console.log('\n📌 Seeding lab test catalog...');
        const tests = [
            { code: 'CBC', name: 'Complete Blood Count', price: 300, hours: 4 },
            { code: 'LFT', name: 'Liver Function Test', price: 500, hours: 6 },
            { code: 'KFT', name: 'Kidney Function Test', price: 500, hours: 6 },
            { code: 'LIPID', name: 'Lipid Profile', price: 600, hours: 8 },
            { code: 'THYROID', name: 'Thyroid Profile', price: 700, hours: 24 },
            { code: 'URINE', name: 'Urine Routine', price: 150, hours: 2 },
            { code: 'XRAY', name: 'X-Ray', price: 400, hours: 1 },
            { code: 'ECG', name: 'Electrocardiogram', price: 300, hours: 1 },
        ];

        for (const test of tests) {
            await db.query(
                'INSERT IGNORE INTO lab_test_catalog (test_code, test_name, price, turnaround_hours) VALUES (?, ?, ?, ?)',
                [test.code, test.name, test.price, test.hours]
            );
        }
        console.log('  ✅ Lab tests seeded');

        // Seed System Config
        console.log('\n📌 Seeding system configuration...');
        const configs = [
            { key: 'gst_rate', value: '18', desc: 'GST percentage' },
            { key: 'hospital_name', value: 'Smart Hospital', desc: 'Hospital name' },
            { key: 'hospital_address', value: '123 Medical Lane, Health City - 400001', desc: 'Hospital address' },
            { key: 'hospital_phone', value: '+91-22-12345678', desc: 'Hospital phone' },
            { key: 'hospital_email', value: 'info@smarthospital.com', desc: 'Hospital email' },
            { key: 'hospital_hours', value: 'Mon-Sat: 8:00 AM - 8:00 PM', desc: 'Operating hours' },
        ];

        for (const cfg of configs) {
            await db.query(
                'INSERT IGNORE INTO system_config (config_key, config_value, description) VALUES (?, ?, ?)',
                [cfg.key, cfg.value, cfg.desc]
            );
        }
        console.log('  ✅ System config seeded');

        console.log('\n🎉 Seeding completed successfully!\n');
        console.log('═══════════════════════════════════════════════════');
        console.log('TEST CREDENTIALS:');
        console.log('───────────────────────────────────────────────────');
        console.log('Admin:        admin@hospital.com      / Admin@123');
        console.log('Doctor:       dr.smith@hospital.com   / Doctor@123');
        console.log('Receptionist: reception@hospital.com  / Reception@123');
        console.log('Lab Tech:     lab@hospital.com        / Lab@123456');
        console.log('═══════════════════════════════════════════════════\n');

        process.exit(0);
    } catch (error) {
        console.error('❌ Seeding error:', error.message);
        process.exit(1);
    }
}

seed();
