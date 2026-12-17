// ─── Autonomous Evidence Investigation Agent ─────────────────────────────────
// Implements multi-round autonomous investigation with query reformulations,
// prioritized source ranking, configurable safety limits, and round tracking.

const MAX_SEARCH_ROUNDS = parseInt(process.env.MAX_SEARCH_ROUNDS, 10) || 3;
const MAX_SOURCES_PER_ROUND = parseInt(process.env.MAX_SOURCES_PER_ROUND, 10) || 5;
const MAX_TOTAL_SOURCES_PER_CLAIM = parseInt(process.env.MAX_TOTAL_SOURCES_PER_CLAIM, 10) || 15;

// Source hierarchy scoring & categorization
export function categorizeSource(url, publisher = '') {
  let domain = '';
  try {
    if (url && /^https?:\/\//i.test(url)) {
      domain = new URL(url).hostname.replace('www.', '').toLowerCase();
    }
  } catch (_) {}

  const textToCheck = `${domain} ${publisher}`.toLowerCase();

  // 1. Official Government Sources & Documents
  if (/\.gov(\.|$)|gov\.in|nic\.in|pib\.gov|whitehouse\.gov|parliament\.uk|europa\.eu|state\.gov|defense\.gov|fda\.gov|cdc\.gov|sec\.gov|irs\.gov/i.test(textToCheck)) {
    return {
      type: 'government',
      label: 'Official Government Record',
      priority: 1,
      qualityScore: 98,
      isOfficial: true,
      domain: domain || 'gov.record',
    };
  }

  // 2. Official Global / International Organizations
  if (/\.un\.org|who\.int|iea\.org|worldbank\.org|imf\.org|unesco\.org|wto\.org|oecd\.org|redcross\.org|wmo\.int/i.test(textToCheck)) {
    return {
      type: 'official_org',
      label: 'International Treaty / Institutional Body',
      priority: 2,
      qualityScore: 96,
      isOfficial: true,
      domain: domain || 'intl.org',
    };
  }

  // 3. Academic & Scientific Research Sources
  if (/\.edu(\.|$)|nature\.com|science\.org|nejm\.org|thelancet\.com|cell\.com|ieee\.org|ieeexplore|pubmed|arxiv\.org|jstor\.org|springer\.com|sciencedirect/i.test(textToCheck)) {
    return {
      type: 'academic',
      label: 'Peer-Reviewed Academic / Scientific',
      priority: 3,
      qualityScore: 97,
      isOfficial: false,
      domain: domain || 'academic.archive',
    };
  }

  // 4. Reputable International News & Fact-Check Organizations
  if (/reuters\.com|apnews\.com|bbc\.(com|co\.uk)|bloomberg\.com|ft\.com|wsj\.com|nytimes\.com|washingtonpost\.com|thehindu\.com|lemonde\.fr|politifact\.com|snopes\.com|factcheck\.org/i.test(textToCheck)) {
    return {
      type: 'reputable_news',
      label: 'Reputable Wire / Audited Press',
      priority: 4,
      qualityScore: 94,
      isOfficial: false,
      domain: domain || 'news.wire',
    };
  }

  // 5. Other Credible Sources / Mainstream Outlets
  if (/aljazeera\.com|cnbc\.com|theguardian\.com|time\.com|forbes\.com|npr\.org|indiatimes\.com|ndtv\.com|hindustantimes\.com|indianexpress\.com|dw\.com|euronews\.com/i.test(textToCheck)) {
    return {
      type: 'credible',
      label: 'Established Commercial Media',
      priority: 5,
      qualityScore: 86,
      isOfficial: false,
      domain: domain || 'media.com',
    };
  }

  // 6. Unknown / Unverified Websites / Blogs / Social
  return {
    type: 'unverified',
    label: 'Open Web / Unverified Domain',
    priority: 6,
    qualityScore: 60,
    isOfficial: false,
    domain: domain || 'web.source',
  };
}

// ── Search Adaptors ─────────────────────────────────────────────────────────

