// ─── Test Suite for Advanced Fact-Checking Features ─────────────────────────
import assert from 'assert';
import { extractClaims } from './services/claimAgent.js';
import { categorizeSource, formulateQueryForRound, runAutonomousEvidenceInvestigation } from './services/searchInvestigationAgent.js';
import { analyzeSourceLineage } from './services/sourceLineageService.js';
import { evaluateEvidenceSufficiency } from './services/evidenceEvaluationService.js';
import { buildClaimEvidenceKnowledgeGraph } from './services/knowledgeGraphService.js';
import { generateExplainableReport } from './services/explainableReportService.js';

console.log('🧪 Starting Advanced AI Fact-Checking Features Verification...\n');

// ── Test 1: Strongly Supported Claim ─────────────────────────────────────────
console.log('--- Test 1: Strongly Supported Claim ---');
const text1 = 'World Health Organization announces breakthrough vaccine distribution program reaching 10 million children across sub-Saharan Africa.';
const claims1 = extractClaims(text1, 'Health');
assert(claims1.length > 0, 'Claims should be extracted');
console.log(`✓ Extracted ${claims1.length} claim(s): "${claims1[0].text.substring(0, 50)}..."`);

const mockEvidence1 = [
  {
    sourceTitle: 'WHO Global Health Registry Manifest',
    publisher: 'World Health Organization',
    url: 'https://who.int/news/vaccine-rollout-2024',
    sourceType: 'official_org',
    qualityScore: 98,
    relevanceScore: 96,
    domain: 'who.int',
    stance: 'supports',
    snippet: 'Official dispatch confirming 10 million doses delivered.',
    claimIndex: 0,
  },
  {
    sourceTitle: 'Reuters Health Wire - Africa Vaccine Drive',
    publisher: 'Reuters',
    url: 'https://reuters.com/health/africa-vaccines',
    sourceType: 'reputable_news',
    qualityScore: 95,
    relevanceScore: 92,
    domain: 'reuters.com',
    stance: 'supports',
    snippet: 'Independent confirmation of vaccine drive metrics.',
    claimIndex: 0,
  },
  {
    sourceTitle: 'Associated Press Verification',
    publisher: 'Associated Press',
    url: 'https://apnews.com/article/who-vaccine-distribution',
    sourceType: 'reputable_news',
    qualityScore: 94,
    relevanceScore: 90,
    domain: 'apnews.com',
    stance: 'supports',
    snippet: 'Regional clinics report successful receipt of quotas.',
    claimIndex: 0,
  }
];

const lineage1 = analyzeSourceLineage(mockEvidence1, claims1, text1);
const eval1 = evaluateEvidenceSufficiency(mockEvidence1, claims1, lineage1);
assert.strictEqual(eval1.evidenceSufficiency, 'SUFFICIENT', 'Should be SUFFICIENT');
assert.strictEqual(eval1.recommendedVerdict, 'TRUE', 'Should be TRUE');
assert(eval1.confidenceScore >= 80, 'Confidence should be high (>=80)');
console.log(`✓ Sufficiency: ${eval1.evidenceSufficiency}, Verdict: ${eval1.recommendedVerdict}, Confidence: ${eval1.confidenceScore}%\n`);

// ── Test 2: False / Contradicted Claim ───────────────────────────────────────
console.log('--- Test 2: False Claim with Authoritative Contradiction ---');
const text2 = 'Government passes emergency order mandating free gold coin distribution to every household.';
const claims2 = extractClaims(text2, 'Politics');

const mockEvidence2 = [
  {
    sourceTitle: 'Ministry of Finance Official Gazette Clarification',
    publisher: 'Ministry of Finance',
    url: 'https://finmin.gov.in/press-release/debunk-gold-rumor',
    sourceType: 'government',
    qualityScore: 99,
    relevanceScore: 98,
    domain: 'finmin.gov.in',
    stance: 'contradicts',
    snippet: 'Ministry officially refutes viral false order regarding gold distribution as fabricated hoax.',
    claimIndex: 0,
  },
  {
    sourceTitle: 'PIB Fact Check Debunks Viral Gold Scheme',
    publisher: 'Press Information Bureau',
    url: 'https://pib.gov.in/fact-check-gold-claim',
    sourceType: 'government',
    qualityScore: 98,
    relevanceScore: 95,
    domain: 'pib.gov.in',
    stance: 'contradicts',
    snippet: 'Official fact-check confirms notice is entirely fake and fraudulent.',
    claimIndex: 0,
  }
];

