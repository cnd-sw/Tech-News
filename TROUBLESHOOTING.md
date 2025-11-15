# Troubleshooting Guide

## "Failed to fetch news" Error

This error can occur for several reasons. Follow these steps to diagnose and fix:

### 1. Check if Backend Server is Running

**Symptom**: Error message says "Cannot connect to server"

**Solution**:
- Make sure you've started the backend server
- Run `npm run server` in a terminal
- You should see: `🚀 Server running on http://localhost:5000`
- If port 5000 is already in use, change the PORT in your `.env` file

### 2. Check API Key Configuration

**Symptom**: Error mentions "NEWS_API_KEY" or "Invalid API key"

**Solution**:
1. Make sure you have a `.env` file in the root directory
2. The file should contain:
   ```
   PORT=5000
   NEWS_API_KEY=your_actual_api_key_here
   ```
3. Get your free API key from [https://newsapi.org](https://newsapi.org)
4. **Important**: After adding/updating the API key, restart the server

### 3. API Rate Limit Exceeded

**Symptom**: Error says "API rate limit exceeded"

**Solution**:
- Free tier allows 100 requests per day
- Wait 24 hours for the limit to reset
- Or upgrade to a paid plan on NewsAPI.org

### 4. Network/Connection Issues

**Symptom**: Error says "Cannot connect to NewsAPI"

**Solution**:
- Check your internet connection
- Verify NewsAPI.org is accessible
- Check if you're behind a firewall/proxy

### 5. Frontend Not Connecting to Backend

**Symptom**: Network errors in browser console

**Solution**:
- Make sure both frontend and backend are running
- Frontend should be on `http://localhost:3000`
- Backend should be on `http://localhost:5000`
- Check browser console (F12) for detailed error messages

## Quick Diagnostic Steps

1. **Check server logs**: Look at the terminal where the server is running
2. **Check browser console**: Open DevTools (F12) and check the Console tab
3. **Test API directly**: Try accessing `http://localhost:5000/api/news/tech` in your browser
4. **Verify .env file**: Make sure it's in the root directory (same level as package.json)

## Common Setup Issues

### Dependencies Not Installed
```bash
npm run install-all
```

### Port Already in Use
Change PORT in `.env` file to a different number (e.g., 5001)

### CORS Errors
The backend is configured to handle CORS. If you see CORS errors:
- Make sure the backend server is running
- Check that the frontend proxy is configured in `vite.config.js`

## Still Having Issues?

1. Check the server terminal for error messages
2. Check the browser console (F12) for detailed errors
3. Verify your API key is valid by testing it directly with NewsAPI
4. Make sure all dependencies are installed correctly

