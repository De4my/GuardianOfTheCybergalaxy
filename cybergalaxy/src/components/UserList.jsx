// src/components/UserData.jsx
import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'

const UserData = () => {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  // Method 1: Using async/await with useEffect
  useEffect(() => {
    fetchUsers()
  }, [])

  const fetchUsers = async () => {
    try {
      setLoading(true)
      
      const { data, error } = await supabase
        .from('User')
        .select(`
          Username,
          Email,
          Follower,
          Following,
          Post (
            Post_ID,
            Content,
            Username
          )
        `)
      
      if (error) throw error
      setUsers(data || [])
    } catch (error) {
      console.error('Error fetching users:', error)
      setError(error.message)
    } finally {
      setLoading(false)
    }
  }

  // Method 2: Fetch specific columns
  const fetchUsersWithSpecificColumns = async () => {
    try {
      const { data, error } = await supabase
        .from('User')
        .select('Username, Email') // Only fetch specific columns
      
      if (error) throw error
      setUsers(data || [])
    } catch (error) {
      setError(error.message)
    }
  }

  // Method 3: Fetch with filtering
  const fetchUsersWithFilter = async () => {
    try {
      const { data, error } = await supabase
        .from('User')
        .select('*')
        .gt('Follower', 0) // Filter users with followers > 0
        .order('Username', { ascending: true }) // Order by username
      
      if (error) throw error
      setUsers(data || [])
    } catch (error) {
      setError(error.message)
    }
  }

  // Method 4: Fetch single user by ID
  const fetchUserById = async (userId) => {
    try {
      const { data, error } = await supabase
        .from('User')
        .select('*')
        .eq('Username', userId)
        .single() // Use single() when expecting one result
      
      if (error) throw error
      return data
    } catch (error) {
      console.error('Error fetching user:', error)
      return null
    }
  }

   if (loading) return (
    <div style={styles.loadingContainer}>
      <div style={styles.spinner}></div>
      <p>Loading users...</p>
    </div>
  )

  if (error) return (
    <div style={styles.errorContainer}>
      <h3 style={styles.errorHeading}>Error</h3>
      <p>{error}</p>
      <button style={styles.retryButton} onClick={fetchUsers}>
        Retry
      </button>
    </div>
  )

  return (
    <div style={styles.container}>
      {/* ... (keep your header, toolbar, and user count the same) ... */}

      <div style={styles.userGrid}>
        {users.map((user) => (
          <div key={user.Username} style={styles.userCard}>
            <div style={styles.cardHeader}>
              <h3 style={styles.username}>{user.Username}</h3>
              <span style={styles.followerCount}>
                {user.Follower} follower{user.Follower !== 1 ? 's' : ''}
              </span>
            </div>
            <div style={styles.cardBody}>
              <p style={styles.userInfo}><span style={styles.label}>Email:</span> {user.Email}</p>
              <p style={styles.userInfo}><span style={styles.label}>Following:</span> {user.Following}</p>
              
              {/* Simple Posts Display */}
              {user.Post && user.Post.length > 0 && (
                <div style={styles.postsSection}>
                  <h4 style={styles.postsHeading}>Posts:</h4>
                  {user.Post.map(post => (
                    <div key={post.Post_ID} style={styles.postItem}>
                      <p style={styles.postContent}>{post.Content}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}


// Modern styling with a color scheme
const styles = {
  container: {
    width: '900%',
    maxWidth: '1275px',
    margin: '0 auto',
    padding: '2rem',
    fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
    color: '#2d3748',
    backgroundColor: '#f8fafc',
    minHeight: '100vh'
  },
  header: {
    marginBottom: '2rem',
    textAlign: 'center'
  },
  title: {
    fontSize: '2rem',
    fontWeight: '700',
    color: '#1e293b',
    marginBottom: '0.5rem'
  },
  subtitle: {
    fontSize: '1rem',
    color: '#64748b'
  },
  toolbar: {
    display: 'flex',
    gap: '1rem',
    marginBottom: '2rem',
    justifyContent: 'center',
    flexWrap: 'wrap'
  },
  button: {
    padding: '0.75rem 1.5rem',
    backgroundColor: '#4f46e5',
    color: 'white',
    border: 'none',
    borderRadius: '0.5rem',
    cursor: 'pointer',
    fontWeight: '600',
    transition: 'all 0.2s ease',
    boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
    ':hover': {
      backgroundColor: '#4338ca',
      transform: 'translateY(-1px)'
    }
  },
  userCount: {
    textAlign: 'center',
    marginBottom: '1.5rem',
    fontSize: '1.1rem',
    color: '#64748b'
  },
  countBadge: {
    display: 'inline-block',
    backgroundColor: '#4f46e5',
    color: 'white',
    padding: '0.25rem 0.75rem',
    borderRadius: '9999px',
    fontWeight: '600',
    marginRight: '0.5rem'
  },
  userGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
    gap: '1.5rem'
  },
  userCard: {
    backgroundColor: 'white',
    borderRadius: '0.75rem',
    padding: '1.5rem',
    boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1), 0 2px 4px -1px rgba(0,0,0,0.06)',
    transition: 'transform 0.2s ease, box-shadow 0.2s ease',
    ':hover': {
      transform: 'translateY(-4px)',
      boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1), 0 4px 6px -2px rgba(0,0,0,0.05)'
    }
  },
  cardHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '1rem',
    paddingBottom: '0.75rem',
    borderBottom: '1px solid #e2e8f0'
  },
  username: {
    fontSize: '1.25rem',
    fontWeight: '600',
    color: '#1e293b',
    margin: 0
  },
  followerCount: {
    backgroundColor: '#e0e7ff',
    color: '#4f46e5',
    padding: '0.25rem 0.75rem',
    borderRadius: '9999px',
    fontSize: '0.875rem',
    fontWeight: '500'
  },
  cardBody: {
    paddingTop: '0.5rem'
  },
  userInfo: {
    margin: '0.5rem 0',
    fontSize: '0.95rem',
    color: '#475569'
  },
  label: {
    fontWeight: '600',
    color: '#334155',
    marginRight: '0.5rem'
  },
  loadingContainer: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    height: '100vh',
    color: '#4f46e5'
  },
  spinner: {
    border: '4px solid rgba(79, 70, 229, 0.1)',
    borderTop: '4px solid #4f46e5',
    borderRadius: '50%',
    width: '40px',
    height: '40px',
    animation: 'spin 1s linear infinite',
    marginBottom: '1rem'
  },
  errorContainer: {
    maxWidth: '500px',
    margin: '2rem auto',
    padding: '2rem',
    backgroundColor: '#fee2e2',
    color: '#b91c1c',
    borderRadius: '0.5rem',
    textAlign: 'center'
  },
  errorHeading: {
    marginTop: 0,
    color: '#dc2626'
  },
  retryButton: {
    padding: '0.5rem 1rem',
    backgroundColor: '#dc2626',
    color: 'white',
    border: 'none',
    borderRadius: '0.25rem',
    cursor: 'pointer',
    marginTop: '1rem'
  },
  postsSection: {
    marginTop: '1rem',
    paddingTop: '1rem',
    borderTop: '1px solid #e2e8f0'
  },
  postsHeading: {
    fontSize: '1rem',
    fontWeight: '600',
    color: '#1e293b',
    marginBottom: '0.5rem'
  },
  postItem: {
    marginBottom: '0.5rem'
  },
  postContent: {
    fontSize: '0.9rem',
    color: '#475569',
    margin: '0.25rem 0',
    whiteSpace: 'pre-line' // Preserves line breaks in content
  }
}

// Add this to your global CSS for the spinner animation
// @keyframes spin {
//   0% { transform: rotate(0deg); }
//   100% { transform: rotate(360deg); }
// }

export default UserData