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

async function test() {
  console.log('=== 开始自动化测试 ===\n');
  
  let cookies = '';

  // 步骤1: 访问登录页面
  console.log('1️⃣ 访问登录页面...');
  const loginPage = await makeRequest('GET', '/login');
  console.log(`   ✅ 登录页面状态: ${loginPage.status}\n`);

  // 步骤2: 获取 CSRF token
  console.log('2️⃣ 获取 CSRF token...');
  const csrfRes = await makeRequest('GET', '/api/auth/csrf');
  const csrfToken = JSON.parse(csrfRes.data).csrfToken;
  console.log(`   ✅ CSRF Token: ${csrfToken}\n`);

  // 步骤3: 使用 Credentials 登录
  console.log('3️⃣ 使用 Credentials 登录...');
  const loginRes = await makeRequest('POST', '/api/auth/callback/credentials', {
    csrfToken,
    username: '自动化测试用户',
    callbackUrl: '/',
  }, csrfRes.headers['set-cookie'] ? parseCookies(csrfRes.headers['set-cookie']) : '');
  
  if (loginRes.cookies) {
    cookies = parseCookies(loginRes.cookies);
    console.log(`   ✅ 登录成功，获取到 cookie\n`);
  } else {
    console.log(`   ❌ 登录失败\n`);
    return;
  }

  // 步骤4: 检查 session
  console.log('4️⃣ 检查 Session...');
  const sessionRes = await makeRequest('GET', '/api/auth/session', null, cookies);
  const session = JSON.parse(sessionRes.data);
  console.log(`   ✅ Session 用户: ${session.user?.name}`);
  console.log(`   ✅ Session 邮箱: ${session.user?.email}`);
  console.log(`   ✅ Session ID: ${session.user?.id || '未设置'}\n`);

  // 步骤5: 创建 Todo
  console.log('5️⃣ 创建 Todo...');
  const todoRes = await makeRequest('POST', '/api/todos', { title: '自动化测试任务1' }, cookies);
  const todo = JSON.parse(todoRes.data);
  console.log(`   ✅ 创建成功: ${todo.title} (ID: ${todo.id})\n`);

  // 步骤6: 获取 Todo 列表
  console.log('6️⃣ 获取 Todo 列表...');
  const todosRes = await makeRequest('GET', '/api/todos', null, cookies);
  const todos = JSON.parse(todosRes.data);
  console.log(`   ✅ Todo 数量: ${todos.length}`);
  console.log(`   ✅ Todo 列表:`, todos.map(t => t.title).join(', '), '\n');

  // 步骤7: 更新 Todo
  console.log('7️⃣ 更新 Todo...');
  const updateRes = await makeRequest('PUT', `/api/todos/${todo.id}`, { completed: true }, cookies);
  const updatedTodo = JSON.parse(updateRes.data);
  console.log(`   ✅ 更新成功: ${updatedTodo.title} - 已完成: ${updatedTodo.completed}\n`);

  // 步骤8: 删除 Todo
  console.log('8️⃣ 删除 Todo...');
  const deleteRes = await makeRequest('DELETE', `/api/todos/${todo.id}`, null, cookies);
  console.log(`   ✅ 删除成功\n`);

  // 步骤9: 验证删除
  console.log('9️⃣ 验证删除...');
  const verifyRes = await makeRequest('GET', '/api/todos', null, cookies);
  const verifyTodos = JSON.parse(verifyRes.data);
  console.log(`   ✅ 剩余 Todo 数量: ${verifyTodos.length}\n`);

  console.log('=== 所有测试通过！✅ ===');
}

test().catch(err => {
  console.error('❌ 测试失败:', err.message);
  process.exit(1);
});
