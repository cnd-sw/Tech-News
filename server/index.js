const express = require('express');
const cors = require('cors');
const axios = require('axios');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5001;

app.use(cors());
app.use(express.json());

// Health check endpoint
app.get('/api/health', (req, res) => {
  const apiKey = process.env.NEWS_API_KEY;
  res.json({
    status: 'ok',
    server: 'running',
    apiKeyConfigured: !!(apiKey && apiKey !== 'demo' && apiKey !== 'your_newsapi_key_here')
  });
});

// Tech-related keywords for filtering
const TECH_KEYWORDS = [
  'technology', 'tech', 'software', 'hardware', 'AI', 'artificial intelligence',
  'machine learning', 'programming', 'coding', 'developer', 'startup', 'innovation',
  'cybersecurity', 'cloud', 'blockchain', 'crypto', 'IoT', 'internet of things',
  'mobile', 'app', 'web', 'internet', 'digital', 'data', 'algorithm', 'API',
  'JavaScript', 'Python', 'Java', 'React', 'Node.js', 'AWS', 'Google', 'Microsoft',
  'Apple', 'Meta', 'Facebook', 'Amazon', 'Tesla', 'NVIDIA', 'Intel', 'AMD'
];

// Helper function to check if article is tech-related
function isTechRelated(title, description) {
  const text = `${title} ${description}`.toLowerCase();
  return TECH_KEYWORDS.some(keyword => text.includes(keyword.toLowerCase()));
}

// Get tech news from NewsAPI
app.get('/api/news', async (req, res) => {
  try {
    const { category = 'technology', page = 1, search = '' } = req.query;
    const apiKey = process.env.NEWS_API_KEY || 'demo';
    
    // If no API key is set, return demo data
    if (apiKey === 'demo') {
      return res.json({
        articles: [],
        totalResults: 0,
        message: 'Please set NEWS_API_KEY in .env file. Get your free API key from https://newsapi.org'
      });
    }

    // NewsAPI free tier: only /everything endpoint works on localhost
    // Use /everything endpoint for all requests
    let url;
    if (search) {
      url = `https://newsapi.org/v2/everything?q=${encodeURIComponent(search)}&language=en&sortBy=publishedAt&page=${page}&pageSize=20`;
    } else {
      // For category-based search, use everything endpoint with category as query
      const categoryQuery = category === 'technology' ? 'technology' : 
                           category === 'science' ? 'science technology' : 
                           'technology business';
      url = `https://newsapi.org/v2/everything?q=${encodeURIComponent(categoryQuery)}&language=en&sortBy=publishedAt&page=${page}&pageSize=20`;
    }

    const response = await axios.get(url, {
      headers: {
        'X-API-Key': apiKey
      }
    });

    // Filter to ensure only tech-related news
    let articles = response.data.articles || [];
    
    if (!search) {
      // Additional filtering for tech relevance
      articles = articles.filter(article => 
        isTechRelated(article.title || '', article.description || '')
      );
    }

    res.json({
      articles: articles.map(article => ({
        title: article.title,
        description: article.description,
        url: article.url,
        urlToImage: article.urlToImage,
        publishedAt: article.publishedAt,
        source: article.source?.name || 'Unknown',
        author: article.author
      })),
      totalResults: response.data.totalResults || articles.length
    });
  } catch (error) {
    console.error('Error fetching news:', error.message);
    console.error('Error details:', error.response?.data || error);
    
    // Provide more specific error messages
    let errorMessage = error.message;
    let statusCode = 500;
    
    if (error.response) {
      statusCode = error.response.status;
      if (error.response.status === 401) {
        errorMessage = 'Invalid API key. Please check your NEWS_API_KEY in .env file.';
      } else if (error.response.status === 429) {
        errorMessage = 'API rate limit exceeded. Free tier allows 100 requests per day.';
      } else if (error.response.data?.message) {
        errorMessage = error.response.data.message;
      }
    } else if (error.code === 'ENOTFOUND' || error.code === 'ECONNREFUSED') {
      errorMessage = 'Cannot connect to NewsAPI. Please check your internet connection.';
    }
    
    res.status(statusCode).json({ 
      error: 'Failed to fetch news',
      message: errorMessage
    });
  }
});

// Get news from multiple tech sources (alternative endpoint)
app.get('/api/news/tech', async (req, res) => {
  try {
    const { page = 1 } = req.query;
    const apiKey = process.env.NEWS_API_KEY || 'demo';
    
    if (apiKey === 'demo') {
      return res.json({
        articles: [],
        message: 'Please set NEWS_API_KEY in .env file'
      });
    }

    // Search for tech news specifically
    const queries = [
      'technology',
      'artificial intelligence',
      'software development',
      'cybersecurity'
    ];

    const allArticles = [];
    
    for (const query of queries) {
      try {
        const response = await axios.get(
          `https://newsapi.org/v2/everything?q=${encodeURIComponent(query)}&language=en&sortBy=publishedAt&page=${page}&pageSize=10`,
          {
            headers: { 'X-API-Key': apiKey }
          }
        );
        
        if (response.data.articles) {
          allArticles.push(...response.data.articles);
        }
      } catch (err) {
        console.error(`Error fetching ${query}:`, err.message);
      }
    }

    // Remove duplicates and filter
    const uniqueArticles = [];
    const seenUrls = new Set();
    
    for (const article of allArticles) {
      if (article.url && !seenUrls.has(article.url) && isTechRelated(article.title || '', article.description || '')) {
        seenUrls.add(article.url);
        uniqueArticles.push({
          title: article.title,
          description: article.description,
          url: article.url,
          urlToImage: article.urlToImage,
          publishedAt: article.publishedAt,
          source: article.source?.name || 'Unknown',
          author: article.author
        });
      }
    }

    // Sort by date (newest first)
    uniqueArticles.sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt));

    res.json({
      articles: uniqueArticles.slice(0, 30),
      totalResults: uniqueArticles.length
    });
  } catch (error) {
    console.error('Error fetching tech news:', error.message);
    console.error('Error details:', error.response?.data || error);
    
    // Provide more specific error messages
    let errorMessage = error.message;
    let statusCode = 500;
    
    if (error.response) {
      statusCode = error.response.status;
      if (error.response.status === 401) {
        errorMessage = 'Invalid API key. Please check your NEWS_API_KEY in .env file.';
      } else if (error.response.status === 429) {
        errorMessage = 'API rate limit exceeded. Free tier allows 100 requests per day.';
      } else if (error.response.data?.message) {
        errorMessage = error.response.data.message;
      }
    } else if (error.code === 'ENOTFOUND' || error.code === 'ECONNREFUSED') {
      errorMessage = 'Cannot connect to NewsAPI. Please check your internet connection.';
    }
    
    res.status(statusCode).json({ 
      error: 'Failed to fetch tech news',
      message: errorMessage
    });
  }
});

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📰 Tech News API ready!`);
  
  // Check if API key is configured
  const apiKey = process.env.NEWS_API_KEY;
  if (!apiKey || apiKey === 'demo' || apiKey === 'your_newsapi_key_here') {
    console.warn('⚠️  WARNING: NEWS_API_KEY not configured!');
    console.warn('   Please set your API key in the .env file');
    console.warn('   Get your free API key from: https://newsapi.org');
  } else {
    console.log(`✅ API key configured`);
  }
});

