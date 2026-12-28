import { createSlice } from "@reduxjs/toolkit";

const appSlice = createSlice({
  name: "app",
  initialState: {
    receivedRequestsCount: 0,
    onlineUsers: [],
  },
  reducers: {
    setReceivedRequestsCount: (state, action) => {
      state.receivedRequestsCount = Math.max(0, Number(action.payload) || 0);
    },
    decrementReceivedRequestsCount: (state) => {
      state.receivedRequestsCount = Math.max(0, state.receivedRequestsCount - 1);
    },
    setOnlineUsers: (state, action) => {
      state.onlineUsers = Array.isArray(action.payload) ? action.payload : [];
    },
    resetAppState: (state) => {
      state.receivedRequestsCount = 0;
      state.onlineUsers = [];
    },
  },
});

export const {
  setReceivedRequestsCount,
  decrementReceivedRequestsCount,
  setOnlineUsers,
  resetAppState,
} = appSlice.actions;
export default appSlice.reducer;
