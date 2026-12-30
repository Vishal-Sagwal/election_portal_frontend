import React from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import api from '../services/api';
import { fetchCandidates } from '../redux/candidateSlice';
import { selectThemeForCandidate, DEFAULT_THEME } from '../redux/themeSlice';
import {
  cardStyle,
  headerStyle,
  badgeStyle,
  buttonStyle,
  outlineButtonStyle,
} from '../utils/themeStyle';

export default function ThemedCandidateCard({ candidate, onMessage }) {
  const dispatch = useDispatch();
  const { user } = useSelector((s) => s.auth);
  const reduxTheme = useSelector(selectThemeForCandidate(candidate._id));
  const theme = { ...DEFAULT_THEME, ...(candidate.theme || {}), ...reduxTheme };

  const vote = async () => {
    try {
      await api.post(`/votes/${candidate._id}`);
      dispatch(fetchCandidates());
      onMessage && onMessage({ type: 'success', text: 'Vote cast successfully!' });
    } catch (err) {
      onMessage &&
        onMessage({
          type: 'error',
          text: err.response?.data?.message || 'Vote failed',
        });
    }
  };

  return (
    <div style={cardStyle(theme)} className="themed-card">
      <div style={headerStyle(theme)} className="themed-card-header">
        {candidate.photoUrl ? (
          <img src={candidate.photoUrl} alt={candidate.name} className="cand-avatar" />
        ) : (
          <div className="cand-avatar placeholder">{candidate.name?.charAt(0)}</div>
        )}
        <div>
          <h3 style={{ margin: 0 }}>{candidate.name}</h3>
          <span style={badgeStyle(theme)}>
            {candidate.isIndependent ? 'Independent' : candidate.party?.name || 'No Party'}
          </span>
        </div>
      </div>

      <div className="themed-card-body">
        <p className="themed-agenda">
          <strong>Agenda:</strong> {candidate.agenda || 'No agenda provided'}
        </p>
        {candidate.mainPoints?.length > 0 && (
          <ul className="themed-points">
            {candidate.mainPoints.slice(0, 3).map((p, i) => (
              <li key={i}>{p}</li>
            ))}
          </ul>
        )}
        <div className="themed-votes">
          <span>🗳️ {candidate.votes} votes</span>
        </div>
        <div className="themed-actions">
          <Link to={`/candidates/${candidate._id}`} style={outlineButtonStyle(theme)}>
            View Details
          </Link>
          {user && user.role === 'user' && (
            <button style={buttonStyle(theme)} disabled={user.hasVoted} onClick={vote}>
              {user.hasVoted ? 'Already Voted' : 'Vote'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}