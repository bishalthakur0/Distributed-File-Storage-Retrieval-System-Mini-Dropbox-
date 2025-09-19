## Distributed File Storage & Retrieval System (Mini Dropbox)

This project implements a simplified distributed file storage and retrieval system, mimicking core functionalities of services like Dropbox. It allows users to upload, download, and delete files, with features like file chunking, replication, and metadata management.

### Features

- User Authentication (Signup, Login)
- File Upload (with chunking and simulated replication)
- File Download (with file reconstruction)
- File Deletion
- PostgreSQL Database for metadata storage
- Express.js for RESTful API

### Technologies Used

- **Backend:** Node.js, Express.js, PostgreSQL, `bcryptjs`, `jsonwebtoken`, `multer`
- **Database:** PostgreSQL

### Setup and Installation

#### 1. Prerequisites

- Node.js (LTS version recommended)
- PostgreSQL

#### 2. Clone the repository

```bash
git clone <repository_url>
cd "Distributed File Storage & Retrieval System (Mini Dropbox)"
```

#### 3. Backend Setup

1.  **Navigate to the backend directory:**

    ```bash
    cd backend
    ```

2.  **Install dependencies:**

    ```bash
    npm install
    ```

3.  **Database Configuration:**

    -   Ensure you have a PostgreSQL server running.
    -   Create a new database for the project (e.g., `minidropbox`).
    -   Update the `backend/.env` file with your PostgreSQL connection details and a JWT secret:

        ```
        DB_USER=your_username
        DB_HOST=your_host
        DB_DATABASE=minidropbox
        DB_PASSWORD=your_password
        DB_PORT=5432
        JWT_SECRET=supersecretjwtkey
        ```

    -   **Apply the database schema:**

        Connect to your PostgreSQL database using `psql` or a GUI tool and run the SQL commands from `backend/config/database.sql`:

        ```bash
        psql -U your_username -d minidropbox -f backend/config/database.sql
        ```

4.  **Create uploads directory:**

    ```bash
    mkdir uploads
    ```

5.  **Start the backend server:**

    ```bash
    npm start
    ```

    The backend server will run on `http://localhost:3000`.

### API Endpoints

#### Authentication

-   `POST /api/auth/signup` - Register a new user
-   `POST /api/auth/login` - Log in a user and get a JWT token

#### Files

-   `POST /api/files/upload` - Upload a file (requires authentication)
-   `GET /api/files/:fileId` - Download a file (requires authentication)
-   `DELETE /api/files/:fileId` - Delete a file (requires authentication)

### Future Enhancements

-   Implement actual distributed storage across multiple nodes.
-   Add robust error handling and logging.
-   Implement a frontend application to interact with the backend.
-   Improve security with more advanced authentication and authorization mechanisms.
-   Add file versioning and sharing features.