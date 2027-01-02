import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { fetchSettings } from '../redux/candidateSlice';

export default function Home() {
  const dispatch = useDispatch();
  const { settings } = useSelector((s) => s.candidates);

  useEffect(() => {
    dispatch(fetchSettings());
  }, [dispatch]);

  return (
    <div className="home">
      <h1>{settings?.electionTitle || 'USA Presidential Election'}</h1>
      <p className="subtitle">
        Welcome to the Election Portal. Explore candidates, read their agendas & promises,
        and cast your vote.
      </p>
      <div className="status-banner">
        Voting status:{' '}
        <strong style={{ color: settings?.votingOpen ? '#16a34a' : '#dc2626' }}>
          {settings?.votingOpen ? 'OPEN' : 'CLOSED'}
        </strong>
      </div>
      <div className="home-actions">
        <Link to="/candidates" className="btn">View Candidates</Link>
        <Link to="/results" className="btn btn-secondary">View Results</Link>
      </div>
    </div>
  );
}