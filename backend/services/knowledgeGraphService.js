// ─── Claim-Evidence Knowledge Graph Service ──────────────────────────────────
// Constructs rich directed relationship graphs between Articles, Claims,
// Supporting/Contradicting Evidence, Sources, and Final Verdicts.

export function buildClaimEvidenceKnowledgeGraph(articleTitle, claims = [], evidenceList = [], sourceLineage = null, finalVerdict = 'UNVERIFIED') {
  const nodes = [];
  const edges = [];
  const seenNodeIds = new Set();

  function addNode(node) {
    if (!seenNodeIds.has(node.id)) {
      seenNodeIds.add(node.id);
      nodes.push(node);
    }
  }

  function addEdge(source, target, label, relationshipType) {
    const id = `edge_${source}_${target}_${relationshipType}`.replace(/[^a-zA-Z0-9_]/g, '_');
    edges.push({
      id,
      source,
      target,
      label,
      relationshipType,
    });
  }

  // 1. Root Article Node
  const articleNodeId = 'node_article_root';
  addNode({
    id: articleNodeId,
    label: 'Submitted Article',
    type: 'article',
    title: (articleTitle || 'Submitted News Content').substring(0, 50),
    subtitle: 'Primary Input Document',
    data: { fullTitle: articleTitle },
  });

  // 2. Verdict Node
  const verdictNodeId = 'node_verdict_final';
  addNode({
    id: verdictNodeId,
    label: `Verdict: ${finalVerdict.replace(/_/g, ' ')}`,
    type: 'verdict',
    title: finalVerdict.replace(/_/g, ' '),
    subtitle: 'Audited Synthesis',
    data: { verdict: finalVerdict },
  });

  // 3. Claims Nodes
  claims.forEach((claim, cIdx) => {
    const claimNodeId = `node_claim_${cIdx}`;
    addNode({
      id: claimNodeId,
      label: `Claim ${cIdx + 1}`,
      type: 'claim',
      title: claim.text ? (claim.text.length > 55 ? `${claim.text.substring(0, 52)}...` : claim.text) : `Proposition ${cIdx + 1}`,
      subtitle: `Type: ${claim.claimType || 'factual'} | Verdict: ${(claim.verdict || 'unverified').toUpperCase()}`,
      data: {
        fullText: claim.text,
        confidence: claim.confidence,
        claimType: claim.claimType,
      },
    });

    // ARTICLE -> CONTAINS -> CLAIM
    addEdge(articleNodeId, claimNodeId, 'CONTAINS', 'CONTAINS');

    // CLAIM -> HAS_VERDICT -> VERDICT
    addEdge(claimNodeId, verdictNodeId, 'HAS_VERDICT', 'HAS_VERDICT');
  });

  // 4. Evidence & Source Nodes
  const sourceNodeMap = new Map();
  const primarySourceUrl = sourceLineage?.primarySource?.url;

  evidenceList.forEach((ev, eIdx) => {
    const claimNodeId = `node_claim_${ev.claimIndex ?? 0}`;
    const isSupport = ev.stance === 'supports';
    const isContradict = ev.stance === 'contradicts';
    const evType = isSupport ? 'evidence_support' : isContradict ? 'evidence_contradict' : 'evidence_context';

    const evidenceNodeId = `node_evidence_${eIdx}`;
    addNode({
      id: evidenceNodeId,
      label: isSupport ? 'Supporting Evidence' : isContradict ? 'Contradicting Evidence' : 'Contextual Finding',
      type: evType,
      title: ev.sourceTitle ? (ev.sourceTitle.length > 45 ? `${ev.sourceTitle.substring(0, 42)}...` : ev.sourceTitle) : `Evidence ${eIdx + 1}`,
      subtitle: `Relevance: ${ev.relevanceScore || 85}% | ${ev.publicationDate || 'Recent'}`,
      data: {
        excerpt: ev.snippet || ev.excerpt,
        stance: ev.stance,
        relevanceScore: ev.relevanceScore,
        url: ev.url,
      },
    });

    // CLAIM -> SUPPORTED_BY / CONTRADICTED_BY -> EVIDENCE
    if (isSupport) {
      addEdge(claimNodeId, evidenceNodeId, 'SUPPORTED_BY', 'SUPPORTED_BY');
    } else if (isContradict) {
      addEdge(claimNodeId, evidenceNodeId, 'CONTRADICTED_BY', 'CONTRADICTED_BY');
    } else {
      addEdge(claimNodeId, evidenceNodeId, 'CONTEXT_FROM', 'CONTEXT_FROM');
    }

    // Source Node
    const domainKey = ev.domain || (ev.url ? new URL(ev.url).hostname.replace('www.', '') : `src_${eIdx}`);
    const sourceNodeId = `node_source_${domainKey.replace(/[^a-zA-Z0-9]/g, '_')}`;

    const isOriginal = primarySourceUrl && ev.url && (primarySourceUrl === ev.url || ev.isOfficial);

    if (!sourceNodeMap.has(sourceNodeId)) {
      sourceNodeMap.set(sourceNodeId, {
        id: sourceNodeId,
        label: isOriginal ? 'Original / Primary Source' : 'Publishing Source',
        type: isOriginal ? 'original_source' : 'source',
        title: ev.publisher || domainKey,
        subtitle: `Type: ${ev.sourceType || 'news'} | Quality: ${ev.qualityScore || 85}%`,
        data: {
          url: ev.url,
          domain: domainKey,
          isOriginal,
          qualityScore: ev.qualityScore,
        },
      });
      addNode(sourceNodeMap.get(sourceNodeId));
    }

    // EVIDENCE -> FROM -> SOURCE
    addEdge(evidenceNodeId, sourceNodeId, 'FROM', 'FROM');
  });

  // 5. Connect Primary Source Lineage: SOURCE -> ORIGINAL_SOURCE_OF -> SOURCE
  if (sourceLineage && Array.isArray(sourceLineage.lineageTree)) {
    const primaryTreeItem = sourceLineage.lineageTree.find(l => l.role === 'Original / Primary' || l.role === 'Primary Research');
    if (primaryTreeItem) {
      const primaryNodeId = `node_source_${primaryTreeItem.domain.replace(/[^a-zA-Z0-9]/g, '_')}`;
      sourceLineage.lineageTree.forEach(treeItem => {
        if (treeItem.role === 'Syndicated / Quoted') {
          const dependentNodeId = `node_source_${treeItem.domain.replace(/[^a-zA-Z0-9]/g, '_')}`;
          if (seenNodeIds.has(primaryNodeId) && seenNodeIds.has(dependentNodeId) && primaryNodeId !== dependentNodeId) {
            addEdge(primaryNodeId, dependentNodeId, 'ORIGINAL_SOURCE_OF', 'ORIGINAL_SOURCE_OF');
          }
        }
      });
    }
  }

  return {
    nodes,
    edges,
    summary: {
      totalNodes: nodes.length,
      totalEdges: edges.length,
      claimsCount: claims.length,
      evidenceCount: evidenceList.length,
    },
  };
}
