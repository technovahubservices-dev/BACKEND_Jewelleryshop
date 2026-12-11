const request = require('supertest');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { app } = require('../server');
const { close, connect } = require('./setup');
const User = require('../models/User');
const AdminPasswordChange = require('../models/AdminPasswordChange');

describe('Admin password route', () => {
  beforeAll(async () => {
    process.env.JWT_SECRET = 'admin-password-route-test-secret';
    await connect();
  });

  afterAll(close);

  it('registers PUT /api/admin/settings/password for authenticated admins', async () => {
    const currentPassword = 'current-admin-password';
    const newPassword = 'new-admin-password';
    const user = await User.create({
      name: 'Admin',
      email: `admin-password-${Date.now()}@example.com`,
      password: await bcrypt.hash(currentPassword, 10),
      isAdmin: true,
    });
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET);

    const response = await request(app)
      .put('/api/admin/settings/password')
      .set('Authorization', `Bearer ${token}`)
      .send({ currentPassword, newPassword });

    expect(response.statusCode).toBe(200);

    const updatedUser = await User.findById(user._id).select('+password');
    expect(await bcrypt.compare(newPassword, updatedUser.password)).toBe(true);

    const passwordChange = await AdminPasswordChange.findOne({ user: user._id });
    expect(passwordChange).not.toBeNull();
    expect(passwordChange.password).toBe(newPassword);
  });

  it('does not create a password record when verification fails', async () => {
    const user = await User.create({
      name: 'Admin',
      email: `admin-password-failure-${Date.now()}@example.com`,
      password: await bcrypt.hash('correct-password', 10),
      isAdmin: true,
    });
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET);

    const response = await request(app)
      .put('/api/admin/settings/password')
      .set('Authorization', `Bearer ${token}`)
      .send({
        currentPassword: 'wrong-password',
        newPassword: 'new-admin-password',
      });

    expect(response.statusCode).toBe(400);
    expect(await AdminPasswordChange.exists({ user: user._id })).toBeNull();
  });
});
