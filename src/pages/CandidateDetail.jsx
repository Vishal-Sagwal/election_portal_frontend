import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import api from '../services/api';
import { cardStyle, headerStyle, badgeStyle, buttonStyle } from '../utils/themeStyle';
import { DEFAULT_THEME, selectThemeForCandidate } from '../redux/themeSlice';

export default function CandidateDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useSelector((s) => s.auth);
  const reduxTheme = useSelector(selectThemeForCandidate(id));
  const [data, setData] = useState(null);
  const [commentText, setCommentText] = useState('');
  const [msg, setMsg] = useState('');

  const load = async () => {
    const res = await api.get(`/candidates/${id}`);
    setData(res.data);
  };

  useEffect(() => {
    load();
  }, [id]);

  const submitComment = async (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    try {
      await api.post('/comments', { candidateId: id, text: commentText });
      setCommentText('');
      load();
    } catch (err) {
      setMsg(err.response?.data?.message || 'Failed to post comment');
    }
  };

  const vote = async () => {
    try {
      await api.post(`/votes/${id}`);
      setMsg('Vote cast successfully!');
      load();
    } catch (err) {
      setMsg(err.response?.data?.message || 'Vote failed');
    }
  };

  if (!data) return <p>Loading...</p>;
  const { candidate, comments } = data;
  const theme = { ...DEFAULT_THEME, ...(candidate.theme || {}), ...reduxTheme };

  return (
    <div className="candidate-detail">
      {/* Back button */}
      <button className="btn-back" onClick={() => navigate('/candidates')}>
        ← Back to Candidates
      </button>

      {/* Wider card, two-column body */}
      <div style={cardStyle(theme)} className="detail-card">
        <div style={headerStyle(theme)} className="themed-card-header">
          {candidate.photoUrl ? (
            <img src={candidate.photoUrl} alt={candidate.name} className="cand-avatar detail-avatar" />
          ) : (
            <div className="cand-avatar placeholder detail-avatar">
              {candidate.name?.charAt(0)}
            </div>
          )}
          <div>
            <h2 style={{ margin: 0 }}>{candidate.name}</h2>
            <span style={badgeStyle(theme)}>
              {candidate.isIndependent ? 'Independent' : candidate.party?.name || 'No Party'}
            </span>
          </div>
        </div>

        <div className="detail-body">
          {/* Left column: personal info */}
          <div className="detail-col">
            <h3 className="detail-heading">Personal Info</h3>
            <p><strong>Age:</strong> {candidate.age || '—'}</p>
            <p><strong>Background:</strong> {candidate.background || '—'}</p>

            {candidate.education?.length > 0 && (
              <div>
                <strong>Education:</strong>
                <ul>{candidate.education.map((e, i) => <li key={i}>{e}</li>)}</ul>
              </div>
            )}

            {candidate.experience?.length > 0 && (
              <div>
                <strong>Experience:</strong>
                <ul>{candidate.experience.map((e, i) => <li key={i}>{e}</li>)}</ul>
              </div>
            )}
          </div>

          {/* Right column: agenda + promises */}
          <div className="detail-col">
            <h3 className="detail-heading">Agenda & Promises</h3>
            <p><strong>Agenda:</strong> {candidate.agenda || '—'}</p>

            {candidate.mainPoints?.length > 0 && (
              <div>
                <strong>Main Points:</strong>
                <ul>{candidate.mainPoints.map((e, i) => <li key={i}>{e}</li>)}</ul>
              </div>
            )}

            {candidate.promises?.length > 0 && (
              <div>
                <strong>Promises:</strong>
                <ul>{candidate.promises.map((e, i) => <li key={i}>{e}</li>)}</ul>
              </div>
            )}
          </div>
        </div>

        {/* Footer: votes + vote button */}
        <div className="detail-footer">
          <span className="detail-votes">🗳️ {candidate.votes} votes</span>
          {user && user.role === 'user' && (
            <button style={buttonStyle(theme)} disabled={user.hasVoted} onClick={vote}>
              {user.hasVoted ? 'Already Voted' : 'Vote for this candidate'}
            </button>
          )}
        </div>
      </div>

      {/* Comments */}
      <div className="comments-section">
        <h3>Comments</h3>
        {msg && <div className="alert info">{msg}</div>}
        {user ? (
          <form onSubmit={submitComment} className="comment-form">
            <textarea
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder="Write a comment..."
              rows={3}
            />
            <button type="submit" className="btn">Post Comment</button>
          </form>
        ) : (
          <p>Login to post comments.</p>
        )}
        <ul className="comment-list">
          {comments.map((c) => (
            <li key={c._id} className="comment-item">
              <strong>{c.user?.name || 'User'}:</strong> {c.text}
              <div className="comment-time">
                {new Date(c.createdAt).toLocaleString()}
              </div>
            </li>
          ))}
          {comments.length === 0 && <p>No comments yet.</p>}
        </ul>
      </div>
    </div>
  );
}