// src/api/musicApi.ts
import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

export interface MusicTrack {
  id: number;
  title: string;
  artist: string;
  language: string;
  genre: string;
  audio_url: string;
  cover_url: string;
  duration_seconds: number;
  license: string;
  is_active: boolean;
}

export type TrackInput = Omit<MusicTrack, "id" | "is_active"> & { is_active?: boolean };

export const MUSIC_KEY_STORAGE = "usanex.music.adminKey";

export const musicApi = createApi({
  reducerPath: "musicApi",
  baseQuery: fetchBaseQuery({
    baseUrl: import.meta.env.VITE_MUSIC_API_URL ?? "http://localhost:10000",
    prepareHeaders: (headers) => {
      const key = sessionStorage.getItem(MUSIC_KEY_STORAGE);
      if (key) headers.set("X-Admin-Key", key);
      return headers;
    },
  }),
  tagTypes: ["Tracks"],
  endpoints: (b) => ({
    uploadAudio: b.mutation<{ url: string }, File>({
      query: (file) => ({
        url: "/api/music/admin/upload",
        method: "POST",
        body: file,
        headers: { "Content-Type": "application/octet-stream" },
      }),
    }),
    importAudio: b.mutation<{ url: string }, string>({
      query: (url) => ({ url: "/api/music/admin/import", method: "POST", body: { url } }),
    }),
    listTracks: b.query<{ tracks: MusicTrack[] }, void>({
      query: () => "/api/music/admin/tracks",
      providesTags: ["Tracks"],
    }),
    saveTrack: b.mutation<unknown, { id?: number; body: TrackInput }>({
      query: ({ id, body }) => ({
        url: id ? `/api/music/admin/tracks/${id}` : "/api/music/admin/tracks",
        method: id ? "PUT" : "POST",
        body,
      }),
      invalidatesTags: ["Tracks"],
    }),
    deleteTrack: b.mutation<unknown, { id: number; permanent?: boolean }>({
      query: ({ id, permanent }) => ({
        url: `/api/music/admin/tracks/${id}${permanent ? "?permanent=true" : ""}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Tracks"],
    }),
  }),
});

export const { useUploadAudioMutation, useImportAudioMutation, useListTracksQuery, useSaveTrackMutation, useDeleteTrackMutation } = musicApi;
