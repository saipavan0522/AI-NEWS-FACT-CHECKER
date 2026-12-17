import { useState } from 'react';

const SOURCE_TYPE_BADGES = {
  government:     { label: 'Official Government', bg: '#dcfce7', color: '#16a34a', icon: 'account_balance' },
  official_org:   { label: 'International Org',   bg: '#e0f2fe', color: '#0284c7', icon: 'public' },
  academic:       { label: 'Academic / Research', bg: '#f3e8ff', color: '#7c3aed', icon: 'school' },
  reputable_news: { label: 'Reputable Wire',      bg: '#ede9fe', color: '#6d28d9', icon: 'newspaper' },
  credible:       { label: 'Commercial Press',    bg: '#f1f5f9', color: '#475569', icon: 'article' },
  unverified:     { label: 'Unverified Domain',   bg: '#fee2e2', color: '#dc2626', icon: 'warning' },
};

export default function EvidenceInvestigationCard({ investigationRounds = [] }) {
  const [activeRoundTab, setActiveRoundTab] = useState(0);

  if (!investigationRounds || investigationRounds.length === 0) {
    return null;
  }

  const currentRound = investigationRounds[activeRoundTab] || investigationRounds[0];

  return (
    <div className="card card-elevated" style={{ padding: 28, marginBottom: 24 }}>
      {/* Title & Limits */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, flexWrap: 'wrap', gap: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span className="material-symbols-outlined" style={{ color: 'var(--color-primary)', fontSize: 26 }}>travel_explore</span>
          <div>
            <h2 style={{ fontSize: 18, fontWeight: 700, margin: 0, color: 'var(--color-on-surface)' }}>
              Autonomous Evidence Investigation
            </h2>
            <div style={{ fontSize: 12, color: 'var(--color-on-surface-variant)', marginTop: 2 }}>
              Multi-round iterative retrieval • Query reformulation • Priority hierarchy ranking
            </div>
          </div>
        </div>

        {/* Safety Limits Tag */}
        <div style={{
          display: 'flex',
          gap: 12,
          padding: '6px 14px',
          background: 'var(--color-surface-container-high)',
          borderRadius: 'var(--radius-full)',
          fontSize: 12,
          fontWeight: 600,
          color: 'var(--color-on-surface-variant)'
        }}>
          <span>Max Rounds: <strong>3</strong></span>
          <span>•</span>
          <span>Max / Round: <strong>5</strong></span>
          <span>•</span>
          <span>Max / Claim: <strong>15</strong></span>
        </div>
      </div>

      {/* Round Tabs */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 20, borderBottom: '1px solid var(--color-outline-variant)', paddingBottom: 12, flexWrap: 'wrap' }}>
        {investigationRounds.map((rd, idx) => {
          const isSelected = activeRoundTab === idx;
          return (
            <button
              key={idx}
              onClick={() => setActiveRoundTab(idx)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                padding: '8px 16px',
                borderRadius: 8,
                border: isSelected ? '1px solid var(--color-primary)' : '1px solid var(--color-outline-variant)',
                background: isSelected ? 'var(--color-primary)' : 'var(--color-surface-container-low)',
                color: isSelected ? '#ffffff' : 'var(--color-on-surface)',
                cursor: 'pointer',
                fontWeight: 600,
                fontSize: 13,
                transition: 'all 0.15s ease'
              }}
            >
              <span className="material-symbols-outlined" style={{ fontSize: 16 }}>
                {isSelected ? 'check_circle' : 'search'}
              </span>
              Search Round {rd.round}
              <span style={{
                padding: '2px 6px',
                borderRadius: 10,
                fontSize: 11,
                background: isSelected ? 'rgba(255,255,255,0.25)' : 'var(--color-surface-container-high)',
                color: isSelected ? '#ffffff' : 'var(--color-on-surface-variant)'
              }}>
                {rd.sourcesRetrieved?.length || 0} Sources
              </span>
            </button>
          );
        })}
      </div>

      {/* Current Round Details */}
      {currentRound && (
        <div style={{
          padding: 20,
          background: 'var(--color-surface-container-low)',
          borderRadius: 10,
          border: '1px solid var(--color-outline-variant)'
        }}>
          {/* Query Formulation & Strategy */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: 16, alignItems: 'center', marginBottom: 16 }}>
            <div>
              <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--color-primary)', marginBottom: 4 }}>
                Search Query Formulation
              </div>
              <div style={{
                fontFamily: 'var(--font-mono, monospace)',
                fontSize: 13,
                color: 'var(--color-on-surface)',
                padding: '8px 12px',
                background: 'var(--color-surface-container-high)',
                borderRadius: 6,
                border: '1px solid var(--color-outline-variant)'
              }}>
                <code>{currentRound.query}</code>
              </div>
            </div>

            <div>
              <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--color-on-surface-variant)', marginBottom: 4 }}>
                Strategy
              </div>
              <span style={{
                padding: '6px 12px',
                borderRadius: 'var(--radius-full)',
                fontSize: 12,
                fontWeight: 700,
                textTransform: 'uppercase',
                background: 'var(--color-surface-container-high)',
                color: 'var(--color-primary)',
                display: 'inline-block'
              }}>
                {currentRound.queryStrategy === 'initial' ? 'Initial Search' :
                 currentRound.queryStrategy === 'synonyms_entities' ? 'Entities & Synonyms' : 'Official Records Target'}
              </span>
            </div>
          </div>

          {/* Sufficiency Evaluation for this round */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            padding: '10px 14px',
            borderRadius: 8,
            background: currentRound.sufficiencyEvaluated === 'SUFFICIENT' ? '#dcfce7' :
                        currentRound.sufficiencyEvaluated === 'PARTIALLY_SUFFICIENT' ? '#fef9c3' : '#fee2e2',
            color: currentRound.sufficiencyEvaluated === 'SUFFICIENT' ? '#16a34a' :
                   currentRound.sufficiencyEvaluated === 'PARTIALLY_SUFFICIENT' ? '#854d0e' : '#dc2626',
            fontSize: 13,
            fontWeight: 600,
            marginBottom: 16
          }}>
            <span className="material-symbols-outlined" style={{ fontSize: 18 }}>
              {currentRound.sufficiencyEvaluated === 'SUFFICIENT' ? 'verified' :
               currentRound.sufficiencyEvaluated === 'PARTIALLY_SUFFICIENT' ? 'hourglass_top' : 'search_off'}
            </span>
            <span>
              Round Evaluation: <strong>{currentRound.sufficiencyEvaluated}</strong> — {currentRound.reasoning}
            </span>
          </div>

          {/* Sources retrieved in this round */}
          <div style={{ fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--color-on-surface-variant)', marginBottom: 12 }}>
            Prioritized Sources Retrieved ({currentRound.sourcesRetrieved?.length || 0})
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {(currentRound.sourcesRetrieved || []).map((src, sIdx) => {
              const badge = SOURCE_TYPE_BADGES[src.sourceType] || SOURCE_TYPE_BADGES.credible;
              return (
                <div
                  key={sIdx}
                  style={{
                    padding: '12px 16px',
                    borderRadius: 8,
                    background: 'var(--color-surface-container-high)',
                    border: '1px solid var(--color-outline-variant)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 12,
                    flexWrap: 'wrap'
                  }}
                >
                  <div style={{ flex: 1, minWidth: 260 }}>
                    <a
                      href={src.url}
                      target="_blank"
                      rel="noreferrer"
                      style={{ fontSize: 13, fontWeight: 700, color: 'var(--color-primary)', textDecoration: 'none' }}
                    >
                      {src.sourceTitle}
                    </a>
                    <div style={{ fontSize: 11, color: 'var(--color-on-surface-variant)', marginTop: 3, display: 'flex', gap: 10 }}>
                      <span>Domain: <strong>{src.domain || src.publisher}</strong></span>
                      <span>Date: <strong>{src.publicationDate || 'Recent'}</strong></span>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span style={{
                      padding: '3px 8px',
                      borderRadius: 'var(--radius-full)',
                      fontSize: 11,
                      fontWeight: 700,
                      background: badge.bg,
                      color: badge.color,
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 4
                    }}>
                      <span className="material-symbols-outlined" style={{ fontSize: 13 }}>{badge.icon}</span>
                      {badge.label}
                    </span>
                    <span style={{
                      fontSize: 12,
                      fontWeight: 700,
                      color: 'var(--color-on-surface)',
                      background: 'var(--color-surface-container-low)',
                      padding: '3px 8px',
                      borderRadius: 6
                    }}>
                      {src.relevanceScore || 88}% Match
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
