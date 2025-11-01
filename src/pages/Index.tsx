// This page redirects to Landing for better organization
import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Landing from './Landing';

const Index = () => {
  // For now, just render Landing directly
  // In future, could redirect or show different content
  return <Landing />;
};

export default Index;
