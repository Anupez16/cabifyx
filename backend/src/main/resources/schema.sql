-- CabifyX Database Schema for PostgreSQL
-- This file is OPTIONAL - Hibernate will auto-create tables with ddl-auto: update
-- Use this file if you want to manually create tables or for reference

-- ============================================
-- Table: users
-- ============================================
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(50) NOT NULL DEFAULT 'USER',
    wallet_balance DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- Table: drivers
-- ============================================
CREATE TABLE IF NOT EXISTS drivers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    vehicle_type VARCHAR(50) NOT NULL,
    vehicle_number VARCHAR(50) UNIQUE NOT NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'AVAILABLE',
    current_location VARCHAR(255) NOT NULL,
    latitude DECIMAL(10, 8),
    longitude DECIMAL(11, 8)
);

-- ============================================
-- Table: rides
-- ============================================
CREATE TABLE IF NOT EXISTS rides (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    driver_id UUID,
    pickup VARCHAR(255) NOT NULL,
    destination VARCHAR(255) NOT NULL,
    ride_type VARCHAR(50) NOT NULL,
    vehicle_type VARCHAR(50) NOT NULL,
    fare DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    status VARCHAR(50) NOT NULL DEFAULT 'WAITING',
    distance_km DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    share_bench_id UUID,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    started_at TIMESTAMP,
    completed_at TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- ============================================
-- Table: share_benches
-- ============================================
CREATE TABLE IF NOT EXISTS share_benches (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    pickup VARCHAR(255) NOT NULL,
    destination VARCHAR(255) NOT NULL,
    vehicle_type VARCHAR(50) NOT NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'WAITING',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- Table: bench_users (Many-to-Many relationship)
-- ============================================
CREATE TABLE IF NOT EXISTS bench_users (
    bench_id UUID NOT NULL,
    user_id UUID NOT NULL,
    PRIMARY KEY (bench_id, user_id),
    FOREIGN KEY (bench_id) REFERENCES share_benches(id) ON DELETE CASCADE
);

-- ============================================
-- Table: bench_confirmations
-- ============================================
CREATE TABLE IF NOT EXISTS bench_confirmations (
    bench_id UUID NOT NULL,
    confirmed_user_id UUID NOT NULL,
    PRIMARY KEY (bench_id, confirmed_user_id),
    FOREIGN KEY (bench_id) REFERENCES share_benches(id) ON DELETE CASCADE
);

-- ============================================
-- Table: messages
-- ============================================
CREATE TABLE IF NOT EXISTS messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    bench_id UUID NOT NULL,
    sender_id UUID NOT NULL,
    content TEXT NOT NULL,
    sender_name VARCHAR(255),
    timestamp TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (bench_id) REFERENCES share_benches(id) ON DELETE CASCADE,
    FOREIGN KEY (sender_id) REFERENCES users(id) ON DELETE CASCADE
);

-- ============================================
-- Table: payments
-- ============================================
CREATE TABLE IF NOT EXISTS payments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    ride_id UUID NOT NULL,
    user_id UUID NOT NULL,
    amount DECIMAL(10, 2) NOT NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'PENDING',
    description VARCHAR(500),
    payment_time TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (ride_id) REFERENCES rides(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- ============================================
-- Table: notifications
-- ============================================
CREATE TABLE IF NOT EXISTS notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    message VARCHAR(500) NOT NULL,
    type VARCHAR(50) NOT NULL,
    is_read BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- ============================================
-- Indexes for better query performance
-- ============================================

-- Users
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);

-- Drivers
CREATE INDEX IF NOT EXISTS idx_drivers_status ON drivers(status);
CREATE INDEX IF NOT EXISTS idx_drivers_vehicle_type ON drivers(vehicle_type);

-- Rides
CREATE INDEX IF NOT EXISTS idx_rides_user_id ON rides(user_id);
CREATE INDEX IF NOT EXISTS idx_rides_driver_id ON rides(driver_id);
CREATE INDEX IF NOT EXISTS idx_rides_status ON rides(status);
CREATE INDEX IF NOT EXISTS idx_rides_created_at ON rides(created_at);

-- Share Benches
CREATE INDEX IF NOT EXISTS idx_benches_status ON share_benches(status);
CREATE INDEX IF NOT EXISTS idx_benches_pickup_destination ON share_benches(pickup, destination);

-- Messages
CREATE INDEX IF NOT EXISTS idx_messages_bench_id ON messages(bench_id);
CREATE INDEX IF NOT EXISTS idx_messages_timestamp ON messages(timestamp);

-- Payments
CREATE INDEX IF NOT EXISTS idx_payments_user_id ON payments(user_id);
CREATE INDEX IF NOT EXISTS idx_payments_ride_id ON payments(ride_id);
CREATE INDEX IF NOT EXISTS idx_payments_status ON payments(status);

-- Notifications
CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_is_read ON notifications(is_read);

-- ============================================
-- Sample Data (Optional - for testing)
-- ============================================

-- Insert sample admin user (password: admin123)
-- Password is BCrypt encoded
INSERT INTO users (id, name, email, password, role, wallet_balance)
VALUES (
    gen_random_uuid(),
    'Admin User',
    'admin@cabifyx.com',
    '$2a$10$N9qo8uLOickgx2ZMRZoMye1L/yLKHNJyHFdMH7P9n7Nq1Qn5xJXNe',
    'ADMIN',
    5000.00
) ON CONFLICT (email) DO NOTHING;

-- Insert sample driver (password: driver123)
INSERT INTO users (id, name, email, password, role, wallet_balance)
VALUES (
    '11111111-1111-1111-1111-111111111111',
    'John Driver',
    'driver@cabifyx.com',
    '$2a$10$N9qo8uLOickgx2ZMRZoMye1L/yLKHNJyHFdMH7P9n7Nq1Qn5xJXNe',
    'DRIVER',
    2000.00
) ON CONFLICT (email) DO NOTHING;

INSERT INTO drivers (id, name, vehicle_type, vehicle_number, status, current_location)
VALUES (
    '11111111-1111-1111-1111-111111111111',
    'John Driver',
    'CAR',
    'DL-01-AB-1234',
    'AVAILABLE',
    'Downtown'
) ON CONFLICT (id) DO NOTHING;

-- Insert sample regular user (password: user123)
INSERT INTO users (id, name, email, password, role, wallet_balance)
VALUES (
    gen_random_uuid(),
    'Test User',
    'user@cabifyx.com',
    '$2a$10$N9qo8uLOickgx2ZMRZoMye1L/yLKHNJyHFdMH7P9n7Nq1Qn5xJXNe',
    'USER',
    1000.00
) ON CONFLICT (email) DO NOTHING;

-- ============================================
-- End of Schema
-- ============================================