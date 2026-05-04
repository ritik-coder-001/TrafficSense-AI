# TrafficSense AI 🚗🚦

> An AI-based traffic prediction and intelligent route planning system.

TrafficSense AI is a comprehensive full-stack application designed to provide intelligent navigation solutions. It combines real-time route planning, advanced AI-based traffic prediction, user authentication, and comprehensive history tracking into a single, unified geospatial intelligence hub.

---

## ✨ Features

- **Intelligent Route Planning**: Get optimized routes from source to destination.
- **AI Traffic Prediction**: Leverage machine learning models to forecast traffic density and suggest the best possible routes.
- **User Authentication**: Secure signup and login functionality to keep user data private.
- **History Tracking**: Maintain a persistent history of searched routes and user activity.
- **Multi-Language Support**: Accessible in multiple languages (English, Hindi, Hinglish).
- **Interactive Map Visualizations**: High-performance 2D/3D map rendering for geographic navigation.

## 🛠 Tech Stack

- **Frontend**: React (Vite), TailwindCSS, MapBox / Leaflet
- **Backend**: Node.js, Express.js
- **Database**: MongoDB (Mongoose)
- **Machine Learning**: Python, Flask (ML Service)

---

## 📁 Repository Structure

We recommend a monorepo structure to keep the entire stack in one place:

```text
TrafficSense-AI/
├── frontend/          # React (Vite) application
│   ├── src/
│   ├── public/
│   ├── package.json
│   └── vite.config.js
├── backend/           # Node.js + Express API server
│   ├── models/
│   ├── routes/
│   ├── controllers/
│   └── package.json
├── ml-service/        # Python ML microservice for traffic prediction
│   ├── app.py
│   ├── model.pkl
│   └── requirements.txt
├── .gitignore         # Ignores node_modules, .env, build files, etc.
└── README.md          # Project documentation
```

---

## ⚙️ Environment Variables

To run this project, you will need to add the following environment variables. Create a `.env` file in both the `frontend` and `backend` directories.

### Backend (`backend/.env`)
```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret_key
ML_SERVICE_URL=http://localhost:5001 # URL for the Python ML service
```

### Frontend (`frontend/.env`)
```env
VITE_API_BASE_URL=http://localhost:5000/api
VITE_MAP_API_KEY=your_map_provider_api_key (e.g., Mapbox)
```

> **Note:** Never commit your `.env` files to GitHub. They are safely ignored by the provided `.gitignore`.

---

## 🚀 Installation & Setup

Follow these steps to run the application locally.

### 1. Clone the repository
```bash
git clone https://github.com/ritik-coder-001/TrafficSense-AI.git
cd TrafficSense-AI
```

### 2. Setup Database
Ensure you have MongoDB running locally or have a MongoDB Atlas connection string ready to place in your `backend/.env` file.

### 3. Install Dependencies & Run

**Backend:**
```bash
cd backend
npm install
npm run dev
```

**Frontend:**
```bash
cd frontend
npm install
npm run dev
```

**ML Service (Optional/If applicable):**
```bash
cd ml-service
python -m venv venv
source venv/bin/activate # On Windows use: venv\Scripts\activate
pip install -r requirements.txt
python app.py
```

---

## 📸 Screenshots

*(Add your screenshots here by placing images in a `docs` or `assets` folder and linking them like below)*

![Dashboard Preview](https://via.placeholder.com/800x400.png?text=Dashboard+Preview)
*Intelligent Route Planning Dashboard*

![Traffic Prediction](https://via.placeholder.com/800x400.png?text=Traffic+Prediction)
*AI Traffic Prediction in Action*

---

## 🤝 Contributing

Contributions, issues, and feature requests are welcome! Feel free to check the [issues page](https://github.com/ritik-coder-001/TrafficSense-AI/issues).

## 📝 License

This project is licensed under the MIT License.
