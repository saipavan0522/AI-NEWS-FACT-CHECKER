import { useState, useRef, useMemo } from 'react';

const NODE_COLORS = {
  article:            { bg: '#3b82f6', text: '#ffffff', border: '#2563eb', icon: 'description' },
  claim:              { bg: '#8b5cf6', text: '#ffffff', border: '#7c3aed', icon: 'fact_check' },
  evidence_support:   { bg: '#10b981', text: '#ffffff', border: '#059669', icon: 'check_circle' },
  evidence_contradict:{ bg: '#ef4444', text: '#ffffff', border: '#dc2626', icon: 'cancel' },
  evidence_context:   { bg: '#f59e0b', text: '#ffffff', border: '#d97706', icon: 'info' },
  source:             { bg: '#6366f1', text: '#ffffff', border: '#4f46e5', icon: 'newspaper' },
  original_source:    { bg: '#06b6d4', text: '#ffffff', border: '#0891b2', icon: 'verified' },
  verdict:            { bg: '#ec4899', text: '#ffffff', border: '#db2777', icon: 'gavel' },
};

const EDGE_COLORS = {
  CONTAINS: '#8b5cf6',
  SUPPORTED_BY: '#10b981',
  CONTRADICTED_BY: '#ef4444',
  FROM: '#6366f1',
  ORIGINAL_SOURCE_OF: '#06b6d4',
  HAS_VERDICT: '#ec4899',
  DEFAULT: '#94a3b8',
};

