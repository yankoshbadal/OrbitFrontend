import { useCallback, useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { Sidebar } from "../components/layout/Sidebar";
import Topbar from "../components/layout/Topbar";
import MobileNav from "../components/layout/MobileNav";
import RequestsHeader from "../components/requests/RequestsHeader";
import RequestsList from "../components/requests/RequestsList";
import RequestsTabs from "../components/requests/RequestsTabs";
import { api, getErrorMessage } from "../utils/api";
import { formatRelativeTime, toProfileView } from "../utils/format";
import { setReceivedRequestsCount } from "../utils/appSlice";

const mapRequest = (reqDoc, isReceived) => {
  const userView = toProfileView(reqDoc.user);
  return {
    id: userView.id,
    connectionId: reqDoc._id,
    name: userView.name,
    age: userView.age,
    initials: userView.initials,
    color: userView.color,
    avatarUrl: userView.avatarUrl,
    program: userView.program || userView.campus,
    mutuals: userView.mutuals || 0,
    time: formatRelativeTime(reqDoc.createdAt),
    dateInvite: Boolean(reqDoc.dateInvite),
    message: isReceived
      ? reqDoc.dateInvite
        ? "Sent you a date invite on Orbit."
        : "Wants to connect with you on campus."
      : reqDoc.dateInvite
        ? "You sent a date invite."
        : "You sent a connection request.",
  };
};

const Requests = () => {
  const dispatch = useDispatch();
  const [activeTab, setActiveTab] = useState("received");
  const [receivedRequests, setReceivedRequests] = useState([]);
  const [sentRequests, setSentRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState("");

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 2800);
  };

  const loadRequests = useCallback(async () => {
    setLoading(true);
    try {
      const [recRes, sentRes] = await Promise.all([
        api.get("/requests/received"),
        api.get("/requests/sent"),
      ]);
      const recList = (recRes.data?.requests || []).map((r) => mapRequest(r, true));
      const sentList = (sentRes.data?.requests || []).map((r) => mapRequest(r, false));
      setReceivedRequests(recList);
      setSentRequests(sentList);
      dispatch(setReceivedRequestsCount(recList.length));
    } catch (err) {
      showToast(getErrorMessage(err, "Failed to load requests."));
    } finally {
      setLoading(false);
    }
  }, [dispatch]);

  useEffect(() => {
    loadRequests();
  }, [loadRequests]);

  const removeReceived = (userId) => {
    setReceivedRequests((prev) => {
      const next = prev.filter((r) => r.id !== userId);
      dispatch(setReceivedRequestsCount(next.length));
      return next;
    });
  };

  const handleReviewReceived = async (userId, status, msg) => {
    try {
      await api.patch(`/request/received/review/${status}/${userId}`);
      removeReceived(userId);
      showToast(msg);
    } catch (err) {
      showToast(getErrorMessage(err, "Could not update request."));
    }
  };

  const handleCancelSent = async (userId) => {
    try {
      await api.patch(`/connection/review/Delete/${userId}`);
      setSentRequests((prev) => prev.filter((r) => r.id !== userId));
      showToast("Request cancelled.");
    } catch (err) {
      showToast(getErrorMessage(err, "Could not cancel request."));
    }
  };

  const visibleRequests =
    activeTab === "received" ? receivedRequests : sentRequests;

  return (
    <div className="min-h-screen bg-[#1e1d1b] font-[Inter] text-[#eee9e2]">
      <Sidebar />
      <Topbar />
      <main className="pb-24 pt-20 lg:ml-[237px] lg:pb-8">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
          <RequestsHeader />
          <RequestsTabs
            activeTab={activeTab}
            receivedCount={receivedRequests.length}
            onChange={setActiveTab}
          />

          {toast && (
            <div className="mb-4 rounded-xl border border-[#754638] bg-[#513a31] px-4 py-2.5 text-xs font-medium text-[#f0d5bf]">
              {toast}
            </div>
          )}

          {loading ? (
            <div className="py-16 text-center text-sm text-[#aaa39a]">
              Loading requests…
            </div>
          ) : (
            <RequestsList
              requests={visibleRequests}
              type={activeTab}
              onReject={(id) =>
                handleReviewReceived(id, "Delete", "Request rejected.")
              }
              onMakeFriend={(id) =>
                handleReviewReceived(id, "Maybe", "Connected as friends!")
              }
              onAcceptDate={(id) =>
                handleReviewReceived(id, "Match", "It's a date match!")
              }
              onCancel={handleCancelSent}
            />
          )}
        </div>
      </main>
      <MobileNav />
    </div>
  );
};

export default Requests;
