import { useCallback, useEffect, useState } from "react";
import { Plus } from "lucide-react";
import { Sidebar } from "../components/layout/Sidebar";
import Topbar from "../components/layout/Topbar";
import MobileNav from "../components/layout/MobileNav";
import FeedHeader from "../components/feed/FeedHeader";
import FeedTabs from "../components/feed/FeedTabs";
import PostsFeed from "../components/feed/PostsFeed";
import CreatePostDialog from "../components/common/CreatePostDialog";
import { api, getErrorMessage } from "../utils/api";
import { toPostView } from "../utils/format";

const FeedPosts = () => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  const loadPosts = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api.get("/feed/post?page=1&limit=30");
      setPosts((res.data?.posts || []).map(toPostView));
    } catch (err) {
      setError(getErrorMessage(err, "Failed to load posts."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPosts();
  }, [loadPosts]);

  const handleToggleLike = async (postId) => {
    try {
      const res = await api.post(`/postInteract/${postId}`);
      if (res.data?.success) {
        setPosts((current) =>
          current.map((p) =>
            p.id === postId
              ? { ...p, liked: res.data.liked, likesCount: res.data.likesCount }
              : p
          )
        );
      }
    } catch {
      // ignore
    }
  };

  const handleCommentCountChange = (postId, count) => {
    setPosts((current) =>
      current.map((p) => (p.id === postId ? { ...p, commentsCount: count } : p))
    );
  };

  const handlePostCreated = (rawPost) => {
    setPosts((current) => [toPostView(rawPost), ...current]);
  };

  return (
    <div className="min-h-screen bg-[#1e1d1b] text-[#eee9e2]">
      <Sidebar />
      <Topbar />

      <main className="pt-20 pb-24 lg:ml-[237px] lg:pb-8">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
          <FeedHeader />

          <div className="flex flex-wrap items-center justify-between gap-3">
            <FeedTabs activeTab="Posts" />
            <button
              type="button"
              onClick={() => setIsCreateOpen(true)}
              className="mb-5 flex h-9 items-center gap-1.5 rounded-xl bg-[#df6e51] px-4 text-xs font-semibold text-white transition hover:bg-[#ec7d60]"
            >
              <Plus size={15} /> New post
            </button>
          </div>

          {error && (
            <div className="mb-4 rounded-xl border border-[#8d4136] bg-[#51312c] px-4 py-3 text-xs text-[#f3ac98]">
              {error}
            </div>
          )}

          {loading ? (
            <div className="py-20 text-center text-sm text-[#aaa39a]">
              Loading campus posts…
            </div>
          ) : posts.length > 0 ? (
            <PostsFeed
              posts={posts}
              onToggleLike={handleToggleLike}
              onCommentCountChange={handleCommentCountChange}
            />
          ) : (
            <div className="rounded-[22px] border border-[#45413c] bg-[#302d29] p-14 text-center">
              <p className="text-base font-semibold text-[#eee9e2]">
                No posts yet
              </p>
              <p className="mt-2 text-sm text-[#aaa39a]">
                Be the first on campus to share a moment.
              </p>
              <button
                type="button"
                onClick={() => setIsCreateOpen(true)}
                className="mt-5 inline-flex h-10 items-center gap-2 rounded-xl bg-[#df6e51] px-4 text-xs font-semibold text-white hover:bg-[#ec7d60]"
              >
                <Plus size={15} /> Create post
              </button>
            </div>
          )}
        </div>
      </main>

      <MobileNav />
      {isCreateOpen && (
        <CreatePostDialog
          onClose={() => setIsCreateOpen(false)}
          onCreated={handlePostCreated}
        />
      )}
    </div>
  );
};

export default FeedPosts;
