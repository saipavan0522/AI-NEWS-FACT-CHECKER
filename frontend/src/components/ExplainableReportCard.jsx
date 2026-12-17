const VERDICT_THEME = {
  TRUE:                  { label: 'True',                  color: '#16a34a', bg: '#dcfce7', icon: 'check_circle' },
  MOSTLY_TRUE:           { label: 'Mostly True',           color: '#059669', bg: '#d1fae5', icon: 'check_circle' },
  MISLEADING:            { label: 'Misleading',            color: '#ca8a04', bg: '#fef9c3', icon: 'warning' },
  MOSTLY_FALSE:          { label: 'Mostly False',          color: '#ea580c', bg: '#ffedd5', icon: 'cancel' },
  FALSE:                 { label: 'False',                 color: '#dc2626', bg: '#fee2e2', icon: 'cancel' },
  UNVERIFIED:            { label: 'Unverified',            color: '#737686', bg: '#f1f5f9', icon: 'help' },
  INSUFFICIENT_EVIDENCE: { label: 'Insufficient Evidence', color: '#737686', bg: '#f1f5f9', icon: 'search_off' },
  NOT_ENOUGH_EVIDENCE:   { label: 'Not Enough Evidence',   color: '#737686', bg: '#f1f5f9', icon: 'search_off' },
  CONFLICTING_EVIDENCE:  { label: 'Conflicting Evidence',  color: '#ea580c', bg: '#ffedd5', icon: 'balance' },
};

