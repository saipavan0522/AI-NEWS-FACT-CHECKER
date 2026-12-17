// ─── Evidence Sufficiency & Uncertainty Detection Service ───────────────────
// Rigorously measures evidentiary weight, distinguishes absence of evidence
// from contradictory evidence, and computes mathematical uncertainty.

export function evaluateEvidenceSufficiency(evidenceList = [], claims = [], sourceLineage = null) {
  const evidenceCount = evidenceList.length;

  const supportingSources = evidenceList.filter(e => e.stance === 'supports');
  const contradictingSources = evidenceList.filter(e => e.stance === 'contradicts');
  const contextSources = evidenceList.filter(e => e.stance === 'context' || e.stance === 'neutral');

  const supportingEvidenceCount = supportingSources.length;
  const contradictingEvidenceCount = contradictingSources.length;

  // Reliable sources: Government, Official Org, Academic, Reputable News, Credible Media
  const isReliableSource = (s) => 
    s.sourceType === 'government' || 
    s.sourceType === 'official_org' || 
    s.sourceType === 'academic' || 
    s.sourceType === 'reputable_news' ||
    s.sourceType === 'credible' ||
    (s.qualityScore && s.qualityScore >= 80);

  const reliableSources = evidenceList.filter(isReliableSource);
  const reliableEvidenceCount = reliableSources.length;

  // Source Diversity (number of unique root domains)
  const uniqueDomains = new Set(evidenceList.map(e => e.domain || 'unknown')).size;
  const sourceDiversity = evidenceCount > 0 ? Math.min(100, Math.round((uniqueDomains / Math.max(1, evidenceCount)) * 100)) : 0;

  // Source Quality (average quality score)
  const avgQuality = evidenceCount > 0 
    ? Math.round(evidenceList.reduce((acc, e) => acc + (e.qualityScore || 70), 0) / evidenceCount)
    : 30;

  // Source Independence
  const sourceIndependence = sourceLineage?.sourceIndependenceScore || 50;

  // Evidence Relevance
  const avgRelevance = evidenceCount > 0
    ? Math.round(evidenceList.reduce((acc, e) => acc + (e.relevanceScore || 80), 0) / evidenceCount)
    : 20;

  // Evidence Consistency (are sources on the same side or split?)
  let evidenceConsistency = 100;
  if (supportingEvidenceCount > 0 && contradictingEvidenceCount > 0) {
    const minSide = Math.min(supportingEvidenceCount, contradictingEvidenceCount);
    const totalSide = supportingEvidenceCount + contradictingEvidenceCount;
    // Split ratio drops consistency
    evidenceConsistency = Math.max(20, Math.round((1 - (minSide / totalSide)) * 100));
  } else if (evidenceCount === 0) {
    evidenceConsistency = 0;
  }

  // Determine Sufficiency State
  // Possible states: SUFFICIENT, PARTIALLY_SUFFICIENT, INSUFFICIENT, CONFLICTING
  let evidenceSufficiency = 'INSUFFICIENT';
  let uncertaintyScore = 80;
  let verdict = 'INSUFFICIENT_EVIDENCE';
  let verdictRationale = '';

  const hasOfficialSource = reliableSources.some(s => s.sourceType === 'government' || s.sourceType === 'official_org');

  const reliableSupporting = supportingSources.filter(isReliableSource).length;
  const reliableContradicting = contradictingSources.filter(isReliableSource).length;

  if (evidenceCount === 0 || reliableEvidenceCount === 0) {
    evidenceSufficiency = 'INSUFFICIENT';
    uncertaintyScore = 90;
    verdict = 'INSUFFICIENT_EVIDENCE';
    verdictRationale = 'No reliable documentation or verified public registry records were found for this assertion. Rather than guessing, the system flags this as Insufficient Evidence.';
  } else if (reliableContradicting >= 1 && reliableSupporting === 0) {
    // Authoritative news or official statements deny/debunk the rumor, while supporting are unverified/gossip
    evidenceSufficiency = 'SUFFICIENT';
    uncertaintyScore = 14;
    verdict = 'FALSE';
    verdictRationale = 'Authoritative registries and reputable news wire investigations directly refute this claim. Unverified viral rumors are debunked.';
  } else if (contradictingEvidenceCount >= 2 && (hasOfficialSource || reliableEvidenceCount >= 2)) {
    evidenceSufficiency = 'SUFFICIENT';
    uncertaintyScore = 12;
    verdict = 'FALSE';
    verdictRationale = 'Multiple independent authoritative repositories directly debunk and contradict the submitted assertions with empirical evidence.';
  } else if (contradictingEvidenceCount >= 1 && supportingEvidenceCount === 0 && reliableEvidenceCount >= 1) {
    evidenceSufficiency = reliableEvidenceCount >= 2 ? 'SUFFICIENT' : 'PARTIALLY_SUFFICIENT';
    uncertaintyScore = reliableEvidenceCount >= 2 ? 18 : 35;
    verdict = 'MOSTLY_FALSE';
    verdictRationale = 'Authoritative reporting identifies substantial factual contradictions or fabricated elements in the core proposition.';
  } else if (reliableSupporting >= 1 && reliableContradicting >= 1) {
    // True conflict: reputable sources exist on both sides
    evidenceSufficiency = 'CONFLICTING';
    uncertaintyScore = 65;
    verdict = 'CONFLICTING_EVIDENCE';
    verdictRationale = 'Available reputable sources present direct factual contradictions between established reporting and official statements.';
  } else if (reliableContradicting >= 1) {
    // Authoritative source contradicts while supporting is only unverified chatter
    evidenceSufficiency = 'SUFFICIENT';
    uncertaintyScore = 14;
    verdict = 'FALSE';
    verdictRationale = 'Authoritative reporting directly refutes this claim as unsubstantiated.';
  } else if (supportingEvidenceCount > 0 && contradictingEvidenceCount > 0) {
    evidenceSufficiency = 'CONFLICTING';
    uncertaintyScore = 65;
    verdict = 'CONFLICTING_EVIDENCE';
    verdictRationale = 'Available sources present direct factual contradictions.';
  } else if (supportingEvidenceCount >= 2 && (hasOfficialSource || reliableEvidenceCount >= 3) && contradictingEvidenceCount === 0) {
    evidenceSufficiency = 'SUFFICIENT';
    uncertaintyScore = 8;
    verdict = 'TRUE';
    uncertaintyScore = 8;
    verdict = 'TRUE';
    verdictRationale = 'Primary institutional records and multiple independent wire services fully corroborate the proposition without contradiction.';
  } else if (supportingEvidenceCount >= 2 && reliableEvidenceCount >= 2) {
    evidenceSufficiency = 'SUFFICIENT';
    uncertaintyScore = 15;
    verdict = 'MOSTLY_TRUE';
    verdictRationale = 'Verified reports confirm the primary facts, with only minor auxiliary timeline or wording nuances remaining unverified.';
  } else if (supportingEvidenceCount >= 1 && reliableEvidenceCount >= 1) {
    evidenceSufficiency = 'PARTIALLY_SUFFICIENT';
    uncertaintyScore = 42;
    verdict = 'MISLEADING';
    verdictRationale = 'Limited evidence corroborates isolated figures, but critical context or institutional confirmation is missing.';
  } else {
    evidenceSufficiency = 'INSUFFICIENT';
    uncertaintyScore = 82;
    verdict = 'INSUFFICIENT_EVIDENCE';
    verdictRationale = 'Available reporting is too scarce or relies on unverified sources. Under strict evidence-grounding guardrails, uncorroborated claims are marked as Insufficient Evidence.';
  }

  // Confidence Score is inversely related to uncertainty and positively related to source quality and reliability
  const confidenceScore = Math.max(15, Math.min(99, Math.round(
    ((100 - uncertaintyScore) * 0.5) + (avgQuality * 0.3) + (sourceIndependence * 0.2)
  )));

  // Compute individual claim-level sufficiency
  const claimEvaluations = claims.map((claim, idx) => {
    const claimEvidence = evidenceList.filter(e => e.claimIndex === idx);
    const claimSupports = claimEvidence.filter(e => e.stance === 'supports').length;
    const claimContradicts = claimEvidence.filter(e => e.stance === 'contradicts').length;

    let claimSufficiency = 'INSUFFICIENT';
    let claimVerdict = 'not_enough_evidence';
    let claimConfidence = 45;

    if (claimEvidence.length === 0) {
      claimSufficiency = 'INSUFFICIENT';
      claimVerdict = 'not_enough_evidence';
      claimConfidence = 30;
    } else if (claimSupports > 0 && claimContradicts > 0) {
      claimSufficiency = 'CONFLICTING';
      claimVerdict = 'misleading';
      claimConfidence = 60;
    } else if (claimContradicts > 0) {
      claimSufficiency = 'SUFFICIENT';
      claimVerdict = claimContradicts >= 2 ? 'false' : 'mostly_false';
      claimConfidence = 85;
    } else if (claimSupports >= 2) {
      claimSufficiency = 'SUFFICIENT';
      claimVerdict = 'true';
      claimConfidence = 90;
    } else if (claimSupports === 1) {
      claimSufficiency = 'PARTIALLY_SUFFICIENT';
      claimVerdict = 'partly_true';
      claimConfidence = 70;
    }

    return {
      claimIndex: idx,
      claimText: claim.text,
      evidenceCount: claimEvidence.length,
      supportingCount: claimSupports,
      contradictingCount: claimContradicts,
      evidenceSufficiency: claimSufficiency,
      verdict: claimVerdict,
      confidence: claimConfidence,
    };
  });

  return {
    evidenceCount,
    reliableEvidenceCount,
    supportingEvidenceCount,
    contradictingEvidenceCount,
    sourceDiversity,
    sourceQuality: avgQuality,
    sourceIndependence,
    evidenceRelevance: avgRelevance,
    evidenceConsistency,
    evidenceSufficiency,
    uncertaintyScore,
    confidenceScore,
    recommendedVerdict: verdict,
    verdictRationale,
    claimEvaluations,
  };
}