export default function ClaimEvidenceGraph({ graphData }) {
  const [selectedNode, setSelectedNode] = useState(null);
  const [filterType, setFilterType] = useState('all');
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);
  const [startPan, setStartPan] = useState({ x: 0, y: 0 });
  const containerRef = useRef(null);

  const rawNodes = graphData?.nodes || [];
  const rawEdges = graphData?.edges || [];

  // Filter nodes if filterType is active
  const filteredNodes = useMemo(() => {
    if (filterType === 'all') return rawNodes;
    if (filterType === 'claims') return rawNodes.filter(n => n.type === 'claim' || n.type === 'article');
    if (filterType === 'evidence') return rawNodes.filter(n => n.type?.startsWith('evidence'));
    if (filterType === 'sources') return rawNodes.filter(n => n.type === 'source' || n.type === 'original_source');
    if (filterType === 'verdict') return rawNodes.filter(n => n.type === 'verdict' || n.type === 'claim');
    return rawNodes;
  }, [rawNodes, filterType]);

  const activeNodeIds = useMemo(() => new Set(filteredNodes.map(n => n.id)), [filteredNodes]);

  const filteredEdges = useMemo(() => {
    return rawEdges.filter(e => activeNodeIds.has(e.source) && activeNodeIds.has(e.target));
  }, [rawEdges, activeNodeIds]);

  // Compute clean layout positions in tiered columns
  // Column 0: Article
  // Column 1: Claims
  // Column 2: Evidence (Supporting / Contradicting)
  // Column 3: Sources / Original Source
  // Column 4: Verdict
  const positionedNodes = useMemo(() => {
    const colX = {
      article: 80,
      claim: 300,
      evidence_support: 560,
      evidence_contradict: 560,
      evidence_context: 560,
      source: 820,
      original_source: 820,
      verdict: 1040,
    };

    const typeBuckets = {
      article: [],
      claim: [],
      evidence: [],
      source: [],
      verdict: [],
    };

    filteredNodes.forEach(node => {
      if (node.type === 'article') typeBuckets.article.push(node);
      else if (node.type === 'claim') typeBuckets.claim.push(node);
      else if (node.type?.startsWith('evidence')) typeBuckets.evidence.push(node);
      else if (node.type?.includes('source')) typeBuckets.source.push(node);
      else if (node.type === 'verdict') typeBuckets.verdict.push(node);
      else typeBuckets.claim.push(node);
    });

    const positions = new Map();
    const startY = 80;
    const spacingY = 110;

    Object.entries(typeBuckets).forEach(([bucketKey, nodesInBucket]) => {
      const totalH = nodesInBucket.length * spacingY;
      const bucketStartY = Math.max(startY, 260 - totalH / 2);

      nodesInBucket.forEach((node, idx) => {
        const x = colX[node.type] || (bucketKey === 'evidence' ? 560 : bucketKey === 'source' ? 820 : 300);
        const y = bucketStartY + idx * spacingY;
        positions.set(node.id, { ...node, x, y });
      });
    });

    return positions;
  }, [filteredNodes]);

  const handleMouseDown = (e) => {
    if (e.target.closest('.graph-node-btn') || e.target.closest('.graph-control-btn')) return;
    setIsPanning(true);
    setStartPan({ x: e.clientX - pan.x, y: e.clientY - pan.y });
  };

  const handleMouseMove = (e) => {
    if (!isPanning) return;
    setPan({ x: e.clientX - startPan.x, y: e.clientY - startPan.y });
  };

  const handleMouseUp = () => setIsPanning(false);

  const resetView = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  return (
    <div className="card card-elevated" style={{ padding: 24, marginBottom: 24, position: 'relative', overflow: 'hidden' }}>
      {/* Header & Controls */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18, flexWrap: 'wrap', gap: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span className="material-symbols-outlined" style={{ color: 'var(--color-primary)', fontSize: 26 }}>hub</span>
          <div>
            <h2 style={{ fontSize: 18, fontWeight: 700, margin: 0, color: 'var(--color-on-surface)' }}>
              Claim–Evidence Knowledge Graph
            </h2>
            <div style={{ fontSize: 12, color: 'var(--color-on-surface-variant)', marginTop: 2 }}>
              Interactive relational topology: {filteredNodes.length} Nodes • {filteredEdges.length} Directed Relationships
            </div>
          </div>
        </div>

        {/* Filter Pills */}
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {[
            { id: 'all', label: 'All Entities' },
            { id: 'claims', label: 'Claims' },
            { id: 'evidence', label: 'Evidence' },
            { id: 'sources', label: 'Sources' },
            { id: 'verdict', label: 'Verdict Flow' },
          ].map(f => (
            <button
              key={f.id}
              onClick={() => setFilterType(f.id)}
              className="graph-control-btn"
              style={{
                padding: '4px 12px',
                fontSize: 12,
                borderRadius: 'var(--radius-full)',
                border: 'none',
                cursor: 'pointer',
                fontWeight: filterType === f.id ? 700 : 500,
                background: filterType === f.id ? 'var(--color-primary)' : 'var(--color-surface-container-high)',
                color: filterType === f.id ? '#ffffff' : 'var(--color-on-surface-variant)',
                transition: 'all 0.15s ease'
              }}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Legend */}
      <div style={{
        display: 'flex',
        gap: 16,
        padding: '10px 16px',
        background: 'var(--color-surface-container-low)',
        borderRadius: 8,
        fontSize: 11,
        fontWeight: 600,
        marginBottom: 16,
        flexWrap: 'wrap',
        alignItems: 'center',
        border: '1px solid var(--color-outline-variant)'
      }}>
        <span style={{ color: 'var(--color-on-surface-variant)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Legend:</span>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, color: NODE_COLORS.claim.bg }}>
          <span style={{ width: 10, height: 10, borderRadius: '50%', background: NODE_COLORS.claim.bg }} /> Claim
        </span>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, color: NODE_COLORS.evidence_support.bg }}>
          <span style={{ width: 10, height: 10, borderRadius: '50%', background: NODE_COLORS.evidence_support.bg }} /> Supporting
        </span>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, color: NODE_COLORS.evidence_contradict.bg }}>
          <span style={{ width: 10, height: 10, borderRadius: '50%', background: NODE_COLORS.evidence_contradict.bg }} /> Contradicting
        </span>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, color: NODE_COLORS.original_source.bg }}>
          <span style={{ width: 10, height: 10, borderRadius: '50%', background: NODE_COLORS.original_source.bg }} /> Original Source
        </span>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, color: NODE_COLORS.source.bg }}>
          <span style={{ width: 10, height: 10, borderRadius: '50%', background: NODE_COLORS.source.bg }} /> News Source
        </span>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, color: NODE_COLORS.verdict.bg }}>
          <span style={{ width: 10, height: 10, borderRadius: '50%', background: NODE_COLORS.verdict.bg }} /> Verdict
        </span>
      </div>

      {/* Canvas Area */}
      <div
        ref={containerRef}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        style={{
          width: '100%',
          height: 480,
          background: 'var(--color-surface-container-lowest, #0f172a10)',
          borderRadius: 12,
          border: '1px solid var(--color-outline-variant)',
          cursor: isPanning ? 'grabbing' : 'grab',
          overflow: 'hidden',
          position: 'relative',
        }}
      >
        {/* Zoom & Pan floating toolbar */}
        <div style={{
          position: 'absolute',
          bottom: 16,
          right: 16,
          display: 'flex',
          gap: 6,
          background: 'var(--color-surface-container-high)',
          padding: 6,
          borderRadius: 8,
          boxShadow: 'var(--shadow-md)',
          zIndex: 10,
        }}>
          <button
            onClick={() => setZoom(z => Math.min(2, z + 0.15))}
            className="btn btn-outline btn-sm graph-control-btn"
            style={{ width: 32, height: 32, padding: 0 }}
            title="Zoom In"
          >
            <span className="material-symbols-outlined" style={{ fontSize: 18 }}>add</span>
          </button>
          <button
            onClick={() => setZoom(z => Math.max(0.4, z - 0.15))}
            className="btn btn-outline btn-sm graph-control-btn"
            style={{ width: 32, height: 32, padding: 0 }}
            title="Zoom Out"
          >
            <span className="material-symbols-outlined" style={{ fontSize: 18 }}>remove</span>
          </button>
          <button
            onClick={resetView}
            className="btn btn-outline btn-sm graph-control-btn"
            style={{ width: 32, height: 32, padding: 0 }}
            title="Reset View"
          >
            <span className="material-symbols-outlined" style={{ fontSize: 18 }}>restart_alt</span>
          </button>
        </div>

        {/* SVG Graph Layout */}
        <svg
          width="100%"
          height="100%"
          viewBox="0 0 1180 560"
          style={{
            transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
            transformOrigin: 'center center',
            transition: isPanning ? 'none' : 'transform 0.15s ease-out',
          }}
        >
          <defs>
            <marker id="arrow-default" viewBox="0 0 10 10" refX="28" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 0 L 10 5 L 0 10 z" fill="#94a3b8" />
            </marker>
            <marker id="arrow-supported" viewBox="0 0 10 10" refX="28" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 0 L 10 5 L 0 10 z" fill="#10b981" />
            </marker>
            <marker id="arrow-contradicted" viewBox="0 0 10 10" refX="28" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 0 L 10 5 L 0 10 z" fill="#ef4444" />
            </marker>
            <marker id="arrow-contains" viewBox="0 0 10 10" refX="28" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 0 L 10 5 L 0 10 z" fill="#8b5cf6" />
            </marker>
            <marker id="arrow-lineage" viewBox="0 0 10 10" refX="28" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 0 L 10 5 L 0 10 z" fill="#06b6d4" />
            </marker>
          </defs>

          {/* Edges */}
          {filteredEdges.map((edge) => {
            const src = positionedNodes.get(edge.source);
            const tgt = positionedNodes.get(edge.target);
            if (!src || !tgt) return null;

            const edgeColor = EDGE_COLORS[edge.relationshipType] || EDGE_COLORS.DEFAULT;
            const markerId = edge.relationshipType === 'SUPPORTED_BY' ? 'url(#arrow-supported)'
              : edge.relationshipType === 'CONTRADICTED_BY' ? 'url(#arrow-contradicted)'
              : edge.relationshipType === 'CONTAINS' ? 'url(#arrow-contains)'
              : edge.relationshipType === 'ORIGINAL_SOURCE_OF' ? 'url(#arrow-lineage)'
              : 'url(#arrow-default)';

            const midX = (src.x + tgt.x) / 2;
            const midY = (src.y + tgt.y) / 2;

            // Curve path
            const dx = tgt.x - src.x;
            const pathData = `M ${src.x} ${src.y} C ${src.x + dx * 0.4} ${src.y}, ${tgt.x - dx * 0.4} ${tgt.y}, ${tgt.x} ${tgt.y}`;

            return (
              <g key={edge.id}>
                <path
                  d={pathData}
                  fill="none"
                  stroke={edgeColor}
                  strokeWidth="2.2"
                  strokeOpacity="0.75"
                  markerEnd={markerId}
                />
                {/* Edge Label badge */}
                <rect
                  x={midX - 38}
                  y={midY - 9}
                  width="76"
                  height="18"
                  rx="9"
                  fill="var(--color-surface, #ffffff)"
                  stroke={edgeColor}
                  strokeWidth="1"
                  opacity="0.9"
                />
                <text
                  x={midX}
                  y={midY + 3.5}
                  textAnchor="middle"
                  fontSize="8.5"
                  fontWeight="700"
                  fill={edgeColor}
                  letterSpacing="0.04em"
                >
                  {edge.label}
                </text>
              </g>
            );
          })}

          {/* Nodes */}
          {Array.from(positionedNodes.values()).map((node) => {
            const nc = NODE_COLORS[node.type] || NODE_COLORS.claim;
            const isSelected = selectedNode?.id === node.id;

            return (
              <g
                key={node.id}
                transform={`translate(${node.x}, ${node.y})`}
                onClick={() => setSelectedNode(node)}
                className="graph-node-btn"
                style={{ cursor: 'pointer' }}
              >
                {/* Selection halo */}
                {isSelected && (
                  <circle
                    r="34"
                    fill="none"
                    stroke={nc.border}
                    strokeWidth="3.5"
                    strokeDasharray="4 3"
                    opacity="0.9"
                  />
                )}

                {/* Node Body */}
                <circle
                  r="24"
                  fill={nc.bg}
                  stroke="var(--color-surface, #ffffff)"
                  strokeWidth="2.5"
                  style={{
                    filter: 'drop-shadow(0 4px 6px rgba(0,0,0,0.18))',
                    transition: 'transform 0.15s ease',
                  }}
                />

                {/* Material Symbol Icon inside node */}
                <text
                  textAnchor="middle"
                  dy="6"
                  fill="#ffffff"
                  className="material-symbols-outlined"
                  fontSize="20"
                  style={{ userSelect: 'none', pointerEvents: 'none' }}
                >
                  {nc.icon}
                </text>

                {/* Title Below Node */}
                <text
                  y="40"
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight="700"
                  fill="var(--color-on-surface, #1e293b)"
                >
                  {node.title ? (node.title.length > 22 ? `${node.title.substring(0, 20)}...` : node.title) : node.label}
                </text>
                <text
                  y="53"
                  textAnchor="middle"
                  fontSize="9.5"
                  fill="var(--color-on-surface-variant, #64748b)"
                >
                  {node.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Selected Node Details Drawer */}
      {selectedNode && (
        <div style={{
          marginTop: 16,
          padding: 16,
          background: 'var(--color-surface-container-low)',
          borderRadius: 10,
          border: '1px solid var(--color-outline-variant)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          gap: 16,
          animation: 'fadeIn 0.2s ease-in-out'
        }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
              <span style={{
                padding: '3px 10px',
                borderRadius: 'var(--radius-full)',
                fontSize: 11,
                fontWeight: 700,
                textTransform: 'uppercase',
                background: (NODE_COLORS[selectedNode.type] || NODE_COLORS.claim).bg,
                color: '#fff',
              }}>
                {selectedNode.label}
              </span>
              <strong style={{ fontSize: 14, color: 'var(--color-on-surface)' }}>{selectedNode.title}</strong>
            </div>
            <p style={{ fontSize: 13, color: 'var(--color-on-surface-variant)', margin: '4px 0 0 0', lineHeight: 1.5 }}>
              {selectedNode.data?.fullText || selectedNode.data?.excerpt || selectedNode.subtitle || 'Node details'}
            </p>
            {selectedNode.data?.url && (
              <a
                href={selectedNode.data.url}
                target="_blank"
                rel="noreferrer"
                style={{ fontSize: 12, color: 'var(--color-primary)', display: 'inline-flex', alignItems: 'center', gap: 4, marginTop: 8 }}
              >
                Open Source Link <span className="material-symbols-outlined" style={{ fontSize: 14 }}>open_in_new</span>
              </a>
            )}
          </div>
          <button
            onClick={() => setSelectedNode(null)}
            className="btn btn-outline btn-sm"
            style={{ padding: '4px 8px', height: 28 }}
          >
            <span className="material-symbols-outlined" style={{ fontSize: 16 }}>close</span>
          </button>
        </div>
      )}
    </div>
  );
}