export default function ExplainableReportCard({ report, title }) {
  if (!report) return null;

  const verdictKey = (report.overallVerdict || 'UNVERIFIED').toUpperCase();
  const theme = VERDICT_THEME[verdictKey] || VERDICT_THEME.UNVERIFIED;

  return (
    <div className="card card-elevated" style={{ padding: 32, marginBottom: 24, borderTop: `5px solid ${theme.color}` }}>
      {/* Card Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24, flexWrap: 'wrap', gap: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span className="material-symbols-outlined" style={{ color: theme.color, fontSize: 28 }}>description</span>
          <div>
            <h2 style={{ fontSize: 20, fontWeight: 700, margin: 0, color: 'var(--color-on-surface)' }}>
              Explainable Fact-Checking Report
            </h2>
            <div style={{ fontSize: 12, color: 'var(--color-on-surface-variant)', marginTop: 2 }}>
              10-Point Grounded Audit & Decision Transparency
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          {/* 1. Overall Verdict */}
          <div style={{
            padding: '6px 16px',
            background: theme.bg,
            color: theme.color,
            borderRadius: 'var(--radius-full)',
            fontWeight: 800,
            fontSize: 13,
            textTransform: 'uppercase',
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6
          }}>
            <span className="material-symbols-outlined" style={{ fontSize: 16 }}>{theme.icon}</span>
            {theme.label}
          </div>

          {/* 2. Confidence */}
          <div style={{
            padding: '6px 14px',
            background: 'var(--color-surface-container-high)',
            borderRadius: 'var(--radius-full)',
            fontSize: 13,
            fontWeight: 700,
            color: 'var(--color-on-surface)'
          }}>
            Confidence: <strong style={{ color: 'var(--color-primary)' }}>{report.confidence || 85}%</strong>
          </div>

          {/* 3. Evidence Sufficiency */}
          <div style={{
            padding: '6px 14px',
            background: 'var(--color-surface-container-high)',
            borderRadius: 'var(--radius-full)',
            fontSize: 13,
            fontWeight: 700,
            color: 'var(--color-on-surface)'
          }}>
            Sufficiency: <strong style={{ color: theme.color }}>{report.evidenceSufficiency || 'Medium'}</strong>
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        {/* 4. Main Claim */}
        <div style={{
          padding: 18,
          background: 'var(--color-surface-container-low)',
          borderRadius: 8,
          borderLeft: '4px solid var(--color-primary)'
        }}>
          <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--color-primary)', marginBottom: 6 }}>
            4. Main Extracted Claim(s)
          </div>
          {report.mainClaims && report.mainClaims.length > 0 ? (
            <ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: 'var(--color-on-surface)', lineHeight: 1.6 }}>
              {report.mainClaims.map((claim, idx) => (
                <li key={idx} style={{ marginBottom: 4 }}><em>"{claim}"</em></li>
              ))}
            </ul>
          ) : (
            <p style={{ margin: 0, fontSize: 14, fontStyle: 'italic', color: 'var(--color-on-surface)' }}>
              "{title || 'Submitted claim assertion'}"
            </p>
          )}
        </div>

        {/* 5. Supporting Evidence */}
        <div style={{
          padding: 18,
          background: 'var(--color-surface-container-low)',
          borderRadius: 8,
          borderLeft: '4px solid #16a34a'
        }}>
          <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: '#16a34a', marginBottom: 10, display: 'flex', alignItems: 'center', gap: 6 }}>
            <span className="material-symbols-outlined" style={{ fontSize: 16 }}>check_circle</span>
            5. Supporting Evidence ({report.supportingEvidence?.length || 0})
          </div>
          {report.supportingEvidence && report.supportingEvidence.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {report.supportingEvidence.map((ev, idx) => (
                <div key={idx} style={{ padding: 10, background: 'var(--color-surface-container-high)', borderRadius: 6, fontSize: 13 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4, flexWrap: 'wrap' }}>
                    <a href={ev.sourceUrl} target="_blank" rel="noreferrer" style={{ fontWeight: 700, color: 'var(--color-primary)', textDecoration: 'none' }}>
                      {ev.sourceTitle} ↗
                    </a>
                    <span style={{ fontSize: 11, color: 'var(--color-on-surface-variant)' }}>
                      {ev.sourceDomain} • {ev.publicationDate}
                    </span>
                  </div>
                  <div style={{ color: 'var(--color-on-surface-variant)', fontSize: 12 }}>
                    <strong>Why it supports: </strong>{ev.whySupports}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div style={{ fontSize: 13, color: 'var(--color-on-surface-variant)' }}>
              No direct supporting evidence found in verified public registries.
            </div>
          )}
        </div>

        {/* 6. Contradicting Evidence */}
        <div style={{
          padding: 18,
          background: 'var(--color-surface-container-low)',
          borderRadius: 8,
          borderLeft: '4px solid #dc2626'
        }}>
          <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: '#dc2626', marginBottom: 10, display: 'flex', alignItems: 'center', gap: 6 }}>
            <span className="material-symbols-outlined" style={{ fontSize: 16 }}>cancel</span>
            6. Contradicting Evidence ({report.contradictingEvidence?.length || 0})
          </div>
          {report.contradictingEvidence && report.contradictingEvidence.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {report.contradictingEvidence.map((ev, idx) => (
                <div key={idx} style={{ padding: 10, background: 'var(--color-surface-container-high)', borderRadius: 6, fontSize: 13 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4, flexWrap: 'wrap' }}>
                    <a href={ev.sourceUrl} target="_blank" rel="noreferrer" style={{ fontWeight: 700, color: '#dc2626', textDecoration: 'none' }}>
                      {ev.sourceTitle} ↗
                    </a>
                    <span style={{ fontSize: 11, color: 'var(--color-on-surface-variant)' }}>
                      {ev.sourceDomain} • {ev.publicationDate}
                    </span>
                  </div>
                  <div style={{ color: 'var(--color-on-surface-variant)', fontSize: 12 }}>
                    <strong>Why it conflicts: </strong>{ev.whyContradicts}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div style={{ fontSize: 13, color: 'var(--color-on-surface-variant)' }}>
              No authoritative contradicting sources or official rebuttals were identified.
            </div>
          )}
        </div>

        {/* 7. Original Source & 8. Source Independence */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 16 }}>
          <div style={{ padding: 16, background: 'var(--color-surface-container-low)', borderRadius: 8, borderLeft: '4px solid #06b6d4' }}>
            <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: '#06b6d4', marginBottom: 6 }}>
              7. Earliest / Primary Source
            </div>
            <strong style={{ fontSize: 13, color: 'var(--color-on-surface)', display: 'block', marginBottom: 4 }}>
              {report.originalSource?.title || 'No Primary Source Identified'}
            </strong>
            <p style={{ margin: 0, fontSize: 12, color: 'var(--color-on-surface-variant)', lineHeight: 1.5 }}>
              {report.originalSource?.explanation}
            </p>
          </div>

          <div style={{ padding: 16, background: 'var(--color-surface-container-low)', borderRadius: 8, borderLeft: '4px solid #6366f1' }}>
            <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: '#6366f1', marginBottom: 6 }}>
              8. Source Independence Evaluation
            </div>
            <p style={{ margin: 0, fontSize: 13, color: 'var(--color-on-surface)', lineHeight: 1.5 }}>
              {report.sourceIndependence}
            </p>
          </div>
        </div>

        {/* 9. Uncertainty Analysis */}
        <div style={{
          padding: 16,
          background: 'var(--color-surface-container-low)',
          borderRadius: 8,
          borderLeft: '4px solid #ca8a04'
        }}>
          <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: '#ca8a04', marginBottom: 6, display: 'flex', alignItems: 'center', gap: 6 }}>
            <span className="material-symbols-outlined" style={{ fontSize: 16 }}>help</span>
            9. Uncertainty & Unknown Factors
          </div>
          <p style={{ margin: 0, fontSize: 13, color: 'var(--color-on-surface)', lineHeight: 1.6 }}>
            {report.uncertaintyExplanation}
          </p>
        </div>

        {/* 10. Final Reasoning */}
        <div style={{
          padding: 18,
          background: 'var(--color-surface-container-high)',
          borderRadius: 8,
          borderLeft: `4px solid ${theme.color}`
        }}>
          <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: theme.color, marginBottom: 6, display: 'flex', alignItems: 'center', gap: 6 }}>
            <span className="material-symbols-outlined" style={{ fontSize: 16 }}>psychology</span>
            10. Final Deductive Reasoning
          </div>
          <p style={{ margin: 0, fontSize: 14, color: 'var(--color-on-surface)', lineHeight: 1.7, fontWeight: 500 }}>
            {report.finalReasoning}
          </p>
        </div>
      </div>
    </div>
  );
}
