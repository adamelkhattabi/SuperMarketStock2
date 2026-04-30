# 🛒 Supermarket Stock Management System

A full-stack inventory management application built with the PERN stack (PostgreSQL, Express.js, React.js, Node.js).

## 📋 Quick Installation & Launch Guide (5-10 minutes)

### 🎯 Prerequisites Checklist
- [ ] Node.js installed (v14+)
- [ ] PostgreSQL installed (v12+)
- [ ] Git installed
- [ ] Code editor (VS Code recommended)

---

### 🚀 Step-by-Step Launch Guide

#### **Step 1: Clone the Project**
```bash
git clone https://github.com/adamelkhattabi/supermarket-stock-management.git
cd supermarket-stock-management
Step 2: Set Up the Database
Option 1: Using pgAdmin (Easiest for beginners)

Open pgAdmin 4

Click on Servers → PostgreSQL (enter password if asked)

Right-click Databases → Create → Database

Name: supermarket_db2

Click Save

Right-click supermarket_db2 → Query Tool

Copy and paste this complete SQL script:

sql
-- Create categories table
CREATE TABLE categories (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    description TEXT
);

-- Create products table
CREATE TABLE products (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(200) NOT NULL,
    description TEXT,
    category_id BIGINT REFERENCES categories(id) ON DELETE SET NULL,
    price DECIMAL(10,2) NOT NULL CHECK (price >= 0),
    stock_quantity INTEGER NOT NULL DEFAULT 0 CHECK (stock_quantity >= 0),
    low_stock_threshold INTEGER DEFAULT 5,
    sku VARCHAR(50) UNIQUE,
    image_url TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create inventory movements table
CREATE TABLE inventory_movements (
    id BIGSERIAL PRIMARY KEY,
    product_id BIGINT REFERENCES products(id) ON DELETE CASCADE,
    quantity_change INTEGER NOT NULL,
    previous_quantity INTEGER NOT NULL,
    new_quantity INTEGER NOT NULL,
    reason VARCHAR(100),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Auto-update function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create trigger
CREATE TRIGGER update_products_updated_at 
    BEFORE UPDATE ON products 
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();
Click the Play (▶️) button or press F5

You should see "CREATE TABLE" messages - ✅ Database ready!

Option 2: Using Command Line (For advanced users)

bash
# Open terminal/command prompt
psql -U postgres

# Run these commands one by one
CREATE DATABASE supermarket_db2;
\c supermarket_db2

# Then paste the SQL script from above
# Exit with: \q
Step 3: Configure and Start Backend
bash
# Open a terminal in the project folder
cd backend

# Install backend dependencies
npm install

# Create environment file (Windows)
echo DB_HOST=localhost > .env
echo DB_USER=postgres >> .env
echo DB_PASSWORD=YOUR_PASSWORD_HERE >> .env
echo DB_NAME=supermarket_db2 >> .env
echo DB_PORT=5432 >> .env
echo PORT=5000 >> .env

# For Mac/Linux users:
# touch .env
# Then open .env in a text editor and add:
# DB_HOST=localhost
# DB_USER=postgres
# DB_PASSWORD=YOUR_PASSWORD_HERE
# DB_NAME=supermarket_db2
# DB_PORT=5432
# PORT=5000

# ⚠️ IMPORTANT: Replace "YOUR_PASSWORD_HERE" with your actual PostgreSQL password

# Start the backend server
npm run dev
# OR
nodemon server.js
✅ You should see: Server running on port 5000

Keep this terminal open! Don't close it.

Step 4: Start the Frontend
bash
# Open a NEW terminal/command prompt
# Navigate to frontend folder
cd frontend

# Install frontend dependencies
npm install

# Start React app
npm start
✅ You should see: Compiled successfully! and browser opens automatically

Step 5: Use the Application
Your browser should automatically open to: http://localhost:3000

Test it works:

Click "➕ Add Category"

Enter: "Beverages"

Click Save

Click "➕ Add Product"

Name: "Coca Cola 1.5L"

Price: 2.50

Stock: 50

Category: Select "Beverages"

Click Save

You should see your product appear!

Try the ➕ and ➖ buttons to update stock

🐛 Common Problems & Solutions
Problem	Solution
"Error: Connection refused"	PostgreSQL isn't running. Start it from Services (Windows) or sudo service postgresql start (Linux/Mac)
"Password authentication failed"	Check your .env file password matches PostgreSQL password
"Port 5000 already in use"	Change PORT in .env to 5001 or stop other apps using port 5000
"Database 'supermarket_db2' does not exist"	You forgot to create the database in Step 2
Module not found errors	Run npm install again in both backend and frontend folders
Blank page or API errors	Make sure backend is running (Step 3 terminal is still open)
📞 Need Help?
If you're stuck at any step:

Check the Troubleshooting section below

Verify each prerequisite is installed:

bash
node --version    # Should show v14 or higher
npm --version     # Should show v6 or higher
psql --version    # Should show psql (PostgreSQL) 12+
git --version     # Should show git version 2+
Make sure you have:

PostgreSQL running (check system tray or services)

Backend terminal still open (don't close it!)

Frontend terminal still open (don't close it!)

Both terminals in the correct folders

✨ Features
Product Management - Add, view, and manage products with images

Category Management - Organize products by categories

Stock Tracking - Real-time stock updates with transaction logging

Low Stock Alerts - Visual warnings when products fall below threshold

Inventory Auditing - Complete history of all stock changes

Responsive Design - Bootstrap-powered UI

🚀 Tech Stack
Frontend: React.js, Bootstrap 5, Axios

Backend: Node.js, Express.js

Database: PostgreSQL

Tools: pgAdmin, Nodemon

📁 Project Structure
text
supermarket-stock-management/
├── backend/
│   ├── src/
│   │   └── db.js           # Database connection
│   ├── server.js            # Express server & API routes
│   ├── package.json
│   └── .env                 # Environment variables (create this!)
├── frontend/
│   ├── src/
│   │   ├── App.js           # Main React component
│   │   ├── api.js           # API service layer
│   │   └── App.css          # Custom styles
│   ├── package.json
│   └── public/
└── README.md
🔌 API Endpoints
Method	Endpoint	Description
GET	/api/products	Get all products with category names
POST	/api/products	Add a new product
PATCH	/api/products/:id/stock	Update product stock
GET	/api/categories	Get all categories
POST	/api/categories	Add a new category
🎥 Demo Walkthrough
Once running, you can:

Create Categories: Organize your products (e.g., Dairy, Meat, Vegetables)

Add Products: Enter product details, price, and initial stock

Manage Inventory: Use +/- buttons to track sales and restocking

Monitor Low Stock: Products below threshold turn red with warning

🚀 Deployment
Deploy Backend (Render/Railway)
Push code to GitHub

Create a new Web Service on Render

Connect your repository

Add environment variables

Deploy

Deploy Frontend (Vercel/Netlify)
bash
cd frontend
npm run build
# Deploy the 'build' folder to Vercel or Netlify
