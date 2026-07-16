const test = require('node:test');
const assert = require('node:assert/strict');

const { createApp } = require('../dist/index.js');

test('home page and summary API are available', async () => {
  const app = await createApp();

  const homeResponse = await app.inject({
    method: 'GET',
    url: '/',
  });

  assert.equal(homeResponse.statusCode, 200);
  assert.match(homeResponse.body, /AgentClinic/i);

  const summaryResponse = await app.inject({
    method: 'GET',
    url: '/api/summary',
  });

  assert.equal(summaryResponse.statusCode, 200);

  const payload = JSON.parse(summaryResponse.body);
  assert.ok(payload.agents.length > 0);
  assert.ok(payload.appointments.length > 0);

  await app.close();
});
