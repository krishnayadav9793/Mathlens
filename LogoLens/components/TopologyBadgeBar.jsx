import React from 'react';
import { CheckCircle2, XCircle } from 'lucide-react';

/**
 * Live topological invariant readout bar: β₀, β₁, χ = β₀ − β₁, descriptor t = (β₀, β₁),
 * and optional target-match indicator for inverse topology & Studio challenges.
 */
export function TopologyBadgeBar({
  beta0 = 0,
  beta1 = 0,
  euler = null,
  targetBeta0 = null,
  targetBeta1 = null
}) {
  const chi = euler !== null ? euler : beta0 - beta1;
  const hasTarget = targetBeta0 !== null && targetBeta1 !== null;
  const isMatch = hasTarget && beta0 === Number(targetBeta0) && beta1 === Number(targetBeta1);

  return (
    <div className="logo-topo-bar">
      <div className="logo-topo-metric">
        <span className="logo-topo-key">β₀ (components)</span>
        <span className="logo-topo-val">{beta0}</span>
      </div>
      <div className="logo-topo-metric">
        <span className="logo-topo-key">β₁ (holes)</span>
        <span className="logo-topo-val">{beta1}</span>
      </div>
      <div className="logo-topo-metric">
        <span className="logo-topo-key">χ = β₀ − β₁</span>
        <span className="logo-topo-val">{chi}</span>
      </div>
      <div className="logo-topo-metric accent">
        <span className="logo-topo-key">Descriptor t</span>
        <span className="logo-topo-val">({beta0}, {beta1})</span>
      </div>

      {hasTarget && (
        <div className={`logo-target-badge ${isMatch ? 'pass' : 'fail'}`}>
          {isMatch ? <CheckCircle2 size={15} /> : <XCircle size={15} />}
          <span>
            {isMatch
              ? `Target (${targetBeta0}, ${targetBeta1}) matched!`
              : `Target: (${targetBeta0}, ${targetBeta1})`}
          </span>
        </div>
      )}
    </div>
  );
}

export default TopologyBadgeBar;
