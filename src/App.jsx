import "./index.css";
import { BrowserRouter, Navigate, Routes, Route } from "react-router-dom";
import { Provider } from "react-redux";
import store from "./utils/store";
import {
  AuthBootstrap,
  ProtectedRoute,
  PublicOnlyRoute,
} from "./components/common/AuthGate";

import Login from "./pages/auth/Login";
import Signup from "./pages/auth/Signup";
import Registration from "./pages/Registration";
import Radar from "./pages/Radar";
import FeedPeople from "./pages/FeedPeople";
import FeedPosts from "./pages/FeedPosts";
import Chats from "./pages/Chats";
import Requests from "./pages/Requests";
import Connections from "./pages/Connections";
import Profile from "./pages/Profile";
import UserProfile from "./pages/UserProfile";
import Settings from "./pages/Settings";

function App() {
  return (
    <Provider store={store}>
      <BrowserRouter>
        <AuthBootstrap>
          <Routes>
            <Route element={<PublicOnlyRoute />}>
              <Route path="/" element={<Login />} />
              <Route path="/pre_signup" element={<Signup />} />
              <Route path="/signup" element={<Registration />} />
            </Route>

            <Route element={<ProtectedRoute />}>
              <Route path="/home" element={<Radar />} />
              <Route path="/feed/people" element={<FeedPeople />} />
              <Route path="/feed/posts" element={<FeedPosts />} />
              <Route path="/chats" element={<Chats />} />
              <Route path="/requests" element={<Requests />} />
              <Route path="/connections" element={<Connections />} />
              <Route path="/profile" element={<Profile />} />
              <Route path="/profile/:profileId" element={<UserProfile />} />
              <Route path="/settings" element={<Settings />} />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AuthBootstrap>
      </BrowserRouter>
    </Provider>
  );
}

export default App;
