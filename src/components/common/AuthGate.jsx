import { useEffect } from "react";
import { Navigate, Outlet } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { api, disconnectSocket, getSocket } from "../../utils/api";
import { addUser, removeUser } from "../../utils/userSlice";
import {
  resetAppState,
  setOnlineUsers,
  setReceivedRequestsCount,
} from "../../utils/appSlice";

export const AuthBootstrap = ({ children }) => {
  const dispatch = useDispatch();
  const user = useSelector((state) => state.user.data);

  useEffect(() => {
    let active = true;
    const checkSession = async () => {
      try {
        const res = await api.get("/profile");
        if (!active) return;
        const userData = res.data?.user || (res.data?._id ? res.data : null);
        if (userData) {
          dispatch(addUser(userData));
        } else {
          dispatch(removeUser());
        }
      } catch {
        if (!active) return;
        dispatch(removeUser());
      }
    };
    checkSession();
    return () => {
      active = false;
    };
  }, [dispatch]);

  useEffect(() => {
    if (!user?._id) {
      dispatch(resetAppState());
      disconnectSocket();
      return;
    }

    let cancelled = false;
    api
      .get("/requests/received")
      .then((res) => {
        if (!cancelled && res.data?.success) {
          dispatch(setReceivedRequestsCount(res.data.count || res.data.requests?.length || 0));
        }
      })
      .catch(() => {});

    const socket = getSocket();
    const handleOnlineUsers = (ids) => {
      dispatch(setOnlineUsers(ids));
    };
    socket.on("onlineUsers", handleOnlineUsers);

    return () => {
      cancelled = true;
      socket.off("onlineUsers", handleOnlineUsers);
    };
  }, [user?._id, dispatch]);

  return children;
};

export const ProtectedRoute = () => {
  const { data: user, authChecked } = useSelector((state) => state.user);

  if (!authChecked) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#1e1d1b] text-[#c0ab91]">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#45413c] border-t-[#df6e51]" />
          <p className="text-xs font-medium tracking-wider">LOADING ORBIT…</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
};

export const PublicOnlyRoute = () => {
  const { data: user, authChecked } = useSelector((state) => state.user);

  if (!authChecked) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#1e1d1b] text-[#c0ab91]">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#45413c] border-t-[#df6e51]" />
      </div>
    );
  }

  if (user) {
    return <Navigate to="/home" replace />;
  }

  return <Outlet />;
};
