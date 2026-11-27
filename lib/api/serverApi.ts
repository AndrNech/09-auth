import type { Note } from "@/types/note";
import { cookies } from 'next/headers';
import { API } from '@/lib/api/api';
import type { User } from '@/types/user';

export interface FetchNotesParams {
  page?: number;
  perPage?: number;
  search?: string;
  tag?: string;
}

interface FetchNotesResponse { 
  notes: Note[];
  totalPages: number;
}

export async function fetchNotes (params?: FetchNotesParams): Promise<FetchNotesResponse> {
  const cookieStore = await cookies();
  const cookieHeader = cookieStore.toString();

  const {data} = await API.get<FetchNotesResponse>('/notes', {
    params,
    headers: cookieHeader ? { Cookie: cookieHeader } : undefined,
  });

  return data;
}

export async function fetchNoteById (noteId: string): Promise<Note> {
  const cookieStore = await cookies();
  const cookieHeader = cookieStore.toString();
  const {data} = await API.get<Note>(`/notes/${noteId}`, {
    headers: cookieHeader ? { Cookie: cookieHeader } : undefined,
  });

  return data;
}

export async function getMe(): Promise<User> {
  const cookieStore = await cookies();
  const cookieHeader = cookieStore.toString();

  const { data } = await API.get<User>('/users/me', {
    headers: cookieHeader ? { Cookie: cookieHeader } : undefined,
  });

  return data;
}

export async function checkSession() {
  const cookieStore = await cookies();
  const cookieHeader = cookieStore.toString();

  const response = await API.get('/auth/session', {
    headers: cookieHeader ? { Cookie: cookieHeader } : undefined,
  });

  return response;
}