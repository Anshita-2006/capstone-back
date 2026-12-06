import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';

process.env.NODE_ENV = 'test';
process.env.USE_IN_MEMORY_DB = 'true';
process.env.JWT_SECRET = 'test_secret_key_for_cartaura_integration_suite';

import { connectDB, disconnectDB } from '../src/config/db.js';
import { createApp } from '../src/app.js';
import { seedDatabase } from '../src/seed/seedData.js';

let app;
let customerToken;
let adminToken;
let sampleProductId;
let sampleCategoryId;

describe('CartAura E-Commerce & Order Management REST API', () => {
  before(async () => {
    await connectDB();
    await seedDatabase({ force: true });
    app = createApp();
  });

  after(async () => {
    await disconnectDB();
  });

  it('GET /api/health returns healthy status', async () => {
    const res = await request(app).get('/api/health');
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
  });

  it('validates registration input and registers a new customer', async () => {
    const badRes = await request(app)
      .post('/api/auth/register')
      .send({ name: 'A', email: 'not-an-email', password: '123' });
    assert.equal(badRes.status, 400);

    const res = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Priya Verma',
        email: 'priya@example.com',
        password: 'Password@123',
        phone: '9988776655',
      });
    assert.equal(res.status, 201);
    assert.equal(res.body.user.role, 'customer');
    assert.ok(res.body.token);
    customerToken = res.body.token;
  });

  it('logs in seeded admin user and enforces role-based access', async () => {
    const adminLogin = await request(app)
      .post('/api/auth/login')
      .send({ email: 'admin@cartaura.com', password: 'Admin@123' });
    assert.equal(adminLogin.status, 200);
    assert.equal(adminLogin.body.user.role, 'admin');
    adminToken = adminLogin.body.token;

    // Customer cannot create category
    const forbiddenRes = await request(app)
      .post('/api/categories')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({ name: 'Unauthorized Cat' });
    assert.equal(forbiddenRes.status, 403);

    // Admin creates category
    const catRes = await request(app)
      .post('/api/categories')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ name: 'Gaming Gear', description: 'Controllers and gaming peripherals' });
    assert.equal(catRes.status, 201);
    sampleCategoryId = catRes.body.category._id;
  });

  it('supports admin CRUD for products and public search/filtering', async () => {
    const createRes = await request(app)
      .post('/api/products')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        name: 'ProGlide Gaming Pad',
        sku: 'GAM-901',
        description: 'Micro-woven cloth gaming mouse pad with stitched anti-fray edges.',
        price: 999,
        compareAtPrice: 1499,
        category: sampleCategoryId,
        brand: 'KeyCraft',
        stock: 10,
        images: ['/products/mouse.svg'],
      });
    assert.equal(createRes.status, 201);
    sampleProductId = createRes.body.product._id;

    const searchRes = await request(app).get('/api/products?search=ProGlide&minPrice=500&maxPrice=1500');
    assert.equal(searchRes.status, 200);
    assert.equal(searchRes.body.products.length, 1);
    assert.equal(searchRes.body.products[0].sku, 'GAM-901');
  });

  it('manages wishlist, cart, coupon validation, order placement, and stock restoration on cancel', async () => {
    // Wishlist toggle
    const wishRes = await request(app)
      .post(`/api/wishlist/${sampleProductId}`)
      .set('Authorization', `Bearer ${customerToken}`);
    assert.equal(wishRes.status, 200);
    assert.equal(wishRes.body.added, true);

    // Add 2 units to cart
    const cartRes = await request(app)
      .post('/api/cart')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({ productId: sampleProductId, quantity: 2 });
    assert.equal(cartRes.status, 200);
    assert.equal(cartRes.body.cart.itemCount, 2);
    assert.equal(cartRes.body.cart.subtotal, 1998);

    // Validate coupon WELCOME15 (15% of 1998 = 300)
    const couponRes = await request(app)
      .post('/api/coupons/validate')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({ code: 'WELCOME15', subtotal: 1998 });
    assert.equal(couponRes.status, 200);
    assert.equal(couponRes.body.coupon.discountAmount, 300);

    // Place order
    const orderRes = await request(app)
      .post('/api/orders')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({
        shippingAddress: {
          fullName: 'Priya Verma',
          phone: '9988776655',
          street: '101 Tech Park Road',
          city: 'Bengaluru',
          state: 'Karnataka',
          postalCode: '560001',
          country: 'India',
        },
        paymentMethod: 'CARD',
        couponCode: 'WELCOME15',
      });
    assert.equal(orderRes.status, 201);
    assert.equal(orderRes.body.order.discountAmount, 300);
    const orderId = orderRes.body.order._id;

    // Verify stock dropped from 10 to 8
    const prodAfterOrder = await request(app).get(`/api/products/${sampleProductId}`);
    assert.equal(prodAfterOrder.body.product.stock, 8);

    // Post a verified review
    const revRes = await request(app)
      .post(`/api/products/${sampleProductId}/reviews`)
      .set('Authorization', `Bearer ${customerToken}`)
      .send({
        rating: 5,
        title: 'Smooth glide surface',
        comment: 'Really impressed with the stitching quality and tracking.',
      });
    assert.equal(revRes.status, 201);
    assert.equal(revRes.body.review.verifiedPurchase, true);

    // Cancel order and confirm stock returns to 10
    const cancelRes = await request(app)
      .patch(`/api/orders/${orderId}/cancel`)
      .set('Authorization', `Bearer ${customerToken}`)
      .send({ reason: 'Changed my mind' });
    assert.equal(cancelRes.status, 200);
    assert.equal(cancelRes.body.order.status, 'Cancelled');
    assert.equal(cancelRes.body.order.paymentStatus, 'Refunded');

    const prodAfterCancel = await request(app).get(`/api/products/${sampleProductId}`);
    assert.equal(prodAfterCancel.body.product.stock, 10);
  });

  it('returns admin analytics summary', async () => {
    const analyticsRes = await request(app)
      .get('/api/orders/analytics/summary')
      .set('Authorization', `Bearer ${adminToken}`);
    assert.equal(analyticsRes.status, 200);
    assert.ok(analyticsRes.body.analytics.totalProducts >= 12);
    assert.ok(Array.isArray(analyticsRes.body.analytics.lowStockProducts));
  });
});
