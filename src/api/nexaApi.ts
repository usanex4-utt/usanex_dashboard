// src/api/nexaApi.ts
import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import type { RootState } from "@/app/store";

export interface ListDocsResponse {
  success: boolean;
  documents: string[];
  chunks: number;
}

export interface UploadResponse {
  success: boolean;
  message: string;
  filename: string;
  chunks_count: number;
}

export interface DeleteResponse {
  success: boolean;
  deleted_chunks: number;
  source: string;
}

const baseUrl =
  import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8000";

export const nexaApi = createApi({
  reducerPath: "nexaApi",
  baseQuery: fetchBaseQuery({
    baseUrl,
    prepareHeaders: (headers, { getState }) => {
      const token = (getState() as RootState).auth.token;
      if (token) headers.set("Authorization", `Bearer ${token}`);
      return headers;
    },
  }),
  tagTypes: ["NexaDocuments"],
  endpoints: (b) => ({
    listDocuments: b.query<ListDocsResponse, void>({
      query: () => "/api/admin/nexa/documents",
      providesTags: ["NexaDocuments"],
    }),
    uploadDocument: b.mutation<UploadResponse, File>({
      query: (file) => {
        const fd = new FormData();
        fd.append("file", file);
        return {
          url: "/api/admin/nexa/documents/upload",
          method: "POST",
          body: fd,
        };
      },
      invalidatesTags: ["NexaDocuments"],
    }),
    deleteDocument: b.mutation<DeleteResponse, string>({
      query: (source) => ({
        url: `/api/admin/nexa/documents/${encodeURIComponent(source)}`,
        method: "DELETE",
      }),
      invalidatesTags: ["NexaDocuments"],
    }),
  }),
});

export const {
  useListDocumentsQuery,
  useUploadDocumentMutation,
  useDeleteDocumentMutation,
} = nexaApi;