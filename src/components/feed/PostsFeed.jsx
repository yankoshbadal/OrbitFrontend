import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import PostCard from "./PostCard";

const PostsFeed = ({ posts, onToggleLike, onCommentCountChange }) => {
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    if (currentIndex >= posts.length) {
      setCurrentIndex(Math.max(0, posts.length - 1));
    }
  }, [posts.length, currentIndex]);

  const currentPost = posts[currentIndex];
  if (!currentPost) return null;

  const handleNext = () => {
    if (currentIndex < posts.length - 1) {
      setCurrentIndex((index) => index + 1);
    }
  };

  const handlePrevious = () => {
    if (currentIndex > 0) {
      setCurrentIndex((index) => index - 1);
    }
  };

  return (
    <>
      <div className="space-y-5 lg:hidden">
        {posts.map((post, idx) => (
          <PostCard
            key={post.id}
            post={{
              ...post,
              position: idx + 1,
              total: posts.length,
            }}
            onToggleLike={onToggleLike}
            onCommentCountChange={onCommentCountChange}
          />
        ))}
      </div>

      <div className="hidden lg:block">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentPost.id}
            initial={{ opacity: 0, x: 35 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -35 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
          >
            <PostCard
              post={{
                ...currentPost,
                position: currentIndex + 1,
                total: posts.length,
              }}
              onToggleLike={onToggleLike}
              onCommentCountChange={onCommentCountChange}
              onNext={handleNext}
              onPrevious={handlePrevious}
              hasNext={currentIndex < posts.length - 1}
              hasPrevious={currentIndex > 0}
            />
          </motion.div>
        </AnimatePresence>
      </div>
    </>
  );
};

export default PostsFeed;
