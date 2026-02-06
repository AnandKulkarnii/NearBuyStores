// import { useState, useEffect } from "react";
// import { User } from "lucide-react";
// import axios from "axios";

// function PostsFeed({ userOnly = false }) {
//   const [posts, setPosts] = useState([]);
//   const [error, setError] = useState("");

//   useEffect(() => {
//     const fetchPosts = async () => {
//       try {
//         const token = localStorage.getItem("token");
//         const endpoint = userOnly ? "/api/posts/user" : "/api/posts/nearby";
//         const response = await axios.get(`http://localhost:3000${endpoint}`, {
//           headers: { Authorization: `Bearer ${token}` },
//         });
//         setPosts(response.data);
//       } catch (err) {
//         // setError("Failed to fetch posts");
//       }
//     };
//     fetchPosts();
//   }, [userOnly]);

//   return (
//     <div className="max-w-xl mx-auto">
//       {error && (
//         <div className="bg-red-50 text-red-500 p-4 rounded-lg mb-4">
//           {error}
//         </div>
//       )}

//       {posts.length === 0 ? (
//         <p className="text-gray-500 text-center mt-4">No posts available.</p>
//       ) : (
//         <div className="space-y-6">
//           {posts.map((post) => (
//             <article
//               key={post.id}
//               className="bg-white border border-gray-200 rounded-lg overflow-hidden shadow-md"
//             >
//               {/* Post Header */}
//               <div className="flex items-center p-3">
//                 <div className="flex items-center flex-1">
//                   <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center">
//                     <User className="w-5 h-5 text-gray-500" />
//                   </div>
//                   <div className="ml-3">
//                     <p className="font-semibold text-sm">
//                       {post.customer.email}
//                     </p>
//                     <p className="text-xs text-gray-500">
//                       Retailer: {post.retailer.email}
//                     </p>
//                   </div>
//                 </div>
//                 <div className="text-xs text-gray-500">
//                   Rating: {post.rating}/5
//                 </div>
//               </div>

//               {/* Post Image */}
//               {post.image && (
//                 <div className="aspect-square">
//                   <img
//                     src={`http://localhost:3000${post.image}`}
//                     alt="Post"
//                     className="w-full h-full object-cover"
//                   />
//                 </div>
//               )}

//               {/* Post Content */}
//               <div className="p-3">
//                 {/* Description */}
//                 <div className="text-sm">
//                   <span className="font-semibold mr-2">
//                     {post.customer.email.split("@")[0]}
//                   </span>
//                   {post.description}
//                 </div>

//                 {/* Timestamp */}
//                 <p className="text-xs text-gray-500 mt-2 uppercase">
//                   Posted recently
//                 </p>
//               </div>
//             </article>
//           ))}
//         </div>
//       )}
//     </div>
//   );
// }

// export default PostsFeed;
import { useState, useEffect } from "react";
import axios from "axios";
import Post from "./Post";
import { ImageOff } from "lucide-react";
// eslint-disable-next-line react/prop-types
function PostsFeed({ userOnly = false, handleTabChange }) {
  const [posts, setPosts] = useState([]);
  const [error, setError] = useState("");
  const [currentUser, setCurrentUser] = useState(null);

  useEffect(() => {
    // Get current user info from localStorage
    const userId = localStorage.getItem("userId");
    setCurrentUser({ id: parseInt(userId) });

    const fetchPosts = async () => {
      try {
        const token = localStorage.getItem("token");
        const endpoint = userOnly ? "/api/posts/user" : "/api/posts/nearby";
        const response = await axios.get(`http://localhost:3000${endpoint}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setPosts(response.data);
      } catch (err) {
        setError("Failed to fetch posts");
      }
    };

    fetchPosts();
  }, [userOnly]);

  const handleUpdate = (updatedPost) => {
    setPosts(
      posts.map((post) => (post.id === updatedPost.id ? updatedPost : post))
    );
  };

  const handleDelete = (deletedPostId) => {
    setPosts(posts.filter((post) => post.id !== deletedPostId));
  };

  if (error) {
    return (
      <div className="bg-red-50 text-red-500 p-4 rounded-lg mb-4">{error}</div>
    );
  }

  if (posts.filter((post) => post.isDeleted === false).length === 0) {
    return (
      <div className="bg-white rounded-xl border border-gray-100 p-12 text-center">
        <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-purple-50 flex items-center justify-center">
          <ImageOff className="w-8 h-8 text-purple-300" />
        </div>
        <h3 className="text-lg font-medium text-gray-900 mb-1">No Posts Yet</h3>
        <p className="text-sm text-gray-500 max-w-sm mx-auto mb-6">
          Be the first to share something interesting with the community.
        </p>
        <button
          onClick={() => {
            handleTabChange("createPost");
          }}
          className="inline-flex items-center px-4 py-2 text-sm font-medium text-white bg-purple-600 rounded-lg hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500 transition-colors"
        >
          Create Your First Post
        </button>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {posts.map((post) => (
        <Post
          key={post.id}
          post={post}
          currentUser={currentUser}
          onUpdate={handleUpdate}
          onDelete={handleDelete}
        />
      ))}
    </div>
  );
}

export default PostsFeed;
