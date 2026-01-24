# SeuMart – Web Project

SeuMart is a full-stack MERN-based e-commerce web application that supports multi-role users (Admin, Seller, Buyer), secure authentication, product management, order processing, and online payments using Stripe.

---

## 👥 Project Group Members

| Name | Student ID |
|------|------------|
| Member 1 Name | ID-XXXX |
| Member 2 Name | ID-XXXX |
| Member 3 Name | ID-XXXX |
| Member 4 Name | ID-XXXX |

---

## 🧱 Project Structure

SeuMart-Web-Project/
│
├── admin/ → Admin dashboard (Vite + React)
├── client/ → User-facing frontend (Vite + React)
├── server/ → Backend API (Node.js + Express + MongoDB)
├── README.md
└── .gitignore


---


## 🚀 Technologies Used

- Frontend: React.js, Vite, Tailwind CSS  
- Backend: Node.js, Express.js  
- Database: MongoDB  
- Authentication: JWT, bcrypt  
- Payment Integration: Stripe  
- Image Storage: Cloudinary  
- Deployment: Vercel / Netlify  

---

## 📥 Clone the Repository

```bash
git clone https://github.com/<your-username>/SeuMart-Web-Project.git
cd SeuMart-Web-Project



⚙️ Environment Variables Setup

Create a .env file in each folder as shown below.

🔹 Client (/client/.env)
VITE_SERVER_URL=http://localhost:5000
VITE_BACKEND_URL=http://localhost:5000/api
VITE_STRIPE_PUBLISHABLE_KEY=your_stripe_publishable_key

🔹 Admin (/admin/.env)
VITE_SERVER_URL=http://localhost:5000


🔹 Server (/server/.env)
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
JWT_REFRESH_SECRET=your_jwt_refresh_secret
JWT_EXPIRES_IN=1d
JWT_REFRESH_EXPIRES_IN=7d
SESSION_SECRET=your_session_secret
CLOUDINARY_CLOUD_NAME=your_cloudinary_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret
STRIPE_SECRET_KEY=your_stripe_secret_key
STRIPE_WEBHOOK_SECRET=your_stripe_webhook_secret
CLIENT_URL=http://localhost:5173
ADMIN_URL=http://localhost:5174
PORT=5000


📦 Install Dependencies
Backend
cd server
npm install

Client
cd ../client
npm install

Admin
cd ../admin
npm install

▶️ Run the Project (Development)
Start Backend Server
cd server
npm run dev

Start Client (User Side)
cd ../client
npm run dev

Start Admin Panel
cd ../admin
npm run dev


🌐 Access URLs (Default)
Client: http://localhost:5173
Admin Panel: http://localhost:5174
Backend API: http://localhost:5000