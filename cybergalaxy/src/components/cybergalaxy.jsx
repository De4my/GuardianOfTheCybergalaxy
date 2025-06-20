import React, { useState, useEffect, useCallback, useRef } from 'react';
import Graph from 'react-vis-graph-wrapper';
import { supabase } from '../lib/supabase';
import '../Star.css';

// Array of vibrant colors for user nodes
const USER_COLORS = [
  '#3B82F6', // blue-500
  '#EF4444', // red-500
  '#10B981', // emerald-500
  '#F59E0B', // amber-500
  '#8B5CF6', // violet-500
  '#EC4899', // pink-500
  '#14B8A6', // teal-500
  '#F97316', // orange-500
  '#6366F1', // indigo-500
  '#06B6D4', // cyan-500
  '#A855F7', // purple-500
  '#F43F5E', // rose-500
];

// Stars component
const Stars = ({ count = 350 }) => {
    const [stars, setStars] = useState([]);

    useEffect(() => {
        const generatedStars = Array.from({ length: count }).map((_, i) => ({
            id: i,
            top: `${Math.random() * 100}%`,
            left: `${Math.random() * 100}%`,
            size: Math.random() * 2 + 1,
            animationDuration: `${Math.random() * 80 + 40}s`,
            animationDelay: `-${Math.random() * 120}s`,
        }));
        setStars(generatedStars);
    }, [count]);

    return (
        <div className="stars-container">
            {stars.map((star) => (
                <div
                    key={star.id}
                    className="star"
                    style={{
                        top: star.top,
                        left: star.left,
                        width: `${star.size}px`,
                        height: `${star.size}px`,
                        animationDuration: star.animationDuration,
                        animationDelay: star.animationDelay,
                    }}
                />
            ))}
        </div>
    );
};

