import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useSelector } from "react-redux";
import { Sidebar } from "../components/layout/Sidebar";
import Topbar from "../components/layout/Topbar";
import MobileNav from "../components/layout/MobileNav";
import ProfileOverview from "../components/profile/ProfileOverview";
import PublicProfileHeader from "../components/profile/PublicProfileHeader";
import PublicProfilePosts from "../components/profile/PublicProfilePosts";
import PublicPostDialog from "../components/profile/PublicPostDialog";
import { api, getErrorMessage } from "../utils/api";
import { toPostView, toProfileView } from "../utils/format";

const UserProfile = () => {
  const { profileId } = useParams();
  const navigate = useNavigate();
  const me = useSelector((state) => state.user.data);

  const [profile, setProfile] = useState(null);
  const [connectionState, setConnectionState] = useState("none"); // none | sent | received | connected | matched
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedPostId, setSelectedPostId] = useState(null);
  const [actionBusy, setActionBusy] = useState(false);

  const loadUser = useCallback(async () => {
    if (me?._id && me._id === profileId) {
      navigate("/profile", { replace: true });
      return;
    }
    setLoading(true);
    setError("");
    try {
      const [userRes, postsRes] = await Promise.all([
        api.get(`/user/${profileId}`),
        api.get(`/user/${profileId}/posts`),
      ]);
      setProfile(toProfileView(userRes.data?.user));
      setConnectionState(userRes.data?.connection?.state || "none");
      setPosts((postsRes.data?.posts || []).map(toPostView));
    } catch (err) {
      setError(getErrorMessage(err, "This profile is unavailable."));
      setProfile(null);
    } finally {
      setLoading(false);
    }
  }, [profileId, me?._id, navigate]);

  useEffect(() => {
    loadUser();
  }, [loadUser]);

  const handleConnectionAction = async () => {
    if (!profile || actionBusy) return;
    setActionBusy(true);
    try {
      if (connectionState === "none") {
        await api.post(`/request/send/Pending/${profile.id}`);
        setConnectionState("sent");
      } else if (connectionState === "received") {
        await api.patch(`/request/received/review/Maybe/${profile.id}`);
        setConnectionState("connected");
      } else if (
        connectionState === "sent" ||
        connectionState === "connected" ||
        connectionState === "matched"
      ) {
        await api.patch(`/connection/review/Delete/${profile.id}`);
        setConnectionState("none");
      }
    } finally {
      setActionBusy(false);
    }
  };

  const handleToggleLike = async (postId) => {
    try {
      const res = await api.post(`/postInteract/${postId}`);
      if (res.data?.success) {
        setPosts((current) =>
          current.map((post) =>
            post.id === postId
              ? {
                  ...post,
                  liked: res.data.liked,
                  likesCount: res.data.likesCount,
                }
              : post
          )
        );
      }
    } catch {
      // ignore
    }
  };

  const handleCommentCountChange = (postId, count) => {
    setPosts((current) =>
      current.map((post) =>
        post.id === postId ? { ...post, commentsCount: count } : post
      )
    );
  };

  const selectedPost = posts.find((post) => post.id === selectedPostId);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#1e1d1b] font-[Inter] text-[#eee9e2]">
        <Sidebar />
        <Topbar />
        <main className="flex min-h-screen items-center justify-center pt-20 lg:ml-[237px]">
          <p className="text-sm text-[#aaa39a]">Loading profile…</p>
        </main>
        <MobileNav />
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen bg-[#1e1d1b] font-[Inter] text-[#eee9e2]">
        <Sidebar />
        <Topbar />
        <main className="flex min-h-screen items-center justify-center px-4 pt-20 lg:ml-[237px]">
          <div className="max-w-md text-center">
            <p className="text-[11px] font-bold tracking-[0.1em] text-[#c0ab91]">
              PROFILE NOT FOUND
            </p>
            <h1 className="mt-2 font-[Space_Grotesk] text-3xl font-semibold">
              {error || "This profile is unavailable."}
            </h1>
            <Link
              to="/feed/people"
              className="mt-6 inline-flex rounded-xl bg-[#df6e51] px-4 py-3 text-sm font-semibold text-white hover:bg-[#ec7d60]"
            >
              Browse people
            </Link>
          </div>
        </main>
        <MobileNav />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#1e1d1b] font-[Inter] text-[#eee9e2]">
      <Sidebar />
      <Topbar />
      <main className="pb-24 pt-20 lg:ml-[237px] lg:pb-8">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
          <PublicProfileHeader
            profile={profile}
            connectionState={connectionState}
            busy={actionBusy}
            onConnect={handleConnectionAction}
          />
          <ProfileOverview profile={profile} />
          <PublicProfilePosts
            profile={profile}
            posts={posts}
            onOpen={setSelectedPostId}
          />
        </div>
      </main>
      <MobileNav />
      {selectedPost && (
        <PublicPostDialog
          profile={profile}
          post={selectedPost}
          onClose={() => setSelectedPostId(null)}
          onLike={handleToggleLike}
          onCommentCountChange={handleCommentCountChange}
        />
      )}
    </div>
  );
};

export default UserProfile;
