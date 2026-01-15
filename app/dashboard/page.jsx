"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function Dashboard() {
  const [posts, setPosts] = useState([]);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const [editingPostId, setEditingPostId] = useState(null);


  // Load user data and fetch posts
  useEffect(() => {
    const loadUser = () => {
      try {
        const userData = localStorage.getItem('user');
        if (userData) {
          const parsedUser = JSON.parse(userData);
          setUser(parsedUser);
        } else {
          // No user data found, redirect to login
          router.push('/login');
          return;
        }
      } catch (error) {
        console.error('Error loading user data:', error);
        router.push('/login');
        return;
      } finally {
        setLoading(false);
      }
    };

    loadUser();
  }, [router]);

  // Fetch posts when user is loaded
  useEffect(() => {
    if (user) {
      const fetchPosts = async () => {
        const res = await fetch("/api/posts");
        const data = await res.json();
        setPosts(data);
      };

      fetchPosts();
    }
  }, [user]);

  // Create Post
  const handleCreate = async (e) => {
    e.preventDefault();

    if (!user || !user.id) {
      alert('User not found. Please log in again.');
      return;
    }

    try {
      const res = await fetch("/api/posts/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, content, userId: user.id }),
      });

      if (res.ok) {
        setTitle("");
        setContent("");
        // Refetch posts
        const fetchPosts = async () => {
          const res = await fetch("/api/posts");
          const data = await res.json();
          setPosts(data);
        };
        fetchPosts();
      } else {
        const errorData = await res.json();
        alert('Error creating post: ' + errorData.error);
      }
    } catch (error) {
      console.error('Error creating post:', error);
      alert('Error creating post. Please try again.');
    }
  };

  // Edit Post
  const handleEdit = (post) => {
    setEditingPostId(post.id);
    setTitle(post.title);
    setContent(post.content);
  };
  
  const handleUpdate = async (e) => {
    e.preventDefault();
  
    try {
      const res = await fetch(`/api/posts/${editingPostId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "x-user-id": user.id.toString(),
        },
        body: JSON.stringify({
          title,
          content,
        }),
      });
  
      if (res.ok) {
        setTitle("");
        setContent("");
        setEditingPostId(null);
  
        const r = await fetch("/api/posts");
        const d = await r.json();
        setPosts(d);
      } else {
        const err = await res.json();
        alert(err.error);
      }
    } catch (error) {
      console.error(error);
    }
  };
  

  // Delete Post
  const handleDelete = async (id) => {
    try {
      const res = await fetch(`/api/posts/${id}`, {
        method: "DELETE",
        headers: {
          'x-user-id': user.id.toString()
        }
      });

      if (res.ok) {
        // Refetch posts after successful deletion
        const fetchPosts = async () => {
          const res = await fetch("/api/posts");
          const data = await res.json();
          setPosts(data);
        };
        fetchPosts();
      } else {
        const errorData = await res.json();
        alert('Error deleting post: ' + errorData.error);
      }
    } catch (error) {
      console.error('Error deleting post:', error);
      alert('Error deleting post. Please try again.');
    }
  };

  // Show loading state while checking authentication
  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <p>Loading...</p>
      </div>
    );
  }

  // If no user after loading, this will redirect in useEffect
  if (!user) {
    return null;
  }

  return (
    <div>
      {/* Menu Bar */}
      <div style={{
        display: "flex", justifyContent: "space-between", padding: "10px 20px",
        background: "#2563eb", color: "#fff", alignItems: "center"
      }}>
        <h2>Dashboard - Welcome {user.name}</h2>
        <button style={{
          background: "#fff", color: "#2563eb", border: "none", padding: "6px 12px",
          borderRadius: "6px", cursor: "pointer"
        }} onClick={() => {
          localStorage.removeItem('user');
          window.location.href = "/login";
        }}>
          Sign Out
        </button>
      </div>

      {/* Create Post */}
      <form onSubmit={editingPostId ? handleUpdate : handleCreate} style={{
        margin: "20px", display: "flex", flexDirection: "column", gap: "10px"
      }}>
        <input
          placeholder="Post Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          style={{ padding: "10px", borderRadius: "6px", border: "1px solid #ccc" }}
        />
        <textarea
          placeholder="Post Content"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          style={{ padding: "10px", borderRadius: "6px", border: "1px solid #ccc" }}
        />
        <button type="submit" style={{
          background: "#2563eb", color: "#fff", border: "none", padding: "10px",
          borderRadius: "6px", cursor: "pointer"
        }}>{editingPostId ? "Update Post" : "Create Post"}</button>
        {editingPostId && (
        <button
          type="button"
          onClick={() => {
            setEditingPostId(null)
            setTitle("")
            setContent("")
            }}>
          Cancel
        </button>
      )}
      </form>

      {/* Posts List */}
      <div style={{ margin: "20px" }}>
        {posts.map(post => (
          <div key={post.id} style={{
            border: "1px solid #ccc", borderRadius: "6px", padding: "10px", marginBottom: "10px"
          }}>
            <h3>{post.title}</h3>
            <p>{post.content}</p>
            <p style={{ fontSize: "12px", color: "#555" }}>By: {post.author.name}</p>
            <div style={{ display: "flex", gap: "10px" }}>
              {post.authorId === user.id && (
                <button onClick={() => handleEdit(post)} className="mt-6" style={{
                   background: "#2563eb", color: "#fff", border: "none", padding: "6px 12px", borderRadius: "6px", cursor:"pointer"
                }}>Edit</button>
              )}
              {post.authorId === user.id && (
                <button onClick={() => handleDelete(post.id)} className="mt-6" style={{
                  background: "#ef4444", color: "#fff", border: "none", padding: "6px 12px", borderRadius: "6px"
                }}>Delete</button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
