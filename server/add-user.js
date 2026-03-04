#!/usr/bin/env node
const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');
const readline = require('readline');

const USERS_FILE = path.join(__dirname, 'users.json');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

const ask = (question) => new Promise((resolve) => rl.question(question, resolve));

(async () => {
  console.log('=== Add New User ===\n');

  const username = (await ask('Username: ')).trim();
  if (!username) {
    console.error('Username cannot be empty.');
    process.exit(1);
  }

  let users = [];
  if (fs.existsSync(USERS_FILE)) {
    users = JSON.parse(fs.readFileSync(USERS_FILE, 'utf-8'));
  }

  if (users.find(u => u.username === username)) {
    console.error(`User "${username}" already exists.`);
    process.exit(1);
  }

  const password = (await ask('Password: ')).trim();
  if (!password) {
    console.error('Password cannot be empty.');
    process.exit(1);
  }

  const hashedPassword = bcrypt.hashSync(password, 10);
  users.push({ username, password: hashedPassword });

  fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2));
  console.log(`\nUser "${username}" added successfully.`);
  rl.close();
})();
