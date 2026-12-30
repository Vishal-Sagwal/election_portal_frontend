import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { useSelector } from 'react-redux';
import { selectThemeForCandidate, DEFAULT_THEME } from '../redux/themeSlice';
import { cardStyle, headerStyle, badgeStyle } from '../utils/themeStyle';

export default function Results() {
  const [candidates, setCandidates] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/votes/results').then((r) => {
      setCandidates(r.data);
      setLoading(false);
    });
  }, []);

  if (loading) return <p>Loading results...</p>;

  const totalVotes = candidates.reduce((s, c) => s + c.votes, 0);
  const winner = candidates[0];

  return (
    <div>
      <h2>Election Results</h2>
      <p>Total votes: <strong>{totalVotes}</strong></p>
      {winner && (
        <div className="winner-banner">
          🏆 Current Leader: <strong>{winner.name}</strong> with {winner.votes} votes
        </div>
      )}
      <div className="themed-grid">
        {candidates.map((c) => (
          <ResultCard key={c._id} candidate={c} totalVotes={totalVotes} />
        ))}
      </div>
    </div>
  );
}

function ResultCard({ candidate, totalVotes }) {
  const reduxTheme = useSelector(selectThemeForCandidate(candidate._id));
  const theme = { ...DEFAULT_THEME, ...(candidate.theme || {}), ...reduxTheme };
  const pct = totalVotes ? Math.round((candidate.votes / totalVotes) * 100) : 0;

  return (
    <div style={cardStyle(theme)}>
      <div style={headerStyle(theme)} className="themed-card-header">
        <div>
          <h3 style={{ margin: 0 }}>{candidate.name}</h3>
          <span style={badgeStyle(theme)}>
            {candidate.isIndependent ? 'Independent' : candidate.party?.name || 'No Party'}
          </span>
        </div>
      </div>
      <div className="themed-card-body">
        <p style={{ fontSize: 20, fontWeight: 700 }}>{candidate.votes} votes</p>
        <div className="progress-bar">
          <div className="progress-fill" style={{ width: `${pct}%` }} />
        </div>
        <p style={{ fontSize: 13, color: '#64748b' }}>{pct}% of total</p>
      </div>
    </div>
  );
}