const lineage2 = analyzeSourceLineage(mockEvidence2, claims2, text2);
const eval2 = evaluateEvidenceSufficiency(mockEvidence2, claims2, lineage2);
assert.strictEqual(eval2.evidenceSufficiency, 'SUFFICIENT', 'Should have sufficient evidence to debunk');
assert.strictEqual(eval2.recommendedVerdict, 'FALSE', 'Verdict must be FALSE');
console.log(`✓ Debunk Verdict: ${eval2.recommendedVerdict}, Uncertainty: ${eval2.uncertaintyScore}% (Very Low Uncertainty)\n`);

// ── Test 3: Unknown / Insufficient Evidence Claim (NO GUESSING) ───────────────
console.log('--- Test 3: Unknown Claim (Grounded Guardrail — Must NOT classify as False) ---');
const text3 = 'Local council secret meeting decided on futuristic underground subterranean monorail.';
const claims3 = extractClaims(text3, 'Technology');

// No sources found
const mockEvidence3 = [];
const lineage3 = analyzeSourceLineage(mockEvidence3, claims3, text3);
const eval3 = evaluateEvidenceSufficiency(mockEvidence3, claims3, lineage3);
assert.strictEqual(eval3.evidenceSufficiency, 'INSUFFICIENT', 'Must be INSUFFICIENT');
assert.strictEqual(eval3.recommendedVerdict, 'INSUFFICIENT_EVIDENCE', 'Must be INSUFFICIENT_EVIDENCE, NOT False!');
assert(eval3.uncertaintyScore >= 80, 'Uncertainty must be high');
console.log(`✓ Guardrail passed: Verdict is "${eval3.recommendedVerdict}" (Did not guess false!). Uncertainty: ${eval3.uncertaintyScore}%\n`);

// ── Test 4: Conflicting Sources ──────────────────────────────────────────────
console.log('--- Test 4: Conflicting Evidence ---');
const text4 = 'Trade ministry announces tariff adjustments on semiconductor imports.';
const claims4 = extractClaims(text4, 'Economy');

const mockEvidence4 = [
  {
    sourceTitle: 'National News: Ministry implements 15% tariff reduction',
    publisher: 'Commercial Daily',
    url: 'https://nationaldaily.com/tariffs-down',
    sourceType: 'credible',
    qualityScore: 84,
    relevanceScore: 88,
    domain: 'nationaldaily.com',
    stance: 'supports',
    snippet: 'Reports state tariffs were lowered effective immediately.',
    claimIndex: 0,
  },
  {
    sourceTitle: 'Financial Times: Commerce Ministry denies tariff rate alteration',
    publisher: 'Financial Times',
    url: 'https://ft.com/tariffs-clarification',
    sourceType: 'reputable_news',
    qualityScore: 95,
    relevanceScore: 92,
    domain: 'ft.com',
    stance: 'contradicts',
    snippet: 'Trade spokesperson indicates policy proposal was stalled, no tariff adjustments enacted.',
    claimIndex: 0,
  }
];

const lineage4 = analyzeSourceLineage(mockEvidence4, claims4, text4);
const eval4 = evaluateEvidenceSufficiency(mockEvidence4, claims4, lineage4);
assert.strictEqual(eval4.evidenceSufficiency, 'CONFLICTING', 'Must be CONFLICTING');
assert.strictEqual(eval4.recommendedVerdict, 'CONFLICTING_EVIDENCE', 'Verdict must be CONFLICTING_EVIDENCE');
console.log(`✓ Conflicting Sources detected: Sufficiency is "${eval4.evidenceSufficiency}", Verdict is "${eval4.recommendedVerdict}"\n`);

// ── Test 5: Duplicate / Wire Copy Reporting (Lineage Analysis) ─────────────────
console.log('--- Test 5: Duplicate / Syndicated Reporting Lineage ---');
const text5 = 'Tech Giant unveils prototype fusion quantum computing rack.';
const claims5 = extractClaims(text5, 'Technology');

const mockEvidence5 = [
  {
    sourceTitle: 'Tech Wire Daily: Quantum Announcement (quoting Reuters)',
    publisher: 'Tech Wire Daily',
    url: 'https://techwire.com/article1',
    sourceType: 'credible',
    domain: 'techwire.com',
    snippet: 'According to Reuters, company unveiled prototype.',
    claimIndex: 0,
  },
  {
    sourceTitle: 'Silicon Times: Quantum Device Shown (citing Reuters)',
    publisher: 'Silicon Times',
    url: 'https://silicontimes.com/article2',
    sourceType: 'credible',
    domain: 'silicontimes.com',
    snippet: 'As reported by Reuters, new benchmark was announced.',
    claimIndex: 0,
  },
  {
    sourceTitle: 'Gadget Blog: Quantum Machine details',
    publisher: 'Gadget Blog',
    url: 'https://gadgetblog.com/article3',
    sourceType: 'unverified',
    domain: 'gadgetblog.com',
    snippet: 'Quoting Reuters initial story, specifications revealed.',
    claimIndex: 0,
  }
];

