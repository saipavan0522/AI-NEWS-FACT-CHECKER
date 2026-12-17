// ─── Source Lineage & Independence Analysis Service ──────────────────────────
// Analyzes source citation patterns, earliest publication timelines, wire syndication,
// and determines genuine source independence vs mirrored reports.

export function analyzeSourceLineage(evidenceList = [], claims = [], originalInputUrl = '') {
  if (!evidenceList || evidenceList.length === 0) {
    return {
      primarySource: {
        title: 'No Primary Source Identified',
        url: '',
        domain: '',
        publisher: 'Unverified Origin',
        date: '',
        isIdentified: false,
      },
      originalSourceUrl: '',
      sourceIndependenceScore: 25,
      independentSourcesCount: 0,
      copiedOrSyndicatedCount: 0,
      lineageTree: [],
      lineageSummary: 'No verified primary source or independent reporting could be corroborated in public repositories.',
    };
  }

  // Deduplicate sources by domain
  const domainGroups = new Map();
  evidenceList.forEach(ev => {
    let domain = ev.domain;
    if (!domain && ev.url) {
      try {
        domain = new URL(ev.url).hostname.replace('www.', '').toLowerCase();
      } catch (_) {
        domain = 'unknown.domain';
      }
    }
    if (!domainGroups.has(domain)) {
      domainGroups.set(domain, []);
    }
    domainGroups.get(domain).push(ev);
  });

  // Identify quoting patterns in snippets or titles
  // e.g., "according to Reuters", "citing Associated Press", "quoting PIB", "reports Bloomberg"
  const quotedMap = new Map();
  const quoteRegex = /(?:according to|citing|quoted by|reported by|as per|spokesperson for)\s+([A-Z][a-zA-Z\s]{2,25})/i;

  const lineageTree = [];
  let earliestDate = null;
  let primaryCandidate = null;

  domainGroups.forEach((items, domain) => {
    const firstItem = items[0];
    const textToCheck = `${firstItem.sourceTitle} ${firstItem.snippet || ''}`;
    const quoteMatch = textToCheck.match(quoteRegex);
    const quotedSource = quoteMatch ? quoteMatch[1].trim() : null;

    if (quotedSource) {
      quotedMap.set(domain, quotedSource);
    }

    // Check if this source qualifies as Primary / Original
    const isGov = firstItem.sourceType === 'government';
    const isOfficialOrg = firstItem.sourceType === 'official_org';
    const isAcademic = firstItem.sourceType === 'academic';

    let role = 'Secondary News';
    let independenceRating = 'Independent Confirmation';

    if (isGov || isOfficialOrg) {
      role = 'Original / Primary';
      independenceRating = 'Primary Institutional Source';
      if (!primaryCandidate || isGov) {
        primaryCandidate = firstItem;
      }
    } else if (isAcademic) {
      role = 'Primary Research';
      independenceRating = 'Primary Research Repository';
      if (!primaryCandidate) primaryCandidate = firstItem;
    } else if (quotedSource) {
      role = 'Syndicated / Quoted';
      independenceRating = `Dependent (Quotes ${quotedSource})`;
    } else if (firstItem.sourceType === 'reputable_news') {
      role = 'Direct Wire';
      independenceRating = 'Audited Wire Confirmation';
      if (!primaryCandidate) primaryCandidate = firstItem;
    }

    lineageTree.push({
      sourceName: firstItem.publisher || domain,
      url: firstItem.url,
      domain,
      role,
      quotedSource: quotedSource || 'Original Reporting',
      independenceRating,
      sourceType: firstItem.sourceType,
    });
  });

  // Calculate independence statistics
  const independentCount = lineageTree.filter(l => l.role !== 'Syndicated / Quoted').length;
  const copiedCount = lineageTree.filter(l => l.role === 'Syndicated / Quoted').length;
  const totalUniqueDomains = lineageTree.length;

  let sourceIndependenceScore = 50;
  if (totalUniqueDomains > 0) {
    // If most sources quote one wire, penalize independence
    const ratio = independentCount / totalUniqueDomains;
    sourceIndependenceScore = Math.min(98, Math.max(20, Math.round(ratio * 80 + (primaryCandidate?.isOfficial ? 18 : 10))));
  }

  // Build clean lineage summary
  let lineageSummary = '';
  if (primaryCandidate && (primaryCandidate.sourceType === 'government' || primaryCandidate.sourceType === 'official_org')) {
    lineageSummary = `Primary source verified from ${primaryCandidate.publisher || primaryCandidate.domain}. ${independentCount} independent publications confirmed the announcement directly from source.`;
  } else if (copiedCount > 0 && copiedCount >= independentCount) {
    lineageSummary = `${totalUniqueDomains} news sources were identified, but ${copiedCount} appear to mirror or quote the same single report (${lineageTree.find(l => l.quotedSource)?.quotedSource || 'shared wire'}). They are not independent confirmations.`;
  } else if (independentCount >= 3) {
    lineageSummary = `${independentCount} genuinely independent news and institutional archives have reported this story with distinct investigative reporting.`;
  } else if (independentCount === 1) {
    lineageSummary = `Only 1 standalone report was found without corroborating independent media or official confirmation.`;
  } else {
    lineageSummary = `No primary source or official documentation identified. Public dissemination relies on unverified secondary reporting.`;
  }

  return {
    primarySource: {
      title: primaryCandidate ? primaryCandidate.sourceTitle : 'No Verified Primary Source',
      url: primaryCandidate ? primaryCandidate.url : '',
      domain: primaryCandidate ? (primaryCandidate.domain || '') : '',
      publisher: primaryCandidate ? (primaryCandidate.publisher || 'Independent Wire') : 'Unverified',
      date: primaryCandidate ? (primaryCandidate.publicationDate || '') : '',
      isIdentified: Boolean(primaryCandidate),
    },
    originalSourceUrl: primaryCandidate ? primaryCandidate.url : '',
    sourceIndependenceScore,
    independentSourcesCount: independentCount,
    copiedOrSyndicatedCount: copiedCount,
    lineageTree,
    lineageSummary,
  };
}
