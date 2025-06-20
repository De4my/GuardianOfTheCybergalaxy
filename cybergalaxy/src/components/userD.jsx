// src/components/UserData.jsx
import { useNodesData } from '../hooks/useNodesData';

const UserData = () => {
  const { nodes, loading, error } = useNodesData();

  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error}</div>;

  // Use your nodes data here
  console.log(nodes); // This will show your formatted data

  return (
    <div>
      {/* Render your visualization or other components */}
      {nodes.map(node => (
        <div key={node.id}>{node.label}</div>
      ))}
    </div>
  );
};

export default UserData;