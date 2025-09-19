-- User Table
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(255) UNIQUE NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Files Table
CREATE TABLE IF NOT EXISTS files (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    file_name VARCHAR(255) NOT NULL,
    file_size BIGINT NOT NULL,
    file_hash VARCHAR(64) NOT NULL, -- SHA-256 hash
    upload_date TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    mime_type VARCHAR(255),
    is_deleted BOOLEAN DEFAULT FALSE
);

-- Chunks Table
CREATE TABLE IF NOT EXISTS chunks (
    id SERIAL PRIMARY KEY,
    file_id INTEGER NOT NULL REFERENCES files(id) ON DELETE CASCADE,
    chunk_index INTEGER NOT NULL,
    chunk_hash VARCHAR(64) NOT NULL,
    node_id VARCHAR(255) NOT NULL, -- Identifier for the storage node
    replication_status JSONB DEFAULT '{}', -- e.g., {"node1": "replicated", "node2": "pending"}
    UNIQUE(file_id, chunk_index, node_id)
);

-- Storage Nodes Table (for admin monitoring)
CREATE TABLE IF NOT EXISTS storage_nodes (
    id SERIAL PRIMARY KEY,
    node_identifier VARCHAR(255) UNIQUE NOT NULL,
    ip_address VARCHAR(255) NOT NULL,
    port INTEGER NOT NULL,
    status VARCHAR(50) DEFAULT 'active', -- active, inactive, failed
    last_heartbeat TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    total_space BIGINT DEFAULT 0, -- Total space in bytes
    used_space BIGINT DEFAULT 0 -- Used space in bytes
);