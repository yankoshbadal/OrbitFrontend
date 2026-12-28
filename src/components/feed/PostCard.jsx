import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import {
  Heart,
  MessageCircle,
  Send,
  ChevronLeft,
  ChevronRight,
  Trash2,
} from "lucide-react";
import Avatar from "../common/Avatar";
import { api } from "../../utils/api";
import { formatRelativeTime, getAvatarColor, getFullName } from "../../utils/format";

const PostCard = ({
  post,
  onToggleLike,
  onCommentCountChange,
  onNext,
  onPrevious,
  hasNext,
  hasPrevious,
}) => {
  const me = useSelector((state) => state.user.data);
  const [showComments, setShowComments] = useState(false);
  const [comments, setComments] = useState([]);
  const [loadingComments, setLoadingComments] = useState(false);
  const [commentText, setCommentText] = useState("");
  const [postingComment, setPostingComment] = useState(false);

  useEffect(() => {
    setShowComments(false);
    setComments([]);
    setCommentText("");
  }, [post.id]);

  const loadComments = async () => {
    setLoadingComments(true);
    try {
      const res = await api.get(`/post/${post.id}/comments`);
      setComments(res.data?.comments || []);
    } catch {
      setComments([]);
    } finally {
      setLoadingComments(false);
    }
  };

  const toggleComments = () => {
    const next = !showComments;
    setShowComments(next);
    if (next) loadComments();
  };

  const submitComment = async (e) => {
    e.preventDefault();
    const content = commentText.trim();
    if (!content || postingComment) return;
    setPostingComment(true);
    try {
      const res = await api.post(`/comment/upload/Posts/${post.id}`, { content });
      if (res.data?.comment) {
        const nextList = [...comments, res.data.comment];
        setComments(nextList);
        setCommentText("");
        onCommentCountChange?.(post.id, res.data.commentsCount ?? nextList.length);
      }
    } finally {
      setPostingComment(false);
    }
  };

  const toggleCommentLike = async (commentId) => {
    try {
      const res = await api.post(`/commentInteract/${commentId}`);
      if (res.data?.success) {
        setComments((prev) =>
          prev.map((c) =>
            c._id === commentId
              ? { ...c, liked: res.data.liked, likesCount: res.data.likesCount }
              : c
          )
        );
      }
    } catch {
      // ignore
    }
  };

  const deleteComment = async (commentId) => {
    try {
      const res = await api.delete(`/comment/delete/${commentId}`);
      if (res.data?.success) {
        const nextList = comments.filter((c) => c._id !== commentId);
        setComments(nextList);
        onCommentCountChange?.(post.id, res.data.commentsCount ?? nextList.length);
      }
    } catch {
      // ignore
    }
  };

  return (
    <article className="overflow-hidden rounded-[22px] border border-[#45413c] bg-[#302d29] shadow-xl">
      <div className="grid lg:grid-cols-[1.25fr_0.75fr]">
        <div
          className="relative flex aspect-square items-center justify-center overflow-hidden lg:aspect-auto lg:min-h-[560px]"
          style={{ background: post.background }}
        >
          {post.mediaUrl ? (
            <img
              src={post.mediaUrl}
              alt={post.caption || "Post"}
              className="h-full w-full object-cover"
            />
          ) : (
            <span className="select-none text-7xl sm:text-8xl">
              {post.emoji}
            </span>
          )}

          {post.tag && (
            <span className="absolute bottom-5 left-5 rounded-full bg-black/50 px-3 py-1.5 text-[11px] font-medium text-white backdrop-blur-md">
              {post.tag}
            </span>
          )}
        </div>

        <div className="flex min-h-[400px] flex-col">
          <Link
            to={post.authorId ? `/profile/${post.authorId}` : "/profile"}
            className="flex items-center gap-3 border-b border-[#45413c] p-5 transition hover:bg-[#36332e]"
          >
            <Avatar
              src={post.avatarUrl}
              name={post.name}
              color={post.avatarColor}
              sizeClass="h-11 w-11"
              roundedClass="rounded-xl"
              textClass="text-sm font-semibold text-white"
            />
            <div>
              <p className="text-sm font-semibold">{post.name}</p>
              <p className="mt-0.5 text-[11px] text-[#aaa39a]">
                {post.time}
                {post.location ? ` · ${post.location}` : ""}
              </p>
            </div>
          </Link>

          <div className="border-b border-[#45413c] p-5">
            <p className="text-sm leading-6 text-[#d5d0c9]">
              <span className="mr-2 font-semibold text-[#eee9e2]">
                {post.name}
              </span>
              {post.caption}
            </p>
          </div>

          <div className="flex items-center gap-5 border-b border-[#45413c] px-5 py-4">
            <button
              type="button"
              onClick={() => onToggleLike?.(post.id)}
              className={`flex items-center gap-2 text-sm transition ${
                post.liked
                  ? "text-[#df7659]"
                  : "text-[#bdb7ae] hover:text-[#eee9e2]"
              }`}
            >
              <Heart size={20} fill={post.liked ? "currentColor" : "none"} />
              {post.likesCount}
            </button>

            <button
              type="button"
              onClick={toggleComments}
              className={`flex items-center gap-2 text-sm transition ${
                showComments
                  ? "text-[#df7659]"
                  : "text-[#bdb7ae] hover:text-[#eee9e2]"
              }`}
            >
              <MessageCircle size={20} />
              {post.commentsCount}
            </button>

            <Link
              to={post.authorId ? `/chats?user=${post.authorId}` : "/chats"}
              className="ml-auto text-[#bdb7ae] transition hover:text-[#eee9e2]"
              aria-label="Message author"
            >
              <Send size={19} />
            </Link>
          </div>

          {showComments && (
            <div className="flex flex-1 flex-col">
              <div className="max-h-[270px] space-y-4 overflow-y-auto chat-scrollbar p-5">
                {loadingComments ? (
                  <p className="text-xs text-[#817b73]">Loading comments…</p>
                ) : comments.length > 0 ? (
                  comments.map((comment) => {
                    const authorName = getFullName(comment.author);
                    const authorId = comment.author?._id;
                    const canDelete =
                      me?._id &&
                      (me._id === authorId || me._id === post.authorId);
                    return (
                      <div key={comment._id} className="flex items-start gap-3">
                        <Avatar
                          src={comment.author?.profileImageUrl}
                          name={authorName}
                          color={getAvatarColor(authorId || authorName)}
                          sizeClass="h-8 w-8"
                          roundedClass="rounded-lg"
                          textClass="text-[10px] font-semibold text-white"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="text-xs leading-5 text-[#d5d0c9]">
                            <span className="mr-2 font-semibold text-[#eee9e2]">
                              {authorName}
                            </span>
                            {comment.content}
                          </p>
                          <div className="mt-1 flex items-center gap-3 text-[10px] text-[#8f877f]">
                            <span>{formatRelativeTime(comment.createdAt)}</span>
                            <button
                              type="button"
                              onClick={() => toggleCommentLike(comment._id)}
                              className={`flex items-center gap-1 ${
                                comment.liked ? "text-[#df7659]" : "hover:text-[#eee9e2]"
                              }`}
                            >
                              <Heart
                                size={11}
                                fill={comment.liked ? "currentColor" : "none"}
                              />
                              {comment.likesCount || 0}
                            </button>
                          </div>
                        </div>
                        {canDelete && (
                          <button
                            type="button"
                            onClick={() => deleteComment(comment._id)}
                            aria-label="Delete comment"
                            className="flex h-7 w-7 items-center justify-center rounded-lg text-[#9b8177] hover:bg-[#513a31] hover:text-[#ef9a82]"
                          >
                            <Trash2 size={13} />
                          </button>
                        )}
                      </div>
                    );
                  })
                ) : (
                  <p className="text-xs text-[#817b73]">No comments yet.</p>
                )}
              </div>

              {post.commentsEnabled && (
                <form
                  onSubmit={submitComment}
                  className="mt-auto border-t border-[#45413c] p-4"
                >
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={commentText}
                      onChange={(e) => setCommentText(e.target.value)}
                      placeholder="Add a comment..."
                      className="min-w-0 flex-1 rounded-xl border border-[#45413c] bg-[#1e1d1b] px-3 py-2.5 text-xs text-[#eee9e2] outline-none placeholder:text-[#6f6a64] focus:border-[#df7659]"
                    />
                    <button
                      type="submit"
                      disabled={postingComment || !commentText.trim()}
                      className="rounded-xl bg-[#df7659] px-4 text-xs font-semibold text-white transition hover:bg-[#e98267] disabled:opacity-50"
                    >
                      Post
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}

          {!showComments && (onPrevious || onNext) && (
            <div className="mt-auto flex items-center justify-between border-t border-[#45413c] px-5 py-4">
              <button
                type="button"
                onClick={onPrevious}
                disabled={!hasPrevious}
                className="flex items-center gap-1 text-xs text-[#aaa39a] transition hover:text-[#eee9e2] disabled:cursor-not-allowed disabled:opacity-20"
              >
                <ChevronLeft size={17} />
                Previous
              </button>

              <span className="text-[10px] text-[#6f6a64]">
                {post.position} / {post.total}
              </span>

              <button
                type="button"
                onClick={onNext}
                disabled={!hasNext}
                className="flex items-center gap-1 text-xs text-[#aaa39a] transition hover:text-[#eee9e2] disabled:cursor-not-allowed disabled:opacity-20"
              >
                Next
                <ChevronRight size={17} />
              </button>
            </div>
          )}
        </div>
      </div>
    </article>
  );
};

export default PostCard;
