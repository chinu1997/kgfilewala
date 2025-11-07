# KGFILEWALA Backend API

This is a Node.js and Express backend server to provide a professional API for the KGFILEWALA frontend application. It connects to a MySQL database and provides endpoints for user authentication and fetching product data.

## Setup Instructions

### 1. Configure Environment Variables

Create a file named `.env` in this `server/` directory by copying the `.env.example` file:

```bash
cp .env.example .env
```

Now, open the `.env` file and fill in your actual database credentials. Also, **it is critical** that you replace `your-super-secret-jwt-key...` with a long, random, and secret string for signing authentication tokens.

### 2. Set Up the Database

-   Connect to your Hostinger MySQL database using a tool like phpMyAdmin, TablePlus, or the command line.
-   Execute the SQL commands in the `init-db.sql` file. This will create the necessary `users` and `products` tables and populate them with the initial data required by the application. This only needs to be done once.

### 3. Install Dependencies

Navigate to this directory in your terminal and run:

```bash
npm install
```

This will download all the necessary packages defined in `package.json`.

### 4. Run the Server

To start the API server, run:

```bash
npm start
```

The server will start on the port specified in your `.env` file (default is `3001`). The frontend application will now be able to communicate with this server to fetch data and authenticate users.

## API Endpoints

-   `GET /api/products`: Returns a list of all products.
-   `POST /api/auth/register`: Registers a new user. Expects `{ email, password, mobileNumber, name }`.
-   `POST /api/auth/login`: Logs in a user. Expects `{ email, password }`.

## Next Steps

This is a foundational backend. To fully migrate the application, you would need to:

-   Create API endpoints for all other data types (Categories, Notifications, etc.).
-   Implement authenticated endpoints (using the JWT) for actions like updating a profile, making a purchase, or admin actions.
-   Refactor the corresponding functions in the frontend's `AppContext.tsx` to use `fetch` to call these new endpoints.
