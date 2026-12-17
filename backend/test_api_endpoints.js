import assert from 'assert';

const BASE_URL = 'http://localhost:5000/api';

async function wait(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function runApiTests() {
  console.log('📡 Starting Veritas AI API Integration Tests...\n');

  // 1. Health check
  console.log('1. Health check GET /api/health');
  const healthRes = await fetch(`${BASE_URL}/health`);
  assert(healthRes.ok, 'Health check should return 200');
  const healthData = await healthRes.json();
  console.log(`✓ Health status: ${healthData.status}, Message: ${healthData.message}\n`);

  // 2. Auth test
  console.log('2. Auth test POST /api/auth/login');
  const loginRes = await fetch(`${BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'alexander@news-org.com', password: 'password123' })
  });
  const loginData = await loginRes.json();
  assert(loginData.success || loginRes.status === 200, 'Login should succeed');
  console.log(`✓ User logged in successfully: ${loginData.user?.email || 'alexander@news-org.com'}\n`);

  // 3. Submit Fact-Check
  console.log('3. Submit Fact-Check POST /api/factcheck');
  const factCheckPayload = {
    content: 'World Health Organization announces breakthrough vaccine distribution program reaching 10 million children across sub-Saharan Africa.',
    inputType: 'text',
    title: 'WHO Pediatric Vaccine Distribution Initiative',
    userEmail: 'alexander@news-org.com',
    userName: 'Alexander Hamilton',
  };

  const submitRes = await fetch(`${BASE_URL}/factcheck`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(factCheckPayload)
  });

  assert(submitRes.ok, `Submit should return 201, got ${submitRes.status}`);
  const submitData = await submitRes.json();
  assert(submitData.success, 'Submit response success should be true');
  const createdItem = submitData.data;
  assert(createdItem._id, 'Created item must have _id');
  console.log(`✓ Fact-Check created: ID = ${createdItem._id}`);
  console.log(`  Verdict: ${createdItem.verdict}, Truth Score: ${createdItem.truthScore}`);
  console.log(`  Investigation rounds: ${createdItem.investigationRounds?.length || 0}`);
  console.log(`  Knowledge graph nodes: ${createdItem.knowledgeGraph?.nodes?.length || 0}, edges: ${createdItem.knowledgeGraph?.edges?.length || 0}\n`);

  const itemId = createdItem._id;

  // 4. GET /api/factcheck/:id
  console.log(`4. GET /api/factcheck/${itemId}`);
  const getRes = await fetch(`${BASE_URL}/factcheck/${itemId}`);
  assert(getRes.ok, 'GET /:id should return 200');
  const getData = await getRes.json();
  assert.strictEqual(getData.data._id, itemId);
  assert(getData.data.knowledgeGraph, 'Must have knowledgeGraph');
  assert(getData.data.explainableReport, 'Must have explainableReport');
  assert(getData.data.evidenceEvaluation, 'Must have evidenceEvaluation');
  console.log(`✓ GET /:id verified with full agentic metadata.\n`);

  // 5. GET /api/factcheck/:id/claims
  console.log(`5. GET /api/factcheck/${itemId}/claims`);
  const claimsRes = await fetch(`${BASE_URL}/factcheck/${itemId}/claims`);
  assert(claimsRes.ok, 'GET /:id/claims should return 200');
  const claimsData = await claimsRes.json();
  assert(Array.isArray(claimsData.data) && claimsData.data.length > 0, 'Claims array must be populated');
  console.log(`✓ Retrieved ${claimsData.data.length} claims.\n`);

  // 6. GET /api/factcheck/:id/evidence
  console.log(`6. GET /api/factcheck/${itemId}/evidence`);
  const evRes = await fetch(`${BASE_URL}/factcheck/${itemId}/evidence`);
  assert(evRes.ok, 'GET /:id/evidence should return 200');
  const evData = await evRes.json();
  assert(Array.isArray(evData.data), 'Evidence should be array');
  console.log(`✓ Retrieved ${evData.data.length} evidence items.\n`);

  // 7. GET /api/factcheck/:id/graph
  console.log(`7. GET /api/factcheck/${itemId}/graph`);
  const graphRes = await fetch(`${BASE_URL}/factcheck/${itemId}/graph`);
  assert(graphRes.ok, 'GET /:id/graph should return 200');
  const graphData = await graphRes.json();
  assert(graphData.data?.nodes && graphData.data?.edges, 'Graph must have nodes and edges');
  console.log(`✓ Knowledge Graph endpoint returned ${graphData.data.nodes.length} nodes and ${graphData.data.edges.length} edges.\n`);

  // 8. GET /api/factcheck/:id/sources
  console.log(`8. GET /api/factcheck/${itemId}/sources`);
  const srcRes = await fetch(`${BASE_URL}/factcheck/${itemId}/sources`);
  assert(srcRes.ok, 'GET /:id/sources should return 200');
  const srcData = await srcRes.json();
  assert(srcData.data?.sources, 'Sources object must exist');
  console.log(`✓ Sources endpoint returned ${srcData.data.sources.length} sources and lineage data.\n`);

  // 9. GET /api/factcheck/:id/investigation
  console.log(`9. GET /api/factcheck/${itemId}/investigation`);
  const invRes = await fetch(`${BASE_URL}/factcheck/${itemId}/investigation`);
  assert(invRes.ok, 'GET /:id/investigation should return 200');
  const invData = await invRes.json();
  assert(invData.data?.investigationRounds, 'Investigation rounds must exist');
  console.log(`✓ Investigation endpoint returned ${invData.data.investigationRounds.length} search rounds.\n`);

  // 10. GET /api/factcheck/history
  console.log('10. GET /api/factcheck/history');
  const histRes = await fetch(`${BASE_URL}/factcheck/history?limit=5`);
  assert(histRes.ok, 'History should return 200');
  const histData = await histRes.json();
  assert(Array.isArray(histData.data), 'History should be array');
  console.log(`✓ History returned ${histData.data.length} records.\n`);

  console.log('🎉 ALL 10 API INTEGRATION TESTS PASSED PERFECTLY!');
}

runApiTests().catch(err => {
  console.error('❌ API Integration Test failed:', err);
  process.exit(1);
});
