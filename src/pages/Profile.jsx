import { useCallback, useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Sidebar } from "../components/layout/Sidebar";
import Topbar from "../components/layout/Topbar";
import MobileNav from "../components/layout/MobileNav";
import ProfileHeader from "../components/profile/ProfileHeader";
import ProfileOverview from "../components/profile/ProfileOverview";
import ProfilePosts from "../components/profile/ProfilePosts";
import EditProfileDialog from "../components/profile/EditProfileDialog";
import ProfilePostDialog from "../components/profile/ProfilePostDialog";
import CreatePostDialog from "../components/common/CreatePostDialog";
import { api, getErrorMessage } from "../utils/api";
import { addUser } from "../utils/userSlice";
import { toPostView, toProfileView } from "../utils/format";

const Profile = () => {
  const dispatch = useDispatch();
  const user = useSelector((state) => state.user.data);

  const [posts, setPosts] = useState([]);
  const [loadingPosts, setLoadingPosts] = useState(true);
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [isCreatePostOpen, setIsCreatePostOpen] = useState(false);
  const [selectedPostId, setSelectedPostId] = useState(null);
  const [toast, setToast] = useState("");

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 2800);
  };

  const loadData = useCallback(async () => {
    setLoadingPosts(true);
    try {
      const [profileRes, postsRes] = await Promise.all([
        api.get("/profile"),
        api.get("/myPosts"),
      ]);
      if (profileRes.data?.user) {
        dispatch(addUser(profileRes.data.user));
      }
      setPosts((postsRes.data?.posts || []).map(toPostView));
    } catch (err) {
      showToast(getErrorMessage(err, "Failed to load profile."));
    } finally {
      setLoadingPosts(false);
    }
  }, [dispatch]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const profileView = toProfileView(user);
  const selectedPost = posts.find((post) => post.id === selectedPostId);

  const handleSaveProfile = async (payload) => {
    const res = await api.patch("/profile/edit", payload);
    if (res.data?.user) {
      dispatch(addUser(res.data.user));
    }
    setIsEditingProfile(false);
    showToast("Profile updated.");
  };

  const handleDeletePost = async (id) => {
    try {
      await api.delete(`/post/delete/${id}`);
      setPosts((current) => current.filter((post) => post.id !== id));
      if (selectedPostId === id) setSelectedPostId(null);
      showToast("Post deleted.");
    } catch (err) {
      showToast(getErrorMessage(err, "Could not delete post."));
    }
  };

  const handleUpdatePost = async (id, caption) => {
    try {
      const res = await api.patch(`/post/edit/${id}`, { caption });
      if (res.data?.post) {
        setPosts((current) =>
          current.map((p) => (p.id === id ? toPostView({ ...res.data.post, liked: p.liked }) : p))
        );
      }
      showToast("Post updated.");
    } catch (err) {
      showToast(getErrorMessage(err, "Could not update post."));
    }
  };

  const handlePostCreated = (rawPost) => {
    setPosts((current) => [toPostView(rawPost), ...current]);
    showToast("Post published!");
  };

  const handleCommentCountChange = (postId, count) => {
    setPosts((current) =>
      current.map((p) => (p.id === postId ? { ...p, commentsCount: count } : p))
    );
  };

  return (
    <div className="min-h-screen bg-[#1e1d1b] font-[Inter] text-[#eee9e2]">
      <Sidebar />
      <Topbar />
      <main className="pb-24 pt-20 lg:ml-[237px] lg:pb-8">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
          <ProfileHeader
            onEdit={() => setIsEditingProfile(true)}
            onNewPost={() => setIsCreatePostOpen(true)}
          />

          {toast && (
            <div className="mb-4 rounded-xl border border-[#754638] bg-[#513a31] px-4 py-2.5 text-xs font-medium text-[#f0d5bf]">
              {toast}
            </div>
          )}

          {profileView && <ProfileOverview profile={profileView} />}

          {loadingPosts ? (
            <div className="mt-10 text-center text-sm text-[#aaa39a]">
              Loading your posts…
            </div>
          ) : (
            <ProfilePosts
              posts={posts}
              onDelete={handleDeletePost}
              onUpdate={handleUpdatePost}
              onOpen={setSelectedPostId}
              onNewPost={() => setIsCreatePostOpen(true)}
            />
          )}
        </div>
      </main>
      <MobileNav />
      {isEditingProfile && profileView && (
        <EditProfileDialog
          profile={profileView}
          onClose={() => setIsEditingProfile(false)}
          onSave={handleSaveProfile}
        />
      )}
      {isCreatePostOpen && (
        <CreatePostDialog
          onClose={() => setIsCreatePostOpen(false)}
          onCreated={handlePostCreated}
        />
      )}
      {selectedPost && (
        <ProfilePostDialog
          post={selectedPost}
          onClose={() => setSelectedPostId(null)}
          onCommentCountChange={handleCommentCountChange}
        />
      )}
    </div>
  );
};

export default Profile;
