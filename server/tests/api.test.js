import { describe, it, before } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { setDemoModeState } from '../src/config/db.js';
import { resetDemoStore } from '../src/services/store/dataStore.js';
import { createApp } from '../src/app.js';

let app;
let citizenToken;
let citizen2Token;
let officerToken;
let adminToken;
let createdComplaintCode;

before(async () => {
  process.env.NODE_ENV = 'test';
  setDemoModeState();
  await resetDemoStore();
  app = createApp();
});

describe('NAGAR DRISHTI API Integration Suite', () => {
  it('GET /api/health & /api/public/status return demo mode metadata', async () => {
    const healthRes = await request(app).get('/api/health');
    assert.equal(healthRes.status, 200);
    assert.equal(healthRes.body.status, 'ok');

    const statusRes = await request(app).get('/api/public/status');
    assert.equal(statusRes.status, 200);
    assert.equal(statusRes.body.data.demoMode, true);
    assert.equal(statusRes.body.data.ai.isDemoAi, true);
  });

  it('GET /api/public/stats and /api/public/complaints/map expose anonymized synthetic Varanasi data', async () => {
    const statsRes = await request(app).get('/api/public/stats');
    assert.equal(statsRes.status, 200);
    assert.ok(statsRes.body.data.summary.totalComplaints >= 20);
    assert.equal(statsRes.body.data.isDemoData, true);

    const mapRes = await request(app).get('/api/public/complaints/map');
    assert.equal(mapRes.status, 200);
    assert.ok(mapRes.body.data.complaints.length >= 20);
    const first = mapRes.body.data.complaints[0];
    assert.equal(first.citizenId, undefined);
    assert.equal(first.internalNotes, undefined);
  });

  it('POST /api/auth/register always assigns citizen role and prevents privilege escalation', async () => {
    const regRes = await request(app).post('/api/auth/register').send({
      name: 'Priya Verma',
      email: 'priya.test@example.com',
      password: 'Password@123',
      preferredLanguage: 'hi',
      role: 'admin',
    });
    assert.equal(regRes.status, 201);
    assert.equal(regRes.body.data.user.role, 'citizen');
    assert.equal(regRes.body.data.user.passwordHash, undefined);
  });

  it('POST /api/auth/login logs in citizen, officer, and admin accounts', async () => {
    const c1 = await request(app).post('/api/auth/login').send({
      email: 'citizen@nagardrishti.demo',
      password: 'Demo@1234',
    });
    assert.equal(c1.status, 200);
    citizenToken = c1.body.data.token;

    const c2 = await request(app).post('/api/auth/login').send({
      email: 'meera@nagardrishti.demo',
      password: 'Demo@1234',
    });
    assert.equal(c2.status, 200);
    citizen2Token = c2.body.data.token;

    const off = await request(app).post('/api/auth/login').send({
      email: 'officer.sanitation@nagardrishti.demo',
      password: 'Demo@1234',
    });
    assert.equal(off.status, 200);
    officerToken = off.body.data.token;

    const adm = await request(app).post('/api/auth/login').send({
      email: 'admin@nagardrishti.demo',
      password: 'Demo@1234',
    });
    assert.equal(adm.status, 200);
    adminToken = adm.body.data.token;
  });

  it('Enforces RBAC and private complaint isolation', async () => {
    const adminAttempt = await request(app)
      .get('/api/admin/dashboard')
      .set('Authorization', `Bearer ${citizenToken}`);
    assert.equal(adminAttempt.status, 403);

    const officerAttempt = await request(app)
      .get('/api/officer/dashboard')
      .set('Authorization', `Bearer ${citizenToken}`);
    assert.equal(officerAttempt.status, 403);

    // Citizen 2 tries to view Citizen 1's private complaint ND-VNS-1001
    const privateRead = await request(app)
      .get('/api/complaints/ND-VNS-1001')
      .set('Authorization', `Bearer ${citizen2Token}`);
    assert.equal(privateRead.status, 403);
  });

  it('POST /api/ai/analyze-complaint analyzes Hindi description and routes to Sanitation Department', async () => {
    const aiRes = await request(app)
      .post('/api/ai/analyze-complaint')
      .set('Authorization', `Bearer ${citizenToken}`)
      .send({
        description: 'लंका गेट के पास सड़क पर बहुत सारा कचरा पड़ा है और बदबू आ रही है',
        area: 'Lanka',
      });
    assert.equal(aiRes.status, 200);
    assert.equal(aiRes.body.data.analysis.category, 'garbage');
    assert.equal(aiRes.body.data.analysis.isDemo, true);
    assert.equal(aiRes.body.data.routing.departmentName, 'Sanitation Department');
  });

  it('POST /api/ai/detect-duplicates finds nearby Lanka garbage complaint', async () => {
    const dupRes = await request(app)
      .post('/api/ai/detect-duplicates')
      .set('Authorization', `Bearer ${citizenToken}`)
      .send({
        category: 'garbage',
        title: 'Garbage overflow near Lanka Gate',
        description: 'Household waste overflowing near Lanka Crossing BHU gate',
        latitude: 25.2798,
        longitude: 82.9997,
        area: 'Lanka',
      });
    assert.equal(dupRes.status, 200);
    assert.equal(dupRes.body.data.hasPotentialDuplicates, true);
    assert.ok(dupRes.body.data.duplicates.some((d) => d.complaintId === 'ND-VNS-1001'));
  });

  it('Complete complaint lifecycle: Citizen reports with photo -> Officer accepts, resolves & uploads evidence -> Citizen verifies -> Admin checks metrics', async () => {
    const fakePng = Buffer.from(
      'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
      'base64'
    );

    const createRes = await request(app)
      .post('/api/complaints')
      .set('Authorization', `Bearer ${citizenToken}`)
      .field('title', 'Garbage pile near Assi Crossing')
      .field('description', 'Waste dumped beside public park entrance in Assi.')
      .field('category', 'garbage')
      .field('severity', 'high')
      .field('area', 'Assi Ghat')
      .field('address', 'Assi Road, Varanasi')
      .field('landmark', 'Near Assi Crossing')
      .field('latitude', '25.2901')
      .field('longitude', '83.0055')
      .field('consentGiven', 'true')
      .attach('images', fakePng, 'garbage.png');

    assert.equal(createRes.status, 201);
    createdComplaintCode = createRes.body.data.complaint.complaintId;
    assert.ok(createdComplaintCode.startsWith('ND-VNS-'));
    assert.equal(createRes.body.data.complaint.images.length, 1);

    // Citizen cannot assign officer
    const citizenAssign = await request(app)
      .post(`/api/complaints/${createdComplaintCode}/assign`)
      .set('Authorization', `Bearer ${citizenToken}`)
      .send({});
    assert.equal(citizenAssign.status, 403);

    // Officer accepts complaint
    const acceptRes = await request(app)
      .post(`/api/complaints/${createdComplaintCode}/assign`)
      .set('Authorization', `Bearer ${officerToken}`)
      .send({ note: 'Accepted by sanitation officer' });
    assert.equal(acceptRes.status, 200);
    assert.equal(acceptRes.body.data.complaint.status, 'assigned');

    // Officer moves to in_progress with internal note
    const progRes = await request(app)
      .post(`/api/complaints/${createdComplaintCode}/status`)
      .set('Authorization', `Bearer ${officerToken}`)
      .send({
        status: 'in_progress',
        note: 'Sanitation truck dispatched',
        internalNote: 'Team #4 assigned for pickup',
      });
    assert.equal(progRes.status, 200);
    assert.equal(progRes.body.data.complaint.status, 'in_progress');

    // Citizen reads complaint and must NOT see internalNotes
    const citizenRead = await request(app)
      .get(`/api/complaints/${createdComplaintCode}`)
      .set('Authorization', `Bearer ${citizenToken}`);
    assert.equal(citizenRead.status, 200);
    assert.equal(citizenRead.body.data.complaint.internalNotes, undefined);

    // Officer uploads resolution photo -> triggers AI resolution verification
    const evRes = await request(app)
      .post(`/api/complaints/${createdComplaintCode}/evidence`)
      .set('Authorization', `Bearer ${officerToken}`)
      .field('kind', 'resolution')
      .field('note', 'Area cleared and swept')
      .attach('images', fakePng, 'cleaned.png');
    assert.equal(evRes.status, 200);
    assert.equal(evRes.body.data.verification.verdict, 'likely_resolved');
    assert.equal(evRes.body.data.verification.requiresHumanConfirmation, true);

    // Officer marks complaint resolved
    const resolveRes = await request(app)
      .post(`/api/complaints/${createdComplaintCode}/status`)
      .set('Authorization', `Bearer ${officerToken}`)
      .send({ status: 'resolved', note: 'Waste cleared completely.' });
    assert.equal(resolveRes.status, 200);
    assert.equal(resolveRes.body.data.complaint.status, 'resolved');

    // Citizen confirms resolution and submits feedback -> status becomes verified
    const fbRes = await request(app)
      .post(`/api/complaints/${createdComplaintCode}/feedback`)
      .set('Authorization', `Bearer ${citizenToken}`)
      .send({
        rating: 5,
        comment: 'Cleaned promptly!',
        confirmedResolved: true,
      });
    assert.equal(fbRes.status, 200);
    assert.equal(fbRes.body.data.complaint.status, 'verified');

    // Admin dashboard reflects updated counts & audit logs
    const adminDash = await request(app)
      .get('/api/admin/dashboard')
      .set('Authorization', `Bearer ${adminToken}`);
    assert.equal(adminDash.status, 200);
    assert.ok(adminDash.body.data.metrics.summary.totalComplaints >= 23);

    const logsRes = await request(app)
      .get('/api/admin/audit-logs')
      .set('Authorization', `Bearer ${adminToken}`);
    assert.equal(logsRes.status, 200);
    assert.ok(logsRes.body.data.logs.some((l) => l.entityId === createdComplaintCode));
  });

  it('POST /api/ai/chat answers general queries without leaking private info', async () => {
    const anonChat = await request(app)
      .post('/api/ai/chat')
      .send({ message: 'What is the status of ND-VNS-1001?' });
    assert.equal(anonChat.status, 200);
    assert.match(anonChat.body.data.reply, /private|sign in/i);

    const ownerChat = await request(app)
      .post('/api/ai/chat')
      .set('Authorization', `Bearer ${citizenToken}`)
      .send({ message: 'What is the status of ND-VNS-1001?' });
    assert.equal(ownerChat.status, 200);
    assert.match(ownerChat.body.data.reply, /ND-VNS-1001/);
  });

  it('POST /api/admin/reset-demo resets dataset cleanly', async () => {
    const resetRes = await request(app)
      .post('/api/admin/reset-demo')
      .set('Authorization', `Bearer ${adminToken}`);
    assert.equal(resetRes.status, 200);
    assert.equal(resetRes.body.data.counts.complaints, 22);
  });
});
