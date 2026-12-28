import { getUtcWindow, toIsoDateString } from '../utils/time.js';

export function buildXQuery(keywords, sinceTs, untilTs, minFaves) {
  const sinceDate = String(sinceTs).slice(0, 10);
  const untilDate = String(untilTs).slice(0, 10);
  return `(${keywords.join(' OR ')}) lang:en since:${sinceDate} until:${untilDate} min_faves:${minFaves} -filter:nativeretweets`;
}

function stripHandle(value) {
  return String(value || '').replace(/^@+/, '');
}

function tweetId(tweet) {
  if (tweet?.id_str) return String(tweet.id_str);
  // Numeric ids exceed Number.MAX_SAFE_INTEGER and are rounded by JSON.parse.
  if (typeof tweet?.id === 'string' && tweet.id) return tweet.id;
  return '';
}

function userId(user) {
  if (user?.id_str) return String(user.id_str);
  if (typeof user?.id === 'string' && user.id) return user.id;
  return '';
}

function verifiedTypeOf(user = {}) {
  const infoType = user.verification_info?.type;
  if (infoType) return String(infoType);
  return '';
}

/**
 * Map one SocialData tweet onto the TwitterAPI.io-shaped object that
 * post-processing, the LLM prompt, and renderers already consume.
 */
export function normalizeSocialDataTweet(tweet) {
  const user = tweet?.user || {};
  const screenName = stripHandle(user.screen_name || user.username || '');
  const id = tweetId(tweet);
  const text = tweet?.full_text ?? tweet?.text ?? '';
  const verifiedType = verifiedTypeOf(user);
  const isBusiness = verifiedType.toLowerCase() === 'business';
  const url = screenName && id ? `https://x.com/${screenName}/status/${id}` : '';
  const twitterUrl = screenName && id ? `https://twitter.com/${screenName}/status/${id}` : '';

  return {
    type: tweet?.type || 'tweet',
    id,
    url,
    twitterUrl,
    text: text == null ? '' : String(text),
    source: tweet?.source || '',
    retweetCount: Number(tweet?.retweet_count || 0),
    replyCount: Number(tweet?.reply_count || 0),
    likeCount: Number(tweet?.favorite_count || 0),
    quoteCount: Number(tweet?.quote_count || 0),
    viewCount: Number(tweet?.views_count || 0),
    createdAt: tweet?.tweet_created_at || tweet?.created_at || '',
    lang: tweet?.lang || '',
    bookmarkCount: Number(tweet?.bookmark_count || 0),
    isReply: Boolean(tweet?.in_reply_to_status_id_str || tweet?.in_reply_to_status_id),
    isQuote: Boolean(tweet?.is_quote_status),
    isRetweet: Boolean(tweet?.retweeted_status),
    inReplyToId: tweet?.in_reply_to_status_id_str || null,
    inReplyToUserId: tweet?.in_reply_to_user_id_str || null,
    inReplyToUsername: tweet?.in_reply_to_screen_name || null,
    conversationId: tweet?.conversation_id_str || id,
    author: {
      type: 'user',
      userName: screenName,
      url: screenName ? `https://x.com/${screenName}` : '',
      twitterUrl: screenName ? `https://twitter.com/${screenName}` : '',
      id: userId(user),
      name: user.name || '',
      // SocialData `verified` tracks the blue check. Legacy `isVerified`
      // was false across recent TwitterAPI.io payloads, and post-processing
      // treats isVerified === true as an official account.
      isVerified: false,
      isBlueVerified: Boolean(user.verified) && !isBusiness,
      verifiedType,
      profilePicture: user.profile_image_url_https || '',
      followers: Number(user.followers_count || 0),
      following: Number(user.friends_count || 0),
      description: user.description || '',
    },
  };
}

async function readErrorMessage(resp) {
  try {
    const data = await resp.json();
    const message = data?.message || data?.error || data?.status;
    if (message) return String(message);
  } catch {
    // ignore non-JSON error bodies
  }
  return '';
}

async function fetchXRaw(apiKey, query) {
  const params = new URLSearchParams({ query, type: 'Top' });
  const url = `https://api.socialdata.tools/twitter/search?${params.toString()}`;
  const resp = await fetch(url, {
    headers: {
      Authorization: `Bearer ${apiKey}`,
      Accept: 'application/json',
      'User-Agent': 'Mozilla/5.0',
    },
  });
  if (!resp.ok) {
    const detail = await readErrorMessage(resp);
    throw new Error(detail ? `SocialData HTTP ${resp.status}: ${detail}` : `SocialData HTTP ${resp.status}`);
  }
  const data = await resp.json();
  const tweets = Array.isArray(data.tweets) ? data.tweets : [];
  return tweets.map(normalizeSocialDataTweet);
}

export async function collectX({ keywords, minFaves = 1000, utcDate }) {
  // Prefer SOCIALDATA_API_KEY. GitHub Actions still injects TWITTERAPI_IO_KEY
  // because updating the workflow file requires the workflow token scope.
  const apiKey = process.env.SOCIALDATA_API_KEY || process.env.TWITTERAPI_IO_KEY || '';
  if (!apiKey) throw new Error('SOCIALDATA_API_KEY environment variable is not set');

  const [sinceTs, untilTs] = getUtcWindow(utcDate);
  const query = buildXQuery(keywords, sinceTs, untilTs, minFaves);
  console.log(`  🔍 Query window: UTC ${toIsoDateString(utcDate)} 00:00 – 23:59 (min_faves=${minFaves})`);

  const rawTweets = await fetchXRaw(apiKey, query);
  console.log(`  📥 Fetched ${rawTweets.length} raw tweets`);

  return {
    source: 'x_twitter',
    collected_at: new Date().toISOString(),
    utc_date: toIsoDateString(utcDate),
    query,
    query_hash: Buffer.from(query).toString('base64').slice(0, 8),
    raw_count: rawTweets.length,
    raw_tweets: rawTweets,
    item_count: rawTweets.length,
    items: rawTweets,
  };
}
