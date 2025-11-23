import React from 'react'
import { ExternalLink, Clock, Calendar } from 'lucide-react'
import './NewsCard.css'

const NewsCard = ({ article }) => {
  const timeAgo = (dateString) => {
    const seconds = Math.floor((new Date() - new Date(dateString)) / 1000);
    let interval = seconds / 31536000;
    if (interval > 1) return Math.floor(interval) + " years ago";
    interval = seconds / 2592000;
    if (interval > 1) return Math.floor(interval) + " months ago";
    interval = seconds / 86400;
    if (interval > 1) return Math.floor(interval) + " days ago";
    interval = seconds / 3600;
    if (interval > 1) return Math.floor(interval) + " hours ago";
    interval = seconds / 60;
    if (interval > 1) return Math.floor(interval) + " minutes ago";
    return Math.floor(seconds) + " seconds ago";
  }

  // Fallback images array
  const FALLBACK_IMAGES = [
    'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=800&q=80', // Tech
    'https://images.unsplash.com/photo-1488590528505-98d2b5aba04b?auto=format&fit=crop&w=800&q=80', // Code
    'https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=800&q=80', // Work
    'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&w=800&q=80', // Cyber
    'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=800&q=80', // Matrix
    'https://images.unsplash.com/photo-1504384308090-c54be3855463?auto=format&fit=crop&w=800&q=80', // Circuit
  ];

  const getFallbackImage = (id) => {
    if (!id) return FALLBACK_IMAGES[0];
    const index = id.length % FALLBACK_IMAGES.length;
    return FALLBACK_IMAGES[index];
  }

  // Fallback image if none provided
  const fallbackSrc = getFallbackImage(article.title);
  const [imgSrc, setImgSrc] = React.useState(article.urlToImage || fallbackSrc);

  // Update image if prop changes
  React.useEffect(() => {
    setImgSrc(article.urlToImage || fallbackSrc);
  }, [article.urlToImage, fallbackSrc]);

  const isVideo = (url) => {
    if (!url) return false;
    return url.match(/\.(mp4|webm|ogg|mov)(\?|$)/i);
  };

  return (
    <article className="news-card">
      <div className="card-image-container">
        {isVideo(imgSrc) ? (
          <video
            src={imgSrc}
            className="card-image"
            autoPlay
            muted
            loop
            playsInline
            onError={() => setImgSrc(fallbackSrc)}
            style={{ objectFit: 'cover' }}
          />
        ) : (
          <img
            src={imgSrc}
            alt={article.title}
            className="card-image"
            onError={() => setImgSrc(fallbackSrc)}
          />
        )}
      </div>

      <div className="card-content">
        <div className="card-meta">
          <span className="source-badge">{article.source}</span>
          <span className="date" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            <Clock size={14} />
            {timeAgo(article.publishedAt)}
          </span>
        </div>

        <h3 className="card-title">{article.title}</h3>

        <p className="card-desc">
          {article.description
            ? article.description.replace(/<[^>]*>?/gm, '').substring(0, 150) + '...'
            : 'Click to read the full story on the source website.'}
        </p>

        <div className="card-footer">
          <a
            href={article.url}
            target="_blank"
            rel="noopener noreferrer"
            className="read-more"
          >
            Read Article <ExternalLink size={16} />
          </a>
        </div>
      </div>
    </article>
  )
}

export default NewsCard
