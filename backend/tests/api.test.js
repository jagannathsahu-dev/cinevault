// Integration tests: they start the real API against a real (throwaway) MongoDB database.
//
//   MONGO_URI_TEST=mongodb://127.0.0.1:27017/cinevault_test npm test
//
// SAFETY: the database name MUST end in "_test". The tests drop that whole database when
// they finish, so they refuse to run against anything else.
process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-only-secret-' + 'x'.repeat(40);
const TEST_URI = process.env.MONGO_URI_TEST || 'mongodb://127.0.0.1:27017/cinevault_test';
process.env.MONGO_URI = TEST_URI;
process.env.CLIENT_URL = 'https://my-site.example';

const dbName = new URL(TEST_URI).pathname.replace(/^\//, '');
if (!dbName.endsWith('_test')) {
  console.error(`Refusing to run: database "${dbName}" doesn't end in "_test".`);
  process.exit(1);
}

const { test, before, after, describe } = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const { createApp } = require('../app');
const { seedCatalog } = require('../seed/seedCatalog');
const User = require('../models/User');

let server;
let base;

async function call(method, path, { body, token, headers = {} } = {}) {
  const res = await fetch(base + path, {
    method,
    headers: {
      ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...headers,
    },
    body: body !== undefined ? (typeof body === 'string' ? body : JSON.stringify(body)) : undefined,
  });
  let json = null;
  try { json = await res.json(); } catch (e) { /* no body */ }
  return { status: res.status, json, headers: res.headers };
}

async function signUp(name, email, password = 'correct-horse-9') {
  const r = await call('POST', '/api/auth/register', { body: { name, email, password } });
  assert.equal(r.status, 201, 'sign-up should succeed: ' + JSON.stringify(r.json));
  return { token: r.json.data.token, user: r.json.data.user };
}

before(async () => {
  mongoose.set('strictQuery', true);
  await mongoose.connect(TEST_URI, { serverSelectionTimeoutMS: 8000 });
  await mongoose.connection.dropDatabase();
  await Promise.all(Object.values(mongoose.models).map((m) => m.init()));
  await seedCatalog();
  server = createApp().listen(0);
  await new Promise((r) => server.once('listening', r));
  base = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  await new Promise((r) => server.close(r));
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
});

describe('health and basics', () => {
  test('health check reports the database is connected', async () => {
    const r = await call('GET', '/api/health');
    assert.equal(r.status, 200);
    assert.equal(r.json.data.database, true);
  });

  test('unknown routes return a JSON 404', async () => {
    const r = await call('GET', '/api/nope');
    assert.equal(r.status, 404);
    assert.equal(r.json.success, false);
  });

  test('malformed JSON returns 400, not a crash', async () => {
    const r = await call('POST', '/api/auth/login', { body: '{"email": ' });
    assert.equal(r.status, 400);
  });

  test('CORS: an allowed site gets the header, a stranger does not', async () => {
    const good = await call('GET', '/api/health', { headers: { Origin: 'https://my-site.example' } });
    assert.equal(good.headers.get('access-control-allow-origin'), 'https://my-site.example');
    const evil = await call('GET', '/api/health', { headers: { Origin: 'https://evil.example' } });
    assert.equal(evil.headers.get('access-control-allow-origin'), null);
  });

  test('security headers are present', async () => {
    const r = await call('GET', '/api/health');
    assert.equal(r.headers.get('x-content-type-options'), 'nosniff');
    assert.equal(r.headers.get('x-powered-by'), null);
  });
});

describe('catalog', () => {
  test('movies come back in the same shape the frontend already uses', async () => {
    const r = await call('GET', '/api/movies');
    assert.equal(r.status, 200);
    assert.equal(r.json.data.length, 25);
    const first = r.json.data[0];
    assert.equal(first.id, 1);
    assert.equal(first.type, 'movie');
    assert.ok(first.title && first.poster && first.backdrop);
    assert.equal(first._id, undefined);
    assert.equal(first.cid, undefined);
  });

  test('series come back with season info', async () => {
    const r = await call('GET', '/api/series');
    assert.equal(r.json.data.length, 2);
    assert.equal(r.json.data[0].id, 101);
    assert.ok(r.json.data[0].seasons >= 1);
  });

  test('seeding twice does not create duplicates', async () => {
    await seedCatalog();
    const r = await call('GET', '/api/movies');
    assert.equal(r.json.data.length, 25);
  });
});

describe('accounts', () => {
  test('sign-up validates its input', async () => {
    const cases = [
      [{ name: 'A', email: 'a@b.co', password: 'longenough1' }, /Name/],
      [{ name: 'Alice', email: 'not-an-email', password: 'longenough1' }, /email/i],
      [{ name: 'Alice', email: 'alice@x.co', password: 'short' }, /8 characters/],
      [{ name: 'Alice', email: 'alice@x.co', password: 'x'.repeat(73) }, /72/],
      [{}, /required/],
    ];
    for (const [body, pattern] of cases) {
      const r = await call('POST', '/api/auth/register', { body });
      assert.equal(r.status, 400, JSON.stringify(body));
      assert.match(r.json.message, pattern);
    }
  });

  test('sign up, then sign in, then read my profile', async () => {
    const { token, user } = await signUp('Alice Smith', 'Alice@Example.com');
    assert.equal(user.email, 'alice@example.com'); // stored lower-case
    assert.equal(user.isAdmin, false);

    const login = await call('POST', '/api/auth/login', { body: { email: 'ALICE@example.com', password: 'correct-horse-9' } });
    assert.equal(login.status, 200);
    assert.ok(login.json.data.token);

    const me = await call('GET', '/api/auth/me', { token });
    assert.equal(me.status, 200);
    assert.equal(me.json.data.name, 'Alice Smith');
    assert.equal(JSON.stringify(me.json).includes('passwordHash'), false);
  });

  test('the password is stored hashed, never as plain text', async () => {
    const doc = await User.findOne({ email: 'alice@example.com' }).select('+passwordHash');
    assert.ok(doc.passwordHash.startsWith('$2'));
    assert.notEqual(doc.passwordHash, 'correct-horse-9');
  });

  test('the same email cannot register twice (even in different case)', async () => {
    const r = await call('POST', '/api/auth/register', { body: { name: 'Alice Two', email: 'ALICE@EXAMPLE.COM', password: 'another-pass-1' } });
    assert.equal(r.status, 409);
  });

  test('wrong password and unknown email give the same answer', async () => {
    const wrong = await call('POST', '/api/auth/login', { body: { email: 'alice@example.com', password: 'WRONG-password' } });
    const unknown = await call('POST', '/api/auth/login', { body: { email: 'ghost@example.com', password: 'whatever-123' } });
    assert.equal(wrong.status, 401);
    assert.equal(unknown.status, 401);
    assert.equal(wrong.json.message, unknown.json.message);
  });

  test('NoSQL-injection style logins are rejected', async () => {
    const r = await call('POST', '/api/auth/login', { body: { email: { $ne: null }, password: { $ne: null } } });
    assert.equal(r.status, 400);
    assert.equal(r.json.data, undefined);
    const r2 = await call('POST', '/api/auth/login', { body: { email: 'alice@example.com', password: { $ne: 'x' } } });
    assert.equal(r2.status, 400);
  });

  test('protected routes reject missing, garbage and forged tokens', async () => {
    assert.equal((await call('GET', '/api/auth/me')).status, 401);
    assert.equal((await call('GET', '/api/auth/me', { token: 'garbage' })).status, 401);
    const jwt = require('jsonwebtoken');
    const forged = jwt.sign({ sub: String(new mongoose.Types.ObjectId()) }, 'a-different-secret-key-entirely-123456');
    assert.equal((await call('GET', '/api/auth/me', { token: forged })).status, 401);
    const none = Buffer.from('{"alg":"none","typ":"JWT"}').toString('base64url') + '.' + Buffer.from('{"sub":"x"}').toString('base64url') + '.';
    assert.equal((await call('GET', '/api/auth/me', { token: none })).status, 401);
  });

  test('a token stops working once its account is deleted', async () => {
    const { token } = await signUp('Temp User', 'temp@example.com');
    assert.equal((await call('GET', '/api/auth/me', { token })).status, 200);
    await User.deleteOne({ email: 'temp@example.com' });
    assert.equal((await call('GET', '/api/auth/me', { token })).status, 401);
  });
});

describe('watchlist', () => {
  let alice, bob;
  before(async () => {
    alice = (await call('POST', '/api/auth/login', { body: { email: 'alice@example.com', password: 'correct-horse-9' } })).json.data.token;
    bob = (await signUp('Bob Jones', 'bob@example.com')).token;
  });

  test('needs a login', async () => {
    assert.equal((await call('GET', '/api/watchlist')).status, 401);
    assert.equal((await call('POST', '/api/watchlist', { body: { contentType: 'movie', contentId: 1 } })).status, 401);
  });

  test('add, list, and adding again does not duplicate', async () => {
    const a = await call('POST', '/api/watchlist', { token: alice, body: { contentType: 'movie', contentId: 2 } });
    assert.equal(a.status, 201);
    await call('POST', '/api/watchlist', { token: alice, body: { contentType: 'movie', contentId: 2 } });
    await call('POST', '/api/watchlist', { token: alice, body: { contentType: 'series', contentId: 101 } });
    const list = await call('GET', '/api/watchlist', { token: alice });
    assert.equal(list.json.data.length, 2);
    assert.deepEqual(list.json.data.map((i) => `${i.contentType}:${i.contentId}`).sort(), ['movie:2', 'series:101']);
  });

  test('one user never sees another user\'s list', async () => {
    const list = await call('GET', '/api/watchlist', { token: bob });
    assert.equal(list.json.data.length, 0);
  });

  test('rejects titles that do not exist and malformed input', async () => {
    assert.equal((await call('POST', '/api/watchlist', { token: alice, body: { contentType: 'movie', contentId: 99999 } })).status, 404);
    assert.equal((await call('POST', '/api/watchlist', { token: alice, body: { contentType: 'book', contentId: 1 } })).status, 400);
    assert.equal((await call('POST', '/api/watchlist', { token: alice, body: { contentType: 'movie', contentId: 'abc' } })).status, 400);
    assert.equal((await call('POST', '/api/watchlist', { token: alice, body: { contentType: { $ne: 1 }, contentId: 1 } })).status, 400);
  });

  test('remove works, and removing something not saved is harmless', async () => {
    const r = await call('DELETE', '/api/watchlist/movie/2', { token: alice });
    assert.equal(r.json.data.removed, true);
    const again = await call('DELETE', '/api/watchlist/movie/2', { token: alice });
    assert.equal(again.status, 200);
    assert.equal(again.json.data.removed, false);
    assert.equal((await call('GET', '/api/watchlist', { token: alice })).json.data.length, 1);
  });
});

describe('content requests', () => {
  let alice, bob, aliceReqId;
  before(async () => {
    alice = (await call('POST', '/api/auth/login', { body: { email: 'alice@example.com', password: 'correct-horse-9' } })).json.data.token;
    bob = (await call('POST', '/api/auth/login', { body: { email: 'bob@example.com', password: 'correct-horse-9' } })).json.data.token;
  });

  test('needs a login', async () => {
    assert.equal((await call('GET', '/api/requests')).status, 401);
    assert.equal((await call('POST', '/api/requests', { body: { title: 'X', type: 'movie' } })).status, 401);
  });

  test('create a request and see it in my list', async () => {
    const r = await call('POST', '/api/requests', {
      token: alice,
      body: { title: 'Interstellar', type: 'movie', year: '2014', imdbId: 'tt0816692', quality: '1080p', priority: 'high', notes: 'Please!' },
    });
    assert.equal(r.status, 201);
    assert.equal(r.json.data.status, 'pending');
    assert.equal(r.json.data.year, 2014);
    assert.equal(r.json.data.user, undefined);
    aliceReqId = r.json.data.id;
    const list = await call('GET', '/api/requests', { token: alice });
    assert.equal(list.json.data.length, 1);
    assert.equal(list.json.data[0].title, 'Interstellar');
  });

  test('requesting the same title twice is refused', async () => {
    const r = await call('POST', '/api/requests', { token: alice, body: { title: '  interstellar ', type: 'movie' } });
    assert.equal(r.status, 409);
  });

  test('bad input is rejected', async () => {
    const bad = [
      { title: '', type: 'movie' },
      { title: 'X', type: 'game' },
      { title: 'X', type: 'movie', imdbId: 'not-an-id' },
      { title: 'X', type: 'movie', year: 1500 },
      { title: 'X', type: 'movie', quality: '8K' },
      { title: 'x'.repeat(121), type: 'movie' },
      { title: 'X', type: 'movie', notes: 'n'.repeat(501) },
      { title: { $gt: '' }, type: 'movie' },
    ];
    for (const body of bad) {
      const r = await call('POST', '/api/requests', { token: alice, body });
      assert.equal(r.status, 400, JSON.stringify(body));
    }
  });

  test('HTML in a title is stored as plain text (the frontend escapes it on display)', async () => {
    const r = await call('POST', '/api/requests', { token: bob, body: { title: '<img src=x onerror=alert(1)>', type: 'movie' } });
    assert.equal(r.status, 201);
    assert.equal(r.json.data.title, '<img src=x onerror=alert(1)>');
  });

  test('you can only delete your own request', async () => {
    const theft = await call('DELETE', `/api/requests/${aliceReqId}`, { token: bob });
    assert.equal(theft.status, 404);
    assert.equal((await call('GET', '/api/requests', { token: alice })).json.data.length, 1);
    assert.equal((await call('DELETE', '/api/requests/not-an-id', { token: alice })).status, 404);
    const own = await call('DELETE', `/api/requests/${aliceReqId}`, { token: alice });
    assert.equal(own.status, 200);
    assert.equal((await call('GET', '/api/requests', { token: alice })).json.data.length, 0);
  });

  test('clear-all only clears my own', async () => {
    await call('POST', '/api/requests', { token: alice, body: { title: 'One', type: 'movie' } });
    await call('POST', '/api/requests', { token: alice, body: { title: 'Two', type: 'series' } });
    const r = await call('DELETE', '/api/requests', { token: alice });
    assert.equal(r.json.data.removed, 2);
    assert.equal((await call('GET', '/api/requests', { token: bob })).json.data.length, 1);
  });

  test('admin routes: closed to everyone but admins', async () => {
    assert.equal((await call('GET', '/api/requests/admin/all')).status, 401);
    assert.equal((await call('GET', '/api/requests/admin/all', { token: alice })).status, 403);
    assert.equal((await call('PATCH', '/api/requests/admin/000000000000000000000000', { token: alice, body: { status: 'done' } })).status, 403);
  });

  test('an admin can review requests and change their status; the user sees it', async () => {
    await User.updateOne({ email: 'alice@example.com' }, { isAdmin: true }); // what `npm run make-admin` does
    const all = await call('GET', '/api/requests/admin/all', { token: alice });
    assert.equal(all.status, 200);
    const bobsRequest = all.json.data.find((r) => r.requestedBy && r.requestedBy.email === 'bob@example.com');
    assert.ok(bobsRequest);

    const bad = await call('PATCH', `/api/requests/admin/${bobsRequest.id}`, { token: alice, body: { status: 'banana' } });
    assert.equal(bad.status, 400);

    const patch = await call('PATCH', `/api/requests/admin/${bobsRequest.id}`, { token: alice, body: { status: 'done', adminNote: 'Added!' } });
    assert.equal(patch.status, 200);
    const mine = await call('GET', '/api/requests', { token: bob });
    assert.equal(mine.json.data[0].status, 'done');
    assert.equal(mine.json.data[0].adminNote, 'Added!');

    const filtered = await call('GET', '/api/requests/admin/all?status=pending', { token: alice });
    assert.equal(filtered.json.data.some((r) => r.id === bobsRequest.id), false);
    await User.updateOne({ email: 'alice@example.com' }, { isAdmin: false });
    assert.equal((await call('GET', '/api/requests/admin/all', { token: alice })).status, 403); // revoked immediately
  });
});