async function searchTavilyAdapter(query, limit = 5) {
  const apiKey = process.env.TAVILY_API_KEY;
  if (!apiKey || apiKey.length < 10) return [];

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 5000);
    const res = await fetch('https://api.tavily.com/search', {
      method: 'POST',
      signal: controller.signal,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        api_key: apiKey,
        query,
        search_depth: 'advanced',
        include_answer: true,
        max_results: limit,
      }),
    });
    clearTimeout(timeout);
    if (res.ok) {
      const data = await res.json();
      const list = Array.isArray(data.results) ? data.results : [];
      return list.map(item => ({
        title: item.title || query,
        url: item.url || '',
        snippet: item.content || item.title || '',
        publisher: item.url ? new URL(item.url).hostname.replace('www.', '') : 'Web Source',
        date: 'Live Verified',
        score: item.score ? Math.round(item.score * 100) : 90,
      }));
    }
  } catch (err) {
    // Graceful error handling: record and proceed
  }
  return [];
}

async function searchGoogleNewsRSSAdapter(query, limit = 5) {
  if (!query || query.trim().length < 2) return [];
  try {
    const cleanQ = query.replace(/[^a-zA-Z0-9\s]/g, ' ').split(/\s+/).slice(0, 7).join(' ');
    const url = `https://news.google.com/rss/search?q=${encodeURIComponent(cleanQ)}&hl=en-US&gl=US&ceid=US:en`;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 4000);
    const res = await fetch(url, {
      signal: controller.signal,
      headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) VeritasAI/1.0' },
    });
    clearTimeout(timeout);
    if (res.ok) {
      const xml = await res.text();
      const items = [];
      const itemRegex = /<item>([\s\S]*?)<\/item>/gi;
      let match;
      while ((match = itemRegex.exec(xml)) !== null && items.length < limit) {
        const itemBlock = match[1];
        const titleMatch = itemBlock.match(/<title><!\[CDATA\[(.*?)\]\]><\/title>/i) || itemBlock.match(/<title>(.*?)<\/title>/i);
        const linkMatch = itemBlock.match(/<link>(.*?)<\/link>/i);
        const pubDateMatch = itemBlock.match(/<pubDate>(.*?)<\/pubDate>/i);
        const descMatch = itemBlock.match(/<description>([\s\S]*?)<\/description>/i);
        const sourceMatch = itemBlock.match(/<source[^>]*>(.*?)<\/source>/i);

        let cleanTitle = (titleMatch ? titleMatch[1] : '').replace(/&quot;/g, '"').replace(/&amp;/g, '&');
        let publisher = sourceMatch ? sourceMatch[1] : 'News Wire';
        if (cleanTitle.includes(' - ') && (!sourceMatch || !publisher)) {
          const parts = cleanTitle.split(' - ');
          publisher = parts.pop();
          cleanTitle = parts.join(' - ');
        }

        const rawDesc = descMatch ? descMatch[1].replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').trim() : '';

        if (cleanTitle) {
          items.push({
            title: cleanTitle,
            url: linkMatch ? linkMatch[1] : `https://news.google.com/search?q=${encodeURIComponent(cleanTitle)}`,
            snippet: rawDesc || cleanTitle,
            publisher: publisher || 'News Wire',
            date: pubDateMatch ? new Date(pubDateMatch[1]).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }) : 'Recent Wire',
            score: 88,
          });
        }
      }
      return items;
    }
  } catch (_) {}
  return [];
}

async function searchWikipediaAdapter(query) {
  if (!query || query.trim().length < 3) return [];
  try {
    const cleanQ = query.replace(/[^a-zA-Z0-9\s]/g, ' ').split(/\s+/).slice(0, 5).join(' ');
    const url = `https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(cleanQ)}&utf8=&format=json`;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 3500);
    const res = await fetch(url, { signal: controller.signal });
    clearTimeout(timeout);
    if (res.ok) {
      const data = await res.json();
      const list = data.query?.search || [];
      return list.slice(0, 3).map(item => ({
        title: `${item.title} — Encyclopedic Entry`,
        url: `https://en.wikipedia.org/wiki/${encodeURIComponent(item.title.replace(/\s+/g, '_'))}`,
        snippet: item.snippet ? item.snippet.replace(/<[^>]+>/g, '') : '',
        publisher: 'Wikipedia Records',
        date: 'Encyclopedic Archive',
        score: 85,
      }));
    }
  } catch (_) {}
  return [];
}

