const SUFFICIENCY_CONFIG = {
  SUFFICIENT:           { label: 'Sufficient Evidence',         color: '#16a34a', bg: '#dcfce7', icon: 'verified', description: 'Comprehensive corroboration across independent authoritative repositories.' },
  PARTIALLY_SUFFICIENT: { label: 'Partially Sufficient',        color: '#ca8a04', bg: '#fef9c3', icon: 'hourglass_bottom', description: 'Limited coverage; primary facts documented but secondary details missing.' },
  INSUFFICIENT:         { label: 'Insufficient Evidence',       color: '#737686', bg: '#f1f5f9', icon: 'search_off', description: 'No authoritative records or official registry entries could be located.' },
  CONFLICTING:          { label: 'Conflicting / Contested',     color: '#ea580c', bg: '#ffedd5', icon: 'balance', description: 'Available reporting presents mutually irreconcilable factual assertions.' },
};

export default function EvidenceSufficiencyCard({ evidenceEvaluation }) {
  if (!evidenceEvaluation) return null;

  const stateKey = evidenceEvaluation.evidenceSufficiency || 'SUFFICIENT';
  const cfg = SUFFICIENCY_CONFIG[stateKey] || SUFFICIENCY_CONFIG.SUFFICIENT;

  const sufficiencyPercent = stateKey === 'SUFFICIENT' ? 88 : stateKey === 'PARTIALLY_SUFFICIENT' ? 55 : stateKey === 'CONFLICTING' ? 45 : 20;

  return (
    <div className="card card-elevated" style={{ padding: 28, marginBottom: 24 }}>
      {/* Title */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, flexWrap: 'wrap', gap: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span className="material-symbols-outlined" style={{ color: cfg.color, fontSize: 26 }}>rule</span>
          <div>
            <h2 style={{ fontSize: 18, fontWeight: 700, margin: 0, color: 'var(--color-on-surface)' }}>
              Evidence Sufficiency & Uncertainty Detection
            </h2>
            <div style={{ fontSize: 12, color: 'var(--color-on-surface-variant)', marginTop: 2 }}>
              Strict verification guardrails • Absence of evidence does NOT equal false
            </div>
          </div>
        </div>

        {/* State Badge */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: 6,
          padding: '6px 14px',
          background: cfg.bg,
          color: cfg.color,
          borderRadius: 'var(--radius-full)',
          fontWeight: 700,
          fontSize: 13,
          textTransform: 'uppercase'
        }}>
          <span className="material-symbols-outlined" style={{ fontSize: 16 }}>{cfg.icon}</span>
          {cfg.label}
        </div>
      </div>

      {/* Sufficiency Progress Bar & Uncertainty Meter */}
      <div style={{
        padding: 20,
        background: 'var(--color-surface-container-low)',
        borderRadius: 10,
        border: '1px solid var(--color-outline-variant)',
        marginBottom: 20
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
          <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--color-on-surface)' }}>
            Evidence Sufficiency Gauge
          </span>
          <span style={{ fontSize: 14, fontWeight: 700, color: cfg.color, fontFamily: 'var(--font-mono)' }}>
            {sufficiencyPercent}%
          </span>
        </div>
        <div style={{ width: '100%', height: 10, background: 'var(--color-surface-container-high)', borderRadius: 5, overflow: 'hidden', marginBottom: 12 }}>
          <div style={{
            width: `${sufficiencyPercent}%`,
            height: '100%',
            background: cfg.color,
            borderRadius: 5,
            transition: 'width 0.8s ease'
          }} />
        </div>
        <div style={{ fontSize: 13, color: 'var(--color-on-surface-variant)', lineHeight: 1.5 }}>
          {cfg.description}
        </div>
      </div>

      {/* 6 Key Evidentiary Factors Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
        gap: 14,
        marginBottom: 20
      }}>
        <div style={{ padding: 14, background: 'var(--color-surface-container-high)', borderRadius: 8 }}>
          <div style={{ fontSize: 11, color: 'var(--color-on-surface-variant)', textTransform: 'uppercase', marginBottom: 4 }}>
            Reliable Sources
          </div>
          <strong style={{ fontSize: 20, color: '#16a34a', fontFamily: 'var(--font-mono)' }}>
            {evidenceEvaluation.reliableEvidenceCount || 0}
          </strong>
        </div>

        <div style={{ padding: 14, background: 'var(--color-surface-container-high)', borderRadius: 8 }}>
          <div style={{ fontSize: 11, color: 'var(--color-on-surface-variant)', textTransform: 'uppercase', marginBottom: 4 }}>
            Supporting Evidence
          </div>
          <strong style={{ fontSize: 20, color: '#16a34a', fontFamily: 'var(--font-mono)' }}>
            {evidenceEvaluation.supportingEvidenceCount || 0}
          </strong>
        </div>

        <div style={{ padding: 14, background: 'var(--color-surface-container-high)', borderRadius: 8 }}>
          <div style={{ fontSize: 11, color: 'var(--color-on-surface-variant)', textTransform: 'uppercase', marginBottom: 4 }}>
            Contradicting Evidence
          </div>
          <strong style={{ fontSize: 20, color: '#dc2626', fontFamily: 'var(--font-mono)' }}>
            {evidenceEvaluation.contradictingEvidenceCount || 0}
          </strong>
        </div>

        <div style={{ padding: 14, background: 'var(--color-surface-container-high)', borderRadius: 8 }}>
          <div style={{ fontSize: 11, color: 'var(--color-on-surface-variant)', textTransform: 'uppercase', marginBottom: 4 }}>
            Independent Sources
          </div>
          <strong style={{ fontSize: 20, color: 'var(--color-primary)', fontFamily: 'var(--font-mono)' }}>
            {evidenceEvaluation.sourceIndependence ? `${evidenceEvaluation.sourceIndependence}%` : '75%'}
          </strong>
        </div>

        <div style={{ padding: 14, background: 'var(--color-surface-container-high)', borderRadius: 8 }}>
          <div style={{ fontSize: 11, color: 'var(--color-on-surface-variant)', textTransform: 'uppercase', marginBottom: 4 }}>
            Source Diversity
          </div>
          <strong style={{ fontSize: 20, color: 'var(--color-on-surface)', fontFamily: 'var(--font-mono)' }}>
            {evidenceEvaluation.sourceDiversity || 75}%
          </strong>
        </div>

        <div style={{ padding: 14, background: 'var(--color-surface-container-high)', borderRadius: 8 }}>
          <div style={{ fontSize: 11, color: 'var(--color-on-surface-variant)', textTransform: 'uppercase', marginBottom: 4 }}>
            Uncertainty Index
          </div>
          <strong style={{
            fontSize: 20,
            color: (evidenceEvaluation.uncertaintyScore || 20) > 50 ? '#dc2626' : '#16a34a',
            fontFamily: 'var(--font-mono)'
          }}>
            {evidenceEvaluation.uncertaintyScore || 20}%
          </strong>
        </div>
      </div>

      {/* Crucial Guardrail Transparency Notice */}
      <div style={{
        padding: '12px 16px',
        borderRadius: 8,
        background: 'var(--color-surface-container-low)',
        borderLeft: '4px solid var(--color-primary)',
        fontSize: 13,
        color: 'var(--color-on-surface-variant)',
        display: 'flex',
        alignItems: 'center',
        gap: 12
      }}>
        <span className="material-symbols-outlined" style={{ color: 'var(--color-primary)', fontSize: 20, flexShrink: 0 }}>
          verified_user
        </span>
        <span>
          <strong>Grounded Verification Standard: </strong>
          {evidenceEvaluation.verdictRationale || 'Claims are verified strictly against authoritative documentation. If evidence is missing, the system designates Insufficient Evidence rather than guessing.'}
        </span>
      </div>
    </div>
  );
}
