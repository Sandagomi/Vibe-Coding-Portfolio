import React, { useEffect, useState } from 'react';
import "./BlogList.css";
import { fetchPosts } from './services/api';

export default function BlogList() {
  const [posts, setPosts] = useState([]);

  useEffect(() => {
    fetchPosts()
      .then(setPosts)
      .catch(err => console.error(err));
  }, []);

  return (
        <div className="blog-list">
      <h2>Latest Blog Posts</h2>
      {posts.length === 0 ? (
        <p>No posts available yet.</p>
      ) : (
        posts.map((post) => (
          <div className="blog-card" key={post.id}>
            <h3>{post.title}</h3>
            <p className="date">
              {post.published_at
                ? new Date(post.published_at).toLocaleDateString()
                : "Draft"}
            </p>
            <p>{post.excerpt || post.content.substring(0, 120) + "..."}</p>
          </div>
        ))
      )}
    </div>
  );
}
