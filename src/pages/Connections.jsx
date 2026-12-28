import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Sidebar } from "../components/layout/Sidebar";
import Topbar from "../components/layout/Topbar";
import MobileNav from "../components/layout/MobileNav";
import ConnectionsGrid from "../components/connections/ConnectionsGrid";
import ConnectionsHeader from "../components/connections/ConnectionsHeader";
import { api, getErrorMessage } from "../utils/api";
import { formatRelativeTime, toProfileView } from "../utils/format";

const Connections = () => {
  const [connections, setConnections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState("");

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 2800);
  };

  const loadConnections = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get("/myConnections");
      const list = (res.data?.connections || []).map((conn) => {
        const userView = toProfileView(conn.user);
        return {
          id: userView.id,
          name: userView.name,
          age: userView.age,
          initials: userView.initials,
          color: userView.color,
          avatarUrl: userView.avatarUrl,
          type: conn.status === "Match" ? "date" : "friend",
          program: userView.program || userView.campus,
          connectedAt: formatRelativeTime(conn.updatedAt || conn.createdAt),
          note: userView.bio || `Campus: ${userView.campus}`,
        };
      });
      setConnections(list);
    } catch (err) {
      showToast(getErrorMessage(err, "Failed to load connections."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadConnections();
  }, [loadConnections]);

  const handleBlock = async (userId) => {
    try {
      await api.patch(`/connection/review/Blocked/${userId}`);
      setConnections((prev) => prev.filter((c) => c.id !== userId));
      showToast("User blocked.");
    } catch (err) {
      showToast(getErrorMessage(err, "Could not block user."));
    }
  };

  const handleRemove = async (userId) => {
    try {
      await api.patch(`/connection/review/Delete/${userId}`);
      setConnections((prev) => prev.filter((c) => c.id !== userId));
      showToast("Connection removed.");
    } catch (err) {
      showToast(getErrorMessage(err, "Could not remove connection."));
    }
  };

  return (
    <div className="min-h-screen bg-[#1e1d1b] font-[Inter] text-[#eee9e2]">
      <Sidebar />
      <Topbar />
      <main className="pb-24 pt-20 lg:ml-[237px] lg:pb-8">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
          <ConnectionsHeader />

          {toast && (
            <div className="mb-4 rounded-xl border border-[#754638] bg-[#513a31] px-4 py-2.5 text-xs font-medium text-[#f0d5bf]">
              {toast}
            </div>
          )}

          {loading ? (
            <div className="py-16 text-center text-sm text-[#aaa39a]">
              Loading connections…
            </div>
          ) : connections.length > 0 ? (
            <ConnectionsGrid
              connections={connections}
              onBlock={handleBlock}
              onRemove={handleRemove}
            />
          ) : (
            <div className="rounded-[22px] border border-[#45413c] bg-[#302d29] px-6 py-14 text-center">
              <p className="text-base font-semibold text-[#eee9e2]">
                No connections yet
              </p>
              <p className="mt-2 text-sm text-[#aaa39a]">
                Explore the radar or feed to meet people on campus.
              </p>
              <Link
                to="/feed/people"
                className="mt-5 inline-flex h-10 items-center rounded-xl bg-[#df6e51] px-4 text-xs font-semibold text-white hover:bg-[#ec7d60]"
              >
                Discover people
              </Link>
            </div>
          )}
        </div>
      </main>
      <MobileNav />
    </div>
  );
};

export default Connections;
