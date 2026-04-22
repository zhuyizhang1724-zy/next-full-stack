#!/usr/bin/env node

const http = require('http');

const BASE_URL = 'http://localhost:3000';

function makeRequest(method, path, body = null, cookies = '') {
  return new Promise((resolve, reject) => {
    const url = new URL(path, BASE_URL);
    const options = {
      hostname: url.hostname,
      port: url.port,
      path: url.pathname + url.search,
      method,
      headers: {
        'Content-Type': 'application/json',
        'Cookie': cookies,
      },
    };

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => data += chunk);
      res.on('end', () => {
        const setCookie = res.headers['set-cookie'];
        resolve({
          status: res.statusCode,
          headers: res.headers,
          data: data,
          cookies: setCookie,
        });
      });
    });

    req.on('error', reject);
    if (body) req.write(JSON.stringify(body));
    req.end();
  });
}

function parseCookies(cookieHeaders) {
  if (!cookieHeaders) return '';
  return cookieHeaders.map(c => c.split(';')[0]).join('; ');
}

async function login(username) {
  // 获取 CSRF token
  const csrfRes = await makeRequest('GET', '/api/auth/csrf');
  const csrfToken = JSON.parse(csrfRes.data).csrfToken;
  
  // 登录
  const loginRes = await makeRequest('POST', '/api/auth/callback/credentials', {
    csrfToken,
    username: username,
    callbackUrl: '/',
  }, csrfRes.headers['set-cookie'] ? parseCookies(csrfRes.headers['set-cookie']) : '');
  
  if (loginRes.cookies) {
    return parseCookies(loginRes.cookies);
  }
  throw new Error('登录失败');
}

async function testUserDataIsolation() {
  console.log('=== 测试用户数据隔离功能 ===\n');
  
  // 用户 A 登录
  console.log('1️⃣ 用户 A 登录...');
  const cookiesA = await login('用户A');
  const sessionA = JSON.parse((await makeRequest('GET', '/api/auth/session', null, cookiesA)).data);
  console.log(`   ✅ 用户 A: ${sessionA.user.name} (ID: ${sessionA.user.id})\n`);

  // 用户 B 登录
  console.log('2️⃣ 用户 B 登录...');
  const cookiesB = await login('用户B');
  const sessionB = JSON.parse((await makeRequest('GET', '/api/auth/session', null, cookiesB)).data);
  console.log(`   ✅ 用户 B: ${sessionB.user.name} (ID: ${sessionB.user.id})\n`);

  // 用户 A 创建 2 个 Todo
  console.log('3️⃣ 用户 A 创建 2 个 Todo...');
  const todoA1 = JSON.parse((await makeRequest('POST', '/api/todos', { title: '用户A的任务1' }, cookiesA)).data);
  const todoA2 = JSON.parse((await makeRequest('POST', '/api/todos', { title: '用户A的任务2' }, cookiesA)).data);
  console.log(`   ✅ 创建成功: ${todoA1.title}, ${todoA2.title}\n`);

  // 用户 B 创建 1 个 Todo
  console.log('4️⃣ 用户 B 创建 1 个 Todo...');
  const todoB1 = JSON.parse((await makeRequest('POST', '/api/todos', { title: '用户B的任务1' }, cookiesB)).data);
  console.log(`   ✅ 创建成功: ${todoB1.title}\n`);

  // 验证用户 A 只能看到自己的 Todo
  console.log('5️⃣ 验证用户 A 只能看到自己的 Todo...');
  const todosA = JSON.parse((await makeRequest('GET', '/api/todos', null, cookiesA)).data);
  console.log(`   ✅ 用户 A 看到 ${todosA.length} 个 Todo:`, todosA.map(t => t.title).join(', '));
  if (todosA.length !== 2) {
    throw new Error('用户 A 应该看到 2 个 Todo');
  }
  if (todosA.some(t => t.title.includes('用户B'))) {
    throw new Error('用户 A 不应该看到用户 B 的 Todo');
  }
  console.log('   ✅ 数据隔离正常\n');

  // 验证用户 B 只能看到自己的 Todo
  console.log('6️⃣ 验证用户 B 只能看到自己的 Todo...');
  const todosB = JSON.parse((await makeRequest('GET', '/api/todos', null, cookiesB)).data);
  console.log(`   ✅ 用户 B 看到 ${todosB.length} 个 Todo:`, todosB.map(t => t.title).join(', '));
  if (todosB.length !== 1) {
    throw new Error('用户 B 应该看到 1 个 Todo');
  }
  if (todosB.some(t => t.title.includes('用户A'))) {
    throw new Error('用户 B 不应该看到用户 A 的 Todo');
  }
  console.log('   ✅ 数据隔离正常\n');

  // 清理：删除所有 Todo
  console.log('7️⃣ 清理测试数据...');
  await makeRequest('DELETE', `/api/todos/${todoA1.id}`, null, cookiesA);
  await makeRequest('DELETE', `/api/todos/${todoA2.id}`, null, cookiesA);
  await makeRequest('DELETE', `/api/todos/${todoB1.id}`, null, cookiesB);
  console.log('   ✅ 清理完成\n');

  console.log('=== 用户数据隔离测试通过！✅ ===');
}

testUserDataIsolation().catch(err => {
  console.error('❌ 测试失败:', err.message);
  process.exit(1);
});
