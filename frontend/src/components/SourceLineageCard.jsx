export default function SourceLineageCard({ sourceLineage }) {
  if (!sourceLineage) return null;

  const {
    primarySource,
    sourceIndependenceScore = 75,
    independentSourcesCount = 0,
    copiedOrSyndicatedCount = 0,
    lineageTree = [],
    lineageSummary,
  } = sourceLineage;

  return (
    <div className="card card-elevated" style={{ padding: 28, marginBottom: 24 }}>
      {/* Title */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, flexWrap: 'wrap', gap: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span className="material-symbols-outlined" style={{ color: 'var(--color-primary)', fontSize: 26 }}>account_tree</span>
          <div>
            <h2 style={{ fontSize: 18, fontWeight: 700, margin: 0, color: 'var(--color-on-surface)' }}>
              Source Lineage & Independence Analysis
            </h2>
            <div style={{ fontSize: 12, color: 'var(--color-on-surface-variant)', marginTop: 2 }}>
              Distinguishing genuine independent confirmations from mirrored wire copies
            </div>
          </div>
        </div>

        {/* Independence Score */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          padding: '6px 14px',
          background: 'var(--color-surface-container-high)',
          borderRadius: 'var(--radius-full)',
        }}>
          <span style={{ fontSize: 12, color: 'var(--color-on-surface-variant)', textTransform: 'uppercase', fontWeight: 600 }}>Independence Score:</span>
          <strong style={{
            fontSize: 15,
            color: sourceIndependenceScore >= 70 ? '#16a34a' : sourceIndependenceScore >= 45 ? '#ca8a04' : '#dc2626',
            fontFamily: 'var(--font-mono)'
          }}>
            {sourceIndependenceScore}%
          </strong>
        </div>
      </div>

      {/* Summary Banner */}
      <div style={{
        padding: 16,
        background: 'var(--color-surface-container-low)',
        borderRadius: 10,
        border: '1px solid var(--color-outline-variant)',
        marginBottom: 20,
        fontSize: 14,
        lineHeight: 1.6,
        color: 'var(--color-on-surface)',
        display: 'flex',
        alignItems: 'flex-start',
        gap: 12
      }}>
        <span className="material-symbols-outlined" style={{ color: 'var(--color-primary)', fontSize: 22, marginTop: 1 }}>
          info
        </span>
        <div>
          {lineageSummary || 'Verification records analyzed across primary and secondary reporting networks.'}
        </div>
      </div>

      {/* Primary / Earliest Source Highlight */}
      <div style={{
        padding: 18,
        borderRadius: 10,
        background: primarySource?.isIdentified ? '#f0fdf4' : 'var(--color-surface-container-high)',
        border: primarySource?.isIdentified ? '1px solid #bbf7d0' : '1px solid var(--color-outline-variant)',
        marginBottom: 20
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8, flexWrap: 'wrap', gap: 8 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span className="material-symbols-outlined" style={{ color: primarySource?.isIdentified ? '#16a34a' : '#737686', fontSize: 20 }}>
              {primarySource?.isIdentified ? 'verified' : 'help'}
            </span>
            <span style={{ fontSize: 12, fontWeight: 700, textTransform: 'uppercase', color: primarySource?.isIdentified ? '#16a34a' : '#737686', letterSpacing: '0.06em' }}>
              Earliest / Primary Source Identified
            </span>
          </div>

          <span style={{
            padding: '2px 10px',
            borderRadius: 'var(--radius-full)',
            fontSize: 11,
            fontWeight: 700,
            background: primarySource?.isIdentified ? '#dcfce7' : '#f1f5f9',
            color: primarySource?.isIdentified ? '#16a34a' : '#737686',
            textTransform: 'uppercase'
          }}>
            {primarySource?.isIdentified ? 'Primary Document Confirmed' : 'No Direct Primary Source Found'}
          </span>
        </div>

        <h3 style={{ fontSize: 15, fontWeight: 700, margin: '0 0 6px 0', color: 'var(--color-on-surface)' }}>
          {primarySource?.title || 'No verified primary source could be identified in public gazettes.'}
        </h3>

        <div style={{ display: 'flex', gap: 16, fontSize: 12, color: 'var(--color-on-surface-variant)', flexWrap: 'wrap' }}>
          <span>Publisher: <strong style={{ color: 'var(--color-on-surface)' }}>{primarySource?.publisher || 'Unknown'}</strong></span>
          {primarySource?.domain && <span>Domain: <strong>{primarySource.domain}</strong></span>}
          {primarySource?.url && (
            <a href={primarySource.url} target="_blank" rel="noreferrer" style={{ color: 'var(--color-primary)', textDecoration: 'none' }}>
              View Primary Filing ↗
            </a>
          )}
        </div>
      </div>

      {/* Visual Hierarchy Diagram: Original Source -> Referenced By -> News Sources */}
      <div style={{
        padding: 20,
        background: 'var(--color-surface-container-low)',
        borderRadius: 10,
        border: '1px solid var(--color-outline-variant)'
      }}>
        <div style={{ fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--color-on-surface-variant)', marginBottom: 14 }}>
          Source Lineage Hierarchy & Syndication Flow
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {/* Level 1: Primary Source */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            padding: 12,
            background: 'var(--color-surface-container-high)',
            borderRadius: 8,
            borderLeft: '4px solid #16a34a'
          }}>
            <span className="material-symbols-outlined" style={{ color: '#16a34a' }}>stars</span>
            <div style={{ flex: 1 }}>
              <strong style={{ fontSize: 13, color: 'var(--color-on-surface)' }}>Level 1: Primary Source</strong>
              <div style={{ fontSize: 12, color: 'var(--color-on-surface-variant)' }}>
                {primarySource?.isIdentified ? `${primarySource.publisher} (${primarySource.domain})` : 'Unverified original publishing source'}
              </div>
            </div>
            <span style={{ fontSize: 11, fontWeight: 700, color: '#16a34a', textTransform: 'uppercase' }}>Origin</span>
          </div>

          {/* Arrow */}
          <div style={{ textAlign: 'center', color: 'var(--color-on-surface-variant)', fontSize: 18, lineHeight: 1 }}>
            ↓
          </div>

          {/* Level 2: Independent confirmations */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            padding: 12,
            background: 'var(--color-surface-container-high)',
            borderRadius: 8,
            borderLeft: '4px solid var(--color-primary)'
          }}>
            <span className="material-symbols-outlined" style={{ color: 'var(--color-primary)' }}>newspaper</span>
            <div style={{ flex: 1 }}>
              <strong style={{ fontSize: 13, color: 'var(--color-on-surface)' }}>Level 2: Independent Confirmations ({independentSourcesCount})</strong>
              <div style={{ fontSize: 12, color: 'var(--color-on-surface-variant)' }}>
                Distinct news rooms conducting direct corroborated reporting
              </div>
            </div>
            <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--color-primary)', textTransform: 'uppercase' }}>Audited</span>
          </div>

          {/* Arrow */}
          <div style={{ textAlign: 'center', color: 'var(--color-on-surface-variant)', fontSize: 18, lineHeight: 1 }}>
            ↓
          </div>

          {/* Level 3: Syndicated / Quoted reports */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            padding: 12,
            background: 'var(--color-surface-container-high)',
            borderRadius: 8,
            borderLeft: '4px solid #ea580c'
          }}>
            <span className="material-symbols-outlined" style={{ color: '#ea580c' }}>content_copy</span>
            <div style={{ flex: 1 }}>
              <strong style={{ fontSize: 13, color: 'var(--color-on-surface)' }}>Level 3: Syndicated / Copied Media ({copiedOrSyndicatedCount})</strong>
              <div style={{ fontSize: 12, color: 'var(--color-on-surface-variant)' }}>
                Portals repeating or quoting secondary reports without independent investigation
              </div>
            </div>
            <span style={{ fontSize: 11, fontWeight: 700, color: '#ea580c', textTransform: 'uppercase' }}>Mirrored</span>
          </div>
        </div>
      </div>
    </div>
  );
}
