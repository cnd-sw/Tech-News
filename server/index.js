const express = require('express');
const cors = require('cors');
const axios = require('axios');
const NodeCache = require('node-cache');
const Parser = require('rss-parser');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5001;
const cache = new NodeCache({ stdTTL: 900 }); // Cache for 15 minutes
const parser = new Parser();

app.use(cors());
app.use(express.json());

// rss feeds configuration
const RSS_FEEDS = {
  technology: [
    'https://techcrunch.com/feed/',
    'https://www.theverge.com/rss/index.xml',
    'https://www.wired.com/feed/rss',
    'https://arstechnica.com/feed/',
    'https://venturebeat.com/feed/',
    'https://www.engadget.com/rss.xml',
    'https://news.google.com/rss/topics/CAAqJggBCiSJASowCAqSEAgCEg4IARIDZW4tVVMvYm90aCoKCAqiABCNkBgwcA?hl=en-US&gl=US&ceid=US:en' // google news tech
  ],
  science: [
    'https://www.wired.com/category/science/feed',
    'https://arstechnica.com/science/feed/',
    'https://www.sciencedaily.com/rss/top/science.xml',
    'https://rss.nytimes.com/services/xml/rss/nyt/Science.xml'
  ],
  business: [
    'https://techcrunch.com/startups/feed/',
    'https://venturebeat.com/category/business/feed/',
    'https://www.cnbc.com/id/19854910/device/rss/rss.html',
    'https://feeds.feedburner.com/entrepreneur/latest',
    'https://finance.yahoo.com/news/rssindex' // yahoo finance
  ],
  ai: [
    'https://www.sciencedaily.com/rss/computers_math/artificial_intelligence.xml',
    'https://venturebeat.com/category/ai/feed/',
    'https://news.mit.edu/rss/topic/artificial-intelligence2'
  ],
  crypto: [
    'https://cointelegraph.com/rss',
    'https://www.coindesk.com/arc/outboundfeeds/rss/'
  ],
  markets: [
    'https://finance.yahoo.com/news/rssindex',
    'https://www.investing.com/rss/stock_market_news.rss',
    'https://www.marketwatch.com/latest-news?mod=side_nav',
    'https://feeds.bloomberg.com/markets/news.rss'
  ]
};

// Helper: Normalize RSS items to match NewsAPI structure
const normalizeRSS = (item, sourceName) => {
  let imageUrl = null;

  // 1. Check Enclosure (Standard RSS)
  if (item.enclosure && item.enclosure.url) {
    imageUrl = item.enclosure.url;
  }
  // 2. Check Media Content (Yahoo/MRSS)
  else if (item['media:content']) {
    if (item['media:content'].$ && item['media:content'].$.url) {
      imageUrl = item['media:content'].$.url;
    } else if (item['media:content'].url) {
      imageUrl = item['media:content'].url;
    }
  }
  // 3. Check Media Thumbnail
  else if (item['media:thumbnail']) {
    if (item['media:thumbnail'].$ && item['media:thumbnail'].$.url) {
      imageUrl = item['media:thumbnail'].$.url;
    } else if (item['media:thumbnail'].url) {
      imageUrl = item['media:thumbnail'].url;
    }
  }

  // 4. Regex search in content/description
  if (!imageUrl) {
    const content = item['content:encoded'] || item.content || item.description || '';
    const imgMatch = content.match(/<img[^>]+src="([^">]+)"/);
    if (imgMatch) {
      imageUrl = imgMatch[1];
    }
  }

  return {
    title: item.title,
    description: item.contentSnippet || item.content || '',
    url: item.link,
    urlToImage: imageUrl,
    publishedAt: new Date(item.pubDate).toISOString(),
    source: sourceName,
    author: item.creator || item.author || 'Unknown',
    isRSS: true
  };
};