export default function WorldCup() {
    const [graphData, setGraphData] = useState({ nodes: [], edges: [] });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [connectionStatus, setConnectionStatus] = useState('Connecting...');
    const [blackholes, setBlackholes] = useState([]);
    const [nodesToRemove, setNodesToRemove] = useState([]);
    const [showBlackholeWarning, setShowBlackholeWarning] = useState(false);
    const [showDarkZone, setShowDarkZone] = useState(false);
    const subscriptionsRef = useRef([]);
    const networkRef = useRef(null);

    // Helper functions to adjust colors
    const lightenColor = (color, percent) => {
        const num = parseInt(color.replace('#', ''), 16);
        const amt = Math.round(2.55 * percent);
        const R = (num >> 16) + amt;
        const G = (num >> 8 & 0x00FF) + amt;
        const B = (num & 0x0000FF) + amt;
        return `#${(
            0x1000000 +
            (R < 255 ? (R < 1 ? 0 : R) : 255) * 0x10000 +
            (G < 255 ? (G < 1 ? 0 : G) : 255) * 0x100 +
            (B < 255 ? (B < 1 ? 0 : B) : 255)
        ).toString(16).slice(1)}`;
    };

    const darkenColor = (color, percent) => {
        const num = parseInt(color.replace('#', ''), 16);
        const amt = Math.round(2.55 * percent);
        const R = (num >> 16) - amt;
        const G = (num >> 8 & 0x00FF) - amt;
        const B = (num & 0x0000FF) - amt;
        return `#${(
            0x1000000 +
            (R > 0 ? (R < 255 ? R : 255) : 0) * 0x10000 +
            (G > 0 ? (G < 255 ? G : 255) : 0) * 0x100 +
            (B > 0 ? (B < 255 ? B : 255) : 0)
        ).toString(16).slice(1)}`;
    };

    // Function to count cyberbullying comments per user
    const getCyberbullyingCount = (userId, posts) => {
        return posts.filter(post => 
            post.user_id === userId && 
            post.category === 'Cyberbullying'
        ).length;
    };

    // Function to create X symbols based on count
    const createXSymbols = (count) => {
        if (count === 0) return '';
        const maxVisible = 5;
        const displayCount = Math.min(count, maxVisible);
        const symbols = '❌'.repeat(displayCount);
        return count > maxVisible ? `${symbols}+${count - maxVisible}` : symbols;
    };

    // Helper function to update user nodes with cyberbullying count
    const updateUserNodeWithCyberbullyingCount = (userId, allPosts, currentNodes) => {
        const userNodeIndex = currentNodes.findIndex(n => n.id === `user_${userId}`);
        if (userNodeIndex === -1) return currentNodes;

        const userNode = currentNodes[userNodeIndex];
        
        if (userNode.userData?.status === 'bad') {
            return currentNodes;
        }

        const cyberbullyingCount = getCyberbullyingCount(userId, allPosts);
        const xSymbols = createXSymbols(cyberbullyingCount);
        const nodeSize = 35 + (cyberbullyingCount * 2);

        const originalColorIndex = userNode.userData?.originalColorIndex || 0;
        const baseColor = USER_COLORS[originalColorIndex];
        const borderColor = darkenColor(baseColor, 20);
        const highlightColor = lightenColor(baseColor, 20);

        const updatedNode = {
            ...userNode,
            label: `${userNode.userData.username}${xSymbols ? '\n' + xSymbols : ''}`,
            title: `User: ${userNode.userData.username}${cyberbullyingCount > 0 ? `\n⚠️ Cyberbullying Comments: ${cyberbullyingCount}` : '\n✅ Clean Record'}`,
            size: nodeSize,
            color: {
                background: cyberbullyingCount > 0 ? 
                    (cyberbullyingCount >= 3 ? '#DC2626' : '#F59E0B') : 
                    baseColor,
                border: cyberbullyingCount > 0 ? 
                    (cyberbullyingCount >= 3 ? '#991B1B' : '#D97706') : 
                    borderColor,
                highlight: {
                    background: cyberbullyingCount > 0 ? 
                        (cyberbullyingCount >= 3 ? '#EF4444' : '#FBBF24') : 
                        highlightColor,
                    border: cyberbullyingCount > 0 ? 
                        (cyberbullyingCount >= 3 ? '#B91C1C' : '#F59E0B') : 
                        darkenColor(baseColor, 10)
                }
            },
            shadow: {
                ...userNode.shadow,
                color: cyberbullyingCount > 0 ? 
                    (cyberbullyingCount >= 3 ? '#DC2626' : '#F59E0B') : 
                    baseColor,
                size: 20 + (cyberbullyingCount * 2)
            },
            borderWidth: cyberbullyingCount > 0 ? 4 : 3,
            userData: { ...userNode.userData, cyberbullyingCount }
        };

        const newNodes = [...currentNodes];
        newNodes[userNodeIndex] = updatedNode;
        return newNodes;
    };

    const getColorForCategory = (category) => {
        switch(category) {
            case 'positive':
                return {
                    background: '#10B981',
                    border: '#059669',
                    highlight: { background: '#34D399', border: '#047857' }
                };
            case 'negative':
                return {
                    background: '#EF4444',
                    border: '#DC2626',
                    highlight: { background: '#F87171', border: '#B91C1C' }
                };
            case 'Cyberbullying':
                return {
                    background: '#8B5CF6',
                    border: '#7C3AED',
                    highlight: { background: '#A78BFA', border: '#6D28D9' }
                };
            default:
                return {
                    background: '#64748B',
                    border: '#475569',
                    highlight: { background: '#94A3B8', border: '#334155' }
                };
        }
    };

    // Blackhole effect for users with 5+ violations
    useEffect(() => {
        const checkForBlackholes = () => {
            const violators = graphData.nodes.filter(node => 
                node.group === 'users' && 
                node.userData?.cyberbullyingCount >= 5 &&
                node.userData?.status !== 'bad'
            );

            if (violators.length > 0) {
                setShowBlackholeWarning(true);
                setTimeout(() => setShowBlackholeWarning(false), 5000);

                const positions = networkRef.current?.getPositions(violators.map(v => v.id));
                
                const newBlackholes = violators.map(violator => ({
                    id: `blackhole_${violator.id}_${Date.now()}`,
                    userId: violator.id.replace('user_', ''),
                    x: positions?.[violator.id]?.x || Math.random() * 800,
                    y: positions?.[violator.id]?.y || Math.random() * 600,
                    createdAt: Date.now()
                }));

                setBlackholes(prev => [...prev, ...newBlackholes]);
                setNodesToRemove(prev => [...prev, ...violators.map(v => v.id)]);
                
                // Delete user relations and update status
                violators.forEach(async violator => {
                    const userId = violator.id.replace('user_', '');
                    
                    try {
                        // First delete all relations for this user
                        const { error: relationError } = await supabase
                            .from('user_relation')
                            .delete()
                            .or(`user_id_1.eq.${userId},user_id_2.eq.${userId}`);
                        
                        if (relationError) {
                            console.error('Error deleting user relations:', relationError);
                        }
                        
                        // Then update user status to 'bad'
                        const { error: userError } = await supabase
                            .from('user')
                            .update({ status: 'bad' })
                            .eq('user_id', userId);
                        
                        if (userError) {
                            console.error('Error updating user status:', userError);
                        }
                    } catch (err) {
                        console.error('Error in blackhole cleanup:', err);
                    }
                });
            }
        };

        checkForBlackholes();
    }, [graphData.nodes]);

    // Clean up after animations
    useEffect(() => {
        if (nodesToRemove.length > 0) {
            const timer = setTimeout(() => {
                setGraphData(prev => ({
                    nodes: prev.nodes.filter(node => !nodesToRemove.includes(node.id)),
                    edges: prev.edges.filter(edge => 
                        !nodesToRemove.includes(edge.from) && 
                        !nodesToRemove.includes(edge.to)
                    )
                }));
                setNodesToRemove([]);
                setBlackholes(prev => prev.filter(bh => 
                    !nodesToRemove.includes(`user_${bh.userId}`) &&
                    Date.now() - bh.createdAt < 10000
                ));
            }, 9000);

            return () => clearTimeout(timer);
        }
    }, [nodesToRemove]);

    const fetchData = useCallback(async () => {
        try {
            console.log('📡 Fetching data from database...');
            setConnectionStatus('Fetching data...');

            // Only select users with status 'good'
            const [usersResponse, postsResponse] = await Promise.all([
                supabase.from('user').select('*').eq('status', 'good'),
                supabase.from('post').select('*')
            ]);

            if (usersResponse.error) throw usersResponse.error;
            if (postsResponse.error) throw postsResponse.error;

            const users = usersResponse.data || [];
            const posts = postsResponse.data || [];

            console.log(`📊 Loaded ${users.length} users and ${posts.length} posts`);

            // Create user nodes
            const userNodes = users.map((user, index) => {
                const colorIndex = index % USER_COLORS.length;
                const baseColor = USER_COLORS[colorIndex];
                const borderColor = darkenColor(baseColor, 20);
                const highlightColor = lightenColor(baseColor, 20);
                
                const cyberbullyingCount = getCyberbullyingCount(user.user_id, posts);
                const xSymbols = createXSymbols(cyberbullyingCount);
                const nodeSize = 35 + (cyberbullyingCount * 2);
                
                return {
                    id: `user_${user.user_id}`,
                    label: `${user.username}${xSymbols ? '\n' + xSymbols : ''}`,
                    title: `User: ${user.username}${cyberbullyingCount > 0 ? `\n⚠️ Cyberbullying Comments: ${cyberbullyingCount}` : '\n✅ Clean Record'}`,
                    group: 'users',
                    shape: 'circle',
                    size: nodeSize,
                    color: {
                        background: cyberbullyingCount > 0 ? 
                            (cyberbullyingCount >= 3 ? '#DC2626' : '#F59E0B') : 
                            baseColor,
                        border: cyberbullyingCount > 0 ? 
                            (cyberbullyingCount >= 3 ? '#991B1B' : '#D97706') : 
                            borderColor,
                        highlight: {
                            background: cyberbullyingCount > 0 ? 
                                (cyberbullyingCount >= 3 ? '#EF4444' : '#FBBF24') : 
                                highlightColor,
                            border: cyberbullyingCount > 0 ? 
                                (cyberbullyingCount >= 3 ? '#B91C1C' : '#F59E0B') : 
                                darkenColor(baseColor, 10)
                        }
                    },
                    font: {
                        size: 12,
                        color: '#FFFFFF',
                        face: 'Inter, system-ui, sans-serif',
                        strokeWidth: 2,
                        strokeColor: '#1E293B',
                        multi: true,
                        align: 'center'
                    },
                    shadow: {
                        enabled: true,
                        color: cyberbullyingCount > 0 ? 
                            (cyberbullyingCount >= 3 ? '#DC2626' : '#F59E0B') : 
                            baseColor,
                        size: 20 + (cyberbullyingCount * 2),
                        x: 0,
                        y: 0
                    },
                    borderWidth: cyberbullyingCount > 0 ? 4 : 3,
                    userData: { ...user, cyberbullyingCount, originalColorIndex: colorIndex }
                };
            });

            // Create post nodes
            const postNodes = posts.map((post) => {
                const color = getColorForCategory(post.category);
                
                return {
                    id: `post_${post.post_id}`,
                    label: post.content?.substring(0, 10) + '...' || 'Post',
                    title: `Post: ${post.content || 'Untitled'}\nCategory: ${post.category || 'neutral'}`,
                    group: 'posts',
                    shape: 'dot',
                    size: 12,
                    color: color,
                    font: {
                        size: 9,
                        color: '#FFFFFF',
                        face: 'Inter, system-ui, sans-serif'
                    },
                    shadow: {
                        enabled: true,
                        color: color.background,
                        size: 8,
                        x: 0,
                        y: 0
                    },
                    borderWidth: 1,
                    postData: post
                };
            });

            const allNodes = [...userNodes, ...postNodes];
            const edges = [];

            // Create edges
            posts.forEach((post, index) => {
                if (post.user_id) {
                    edges.push({
                        id: `edge_user_post_${index}`,
                        from: `user_${post.user_id}`,
                        to: `post_${post.post_id}`,
                        color: {
                            color: 'rgba(148, 163, 184, 0.4)',
                            highlight: 'rgba(59, 130, 246, 0.8)'
                        },
                        width: 2,
                        smooth: { enabled: true, type: 'dynamic', roundness: 0.5 },
                        title: 'Author relationship',
                        arrows: { to: { enabled: false } }
                    });
                }
            });

            // Comment edges
            posts.forEach((post, index) => {
                if (post.comment_on) {
                    edges.push({
                        id: `edge_comment_${index}`,
                        from: `post_${post.post_id}`,
                        to: `post_${post.comment_on}`,
                        color: {
                            color: post.category === 'Cyberbullying' ? 'rgba(239, 68, 68, 0.6)' : 'rgba(203, 213, 225, 0.4)',
                            highlight: '#FFFFFF'
                        },
                        width: post.category === 'Cyberbullying' ? 3 : 1.5,
                        smooth: { enabled: true, type: 'dynamic', roundness: 0.3 },
                        dashes: post.category === 'Cyberbullying' ? false : [5, 5],
                        title: `Comment: ${post.category || 'neutral'}`,
                        arrows: { to: { enabled: false } }
                    });
                }
            });

            setGraphData({ nodes: allNodes, edges });
            setError(null);
            setConnectionStatus('Connected - Real-time active');
            setShowDarkZone(false); // Ensure we exit dark zone when refreshing
        } catch (error) {
            console.error('❌ Error fetching data:', error);
            setError(error.message);
            setConnectionStatus('Connection Error');
        } finally {
            setLoading(false);
        }
    }, []);

    const toggleDarkZone = async () => {
        setShowDarkZone(!showDarkZone);
        if (!showDarkZone) {
            setConnectionStatus('Fetching banned users...');
            try {
                const { data: bannedUsers, error } = await supabase
                    .from('user')
                    .select('*')
                    .eq('status', 'bad');
                
                if (error) throw error;
                
                // Create nodes for banned users only
                const bannedUserNodes = bannedUsers.map((user, index) => ({
                    id: `user_${user.user_id}`,
                    label: user.username,
                    title: `Banned User: ${user.username}`,
                    group: 'users',
                    shape: 'circle',
                    size: 35,
                    color: {
                        background: '#FF2C2C',
                        border: '#FF7081',
                        highlight: {
                            background: '#1E293B',
                            border: '#8B5CF6'
                        }
                    },
                    font: {
                        size: 12,
                        color: '#FFFFFF',
                        face: 'Inter, system-ui, sans-serif',
                        strokeWidth: 2,
                        strokeColor: '#1E293B',
                        multi: true,
                        align: 'center'
                    },
                    shadow: {
                        enabled: true,
                        color: '#8B5CF6',
                        size: 20,
                        x: 0,
                        y: 0
                    },
                    borderWidth: 3,
                    userData: { ...user }
                }));

                setGraphData({
                    nodes: bannedUserNodes,
                    edges: [] // No edges in dark zone
                });
                
                setConnectionStatus('Dark Zone Active');
            } catch (error) {
                console.error('Error fetching banned users:', error);
                setConnectionStatus('Error fetching banned users');
            }
        } else {
            // Return to normal view
            fetchData();
        }
    };

    const setupRealtimeSubscriptions = useCallback(() => {
        console.log('🔄 Setting up real-time subscriptions...');
        
        subscriptionsRef.current.forEach(subscription => {
            supabase.removeChannel(subscription);
        });
        subscriptionsRef.current = [];

        // Posts subscription
        const postsChannel = supabase
            .channel('posts-realtime')
            .on(
                'postgres_changes',
                {
                    event: '*',
                    schema: 'public',
                    table: 'post'
                },
                (payload) => {
                    console.log('📝 Post change detected:', payload.eventType, payload);
                    setConnectionStatus(`Post ${payload.eventType} - Updating graph...`);
                    
                    setTimeout(() => {
                        setConnectionStatus('Connected - Real-time active');
                    }, 2000);

                    setGraphData(prevData => {
                        let newNodes = [...prevData.nodes];
                        let newEdges = [...prevData.edges];
                        let affectedUserId = null;
                        
                        switch(payload.eventType) {
                            case 'INSERT':
                                const newPost = payload.new;
                                console.log('➕ Adding new post:', newPost.post_id);
                                
                                if (newNodes.find(n => n.id === `post_${newPost.post_id}`)) {
                                    console.log('⚠️ Post already exists, skipping');
                                    return prevData;
                                }
                                
                                const color = getColorForCategory(newPost.category);
                                const postNode = {
                                    id: `post_${newPost.post_id}`,
                                    label: newPost.content?.substring(0, 10) + '...' || 'Post',
                                    title: `Post: ${newPost.content || 'Untitled'}\nCategory: ${newPost.category || 'neutral'}`,
                                    group: 'posts',
                                    shape: 'dot',
                                    size: 12,
                                    color: color,
                                    font: {
                                        size: 9,
                                        color: '#FFFFFF',
                                        face: 'Inter, system-ui, sans-serif'
                                    },
                                    shadow: {
                                        enabled: true,
                                        color: color.background,
                                        size: 8,
                                        x: 0,
                                        y: 0
                                    },
                                    borderWidth: 1,
                                    postData: newPost
                                };
                                newNodes.push(postNode);
                                
                                if (newPost.user_id) {
                                    newEdges.push({
                                        id: `edge_user_post_${newPost.post_id}`,
                                        from: `user_${newPost.user_id}`,
                                        to: `post_${newPost.post_id}`,
                                        color: {
                                            color: 'rgba(148, 163, 184, 0.4)',
                                            highlight: 'rgba(59, 130, 246, 0.8)'
                                        },
                                        width: 2,
                                        smooth: { enabled: true, type: 'dynamic', roundness: 0.5 },
                                        title: 'Author relationship',
                                        arrows: { to: { enabled: false } }
                                    });
                                }
                                
                                if (newPost.comment_on) {
                                    newEdges.push({
                                        id: `edge_comment_${newPost.post_id}`,
                                        from: `post_${newPost.post_id}`,
                                        to: `post_${newPost.comment_on}`,
                                        color: {
                                            color: newPost.category === 'Cyberbullying' 
                                                ? 'rgba(239, 68, 68, 0.6)' 
                                                : 'rgba(203, 213, 225, 0.4)',
                                            highlight: '#FFFFFF'
                                        },
                                        width: newPost.category === 'Cyberbullying' ? 3 : 1.5,
                                        smooth: { enabled: true, type: 'dynamic', roundness: 0.3 },
                                        dashes: newPost.category === 'Cyberbullying' ? false : [5, 5],
                                        title: `Comment: ${newPost.category || 'neutral'}`,
                                        arrows: { to: { enabled: false } }
                                    });
                                }
                                
                                affectedUserId = newPost.user_id;
                                break;
                                
                            case 'UPDATE':
                                const updatedPost = payload.new;
                                console.log('✏️ Updating post:', updatedPost.post_id);
                                
                                const nodeIndex = newNodes.findIndex(n => n.id === `post_${updatedPost.post_id}`);
                                if (nodeIndex !== -1) {
                                    const updatedColor = getColorForCategory(updatedPost.category);
                                    newNodes[nodeIndex] = {
                                        ...newNodes[nodeIndex],
                                        label: updatedPost.content?.substring(0, 10) + '...' || 'Post',
                                        title: `Post: ${updatedPost.content || 'Untitled'}\nCategory: ${updatedPost.category || 'neutral'}`,
                                        color: updatedColor,
                                        postData: updatedPost
                                    };
                                    
                                    const commentEdgeIndex = newEdges.findIndex(e => e.from === `post_${updatedPost.post_id}` && e.to === `post_${updatedPost.comment_on}`);
                                    if (commentEdgeIndex !== -1) {
                                        newEdges[commentEdgeIndex].color.color = updatedPost.category === 'Cyberbullying' 
                                            ? 'rgba(239, 68, 68, 0.6)' 
                                            : 'rgba(203, 213, 225, 0.4)';
                                        newEdges[commentEdgeIndex].width = updatedPost.category === 'Cyberbullying' ? 3 : 1.5;
                                        newEdges[commentEdgeIndex].dashes = updatedPost.category === 'Cyberbullying' ? false : [5, 5];
                                    }
                                }
                                
                                affectedUserId = updatedPost.user_id;
                                
                                if (payload.old.user_id !== payload.new.user_id) {
                                    const allPosts = newNodes
                                        .filter(n => n.group === 'posts')
                                        .map(n => n.postData);
                                    
                                    newNodes = updateUserNodeWithCyberbullyingCount(payload.old.user_id, allPosts, newNodes);
                                    newNodes = updateUserNodeWithCyberbullyingCount(payload.new.user_id, allPosts, newNodes);
                                    affectedUserId = null;
                                }
                                break;
                                
                            case 'DELETE':
                                const deletedPostId = payload.old.post_id;
                                console.log('🗑️ Deleting post:', deletedPostId);
                                
                                affectedUserId = payload.old.user_id;
                                
                                return {
                                    nodes: prevData.nodes.filter(n => n.id !== `post_${deletedPostId}`),
                                    edges: prevData.edges.filter(e => 
                                        e.from !== `post_${deletedPostId}` && 
                                        e.to !== `post_${deletedPostId}`
                                    )
                                };
                        }
                        
                        if (affectedUserId && payload.eventType !== 'DELETE') {
                            const allPosts = newNodes
                                .filter(n => n.group === 'posts')
                                .map(n => n.postData);
                            
                            newNodes = updateUserNodeWithCyberbullyingCount(affectedUserId, allPosts, newNodes);
                        }
                        
                        return { nodes: newNodes, edges: newEdges };
                    });
                }
            )
            .subscribe((status) => {
                console.log('📡 Posts subscription status:', status);
                if (status === 'SUBSCRIBED') {
                    console.log('✅ Posts real-time subscription active');
                } else if (status === 'CHANNEL_ERROR') {
                    console.error('❌ Posts subscription error');
                    setConnectionStatus('Subscription Error - Retrying...');
                    setTimeout(setupRealtimeSubscriptions, 5000);
                }
            });

        // Users subscription - only listen to 'good' users
        const usersChannel = supabase
            .channel('users-realtime')
            .on(
                'postgres_changes',
                {
                    event: '*',
                    schema: 'public',
                    table: 'user',
                    filter: 'status=eq.good'
                },
                (payload) => {
                    console.log('👤 User change detected:', payload.eventType, payload);
                    setConnectionStatus(`User ${payload.eventType} - Updating graph...`);
                    
                    setTimeout(() => {
                        setConnectionStatus('Connected - Real-time active');
                    }, 2000);

                    setGraphData(prevData => {
                        const newNodes = [...prevData.nodes];
                        
                        switch(payload.eventType) {
                            case 'INSERT':
                                const newUser = payload.new;
                                if (newUser.status !== 'good') return prevData;
                                console.log('➕ Adding new user:', newUser.user_id);
                                
                                if (newNodes.find(n => n.id === `user_${newUser.user_id}`)) {
                                    console.log('⚠️ User already exists, skipping');
                                    return prevData;
                                }
                                
                                const colorIndex = newNodes.filter(n => n.group === 'users').length % USER_COLORS.length;
                                const baseColor = USER_COLORS[colorIndex];
                                
                                const allPosts = newNodes
                                    .filter(n => n.group === 'posts')
                                    .map(n => n.postData);
                                
                                const cyberbullyingCount = getCyberbullyingCount(newUser.user_id, allPosts);
                                const xSymbols = createXSymbols(cyberbullyingCount);
                                const nodeSize = 35 + (cyberbullyingCount * 2);
                                
                                newNodes.push({
                                    id: `user_${newUser.user_id}`,
                                    label: `${newUser.username}${xSymbols ? '\n' + xSymbols : ''}`,
                                    title: `User: ${newUser.username}${cyberbullyingCount > 0 ? `\n⚠️ Cyberbullying Comments: ${cyberbullyingCount}` : '\n✅ Clean Record'}`,
                                    group: 'users',
                                    shape: 'circle',
                                    size: nodeSize,
                                    color: {
                                        background: cyberbullyingCount > 0 ? 
                                            (cyberbullyingCount >= 3 ? '#DC2626' : '#F59E0B') : 
                                            baseColor,
                                        border: cyberbullyingCount > 0 ? 
                                            (cyberbullyingCount >= 3 ? '#991B1B' : '#D97706') : 
                                            darkenColor(baseColor, 20),
                                        highlight: {
                                            background: cyberbullyingCount > 0 ? 
                                                (cyberbullyingCount >= 3 ? '#EF4444' : '#FBBF24') : 
                                                lightenColor(baseColor, 20),
                                            border: cyberbullyingCount > 0 ? 
                                                (cyberbullyingCount >= 3 ? '#B91C1C' : '#F59E0B') : 
                                                darkenColor(baseColor, 10)
                                        }
                                    },
                                    font: {
                                        size: 12,
                                        color: '#FFFFFF',
                                        face: 'Inter, system-ui, sans-serif',
                                        strokeWidth: 2,
                                        strokeColor: '#1E293B',
                                        multi: true,
                                        align: 'center'
                                    },
                                    shadow: {
                                        enabled: true,
                                        color: cyberbullyingCount > 0 ? 
                                            (cyberbullyingCount >= 3 ? '#DC2626' : '#F59E0B') : 
                                            baseColor,
                                        size: 20 + (cyberbullyingCount * 2),
                                        x: 0,
                                        y: 0
                                    },
                                    borderWidth: cyberbullyingCount > 0 ? 4 : 3,
                                    userData: { ...newUser, cyberbullyingCount, originalColorIndex: colorIndex }
                                });
                                break;
                                
                            case 'UPDATE':
                                const updatedUser = payload.new;
                                console.log('✏️ Updating user:', updatedUser.user_id);
                                
                                // If status changed from good to something else, remove the user
                                if (updatedUser.status !== 'good') {
                                    return {
                                        nodes: prevData.nodes.filter(n => n.id !== `user_${updatedUser.user_id}`),
                                        edges: prevData.edges.filter(e => 
                                            e.from !== `user_${updatedUser.user_id}` && 
                                            e.to !== `user_${updatedUser.user_id}`
                                        )
                                    };
                                }
                                
                                const userNodeIndex = newNodes.findIndex(n => n.id === `user_${updatedUser.user_id}`);
                                if (userNodeIndex !== -1) {
                                    const existingNode = newNodes[userNodeIndex];
                                    const allPosts = newNodes
                                        .filter(n => n.group === 'posts')
                                        .map(n => n.postData);
                                    
                                    const cyberbullyingCount = getCyberbullyingCount(updatedUser.user_id, allPosts);
                                    const xSymbols = createXSymbols(cyberbullyingCount);
                                    
                                    newNodes[userNodeIndex] = {
                                        ...existingNode,
                                        label: `${updatedUser.username}${xSymbols ? '\n' + xSymbols : ''}`,
                                        title: `User: ${updatedUser.username}${cyberbullyingCount > 0 ? `\n⚠️ Cyberbullying Comments: ${cyberbullyingCount}` : '\n✅ Clean Record'}`,
                                        userData: { ...existingNode.userData, ...updatedUser, cyberbullyingCount }
                                    };
                                }
                                break;
                                
                            case 'DELETE':
                                const deletedUserId = payload.old.user_id;
                                console.log('🗑️ Deleting user:', deletedUserId);
                                
                                const postsToRemove = prevData.nodes
                                    .filter(n => n.group === 'posts' && n.postData?.user_id === deletedUserId)
                                    .map(n => n.id);
                                    
                                return {
                                    nodes: prevData.nodes.filter(n => 
                                        n.id !== `user_${deletedUserId}` && 
                                        !postsToRemove.includes(n.id)
                                    ),
                                    edges: prevData.edges.filter(e => 
                                        e.from !== `user_${deletedUserId}` && 
                                        !postsToRemove.includes(e.to)
                                    )
                                };
                        }
                        
                        return { nodes: newNodes, edges: prevData.edges };
                    });
                }
            )
            .subscribe((status) => {
                console.log('📡 Users subscription status:', status);
                if (status === 'SUBSCRIBED') {
                    console.log('✅ Users real-time subscription active');
                } else if (status === 'CHANNEL_ERROR') {
                    console.error('❌ Users subscription error');
                    setConnectionStatus('Subscription Error - Retrying...');
                    setTimeout(setupRealtimeSubscriptions, 5000);
                }
            });

        subscriptionsRef.current = [postsChannel, usersChannel];
    }, []);

    useEffect(() => {
        fetchData();
        setupRealtimeSubscriptions();

        return () => {
            subscriptionsRef.current.forEach(subscription => {
                supabase.removeChannel(subscription);
            });
        };
    }, [fetchData, setupRealtimeSubscriptions]);

    const handleManualRefresh = () => {
        console.log('🔄 Manual refresh triggered');
        fetchData();
    };

    const options = {
        nodes: {
            borderWidth: 3,
            scaling: {
                min: 10,
                max: 50,
                label: {
                    min: 8,
                    max: 25,
                    drawThreshold: 6,
                    maxVisible: 30
                }
            },
            shadow: {
                enabled: true,
                size: 15
            }
        },
        edges: {
            smooth: {
                type: "dynamic",
                roundness: 0.5
            },
            shadow: {
                enabled: true,
                color: 'rgba(0, 0, 0, 0.2)',
                size: 8
            },
            arrows: {
                to: { enabled: false },
                from: { enabled: false }
            }
        },
        physics: {
            enabled: blackholes.length === 0,
            stabilization: {
                enabled: blackholes.length === 0,
                iterations: 150,
                updateInterval: 20
            },
            barnesHut: {
                gravitationalConstant: -4000,
                centralGravity: 0.3,
                springLength: 150,
                springConstant: 0.04,
                damping: 0.1,
                avoidOverlap: 0.3
            },
            maxVelocity: 40,
            minVelocity: 0.1,
            solver: 'barnesHut',
            timestep: 0.35,
            adaptiveTimestep: true
        },
        interaction: {
            navigationButtons: true,
            tooltipDelay: 150,
            hover: true,
            hoverConnectedEdges: true,
            dragNodes: blackholes.length === 0,
            dragView: true,
            zoomView: true
        },
        height: "800px",
        width: "100%"
    };

    const events = {
        select: function (event) {
            const { nodes } = event;
            const selectedNode = graphData.nodes.find(node => node.id === nodes[0]);
            if (selectedNode) {
                if (selectedNode.group === 'users') {
                    console.log("Selected user:", selectedNode.userData);
                    if (selectedNode.userData.cyberbullyingCount > 0) {
                        console.log(`⚠️ This user has ${selectedNode.userData.cyberbullyingCount} cyberbullying comments`);
                    }
                } else if (selectedNode.group === 'posts') {
                    console.log("Selected post:", selectedNode.postData);
                }
            }
        },
        hoverNode: function (event) {
            const hoveredNode = graphData.nodes.find(node => node.id === event.node);
            if (hoveredNode) {
                console.log(`Hovered ${hoveredNode.group}:`, hoveredNode.label);
            }
        },
        doubleClick: function (event) {
            const { nodes } = event;
            const node = graphData.nodes.find(n => n.id === nodes[0]);
            if (node && node.group === 'posts') {
                alert(`Post details: ${node.postData.content}`);
            } else if (node && node.group === 'users') {
                const cyberbullyingInfo = node.userData.cyberbullyingCount > 0 
                    ? `\n\n⚠️ Cyberbullying Comments: ${node.userData.cyberbullyingCount}`
                    : '\n\n✅ Clean Record - No cyberbullying comments';
                alert(`User: ${node.userData.username}${cyberbullyingInfo}`);
            }
        },
        stabilizationIterationsDone: function() {
            networkRef.current?.fit({ animation: { duration: 1000, easingFunction: 'easeInOutQuad' } });
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-black">
                <div className="flex items-center justify-center min-h-screen">
                    <div className="text-center">
                        <div className="inline-block animate-spin rounded-full h-16 w-16 border-t-4 border-blue-500 border-solid mb-6"></div>
                        <h2 className="text-2xl font-semibold text-white mb-2">Loading Network</h2>
                        <p className="text-slate-400">Fetching users and posts...</p>
                    </div>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen bg-black">
                <div className="flex items-center justify-center min-h-screen">
                    <div className="bg-red-900/20 border border-red-500 rounded-xl p-8 text-center max-w-md">
                        <div className="text-red-400 text-5xl mb-4">⚠️</div>
                        <h2 className="text-xl font-semibold text-red-300 mb-4">Connection Error</h2>
                        <p className="text-red-200 mb-6">{error}</p>
                        <button
                            onClick={handleManualRefresh}
                            className="bg-red-600 hover:bg-red-700 text-white font-medium py-3 px-6 rounded-lg transition-colors duration-200"
                        >
                            Try Again
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-black relative overflow-hidden">
            <Stars />
            <div className="relative z-10">
                {/* Blackhole overlays */}
                {blackholes.map(blackhole => (
                    <div
                        key={blackhole.id}
                        className="blackhole"
                        style={{
                            left: `${blackhole.x}px`,
                            top: `${blackhole.y}px`,
                            position: 'center',
                            width: '150px',
                            height: '150px',
                            transform: 'translate(-50%, -50%)',
                            pointerEvents: 'none',
                        }}
                    />
                ))}

                <div className="px-6 pt-8">
                    <div className="max-w-7xl mx-auto">
                        <div className="text-center mb-8">
                            <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-400 via-purple-400 to-emerald-400 bg-clip-text text-transparent mb-4">
                                Guardian of the CyberGalaxy
                            </h1>
                            <p className="text-slate-400 text-lg">
                                Real-time cyberbullying detection and network visualization
                            </p>
                        </div>

                        <div className="flex flex-wrap items-center justify-center gap-4 mb-8">
                            <div className={`px-4 py-2 rounded-full text-sm font-medium flex items-center gap-2 ${
                                connectionStatus.includes('Connected')
                                    ? 'bg-green-900/30 text-green-300 border border-green-500/30'
                                    : connectionStatus.includes('Error')
                                    ? 'bg-red-900/30 text-red-300 border border-red-500/30'
                                    : 'bg-yellow-900/30 text-yellow-300 border border-yellow-500/30'
                            }`}>
                                <div className={`w-2 h-2 rounded-full ${
                                    connectionStatus.includes('Connected') 
                                        ? 'bg-green-400' 
                                        : connectionStatus.includes('Error')
                                        ? 'bg-red-400'
                                        : 'bg-yellow-400'
                                } animate-pulse`}></div>
                                {connectionStatus}
                            </div>

                            <button
                                onClick={handleManualRefresh}
                                className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-6 rounded-full transition-all duration-200 hover:scale-105 active:scale-95 shadow-lg hover:shadow-blue-500/25"
                            >
                                <span className="flex items-center gap-2">
                                    🔄 Refresh
                                </span>
                            </button>

                            <button
                                onClick={toggleDarkZone}
                                className={`${showDarkZone ? 'bg-purple-600 hover:bg-purple-700 shadow-purple-500/25' : 'bg-gray-800 hover:bg-gray-700 shadow-gray-500/25'} text-white font-medium py-2 px-6 rounded-full transition-all duration-200 hover:scale-105 active:scale-95 shadow-lg`}
                            >
                                <span className="flex items-center gap-2">
                                    {showDarkZone ? '👁️‍🗨️ Exit Dark Zone' : '💀 Dark Zone'}
                                </span>
                            </button>

                            {showBlackholeWarning && (
                                <div className="px-4 py-2 rounded-full bg-purple-900/30 text-purple-300 border border-purple-500/30 text-sm font-medium flex items-center gap-2">
                                    <div className="w-2 h-2 rounded-full bg-purple-400 animate-pulse"></div>
                                    Removing violators...
                                </div>
                            )}

                            <div className="text-slate-400 text-sm">
                                Users: {graphData.nodes.filter(n => n.group === 'users').length} | 
                                Posts: {graphData.nodes.filter(n => n.group === 'posts').length} |
                                Violations: {graphData.nodes.filter(n => n.group === 'users' && n.userData?.cyberbullyingCount > 0).length}
                            </div>
                        </div>
                    </div>
                </div>

                <div className="px-6">
                    <div className="max-w-7xl mx-auto">
                        <div className="bg-slate-900/40 backdrop-blur-sm rounded-2xl border border-slate-700/50 shadow-2xl overflow-hidden">
                            <Graph
                                graph={{
                                    nodes: graphData.nodes.map(node => ({
                                        ...node,
                                        className: nodesToRemove.includes(node.id) ? 'sucked-node' : ''
                                    })),
                                    edges: graphData.edges
                                }}
                                options={options}
                                events={{
                                    ...events,
                                    init: (network) => {
                                        networkRef.current = network;
                                    }
                                }}
                                getNetwork={(network) => {
                                    networkRef.current = network;
                                }}
                            />
                        </div>
                    </div>
                </div>

                {/* Legend */}
                <div className="px-6 py-8">
                    <div className="max-w-7xl mx-auto">
                        <div className="bg-slate-900/40 backdrop-blur-sm rounded-xl border border-slate-700/50 p-6">
                            <h3 className="text-white font-semibold mb-4 text-center">Network Legend</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
                                {/* User Status */}
                                <div className="space-y-3">
                                    <h4 className="text-slate-300 font-medium">User Status</h4>
                                    <div className="flex items-center gap-2">
                                        <div className="w-4 h-4 rounded-full bg-blue-500"></div>
                                        <span className="text-slate-300">Clean User</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <div className="w-4 h-4 rounded-full bg-amber-500"></div>
                                        <span className="text-slate-300">Minor Violations (1-2)</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <div className="w-4 h-4 rounded-full bg-red-500"></div>
                                        <span className="text-slate-300">High Violations (3+)</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <div className="w-4 h-4 rounded-full bg-black border border-purple-500"></div>
                                        <span className="text-slate-300">Banned (5+ violations)</span>
                                    </div>
                                </div>

                                {/* Violation Indicators */}
                                <div className="space-y-3">
                                    <h4 className="text-slate-300 font-medium">Violation Indicators</h4>
                                    <div className="flex items-center gap-2">
                                        <span className="text-red-400 text-lg">❌</span>
                                        <span className="text-slate-300">Cyberbullying Comment</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <span className="text-green-400 text-lg">✅</span>
                                        <span className="text-slate-300">Clean Record</span>
                                    </div>
                                </div>

                                {/* Post Categories */}
                                <div className="space-y-3">
                                    <h4 className="text-slate-300 font-medium">Post Categories</h4>
                                    <div className="flex items-center gap-2">
                                        <div className="w-3 h-3 rounded-full bg-green-500"></div>
                                        <span className="text-slate-300">Positive</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <div className="w-3 h-3 rounded-full bg-red-500"></div>
                                        <span className="text-slate-300">Negative</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <div className="w-3 h-3 rounded-full bg-purple-500"></div>
                                        <span className="text-slate-300">Cyberbullying</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <div className="w-3 h-3 rounded-full bg-slate-500"></div>
                                        <span className="text-slate-300">Neutral</span>
                                    </div>
                                </div>

                                {/* Interactions */}
                                <div className="space-y-3">
                                    <h4 className="text-slate-300 font-medium">Interactions</h4>
                                    <div className="text-slate-400 text-xs space-y-1">
                                        <div>• Click: Select node</div>
                                        <div>• Double-click: View details</div>
                                        <div>• Drag: Move nodes</div>
                                        <div>• Scroll: Zoom in/out</div>
                                        <div>• Hover: Show connections</div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Statistics Panel */}
                <div className="px-6 pb-8">
                    <div className="max-w-7xl mx-auto">
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                            <div className="bg-slate-900/40 backdrop-blur-sm rounded-xl border border-slate-700/50 p-4 text-center">
                                <div className="text-2xl font-bold text-blue-400">
                                    {graphData.nodes.filter(n => n.group === 'users').length}
                                </div>
                                <div className="text-slate-400 text-sm">Total Users</div>
                            </div>
                            
                            <div className="bg-slate-900/40 backdrop-blur-sm rounded-xl border border-slate-700/50 p-4 text-center">
                                <div className="text-2xl font-bold text-purple-400">
                                    {graphData.nodes.filter(n => n.group === 'posts').length}
                                </div>
                                <div className="text-slate-400 text-sm">Total Posts</div>
                            </div>
                            
                            <div className="bg-slate-900/40 backdrop-blur-sm rounded-xl border border-slate-700/50 p-4 text-center">
                                <div className="text-2xl font-bold text-red-400">
                                    {graphData.nodes.filter(n => n.group === 'posts' && n.postData?.category === 'Cyberbullying').length}
                                </div>
                                <div className="text-slate-400 text-sm">Cyberbullying Posts</div>
                            </div>
                            
                            <div className="bg-slate-900/40 backdrop-blur-sm rounded-xl border border-slate-700/50 p-4 text-center">
                                <div className="text-2xl font-bold text-amber-400">
                                    {graphData.nodes.filter(n => n.group === 'users' && n.userData?.cyberbullyingCount > 0).length}
                                </div>
                                <div className="text-slate-400 text-sm">Users with Violations</div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Footer */}
                <div className="px-6 py-4">
                    <div className="max-w-7xl mx-auto text-center">
                        <p className="text-slate-500 text-sm">
                            Real-time network visualization powered by Supabase • 
                            <span className="text-slate-400"> Cyberbullying detection with live updates</span>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}