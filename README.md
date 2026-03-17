💬 Chatsphere – Real-Time MERN Chat Application

Chatsphere is a full-stack real-time chat application built using the MERN stack. It enables users to communicate instantly with live messaging, online status tracking, and image sharing.

🚀 Features

⚡ Real-Time Messaging using Socket.io

🟢 Online/Offline Status (live user presence tracking)

💬 Instant Chat Updates without page refresh

🖼️ Image Sharing via Cloudinary

🎨 Multiple Themes using DaisyUI

👤 User Profile Management (update profile, avatar, etc.)

🔐 Authentication & Authorization using JWT + Cookies

🚪 Secure Login & Logout System

⚙️ Settings Page for customization

🛠️ Tech Stack

Frontend:

React.js

Tailwind CSS

DaisyUI

Backend:

Node.js

Express.js

Database:

MongoDB (Mongoose)

Real-Time Communication:

Socket.io

Authentication:

JWT (JSON Web Token)

Cookies

⚙️ Installation & Setup
1️⃣ Clone the repository
git clone https://github.com/your-username/chatsphere.git
cd chatsphere
2️⃣ Setup Backend
cd backend
npm install

Create a .env file in backend:

PORT=5001
MONGO_URI=your_mongodb_uri
JWT_SECRET=your_secret_key

CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

Run backend:

npm run dev
3️⃣ Setup Frontend
cd frontend
npm install
npm run dev
🔌 Socket.io Functionality

Tracks active users in real-time

Emits events for:

User connection/disconnection

Sending & receiving messages

Updates UI instantly without refresh

🔐 Authentication Flow

User logs in → JWT is generated

Token stored in cookies

Protected routes verified using middleware

Logout clears cookies securely
Image Handling:

Cloudinary
