import React, { useState } from "react";
import { Heart, Edit2, Trash2, Gift, Store } from "lucide-react";
import axios from "axios";

const Post = ({ post, onUpdate, onDelete, currentUser }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editedDescription, setEditedDescription] = useState(post.description);
  const [likes, setLikes] = useState(post.likes || []);
  const [loading, setLoading] = useState(false);
  const isLiked = likes.some((like) => like.userId === currentUser.id);
  const isOwnPost = post.customerId === currentUser.id;

  const handleLike = async () => {
    try {
      const token = localStorage.getItem("token");
      await axios.post(
        `http://localhost:3000/api/posts/${post.id}/like`,
        {},
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (isLiked) {
        setLikes(likes.filter((like) => like.userId !== currentUser.id));
      } else {
        setLikes([...likes, { userId: currentUser.id }]);
      }
    } catch (error) {
      console.error("Error liking post:", error);
    }
  };

  const handleUpdate = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      const response = await axios.put(
        `http://localhost:3000/api/posts/${post.id}`,
        { description: editedDescription },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      onUpdate(response.data);
      setIsEditing(false);
    } catch (error) {
      console.error("Error updating post:", error);
    }
    setLoading(false);
  };

  const handleDelete = async () => {
    if (!window.confirm("Are you sure you want to delete this post?")) return;

    try {
      const token = localStorage.getItem("token");
      await axios.delete(`http://localhost:3000/api/posts/${post.id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      onDelete(post.id);
    } catch (error) {
      console.error("Error deleting post:", error);
    }
  };
  if (post.isDeleted) return null;
  return (
    // <>
    //   {!post.isDeleted && (
    //     <article className="bg-white rounded-lg shadow-md overflow-hidden w-full">
    //       <div className="p-4">
    //         {/* Updated header section with improved email display */}
    //         <div className="flex justify-between items-start mb-4">
    //           <div className="flex flex-col">
    //             <div className="flex items-center space-x-2 mb-1">
    //               <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center">
    //                 <span className="text-blue-600 font-semibold">
    //                   {post.customer.email.charAt(0).toUpperCase()}
    //                 </span>
    //               </div>
    //               <span className="text-sm font-medium text-gray-900">{post.customer.email}</span>
    //             </div>
    //             <div className="flex items-center space-x-1 ml-10">
    //               <Store className="w-4 h-4 text-gray-400" />
    //               <span className="text-xs text-gray-500">{post.retailer.email}</span>
    //             </div>
    //           </div>
    //           {isOwnPost && (
    //             <div className="flex space-x-2">
    //               <button
    //                 onClick={() => setIsEditing(!isEditing)}
    //                 className="text-gray-500 hover:text-gray-700"
    //               >
    //                 <Edit2 className="w-5 h-5" />
    //               </button>
    //               <button
    //                 onClick={handleDelete}
    //                 className="text-red-500 hover:text-red-700"
    //               >
    //                 <Trash2 className="w-5 h-5" />
    //               </button>
    //             </div>
    //           )}
    //         </div>

    //         {/* Post Image */}
    //         {post.image && (
    //           <img
    //             src={`http://localhost:3000${post.image}`}
    //             alt="Post"
    //             className="w-full h-64 object-cover rounded-lg mb-4"
    //           />
    //         )}

    //         {/* Description */}
    //         {isEditing ? (
    //           <div className="mb-4">
    //             <textarea
    //               value={editedDescription}
    //               onChange={(e) => setEditedDescription(e.target.value)}
    //               className="w-full p-2 border rounded-lg"
    //               rows="3"
    //             />
    //             <div className="flex justify-end space-x-2 mt-2">
    //               <button
    //                 onClick={() => setIsEditing(false)}
    //                 className="px-3 py-1 text-gray-600 hover:text-gray-800"
    //               >
    //                 Cancel
    //               </button>
    //               <button
    //                 onClick={handleUpdate}
    //                 disabled={loading}
    //                 className="px-3 py-1 bg-blue-500 text-white rounded-md hover:bg-blue-600 disabled:bg-blue-300"
    //               >
    //                 {loading ? "Saving..." : "Save"}
    //               </button>
    //             </div>
    //           </div>
    //         ) : (
    //           <p className="mb-4">{post.description}</p>
    //         )}

    //         {/* Post Footer */}
    //         <div className="flex items-center justify-between">
    //           <div className="flex items-center space-x-4">
    //             <button
    //               onClick={handleLike}
    //               className="flex items-center space-x-1 text-gray-500 hover:text-red-500"
    //             >
    //               <Heart
    //                 className={`w-5 h-5 ${
    //                   isLiked ? "fill-red-500 text-red-500" : ""
    //                 }`}
    //               />
    //               <span>{likes.length}</span>
    //             </button>
    //             <div className="flex items-center space-x-1 text-yellow-500">
    //               <span>★</span>
    //               <span>{post.rating}</span>
    //             </div>
    //           </div>

    //           {/* Coupon Display */}
    //           {post.coupons && post.coupons.length > 0 && isOwnPost && (
    //             <div className="flex items-center space-x-2 text-purple-600">
    //               <Gift className="w-5 h-5" />
    //               <span className="text-sm font-medium">
    //                 You have {post.coupons.length} coupon(s)
    //               </span>
    //             </div>
    //           )}
    //         </div>

    //         {/* Display coupon milestone progress */}
    //         {likes.length < 15 && (
    //           <div className="mt-4">
    //             <div className="bg-gray-200 rounded-full h-2">
    //               <div
    //                 className="bg-purple-500 rounded-full h-2"
    //                 style={{ width: `${(likes.length / 15) * 100}%` }}
    //               ></div>
    //             </div>
    //             <p className="text-sm text-gray-500 mt-1">
    //               {15 - likes.length} more likes needed for a coupon
    //             </p>
    //           </div>
    //         )}
    //       </div>
    //     </article>
    //   )}
    // </>
    <article className="bg-white rounded-xl shadow-sm overflow-hidden w-full">
      <div className="p-6">
        {/* Header Section */}
        <div className="flex justify-between items-start mb-6">
          <div className="flex flex-col">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 rounded-full bg-purple-50 flex items-center justify-center">
                <span className="text-purple-600 text-sm font-medium">
                  {post.customer.email.charAt(0).toUpperCase()}
                </span>
              </div>
              <div className="flex flex-col">
                <span className="text-sm font-medium text-gray-900">
                  {post.customer.email}
                </span>
                <div className="flex items-center gap-1.5 text-gray-500 text-xs mt-0.5">
                  <Store className="w-3.5 h-3.5" />
                  <span>{post.retailer.email}</span>
                </div>
              </div>
            </div>
          </div>

          {isOwnPost && (
            <div className="flex gap-2">
              <button
                onClick={() => setIsEditing(!isEditing)}
                className="p-2 text-gray-400 hover:text-gray-600 rounded-full hover:bg-gray-50 transition-colors"
              >
                <Edit2 className="w-5 h-5" />
              </button>
              <button
                onClick={handleDelete}
                className="p-2 text-red-400 hover:text-red-600 rounded-full hover:bg-red-50 transition-colors"
              >
                <Trash2 className="w-5 h-5" />
              </button>
            </div>
          )}
        </div>

        {/* Post Image */}
        {post.image && (
          <div className="relative -mx-6 mb-6">
            <img
              src={`http://localhost:3000${post.image}`}
              alt="Post"
              className="w-full aspect-video object-contain"
            />
          </div>
        )}

        {/* Description */}
        {isEditing ? (
          <div className="mb-6">
            <textarea
              value={editedDescription}
              onChange={(e) => setEditedDescription(e.target.value)}
              className="w-full p-3 border border-gray-200 rounded-lg text-gray-700 text-sm focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-shadow"
              rows="3"
              placeholder="Edit your description..."
            />
            <div className="flex justify-end gap-3 mt-3">
              <button
                onClick={() => setIsEditing(false)}
                className="px-4 py-2 text-sm font-medium text-gray-700 hover:text-gray-900 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleUpdate}
                disabled={loading}
                className="px-4 py-2 bg-purple-600 text-white text-sm font-medium rounded-lg hover:bg-purple-700 disabled:bg-purple-300 transition-colors"
              >
                {loading ? "Saving..." : "Save"}
              </button>
            </div>
          </div>
        ) : (
          <p className="text-gray-700 text-sm mb-6 leading-relaxed">
            {post.description}
          </p>
        )}

        {/* Footer Section */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={handleLike}
              className="flex items-center gap-1.5 text-gray-500 hover:text-red-500 transition-colors group"
            >
              <Heart
                className={`w-5 h-5 ${
                  isLiked
                    ? "fill-red-500 text-red-500"
                    : "group-hover:fill-red-500 group-hover:text-red-500"
                }`}
              />
              <span className="text-sm font-medium">{likes.length}</span>
            </button>
            <div className="flex items-center gap-1.5">
              <span className="text-yellow-400 text-lg">★</span>
              <span className="text-sm font-medium text-gray-700">
                {post.rating}
              </span>
            </div>
          </div>

          {/* Coupon Display */}
          {post.coupons && post.coupons.length > 0 && isOwnPost && (
            <div className="flex items-center gap-2 text-purple-600">
              <Gift className="w-5 h-5" />
              <span className="text-sm font-medium">
                You have {post.coupons.length} coupon(s)
              </span>
            </div>
          )}
        </div>

        {/* Coupon Progress Bar */}
        {likes.length < 15 && (
          <div className="mt-4">
            <div className="bg-gray-100 rounded-full h-1.5 overflow-hidden">
              <div
                className="bg-purple-500 h-full rounded-full transition-all duration-300"
                style={{ width: `${(likes.length / 15) * 100}%` }}
              ></div>
            </div>
            <p className="text-xs text-gray-500 mt-2">
              {15 - likes.length} more likes needed for a coupon
            </p>
          </div>
        )}
      </div>
    </article>
  );
};

export default Post;