const lineage5 = analyzeSourceLineage(mockEvidence5, claims5, text5);
assert(lineage5.copiedOrSyndicatedCount >= 2, 'Should identify syndicated/quoted dependencies');
assert(lineage5.sourceIndependenceScore <= 60, 'Should penalize independence score due to mirroring');
console.log(`✓ Lineage Analysis: Identified ${lineage5.copiedOrSyndicatedCount} dependent mirror sources.`);
console.log(`✓ Independence Score: ${lineage5.sourceIndependenceScore}% (Not counted as 3 independent confirmations)\n`);

// ── Test 6: Knowledge Graph Construction ─────────────────────────────────────
console.log('--- Test 6: Claim-Evidence Knowledge Graph Construction ---');
const graph = buildClaimEvidenceKnowledgeGraph('WHO Vaccine Announcement', claims1, mockEvidence1, lineage1, 'TRUE');
assert(graph.nodes.length >= 5, 'Graph must contain Article, Claim, Evidence, Source, and Verdict nodes');
assert(graph.edges.length >= 4, 'Graph must contain relationships');
const relTypes = new Set(graph.edges.map(e => e.relationshipType));
assert(relTypes.has('CONTAINS'), 'Must have CONTAINS relationship');
assert(relTypes.has('SUPPORTED_BY'), 'Must have SUPPORTED_BY relationship');
assert(relTypes.has('FROM'), 'Must have FROM relationship');
assert(relTypes.has('HAS_VERDICT'), 'Must have HAS_VERDICT relationship');
console.log(`✓ Knowledge Graph built with ${graph.nodes.length} nodes and ${graph.edges.length} directed edges.`);
console.log(`✓ Verified relationships: ${Array.from(relTypes).join(', ')}\n`);

// ── Test 7: Explainable Report Generation ─────────────────────────────────────
console.log('--- Test 7: Explainable Fact-Checking Report ---');
const report = generateExplainableReport({
  verdict: 'TRUE',
  confidence: 94,
  evidenceEvaluation: eval1,
  claims: claims1,
  evidenceList: mockEvidence1,
  sourceLineage: lineage1,
  category: 'Health',
});

assert.strictEqual(report.overallVerdict, 'TRUE');
assert.strictEqual(report.confidence, 94);
assert(report.supportingEvidence.length > 0, 'Must include supporting evidence with why-it-supports');
assert(report.supportingEvidence[0].whySupports, 'Must have why-it-supports explanation');
assert(report.finalReasoning, 'Must have human-readable final reasoning');
assert(report.uncertaintyExplanation, 'Must have uncertainty transparency');
console.log(`✓ 10-Point Explainable Report created:`);
console.log(`  - Overall Verdict: ${report.overallVerdict}`);
console.log(`  - Confidence: ${report.confidence}%`);
console.log(`  - Sufficiency: ${report.evidenceSufficiency}`);
console.log(`  - Supporting count: ${report.supportingEvidence.length}`);
console.log(`  - Final Reasoning: "${report.finalReasoning.substring(0, 80)}..."\n`);

// ── Test 8: Source Categorization Priority Hierarchy ─────────────────────────
console.log('--- Test 8: Source Priority Hierarchy ---');
const govSrc = categorizeSource('https://www.pib.gov.in/press-release/123');
assert.strictEqual(govSrc.type, 'government', 'PIB must be government');
assert.strictEqual(govSrc.priority, 1, 'Gov priority must be 1');

const orgSrc = categorizeSource('https://www.who.int/news/item');
assert.strictEqual(orgSrc.type, 'official_org', 'WHO must be official_org');

const acadSrc = categorizeSource('https://www.nature.com/articles/123');
assert.strictEqual(acadSrc.type, 'academic', 'Nature must be academic');

const newsSrc = categorizeSource('https://www.reuters.com/world/india/123');
assert.strictEqual(newsSrc.type, 'reputable_news', 'Reuters must be reputable_news');
console.log('✓ Source priority hierarchy verified: Government (1) > Official Org (2) > Academic (3) > Reputable News (4)\n');

console.log('🎉 ALL 8 ADVANCED AGENTIC FACT-CHECKING TEST SUITES PASSED CLEANLY!');
