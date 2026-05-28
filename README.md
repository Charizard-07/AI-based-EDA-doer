# ⚡ AutoEDA Studio

> **Raw data in. Clarity out.**

An AI-powered Exploratory Data Analysis (EDA) tool that automatically analyzes your CSV dataset, recommends data cleaning strategies, and lets you apply transforms with a single click — no coding required.

---

## 🚀 Features

- **AI-Powered Analysis** — Upload any CSV and get instant AI recommendations for every column
- **Missing Value Imputation** — Mean, median, mode, constant, or drop rows
- **Outlier Detection & Treatment** — IQR cap, Z-score cap, or drop outliers
- **Smart Encoding** — Label encoding or one-hot encoding for categorical columns
- **Scaling & Normalization** — Standard, MinMax, or Robust scaling
- **Feature Correlation** — Drop redundant or high-null columns
- **Data Type Fixing** — Auto-detect and fix column types
- **Audit Log** — Plain English explanation of every change made
- **Download Cleaned CSV** — Export your fully cleaned dataset instantly
- **Authentication** — Secure JWT-based login and signup system

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React.js |
| Backend | FastAPI (Python) |
| AI Engine | Groq API (LLaMA 3.3 70B) |
| Data Processing | Pandas, Scikit-learn |
| Authentication | JWT + Bcrypt |
| Deployment | Vercel (frontend) + Render (backend) |

---

## 📸 Screenshots

> Login Page
![Login Page](screenshots/login.png)

> Dashboard
![Dashboard](screenshots/dashboard.png)

---

## ⚙️ Local Setup

### Prerequisites
- Python 3.10+
- Node.js 18+
- Groq API Key (free at [console.groq.com](https://console.groq.com))

### Backend Setup

```bash
# Clone the repo
git clone https://github.com/Charizard-07/AI-based-EDA-doer.git
cd AI-based-EDA-doer

# Create and activate virtual environment
python -m venv .venv
.venv\Scripts\activate  # Windows
source .venv/bin/activate  # Mac/Linux

# Install dependencies
pip install -r backend/requirements.txt

# Create .env file in backend/
echo "GROQ_API_KEY=your_groq_api_key_here" > backend/.env

# Run backend
cd backend
uvicorn main:app --reload
```

### Frontend Setup

```bash
# In a new terminal
cd frontend
npm install
npm start
```

App will be running at `http://localhost:3000` 🚀

---

## 🔌 API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/register` | Create new account |
| POST | `/login` | Login and get JWT token |
| GET | `/me` | Get current user info |
| POST | `/upload` | Upload CSV and get AI recommendations |
| POST | `/preview/{session_id}` | Apply transforms and preview result |
| GET | `/download/{session_id}` | Download cleaned CSV |

---

## 🧠 How It Works

1. **Upload** your CSV file
2. **AI analyzes** every column — data type, null percentage, distribution, unique values
3. **Recommendations** are shown per column with reasoning
4. **Override** any AI decision using the dropdowns
5. **Apply transforms** to see a live preview of cleaned data
6. **Download** the final cleaned CSV with audit log

---

## 📁 Project Structure

```
autoeda-studio/
├── backend/
│   ├── main.py          # FastAPI app & endpoints
│   ├── eda_engine.py    # Pandas transformation logic
│   ├── ai_analyst.py    # Groq AI integration
│   ├── auth.py          # JWT authentication
│   ├── users.py         # User management
│   └── requirements.txt
└── frontend/
    └── src/
        ├── App.js
        ├── AuthContext.js
        └── components/
            ├── Login.js
            ├── UploadZone.js
            ├── Dashboard.js
            ├── ColumnCard.js
            └── AuditLog.js
```

---

## 🙌 Contributing

Pull requests are welcome! For major changes, please open an issue first.

---

## 📄 License

MIT License — feel free to use this project for learning or building on top of it.

---

<p align="center">Built with ❤️ by <a href="https://github.com/Charizard-07">Shashwat Shekhar</a></p>
