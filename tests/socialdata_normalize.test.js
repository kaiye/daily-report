import test from 'node:test';
import assert from 'node:assert/strict';
import { buildXQuery, normalizeSocialDataTweet } from '../src/daily_report_js/collectors/x_twitter.js';
import { processXRaw } from '../src/daily_report_js/postprocessors/x.js';

test('buildXQuery keeps the unix window used by the previous collector', () => {
  const query = buildXQuery(['OpenAI', 'Claude'], 1798329600, 1798415999, 1000);
  assert.equal(
    query,
    '(OpenAI OR Claude) lang:en since:1798329600 until:1798415999 min_faves:1000 -filter:nativeretweets',
  );
});

test('normalizeSocialDataTweet maps SocialData fields and keeps string ids', () => {
  const normalized = normalizeSocialDataTweet({
    id: 2137088923709149400,
    id_str: '2137088923709149547',
    text: null,
    full_text: 'Dear OpenAI, remove the limit for Plus users',
    tweet_created_at: '2026-12-27T07:31:19.000000Z',
    favorite_count: 1722,
    retweet_count: 50,
    reply_count: 111,
    quote_count: 2,
    views_count: 73430,
    bookmark_count: 9,
    lang: 'en',
    type: 'tweet',
    is_quote_status: false,
    retweeted_status: null,
    user: {
      id_str: '1851343364488380418',
      name: 'Jack',
      screen_name: 'Jackoffical09',
      verified: true,
      followers_count: 7128,
      friends_count: 10,
      verification_info: null,
    },
  });

  assert.equal(normalized.id, '2137088923709149547');
  assert.equal(normalized.text, 'Dear OpenAI, remove the limit for Plus users');
  assert.equal(normalized.createdAt, '2026-12-27T07:31:19.000000Z');
  assert.equal(normalized.likeCount, 1722);
  assert.equal(normalized.retweetCount, 50);
  assert.equal(normalized.replyCount, 111);
  assert.equal(normalized.quoteCount, 2);
  assert.equal(normalized.viewCount, 73430);
  assert.equal(normalized.author.userName, 'Jackoffical09');
  assert.equal(normalized.author.name, 'Jack');
  assert.equal(normalized.author.isVerified, false);
  assert.equal(normalized.author.isBlueVerified, true);
  assert.equal(normalized.url, 'https://x.com/Jackoffical09/status/2137088923709149547');
  assert.equal(normalized.twitterUrl, 'https://twitter.com/Jackoffical09/status/2137088923709149547');
  assert.equal(normalized.isRetweet, false);
});

test('normalized tweets survive X post-processing', () => {
  const rawTweet = normalizeSocialDataTweet({
    id_str: '2137083755848438014',
    full_text: 'We made a belated update to our math repo for Claude users.',
    tweet_created_at: '2026-12-27T07:10:47.000000Z',
    favorite_count: 3479,
    retweet_count: 402,
    views_count: 856840,
    user: { screen_name: '@danintheory', name: 'Dan', verified: true },
  });
  const post = processXRaw(
    { raw_tweets: [rawTweet] },
    new Date('2026-12-27T00:00:00Z'),
    { min_text_length: 20 },
  );
  assert.equal(post.item_count, 1);
  const item = post.items[0];
  assert.equal(item.id, '2137083755848438014');
  assert.equal(item.likeCount, 3479);
  assert.equal(item.viewCount, 856840);
  assert.equal(item.author.userName, 'danintheory');
  assert.equal(item.url, 'https://twitter.com/danintheory/status/2137083755848438014');
  assert.ok(item.text.length > 0);
});
