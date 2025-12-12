# 🚀 AI News-to-Post Studio  
Transform real-time news into social-ready content using LLMs.

This project takes a topic → fetches the latest news → and turns the selected articles into:
- 3 content hooks  
- 1 short caption  
- 1 AI image prompt  

Perfect for social media creators, marketers, founders, and content strategists.

---

## 📌 Features

### 🔍 Topic Search
- User enters any industry/topic.
- Backend fetches real-time news articles (5 results).

### 📰 Article Selection
- Clean UI showing article title, source, snippet, and link.
- User can select up to **3** articles.

### 🤖 AI Content Generation
- Backend sends selected articles to an LLM.
- Returns structured JSON:
  ```json
  {
    "hooks": [...],
    "caption": "...",
    "image_prompt": "..."
  }
### 🗄 MongoDB Storage
Stores:

Topic searched

Articles fetched

Generated outputs

### 🧱 Tech Stack
#### Frontend
React.js

Bootstrap 5

Fetch API

Clean UI + client-side validation

#### Backend
Node.js + Express.js

News API integration

LLM Integration (OpenAI / Groq / DeepSeek)

Mongoose ODM

Error handling + mock fallback

#### Database
MongoDB (Atlas or local)

Mongoose models:

Articles

Generated output

Search history

### ⚙️ Setup Instructions
1. Clone the repo
bash
git clone https://github.com/your-repo-url.git
cd your-project
2. Install dependencies
Backend:
bash
cd backend
npm install
Frontend:
bash
cd frontend
npm install
🔐 Environment Variables
Create a .env file in the backend folder:

Code
PORT=5000

# NEWS API
NEWS_API_URL=https://newsdata.io/api/1/latest
NEWS_API_KEY=your_newsdata_key_here

# LLM Provider
OPENAI_API_KEY=your_openai_key_here
OPENAI_MODEL=gpt-4o-mini   # or replace with groq/deepseek model

# MongoDB
MONGODB_URI=your_mongodb_connection_string

### 🌐 Article Source Used
The app fetches news articles from:

NewsData.io API
Free tier available

Supports topic search

Returns article titles, source, URL, and descriptions

(You may replace with GNews / NewsAPI / Mediastack if required.)

#### 🏗 Architecture Overview
Code
Frontend (React)
     |
     | GET /articles?topic=xyz
     v
Backend (Express)
     |
     |-----> NewsData API (fetch 5 articles)
     |
     | POST /generate
     |-----> LLM API (OpenAI/Groq/DeepSeek)
     |
     v
MongoDB (History Storage)

Frontend renders hooks + caption + image prompt
🧪 API Endpoints
#### GET /articles?topic=xyz
Returns:

 5 fetched articles (title, source, snippet, URL)

Saves history to DB

#### POST /generate
Input:

Selected articles (max 3)

Output:

json
{
  "hooks": ["...", "...", "..."],
  "caption": "...",
  "image_prompt": "..."
}
Also stored in DB.

### ⚠️ Limitations
Free news APIs sometimes return mixed or limited results.

Free LLMs (Groq, DeepSeek) may respond slower during peak hours.

No user authentication (simple prototype).

Only supports English news articles.

### 🚀 Future Improvements
Add user login + saved post drafts.

Add multiple LLM provider fallback logic.

Add "Regenerate Ideas" button.

Add UI for history / analytics dashboard.

Support multiple languages.

Extend to auto-generate full social posts (LinkedIn/YouTube/Twitter).

Add image generation using OpenAI, Midjourney, or Stability API.

#### 🧑‍💻 Author
Sanjay Sundaragiri
