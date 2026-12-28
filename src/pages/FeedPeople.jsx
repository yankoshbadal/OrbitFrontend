import { useCallback, useEffect, useState } from "react";
import { Sidebar } from "../components/layout/Sidebar";
import Topbar from "../components/layout/Topbar";
import MobileNav from "../components/layout/MobileNav";
import FeedHeader from "../components/feed/FeedHeader";
import FeedTabs from "../components/feed/FeedTabs";
import PeopleGrid from "../components/feed/PeopleGrid";
import { api, getErrorMessage } from "../utils/api";
import { toProfileView } from "../utils/format";

const FeedPeople = () => {
  const [people, setPeople] = useState([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");

  const loadPeople = useCallback(async (pageNum = 1, append = false) => {
    setLoading(true);
    setError("");
    try {
      const res = await api.get(`/feed/people?page=${pageNum}&limit=12`);
      const list = (res.data?.users || []).map((user) => ({
        ...toProfileView(user),
        branch: user.stream || user.campus || "Student",
      }));
      setPeople((prev) => (append ? [...prev, ...list] : list));
      setHasMore(Boolean(res.data?.hasMore));
      setPage(pageNum);
    } catch (err) {
      setError(getErrorMessage(err, "Failed to load people."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPeople(1, false);
  }, [loadPeople]);

  const removePerson = (person) => {
    setPeople((current) => current.filter((item) => item.id !== person.id));
  };

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 2800);
  };

  const handleLike = async (person) => {
    try {
      const res = await api.post(`/request/send/Date/${person.id}`);
      removePerson(person);
      showToast(
        res.data?.matched
          ? `It's a match with ${person.shortName}!`
          : `Sent a request to ${person.shortName}`
      );
    } catch (err) {
      showToast(getErrorMessage(err, "Could not send request."));
    }
  };

  const handlePass = async (person) => {
    try {
      await api.post(`/request/send/Ignored/${person.id}`);
      removePerson(person);
    } catch (err) {
      showToast(getErrorMessage(err, "Could not skip user."));
    }
  };

  useEffect(() => {
    if (!loading && people.length < 3 && hasMore) {
      loadPeople(page + 1, true);
    }
  }, [people.length, hasMore, loading, page, loadPeople]);

  return (
    <div className="min-h-screen bg-[#1e1d1b] text-[#eee9e2]">
      <Sidebar />
      <Topbar />

      <main className="pt-20 pb-24 lg:ml-[237px] lg:pb-8">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
          <FeedHeader />
          <FeedTabs activeTab="People" />

          {toast && (
            <div className="mb-4 rounded-xl border border-[#754638] bg-[#513a31] px-4 py-2.5 text-xs font-medium text-[#f0d5bf]">
              {toast}
            </div>
          )}

          {error && (
            <div className="mb-4 rounded-xl border border-[#8d4136] bg-[#51312c] px-4 py-3 text-xs text-[#f3ac98]">
              {error}
            </div>
          )}

          {loading && people.length === 0 ? (
            <div className="py-20 text-center text-sm text-[#aaa39a]">
              Finding people on campus…
            </div>
          ) : people.length > 0 ? (
            <PeopleGrid
              people={people}
              onLike={handleLike}
              onPass={handlePass}
            />
          ) : (
            <div className="rounded-[22px] border border-[#45413c] bg-[#302d29] py-20 text-center">
              <p className="text-lg font-semibold">No more people nearby</p>
              <p className="mt-2 text-sm text-[#aaa39a]">
                Check back later for new students joining your campus.
              </p>
            </div>
          )}
        </div>
      </main>

      <MobileNav />
    </div>
  );
};

export default FeedPeople;
