const fetch = require('node-fetch');

exports.handler = async (event) => {
  try {
    const params = event.queryStringParameters || {};
    const q = params.q || 'Earth';
    const NEWSAPI_KEY = process.env.NEWSAPI_KEY;
    if (!NEWSAPI_KEY) {
      return { statusCode: 500, body: JSON.stringify({error: 'NEWSAPI_KEY not set in environment'}) };
    }
    const url = `https://newsapi.org/v2/everything?q=${encodeURIComponent(q)}&pageSize=6&sortBy=publishedAt&language=en&apiKey=${NEWSAPI_KEY}`;
    const r = await fetch(url);
    const text = await r.text();
    return {
      statusCode: r.status,
      headers: { 'Content-Type': 'application/json' },
      body: text
    };
  } catch (err) {
    return { statusCode: 500, body: JSON.stringify({error: err.message}) };
  }
};
