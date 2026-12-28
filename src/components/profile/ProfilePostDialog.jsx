import { Heart, MessageCircle, Send, Trash2, X } from "lucide-react";
import { useEffect, useState } from "react";
import Avatar from "../common/Avatar";
import { api } from "../../utils/api";
import { formatRelativeTime, getAvatarColor, getFullName } from "../../utils/format";

const ProfilePostDialog = ({ post, onClose, onCommentCountChange }) => {
  const [isLikesOpen, setIsLikesOpen] = useState(false);
  const [likes, setLikes] = useState([]);
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [commentText, setCommentText] = useState("");
  const [posting, setPosting] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    Promise.all([
      api.get(`/post/${post.id}/comments`),
      api.get(`/post/${post.id}/likes`),
    ])
      .then(([cRes, lRes]) => {
        if (!active) return;
        setComments(cRes.data?.comments || []);
        setLikes(lRes.data?.users || []);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [post.id]);

  const handleDeleteComment = async (commentId) => {
    try {
      const res = await api.delete(`/comment/delete/${commentId}`);
      if (res.data?.success) {
        const next = comments.filter((c) => c._id !== commentId);
        setComments(next);
        onCommentCountChange?.(post.id, res.data.commentsCount ?? next.length);
      }
    } catch {
      // ignore
    }
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    const content = commentText.trim();
    if (!content || posting) return;
    setPosting(true);
    try {
      const res = await api.post(`/comment/upload/Posts/${post.id}`, { content });
      if (res.data?.comment) {
        const next = [...comments, res.data.comment];
        setComments(next);
        setCommentText("");
        onCommentCountChange?.(post.id, res.data.commentsCount ?? next.length);
      }
    } finally {
      setPosting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-[#1e1d1b] font-[Inter] text-[#eee9e2]">
      <div className="mx-auto min-h-[100dvh] max-w-5xl px-4 py-5 sm:px-6 sm:py-8">
        <div className="mb-5 flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold tracking-[0.1em] text-[#c0ab91]">
              YOUR POST
            </p>
            <h2 className="mt-1 font-[Space_Grotesk] text-2xl font-semibold">
              Post details
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close post"
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#45413c] text-[#aaa39a] hover:bg-[#302d29] hover:text-[#eee9e2]"
          >
            <X size={20} />
          </button>
        </div>
        <article className="overflow-hidden rounded-[22px] border border-[#45413c] bg-[#302d29] shadow-xl">
          <div className="grid lg:grid-cols-[1.15fr_0.85fr]">
            <div
              className="relative flex aspect-square items-center justify-center overflow-hidden lg:aspect-auto lg:min-h-[600px]"
              style={{ background: post.background }}
            >
              {post.mediaUrl ? (
                <img
                  src={post.mediaUrl}
                  alt={post.caption || "Post"}
                  className="h-full w-full object-cover"
                />
              ) : (
                <span className="text-8xl">{post.emoji}</span>
              )}
              {post.tag && (
                <span className="absolute bottom-5 left-5 rounded-full bg-black/45 px-3 py-1.5 text-[11px] font-medium text-white backdrop-blur-sm">
                  {post.tag}
                </span>
              )}
            </div>
            <div className="flex min-h-0 flex-col">
              <div className="border-b border-[#45413c] p-5">
                <p className="text-sm font-semibold">{post.authorName}</p>
                <p className="mt-0.5 text-[11px] text-[#aaa39a]">
                  {post.time}
                  {post.location ? ` · ${post.location}` : ""}
                </p>
                <p className="mt-4 text-sm leading-6 text-[#d5d0c9]">
                  {post.caption}
                </p>
              </div>
              <div className="flex items-center gap-4 border-b border-[#45413c] px-5 py-4">
                <button
                  type="button"
                  onClick={() => setIsLikesOpen(true)}
                  className="flex items-center gap-2 text-sm font-medium text-[#df7659] hover:text-[#f08a6e]"
                >
                  <Heart size={19} fill="currentColor" /> {likes.length || post.likesCount} likes
                </button>
                <span className="flex items-center gap-2 text-sm text-[#bdb7ae]">
                  <MessageCircle size={19} /> {comments.length}
                </span>
              </div>
              <div className="min-h-0 flex-1 overflow-y-auto chat-scrollbar p-5">
                <h3 className="text-sm font-semibold">Comments</h3>
                {loading ? (
                  <p className="mt-4 text-xs text-[#aaa39a]">Loading…</p>
                ) : comments.length ? (
                  <div className="mt-4 space-y-4">
                    {comments.map((comment) => {
                      const name = getFullName(comment.author);
                      return (
                        <div key={comment._id} className="flex gap-3">
                          <Avatar
                            src={comment.author?.profileImageUrl}
                            name={name}
                            color={getAvatarColor(comment.author?._id || name)}
                            sizeClass="h-8 w-8"
                            roundedClass="rounded-lg"
                            textClass="text-xs font-semibold text-[#2b2522]"
                          />
                          <div className="min-w-0 flex-1">
                            <p className="text-xs leading-5 text-[#d5d0c9]">
                              <span className="mr-1.5 font-semibold text-[#eee9e2]">
                                {name}
                              </span>
                              {comment.content}
                            </p>
                            <p className="mt-1 text-[10px] text-[#7f7770]">
                              {formatRelativeTime(comment.createdAt)}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleDeleteComment(comment._id)}
                            aria-label={`Delete ${name}'s comment`}
                            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[#9b8177] hover:bg-[#513a31] hover:text-[#ef9a82]"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="mt-4 text-sm text-[#aaa39a]">No comments yet.</p>
                )}
              </div>
              <form
                onSubmit={handleAddComment}
                className="border-t border-[#45413c] p-4"
              >
                <div className="flex gap-2">
                  <input
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    placeholder="Add a comment..."
                    className="min-w-0 flex-1 rounded-xl border border-[#45413c] bg-[#1e1d1b] px-3 py-2.5 text-xs text-[#eee9e2] outline-none placeholder:text-[#6f6a64] focus:border-[#df7659]"
                  />
                  <button
                    type="submit"
                    disabled={posting || !commentText.trim()}
                    className="flex items-center gap-1 rounded-xl bg-[#df7659] px-4 text-xs font-semibold text-white hover:bg-[#e98267] disabled:opacity-50"
                  >
                    <Send size={14} /> Post
                  </button>
                </div>
              </form>
            </div>
          </div>
        </article>
      </div>
      {isLikesOpen && (
        <div className="fixed inset-0 z-10 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm">
          <div
            role="dialog"
            aria-modal="true"
            aria-label="People who liked this post"
            className="w-full max-w-sm rounded-[22px] border border-[#514d47] bg-[#302d29] p-5 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold">Liked by</h3>
              <button
                type="button"
                onClick={() => setIsLikesOpen(false)}
                aria-label="Close likes"
                className="flex h-8 w-8 items-center justify-center rounded-lg text-[#aaa39a] hover:bg-[#393631]"
              >
                <X size={18} />
              </button>
            </div>
            <div className="mt-4 max-h-72 space-y-2 overflow-y-auto chat-scrollbar">
              {likes.length > 0 ? (
                likes.map((user) => {
                  const name = getFullName(user);
                  return (
                    <div
                      key={user._id}
                      className="flex items-center gap-3 rounded-xl bg-[#393631] p-3"
                    >
                      <Avatar
                        src={user.profileImageUrl}
                        name={name}
                        color={getAvatarColor(user._id || name)}
                        sizeClass="h-9 w-9"
                        roundedClass="rounded-xl"
                        textClass="text-xs font-semibold text-[#2b2522]"
                      />
                      <span className="text-sm font-semibold">{name}</span>
                    </div>
                  );
                })
              ) : (
                <p className="py-4 text-center text-xs text-[#aaa39a]">
                  No likes yet.
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProfilePostDialog;
