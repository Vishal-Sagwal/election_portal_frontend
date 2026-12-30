import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchCandidates } from '../redux/candidateSlice';
import { fetchThemes } from '../redux/themeSlice';
import ThemedCandidateCard from '../components/ThemedCandidateCard';

export default function Candidates() {
  const dispatch = useDispatch();
  const { list, loading } = useSelector((s) => s.candidates);
  const themeLoading = useSelector((s) => s.theme.loading);
  const [message, setMessage] = useState(null);

  useEffect(() => {
    dispatch(fetchCandidates());
    dispatch(fetchThemes());
  }, [dispatch]);

  if (loading || themeLoading) return <p>Loading candidates...</p>;

  return (
    <div>
      <h2>Presidential Candidates</h2>
      {message && <div className={`alert ${message.type}`}>{message.text}</div>}
      <div className="themed-grid">
        {list.map((c) => (
          <ThemedCandidateCard key={c._id} candidate={c} onMessage={setMessage} />
        ))}
      </div>
    </div>
  );
}