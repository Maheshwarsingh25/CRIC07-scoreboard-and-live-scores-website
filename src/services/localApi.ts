const LOCAL_API_URL = typeof window !== 'undefined' && window.location.hostname.includes('vercel.app')
  ? '/api'
  : 'http://localhost:3000/api';

export const createLocalMatch = async (matchData: any) => {
  const response = await fetch(`${LOCAL_API_URL}/matches`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(matchData)
  });
  return response.json();
};

export const fetchLocalMatches = async () => {
  try {
    const response = await fetch(`${LOCAL_API_URL}/matches`);
    const data = await response.json();
    return data.data || [];
  } catch (error) {
    console.error("Failed to fetch local matches", error);
    return [];
  }
};

export const fetchLocalMatchDetails = async (id: string) => {
  try {
    const response = await fetch(`${LOCAL_API_URL}/matches/${id}`);
    const data = await response.json();
    return data.data;
  } catch (error) {
    console.error("Failed to fetch local match details", error);
    return null;
  }
};

export const updateLocalMatchScore = async (id: string, updateData: any) => {
  const response = await fetch(`${LOCAL_API_URL}/matches/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(updateData)
  });
  return response.json();
};

export const deleteLocalMatch = async (id: string) => {
  const response = await fetch(`${LOCAL_API_URL}/matches/${id}`, {
    method: 'DELETE',
  });
  return response.json();
};