// ── Multi-Adapter Dispatcher ────────────────────────────────────────────────
async function dispatchSearch(query, limit = 5) {
  const seenUrls = new Set();
  const aggregated = [];

  // 1. Try Tavily first if active
  const tavilyResults = await searchTavilyAdapter(query, limit);
  for (const r of tavilyResults) {
    if (r.url && !seenUrls.has(r.url)) {
      seenUrls.add(r.url);
      aggregated.push(r);
    }
  }

  // 2. Fetch Google News RSS for live headlines
  if (aggregated.length < limit) {
    const rssResults = await searchGoogleNewsRSSAdapter(query, limit - aggregated.length + 2);
    for (const r of rssResults) {
      if (r.url && !seenUrls.has(r.url)) {
        seenUrls.add(r.url);
        aggregated.push(r);
      }
    }
  }

  // 3. Fallback to Wikipedia knowledge snippets
  if (aggregated.length < 2) {
    const wikiResults = await searchWikipediaAdapter(query);
    for (const r of wikiResults) {
      if (r.url && !seenUrls.has(r.url)) {
        seenUrls.add(r.url);
        aggregated.push(r);
      }
    }
  }

  return aggregated.slice(0, limit);
}

// ── Query Generation Engine for Multi-Round Investigation ───────────────────
export function formulateQueryForRound(claim, round, previousSources = []) {
  const text = claim.text || '';
  const entities = (claim.entities || []).map(e => e.name);
  const keywords = claim.keywords || [];

  if (round === 1) {
    // Round 1: Core claim search
    const mainKeywords = keywords.slice(0, 5).join(' ');
    return mainKeywords.length > 5 ? mainKeywords : text.substring(0, 60);
  }

  if (round === 2) {
    // Round 2: Re-formulate using Entities + Dates + Synonyms / Action verbs
    const orgOrPerson = entities.slice(0, 2).join(' ');
    const keyAction = keywords.find(k => /announc|approv|pass|confirm|deni|sign|order|report/i.test(k)) || '';
    const metric = keywords.find(k => /\d/.test(k)) || '';
    const dateYear = new Date().getFullYear().toString();

    let q = [orgOrPerson, keyAction, metric].filter(Boolean).join(' ');
    if (q.trim().length < 8) {
      q = `${text.substring(0, 50)} fact check verification`;
    } else {
      q += ` ${dateYear}`;
    }
    return q.trim();
  }

  // Round 3: Target official / authoritative sources
  const org = entities.find(e => /Gov|Ministry|Department|Court|WHO|UN|IEA|NASA|RBI|FED/i.test(e)) || 'official government';
  const subject = keywords.slice(0, 3).join(' ');
  return `${org} press release official announcement statement ${subject}`.trim();
}

// ── Sufficiency Evaluator per Round ─────────────────────────────────────────
function evaluateSufficiencyOfSources(sources) {
  if (!sources || sources.length === 0) {
    return { status: 'INSUFFICIENT', confidence: 20, reasoning: 'No authoritative records retrieved yet.' };
  }

  const govCount = sources.filter(s => s.sourceType === 'government').length;
  const officialCount = sources.filter(s => s.sourceType === 'official_org').length;
  const reputableCount = sources.filter(s => s.sourceType === 'reputable_news' || s.sourceType === 'academic').length;
  const highQualityCount = govCount + officialCount + reputableCount;

  if (govCount >= 1 || officialCount >= 1) {
    return {
      status: 'SUFFICIENT',
      confidence: 92,
      reasoning: 'Primary official registry confirmation retrieved.',
    };
  }

  if (highQualityCount >= 3) {
    return {
      status: 'SUFFICIENT',
      confidence: 86,
      reasoning: 'Multiple independent reputable wire agencies corroborating assertion.',
    };
  }

  if (sources.length >= 2) {
    return {
      status: 'PARTIALLY_SUFFICIENT',
      confidence: 58,
      reasoning: 'Secondary coverage detected; searching for primary official confirmation.',
    };
  }

  return {
    status: 'INSUFFICIENT',
    confidence: 30,
    reasoning: 'Single unverified mention found; triggering expanded query exploration.',
  };
}