// Helper: Fetch from RSS Feeds
async function fetchRSS(category = 'technology') {
  const feeds = RSS_FEEDS[category];
  if (!feeds) return []; // Don't fallback to technology, let NewsAPI handle it

  const articles = [];

  const promises = feeds.map(async (feedUrl) => {
    try {
      const feed = await parser.parseURL(feedUrl);
      const sourceName = feed.title || 'Tech News';

      // Take top 5 from each feed to avoid overwhelming
      const feedArticles = feed.items.slice(0, 5).map(item => normalizeRSS(item, sourceName));
      articles.push(...feedArticles);
    } catch (err) {
      console.error(`Failed to fetch RSS feed ${feedUrl}:`, err.message);
    }
  });

  await Promise.all(promises);
  return articles;
}

// Helper: Fetch from NewsAPI
async function fetchNewsAPI(query, page = 1) {
  const apiKey = process.env.NEWS_API_KEY;
  if (!apiKey || apiKey === 'demo' || apiKey === 'your_newsapi_key_here') {
    return [];
  }

  try {
    const url = `https://newsapi.org/v2/everything?q=${encodeURIComponent(query)}&language=en&sortBy=publishedAt&page=${page}&pageSize=20`;
    const response = await axios.get(url, { headers: { 'X-API-Key': apiKey } });

    return (response.data.articles || []).map(article => ({
      title: article.title,
      description: article.description,
      url: article.url,
      urlToImage: article.urlToImage,
      publishedAt: article.publishedAt,
      source: article.source?.name || 'NewsAPI',
      author: article.author,
      isRSS: false
    }));
  } catch (error) {
    console.error('NewsAPI Error:', error.message);
    return [];
  }
}

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', server: 'running', cacheStats: cache.getStats() });
});

// Unified News Endpoint
app.get('/api/news', async (req, res) => {
  try {
    const { category = 'technology', search = '', page = 1 } = req.query;
    const cacheKey = `news_${category}_${search}_${page}`;

    // 1. Check Cache
    const cachedData = cache.get(cacheKey);
    if (cachedData) {
      console.log(`⚡ Serving from cache: ${cacheKey}`);
      return res.json(cachedData);
    }

    console.log(`Fetching fresh news for: ${category} ${search ? `(Search: ${search})` : ''}`);

    // 2. Fetch Data (Parallel)
    let apiQuery = search;

    if (!search) {
      // Optimized queries for each category
      switch (category) {
        case 'ai':
          apiQuery = '"artificial intelligence" OR "machine learning" OR "LLM"';
          break;
        case 'crypto':
          apiQuery = 'cryptocurrency OR bitcoin OR blockchain OR ethereum';
          break;
        case 'science':
          apiQuery = 'science technology OR space OR physics';
          break;
        case 'business':
          apiQuery = '"tech business" OR startup OR "venture capital" OR "tech earnings"';
          break;
        case 'markets':
          apiQuery = '"stock market" OR "wall street" OR "nasdaq" OR "sp500" OR "dow jones"';
          break;
        default:
          apiQuery = 'technology';
      }
    }

    const [rssArticles, apiArticles] = await Promise.all([
      // Only fetch RSS if we are browsing a category (search on RSS is hard without fetching all)
      !search ? fetchRSS(category) : Promise.resolve([]),
      fetchNewsAPI(apiQuery, page)
    ]);

    // 3. Merge & Deduplicate
    let allArticles = [...apiArticles, ...rssArticles];

    // Remove duplicates based on URL or Title similarity
    const seen = new Set();
    allArticles = allArticles.filter(article => {
      const id = article.url || article.title;
      if (seen.has(id)) return false;
      seen.add(id);
      return true;
    });

    // 4. Sort by Date (Newest First)
    allArticles.sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt));

    // 5. Pagination for the combined list (simple slicing)
    const result = {
      articles: allArticles.slice(0, 50),
      totalResults: allArticles.length,
      source: 'mixed'
    };

    // 6. Save to Cache
    cache.set(cacheKey, result);

    res.json(result);

  } catch (error) {
    console.error('Server Error:', error);
    res.status(500).json({ error: 'Internal Server Error', message: error.message });
  }
});

// Legacy endpoint support (redirects logic to main)
app.get('/api/news/tech', async (req, res) => {
  req.query.category = 'technology';
  req.url = '/api/news';
  app.handle(req, res);
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
  console.log(`Tech News Aggregator ready with RSS + NewsAPI support`);
});
