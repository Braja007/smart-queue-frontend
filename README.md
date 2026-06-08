# SmartQueue — University Queue Management 🎓✨

SmartQueue is a modern, premium full-stack web application designed to streamline queue and appointment management for university administrative offices (such as Academics, Financial Aid, Examination, and Admissions). 

By offering a virtual token dispatch system, real-time queue tracking, and peak-hour analytics, SmartQueue eliminates physical lines and empowers students to own their time.

---

## 🚀 Key Features

* **Role-Based Access Control:** Secure, customized portals tailored for Students, Office Staff, and Administrators.
* **Virtual Token Dispatch:** Students can remotely book a spot in line for specific university offices and track their expected wait times.
* **Real-time Queue Management:** Office staff have a dedicated dashboard to call, complete, or skip tokens efficiently.
* **Advanced Analytics Dashboard:** Administrators can view peak-hour data, identify the busiest offices, and track daily service completion rates via dynamic charts.
* **Immersive UI/UX:** Features a state-of-the-art glassmorphic design, smooth CSS animations, Lottie integrations, and an interactive Vanta.js animated background.

---

## 🛠️ Technology Stack

**Frontend (Client)**
* **Core:** React, Vite (for lightning-fast bundling)
* **Styling:** Custom Vanilla CSS (Glassmorphism, CSS Variables, Flexbox/Grid)
* **Animations:** Lottie-React, Framer Motion (page transitions), Vanta.js + Three.js (dynamic backgrounds)
* **Routing & API:** React Router DOM, Axios

**Backend (Server)**
* **Core:** Node.js, Express.js
* **Database:** MongoDB (via Mongoose ODM)
* **Authentication:** JSON Web Tokens (JWT) & bcrypt

---

## 💻 Running Locally

### 1. Prerequisites
Ensure you have [Node.js](https://nodejs.org/) installed on your machine. You will also need a MongoDB database (local or Atlas) running for the backend.

### 2. Installation
Clone the repository and install the frontend dependencies:

```bash
git clone https://github.com/YOUR_USERNAME/smartqueue-frontend.git
cd smartqueue-frontend
npm install
```

### 3. Environment Variables
Create a `.env` file in the root of the frontend directory to connect to your backend API:

```env
VITE_API_URL=http://localhost:5000
```
*(Note: Change this to your deployed backend URL in production!)*

### 4. Start the Development Server
```bash
npm run dev
```
The application will instantly launch at `http://localhost:3000`.

---

## 🌐 Deployment to Netlify

This project is fully configured for seamless continuous deployment via Netlify.

1. Push your code to a GitHub repository.
2. In Netlify, click **"Import an existing project"** and select your GitHub repo.
3. Netlify will automatically detect the included `netlify.toml` file (which specifies `npm run build` and the `dist` folder).
4. **Important:** Go to Site Settings > Environment Variables in Netlify and add `VITE_API_URL` with your live backend server URL before deploying.
5. React Router support is built-in thanks to the included `public/_redirects` file!

---
*Designed and built with modern web aesthetics in mind.*
