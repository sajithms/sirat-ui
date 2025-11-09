import { http, HttpResponse, delay } from 'msw';
import type { MasterValue } from '@/types';
import {
  users,
  banks,
  cases,
  rules,
  btinEntries,
  transactionScores,
  auditLogs,
  accessProfiles,
  analyticsSummary,
  masterValues,
} from './seed';

const BASE_URL = '/api';

// Mock tokens
const generateToken = () => `mock_token_${Math.random().toString(36).substring(7)}`;

export const handlers = [
  // Auth
  http.post(`${BASE_URL}/auth/login`, async ({ request }) => {
    await delay(300);
    const body = (await request.json()) as { email: string; password: string };
    console.log(body);
    const user = users.find((u) => u.email === body.email);
    
    if (!user || body.password !== 'password123') {
      return HttpResponse.json(
        { error: 'Invalid credentials' },
        { status: 401 }
      );
    }

    return HttpResponse.json({
      accessToken: generateToken(),
      refreshToken: generateToken(),
      user,
    });
  }),

  http.post(`${BASE_URL}/auth/refresh`, async () => {
    await delay(200);
    return HttpResponse.json({ accessToken: generateToken() });
  }),

  // Banks
  http.get(`${BASE_URL}/banks`, async () => {
    await delay(250);
    return HttpResponse.json(banks);
  }),

  http.post(`${BASE_URL}/banks`, async ({ request }) => {
    await delay(300);
    const body: any = await request.json();
    const newBank: any = {
      id: `bank-${Date.now()}`,
      ...body,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    banks.push(newBank);
    return HttpResponse.json(newBank);
  }),

  http.patch(`${BASE_URL}/banks/:id`, async ({ params, request }) => {
    await delay(250);
    const body: any = await request.json();
    const index = banks.findIndex((b) => b.id === params.id);
    if (index !== -1) {
      const updated: any = { ...banks[index], ...body, updatedAt: new Date().toISOString() };
      banks[index] = updated;
      return HttpResponse.json(banks[index]);
    }
    return HttpResponse.json({ error: 'Not found' }, { status: 404 });
  }),
  http.delete(`${BASE_URL}/banks/:id`, async ({ params }) => {
    await delay(200);
    const index = banks.findIndex((b) => b.id === params.id);
    if (index !== -1) {
      const [removed] = banks.splice(index, 1);
      return HttpResponse.json({ id: removed.id });
    }
    return HttpResponse.json({ error: 'Not found' }, { status: 404 });
  }),

  // Bank Users
  http.get(`${BASE_URL}/banks/:bankId/users`, async ({ params }) => {
    await delay(200);
    const bankUsers = users.filter((u) => u.bankId === params.bankId);
    return HttpResponse.json(bankUsers);
  }),

  http.post(`${BASE_URL}/banks/:bankId/users`, async ({ request }) => {
    await delay(300);
    const body: any = await request.json();
    const newUser: any = {
      id: `user-${Date.now()}`,
      ...body,
      createdAt: new Date().toISOString(),
      status: 'ACTIVE',
      mfaEnabled: false,
    };
    users.push(newUser);
    return HttpResponse.json(newUser);
  }),

  http.patch(`${BASE_URL}/banks/:bankId/users/:id`, async ({ params, request }) => {
    await delay(250);
    const body: any = await request.json();
    const index = users.findIndex((u) => u.id === params.id);
    if (index !== -1) {
      const updated: any = { ...users[index], ...body };
      users[index] = updated;
      return HttpResponse.json(users[index]);
    }
    return HttpResponse.json({ error: 'Not found' }, { status: 404 });
  }),

  // Access Profiles
  http.get(`${BASE_URL}/access-profiles`, async () => {
    await delay(200);
    return HttpResponse.json(accessProfiles);
  }),

  http.post(`${BASE_URL}/access-profiles`, async ({ request }) => {
    await delay(300);
    const body: any = await request.json();
    const newProfile: any = { id: `ap-${Date.now()}`, ...body };
    accessProfiles.push(newProfile);
    return HttpResponse.json(newProfile);
  }),

  // Cases
  http.get(`${BASE_URL}/cases`, async ({ request }) => {
    await delay(350);
    const url = new URL(request.url);
    const status = url.searchParams.get('status');
    const bankId = url.searchParams.get('bankId');
    const fraudType = url.searchParams.get('type');
    const page = parseInt(url.searchParams.get('page') || '1');
    const limit = parseInt(url.searchParams.get('limit') || '10');

    let filtered = [...cases];
    if (status) filtered = filtered.filter((c) => c.status === status);
    if (bankId) filtered = filtered.filter((c) => c.bankId === bankId);
    if (fraudType) filtered = filtered.filter((c) => c.fraudType === fraudType);

    const total = filtered.length;
    const start = (page - 1) * limit;
    const data = filtered.slice(start, start + limit);

    return HttpResponse.json({ data, total, page, limit });
  }),

  http.get(`${BASE_URL}/cases/:id`, async ({ params }) => {
    await delay(200);
    const fraudCase = cases.find((c) => c.id === params.id);
    if (!fraudCase) {
      return HttpResponse.json({ error: 'Not found' }, { status: 404 });
    }
    return HttpResponse.json(fraudCase);
  }),

  http.post(`${BASE_URL}/cases`, async ({ request }) => {
    await delay(300);
    const body: any = await request.json();
    const newCase: any = {
      id: `case-${Date.now()}`,
      ...body,
      status: 'DRAFT',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      evidence: [],
    };
    cases.push(newCase);
    return HttpResponse.json(newCase);
  }),

  http.patch(`${BASE_URL}/cases/:id`, async ({ params, request }) => {
    await delay(250);
    const body: any = await request.json();
    const index = cases.findIndex((c) => c.id === params.id);
    if (index !== -1) {
      const updated: any = {
        ...cases[index],
        ...body,
        updatedAt: new Date().toISOString(),
      };
      cases[index] = updated;
      return HttpResponse.json(cases[index]);
    }
    return HttpResponse.json({ error: 'Not found' }, { status: 404 });
  }),

  http.post(`${BASE_URL}/cases/:id/submit`, async ({ params }) => {
    await delay(300);
    const index = cases.findIndex((c) => c.id === params.id);
    if (index !== -1) {
      cases[index] = {
        ...cases[index],
        status: 'PENDING',
        submittedAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      } as any;
      return HttpResponse.json(cases[index]);
    }
    return HttpResponse.json({ error: 'Not found' }, { status: 404 });
  }),

  http.post(`${BASE_URL}/cases/:id/approve`, async ({ params, request }) => {
    await delay(300);
    const body = (await request.json()) as { notes: string };
    const index = cases.findIndex((c) => c.id === params.id);
    if (index !== -1) {
      cases[index] = {
        ...cases[index],
        status: 'APPROVED',
        reviewNotes: body.notes,
        reviewedAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      } as any;
      return HttpResponse.json(cases[index]);
    }
    return HttpResponse.json({ error: 'Not found' }, { status: 404 });
  }),

  http.post(`${BASE_URL}/cases/:id/reject`, async ({ params, request }) => {
    await delay(300);
    const body = (await request.json()) as { notes: string };
    const index = cases.findIndex((c) => c.id === params.id);
    if (index !== -1) {
      cases[index] = {
        ...cases[index],
        status: 'REJECTED',
        reviewNotes: body.notes,
        reviewedAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      } as any;
      return HttpResponse.json(cases[index]);
    }
    return HttpResponse.json({ error: 'Not found' }, { status: 404 });
  }),

  http.post(`${BASE_URL}/cases/:id/request-info`, async ({ params, request }) => {
    await delay(300);
    const body = (await request.json()) as { notes: string };
    const index = cases.findIndex((c) => c.id === params.id);
    if (index !== -1) {
      cases[index] = {
        ...cases[index],
        status: 'INFO_REQUESTED',
        reviewNotes: body.notes,
        reviewedAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      } as any;
      return HttpResponse.json(cases[index]);
    }
    return HttpResponse.json({ error: 'Not found' }, { status: 404 });
  }),

  // File upload presign
  http.post(`${BASE_URL}/uploads/presign`, async ({ request }) => {
    await delay(200);
    const body = (await request.json()) as { filename: string; contentType: string };
    const fileId = `file-${Date.now()}`;
    return HttpResponse.json({
      uploadUrl: `/uploads/${fileId}`,
      fileUrl: `/uploads/${fileId}/${body.filename}`,
    });
  }),

  // Master data
  http.get(`${BASE_URL}/masters`, async ({ request }) => {
    await delay(200);
    const url = new URL(request.url);
    const category = url.searchParams.get('category');
    const onlyActive = url.searchParams.get('active');

    let filtered = [...masterValues];
    if (category) {
      filtered = filtered.filter((item) => item.category === category);
    }
    if (onlyActive === 'true') {
      filtered = filtered.filter((item) => item.isActive);
    }

    return HttpResponse.json(filtered);
  }),

  http.post(`${BASE_URL}/masters`, async ({ request }) => {
    await delay(250);
    const body = (await request.json()) as Partial<MasterValue>;
    const newValue: MasterValue = {
      id: `mv-${Date.now()}`,
      category: body.category || 'FRAUD_TYPE',
      code: body.code || '',
      label: body.label || body.code || 'New Value',
      description: body.description,
      isActive: body.isActive ?? true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    masterValues.push(newValue);
    return HttpResponse.json(newValue);
  }),

  http.patch(`${BASE_URL}/masters/:id`, async ({ params, request }) => {
    await delay(250);
    const body = (await request.json()) as Partial<MasterValue>;
    const index = masterValues.findIndex((item) => item.id === params.id);
    if (index === -1) {
      return HttpResponse.json({ error: 'Not found' }, { status: 404 });
    }
    masterValues[index] = {
      ...masterValues[index],
      ...body,
      updatedAt: new Date().toISOString(),
    };
    return HttpResponse.json(masterValues[index]);
  }),

  http.delete(`${BASE_URL}/masters/:id`, async ({ params }) => {
    await delay(200);
    const index = masterValues.findIndex((item) => item.id === params.id);
    if (index === -1) {
      return HttpResponse.json({ error: 'Not found' }, { status: 404 });
    }
    const [removed] = masterValues.splice(index, 1);
    return HttpResponse.json(removed);
  }),

  // Rules
  http.get(`${BASE_URL}/rules`, async ({ request }) => {
    await delay(300);
    const url = new URL(request.url);
    const bankId = url.searchParams.get('bankId');
    let filtered = [...rules];
    if (bankId) filtered = filtered.filter((r) => r.bankId === bankId);
    return HttpResponse.json(filtered);
  }),

  http.get(`${BASE_URL}/rules/:id`, async ({ params }) => {
    await delay(200);
    const rule = rules.find((r) => r.id === params.id);
    if (!rule) {
      return HttpResponse.json({ error: 'Not found' }, { status: 404 });
    }
    return HttpResponse.json(rule);
  }),

  http.post(`${BASE_URL}/rules`, async ({ request }) => {
    await delay(300);
    const body: any = await request.json();
    const newRule: any = {
      id: `rule-${Date.now()}`,
      ...body,
      status: 'DRAFT',
      version: 1,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    rules.push(newRule);
    return HttpResponse.json(newRule);
  }),

  http.patch(`${BASE_URL}/rules/:id`, async ({ params, request }) => {
    await delay(250);
    const body: any = await request.json();
    const index = rules.findIndex((r) => r.id === params.id);
    if (index !== -1) {
      const updated: any = {
        ...rules[index],
        ...body,
        updatedAt: new Date().toISOString(),
      };
      rules[index] = updated;
      return HttpResponse.json(rules[index]);
    }
    return HttpResponse.json({ error: 'Not found' }, { status: 404 });
  }),

  http.post(`${BASE_URL}/rules/:id/submit-review`, async ({ params }) => {
    await delay(300);
    const index = rules.findIndex((r) => r.id === params.id);
    if (index !== -1) {
      rules[index] = { ...rules[index], status: 'PEER_REVIEW' } as any;
      return HttpResponse.json(rules[index]);
    }
    return HttpResponse.json({ error: 'Not found' }, { status: 404 });
  }),

  http.post(`${BASE_URL}/rules/:id/activate`, async ({ params }) => {
    await delay(300);
    const index = rules.findIndex((r) => r.id === params.id);
    if (index !== -1) {
      rules[index] = {
        ...rules[index],
        status: 'ACTIVE',
        activatedAt: new Date().toISOString(),
      } as any;
      return HttpResponse.json(rules[index]);
    }
    return HttpResponse.json({ error: 'Not found' }, { status: 404 });
  }),

  http.get(`${BASE_URL}/rules/:id/versions`, async () => {
    await delay(200);
    return HttpResponse.json([]);
  }),

  http.post(`${BASE_URL}/rules/simulate`, async () => {
    await delay(500);
    return HttpResponse.json({
      matches: Math.floor(Math.random() * 50),
      impact: 'Would have detected 23 of the last 50 fraud cases',
    });
  }),

  // Scoring
  http.get(`${BASE_URL}/transactions/:id/score`, async ({ params }) => {
    await delay(300);
    const score = transactionScores.find((s) => s.transactionId === params.id);
    if (!score) {
      return HttpResponse.json(transactionScores[0]);
    }
    return HttpResponse.json(score);
  }),

  http.get(`${BASE_URL}/scores/live`, async () => {
    await delay(250);
    return HttpResponse.json(transactionScores);
  }),

  // BTIN
  http.post(`${BASE_URL}/btin/search`, async ({ request }) => {
    await delay(400);
    const body = (await request.json()) as { entityType: string; queryHash: string };
    const results = btinEntries.filter(
      (e) => e.entityType === body.entityType && e.valueHash.includes(body.queryHash)
    );
    return HttpResponse.json(results);
  }),

  http.post(`${BASE_URL}/btin/batch`, async () => {
    await delay(800);
    return HttpResponse.json({ results: btinEntries });
  }),

  http.get(`${BASE_URL}/btin/entries/:id`, async ({ params }) => {
    await delay(200);
    const entry = btinEntries.find((e) => e.id === params.id);
    if (!entry) {
      return HttpResponse.json({ error: 'Not found' }, { status: 404 });
    }
    return HttpResponse.json(entry);
  }),

  // Audit
  http.get(`${BASE_URL}/audit/logs`, async () => {
    await delay(300);
    return HttpResponse.json(auditLogs);
  }),

  // Analytics
  http.get(`${BASE_URL}/analytics/summary`, async () => {
    await delay(400);
    return HttpResponse.json(analyticsSummary);
  }),
];
