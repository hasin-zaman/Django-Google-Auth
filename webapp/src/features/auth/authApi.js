import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { setCredentials } from "./authSlice";

export const authApi = createApi({
  reducerPath: "authApi",

  baseQuery: fetchBaseQuery({
    baseUrl: "http://127.0.0.1:8000/api",
    prepareHeaders: (headers, { getState }) => {
      const token = getState().auth.access;
      if (token) {
        headers.set("Authorization", `Bearer ${token}`);
      }
      return headers;
    },
  }),

  endpoints: (builder) => ({
    googleLogin: builder.mutation({
      query: (id_token) => ({
        url: "/auth/google/",
        method: "POST",
        body: { id_token },
      }),
      async onQueryStarted(arg, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          dispatch(setCredentials(data));
        } catch (e) {
          console.log(e);
        }
      },
    }),

    getMe: builder.query({
      query: () => ({
        url: "/users/profile",
        method: "GET",
      }),
    }),
  }),
});

export const { useGoogleLoginMutation, useGetMeQuery } = authApi;
