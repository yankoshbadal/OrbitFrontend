import { configureStore } from "@reduxjs/toolkit";
//import Slices
import userReducer from './userSlice'

const store = configureStore({
    reducer:{
        user: userReducer,
    },
});

export default store;