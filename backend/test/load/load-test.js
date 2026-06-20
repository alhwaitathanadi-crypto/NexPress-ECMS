import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  stages: [
    { duration: '1m', target: 5000 },  // Ramp up to 5k users
    { duration: '3m', target: 10000 }, // Stay at 10k users
    { duration: '1m', target: 0 },     // Ramp down
  ],
  thresholds: {
    http_req_duration: ['p(95)<500'], // 95% of requests should be below 500ms
    http_req_failed: ['rate<0.01'],   // Error rate should be less than 1%
  },
};

const BASE_URL = __ENV.BASE_URL || 'http://localhost:3000/api';

export default function () {
  // 1. Browse Homepage Articles
  let res = http.get(`${BASE_URL}/articles?status=PUBLISHED&limit=10`);
  check(res, {
    'homepage status is 200': (r) => r.status === 200,
  });
  sleep(1);

  // 2. View a Specific Article (assuming slug 'test-article')
  res = http.get(`${BASE_URL}/articles/slug/test-article`);
  check(res, {
    'article detail status is 200': (r) => r.status === 200,
  });
  sleep(1);

  // 3. Get Trending Recommendations
  res = http.get(`${BASE_URL}/recommendations/trending?limit=5`);
  check(res, {
    'trending status is 200': (r) => r.status === 200,
  });
  sleep(1);

  // 4. Get Similar Articles
  res = http.get(`${BASE_URL}/recommendations/similar/test-id`);
  check(res, {
    'similar status is 200': (r) => r.status === 200,
  });
  sleep(2);
}