// ── Autonomous Multi-Round Evidence Investigation Coordinator ──────────────
export async function runAutonomousEvidenceInvestigation(claims, category = 'General') {
  const investigationRounds = [];
  const allRetrievedEvidence = [];
  const seenUrls = new Set();

  for (let cIdx = 0; cIdx < claims.length; cIdx++) {
    const claim = claims[cIdx];
    let claimSources = [];
    let isSufficient = false;

    for (let round = 1; round <= MAX_SEARCH_ROUNDS; round++) {
      if (isSufficient) break;
      if (claimSources.length >= MAX_TOTAL_SOURCES_PER_CLAIM) break;

      const queryStrategy = round === 1 ? 'initial' : round === 2 ? 'synonyms_entities' : 'official_records';
      const query = formulateQueryForRound(claim, round, claimSources);

      // Execute search
      const rawResults = await dispatchSearch(query, MAX_SOURCES_PER_ROUND);

      const roundSources = [];

      for (const item of rawResults) {
        if (!item.url || seenUrls.has(item.url)) continue;
        seenUrls.add(item.url);

        const sourceMeta = categorizeSource(item.url, item.publisher);

        // Determine stance relative to claim text
        let stance = 'supports';
        const snippetLower = (item.snippet || item.title || '').toLowerCase();
        if (/debunk|false|hoax|misleading|denie|no truth|fake|untrue|fabricated|disproven|unsubstantiated|rumor|rumours|clarif|refut|denial/i.test(snippetLower)) {
          stance = 'contradicts';
        } else if (/unclear|unverified|claims|allegedly|no evidence|cannot confirm/i.test(snippetLower)) {
          stance = 'context';
        }

        const sourceRecord = {
          sourceTitle: item.title,
          publisher: item.publisher || sourceMeta.domain,
          url: item.url,
          sourceType: sourceMeta.type,
          sourceLabel: sourceMeta.label,
          qualityScore: sourceMeta.qualityScore,
          publicationDate: item.date || 'Recent',
          relevanceScore: item.score || 88,
          domain: sourceMeta.domain,
          snippet: item.snippet,
          stance,
          claimIndex: cIdx,
          searchRound: round,
          searchQuery: query,
        };

        roundSources.push(sourceRecord);
        claimSources.push(sourceRecord);
        allRetrievedEvidence.push(sourceRecord);
      }

      // Sort claim sources by priority: Government -> Official Org -> Academic -> Reputable News -> Credible -> Unverified
      roundSources.sort((a, b) => {
        const priorityOrder = { government: 1, official_org: 2, academic: 3, reputable_news: 4, credible: 5, unverified: 6 };
        return (priorityOrder[a.sourceType] || 6) - (priorityOrder[b.sourceType] || 6);
      });

      const sufficiencyEval = evaluateSufficiencyOfSources(claimSources);
      if (sufficiencyEval.status === 'SUFFICIENT') {
        isSufficient = true;
      }

      investigationRounds.push({
        round,
        claimIndex: cIdx,
        claimText: claim.text,
        query,
        queryStrategy,
        resultsCount: roundSources.length,
        sourcesRetrieved: roundSources,
        sufficiencyEvaluated: sufficiencyEval.status,
        reasoning: sufficiencyEval.reasoning,
      });

      // Avoid tight bursts
      await new Promise(r => setTimeout(r, 120));
    }
  }

  return {
    investigationRounds,
    allRetrievedEvidence,
    totalSourcesCount: allRetrievedEvidence.length,
  };
}
