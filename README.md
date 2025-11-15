# Tech News Aggregator 📰

A modern, beautiful web application that aggregates technology news from various sources, helping you stay updated with the latest developments in the IT industry.

## Features

- **Smart Tech News Filtering** - Automatically filters and curates only technology-related news
- **Modern UI** - Beautiful, responsive design with smooth animations
- **Search Functionality** - Search for specific tech topics (AI, React, cybersecurity, etc.)
- **Responsive Design** - Works perfectly on desktop, tablet, and mobile devices
- **Fast & Efficient** - Built with React and Vite for optimal performance
- **Category Filtering** - Browse by Technology, Science, or Business Tech

## Tech Stack

- **Frontend**: React 18 + Vite
- **Backend**: Node.js + Express
- **News API**: NewsAPI.org
- **Styling**: Modern CSS with custom properties

## Setup Instructions

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- A free API key from [NewsAPI.org](https://newsapi.org)

### Installation

1. **Clone or navigate to the project directory**

2. **Install dependencies for both frontend and backend:**
   ```bash
   npm run install-all
   ```

   Or install separately:
   ```bash
   # Install backend dependencies
   npm install

   # Install frontend dependencies
   cd client
   npm install
   cd ..
   ```


### Running the Application

**both frontend and backend:**
```bash
npm run dev
```

Or run separately:
```bash
# Terminal 1 - backend server
npm run server

# Terminal 2 - frontend
npm run client
```

- Frontend will be available at: `http://localhost:3000`
- Backend API will be available at: `http://localhost:5001`

**Note for macOS users**: Port 5000 is used by AirPlay. The server uses port 5001 by default to avoid conflicts.

### Building for Production

```bash
npm run build
```

this will create an optimized production build in the `client/dist` directory.

## API Endpoints

- `GET /api/news` - Get tech news by category
  - query params: `category` (technology, science, business), `page`, `search`
  
- `GET /api/news/tech` - Get curated tech news from multiple sources
  - query params: `page`

## Project Structure

```
tech-news-aggregator/
├── server/
│   └── index.js          # express backend server
├── client/
│   ├── src/
│   │   ├── components/   # react components
│   │   ├── App.jsx       # main app component
│   │   └── main.jsx      # entry point
│   └── package.json
├── .env.example          # environment variables template
├── package.json          # root package.json
└── README.md
```

## Features in Detail

### Smart Filtering
The app uses intelligent keyword matching to ensure only technology-related news is displayed, filtering out irrelevant content.

### Search
Search for specific topics like:
- "artificial intelligence"
- "React framework"
- "cybersecurity"
- "cloud computing"
- Or any tech-related term

### Categories
- **Technology**: General tech news
- **Science**: Science and tech innovations
- **Business Tech**: Technology in business context


## Future Enhancements

Potential features to add:
- [ ] Bookmark/favorite articles
- [ ] Email newsletter subscription
- [ ] RSS feed support
- [ ] Dark mode toggle
- [ ] News categories/tags
- [ ] Article reading time estimation
- [ ] Share functionality

