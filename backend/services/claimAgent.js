// ─── Claim Extraction Agent ──────────────────────────────────────────────────
// Deconstructs news text into discrete verifiable factual claims

export function extractClaims(content, category = 'General') {
  if (!content || typeof content !== 'string') return [];

  const cleanContent = content.trim();

  // Split into candidate sentences
  const rawSentences = cleanContent
    .split(/(?<=[.!?])\s+|\n+/)
    .map(s => s.trim())
    .filter(s => s.length >= 15 && s.length <= 320);

  // Entities & Keywords extraction
  const entities = extractEntitiesFromText(cleanContent);
  const claims = [];

  const stopWords = new Set([
    'the', 'this', 'that', 'these', 'those', 'according', 'when', 'while', 'with', 
    'from', 'after', 'before', 'during', 'under', 'over', 'some', 'many', 'most', 
    'every', 'all', 'there', 'their', 'they', 'what', 'which', 'where', 'however'
  ]);

  // Score sentences for factual proposition density
  const scoredSentences = rawSentences.map((sentence, idx) => {
    let score = 0;
    const lower = sentence.toLowerCase();

    // Verbs of announcement, assertion, finding
    if (/\b(announced|stated|reported|passed|approved|discovered|claimed|alleged|confirmed|denied|ruled|ordered|signed|launched|unveiled)\b/i.test(sentence)) score += 6;
    // Numbers, percentages, financial figures, dates
    if (/\b\d{1,4}(?:,\d{3})*(?:\.\d+)?(?:\s*[%$€£]|(?:\s*(?:crore|lakh|billion|million|percent|thousand|usd|inr)))?\b/i.test(sentence)) score += 5;
    if (/\b(202[0-9]|19[0-9]{2}|january|february|march|april|may|june|july|august|september|october|november|december)\b/i.test(lower)) score += 3;
    // Strong institutional actors
    if (/\b(government|ministry|court|parliament|congress|senate|department|who|un|iea|nasa|fda|cdc|rbi|fed)\b/i.test(lower)) score += 4;
    // Avoid pure opinion sentences or questions
    if (/^(i think|in my opinion|we believe|it seems|perhaps|maybe|could it be)/i.test(lower) || sentence.endsWith('?')) score -= 8;

    return { sentence, score, idx };
  });

  // Sort and select top distinctive claims (up to 4)
  const sorted = scoredSentences.sort((a, b) => b.score - a.score);
  const picked = sorted.slice(0, Math.min(4, sorted.length)).sort((a, b) => a.idx - b.idx);

  if (picked.length === 0) {
    // Fallback: take first non-empty meaningful sentence
    const firstMeaningful = rawSentences[0] || cleanContent.substring(0, 140);
    picked.push({ sentence: firstMeaningful, score: 5, idx: 0 });
  }

  picked.forEach((item, index) => {
    const claimText = item.sentence;
    const claimEntities = entities.filter(ent => claimText.includes(ent.name));
    
    // Categorize claim type
    let claimType = 'factual_assertion';
    if (/\d+(?:%|\s*percent|\s*crore|\s*billion|\s*million|\$)/i.test(claimText)) {
      claimType = 'statistical_metric';
    } else if (/announced|unveiled|launched|signed|approved|passed|mandated|decreed/i.test(claimText)) {
      claimType = 'institutional_announcement';
    } else if (/discovered|found|occurred|happened|killed|crashed|invaded/i.test(claimText)) {
      claimType = 'event_occurrence';
    }

    // Extract core keywords for search query formulation
    const words = claimText
      .replace(/[^a-zA-Z0-9\s]/g, '')
      .split(/\s+/)
      .filter(w => w.length > 2 && !stopWords.has(w.toLowerCase()));

    claims.push({
      id: `claim_${index + 1}_${Date.now().toString(36)}`,
      claimIndex: index,
      text: claimText,
      claimType,
      entities: claimEntities,
      keywords: words.slice(0, 8),
      confidence: 85,
      uncertaintyScore: 15,
      evidenceSufficiency: 'PARTIALLY_SUFFICIENT',
    });
  });

  return claims;
}

export function extractEntitiesFromText(text) {
  if (!text) return [];
  const matches = text.match(/\b([A-Z][a-z]+(?:\s+[A-Z][a-z]+)*)\b/g) || [];
  const freq = {};
  const ignored = new Set(['The', 'This', 'That', 'These', 'Those', 'According', 'When', 'While', 'With', 'From', 'After', 'Before', 'During', 'Under', 'Over', 'Some', 'Many', 'Most', 'Every', 'All', 'There', 'Their', 'They', 'What', 'Which', 'Where', 'However', 'In', 'On', 'At', 'By']);

  matches.forEach(m => {
    if (!ignored.has(m) && m.length > 2) {
      freq[m] = (freq[m] || 0) + 1;
    }
  });

  return Object.keys(freq)
    .sort((a, b) => freq[b] - freq[a])
    .slice(0, 8)
    .map(name => {
      let type = 'Other';
      if (/Gov|Ministry|Department|Court|Parliament|Senate|Congress|NASA|WHO|UN|IEA|CISA|FED|RBI|Commission|Agency|Bureau|Police/i.test(name)) {
        type = 'Organization';
      } else if (/President|Prime Minister|Minister|Secretary|Senator|Governor|Director|CEO|Dr\.|Prof\.|Chief/i.test(name) || /^[A-Z][a-z]+\s+[A-Z][a-z]+$/.test(name)) {
        type = 'Person';
      } else if (/India|America|Europe|Asia|Africa|China|Washington|London|Delhi|Geneva|Tokyo|Paris|Berlin|Brazil/i.test(name)) {
        type = 'Location';
      } else if (/\b(January|February|March|April|May|June|July|August|September|October|November|December|202\d)\b/i.test(name)) {
        type = 'Event';
      }
      return { name, type, occurrences: freq[name] };
    });
}
