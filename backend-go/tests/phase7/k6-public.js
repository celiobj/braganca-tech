import http from 'k6/http';
import { check, sleep } from 'k6';

const baseURL = __ENV.TARGET_URL || 'http://127.0.0.1:8080';

export const options = {
  vus: 10,
  duration: '30s',
};

export default function () {
  const profile = http.get(`${baseURL}/api/public/profile`);
  check(profile, {
    'profile status is 200': (response) => response.status === 200,
  });

  const projects = http.get(`${baseURL}/api/public/projects`);
  check(projects, {
    'projects status is 200': (response) => response.status === 200,
  });
  sleep(0.1);
}
