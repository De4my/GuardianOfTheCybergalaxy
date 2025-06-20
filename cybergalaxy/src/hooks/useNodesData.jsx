// src/hooks/useNodesData.js
import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

export const useNodesData = () => {
  const [nodes, setNodes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchNodes = async () => {
      try {
        setLoading(true);
        const { data, error } = await supabase
          .from('User')
          .select(`
            Username,
            Email,
            Follower,
            Following,
            Country,
            Team,
            Post (
              Post_ID,
              Content
            )
          `);

        if (error) throw error;

        // Transform the data to match your nodes structure
        const formattedNodes = data.map((user, index) => ({
          id: index + 1,
          label: user.Username,
          title: `Country: ${user.Country}<br>Team: ${user.Team}`,
          value: user.Follower,
          group: user.Following,
          x: Math.random() * 1000, // You might want to calculate these
          y: Math.random() * 1000  // or leave them as random for now
        }));

        setNodes(formattedNodes);
      } catch (err) {
        setError(err.message);
        console.error('Error fetching nodes:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchNodes();
  }, []);

  return { nodes, loading, error };
};