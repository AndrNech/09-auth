import type { Note } from "@/types/note";
import { cookies } from 'next/headers';
import { API } from '@/lib/api/api';
import type { User } from '@/types/user';

interface FetchNotesResponse { 
  notes: Note[];
  totalPages: number;
}

export async function fetchNotes (page: number, search: string, tag?: string): Promise<FetchNotesResponse> {
  const {data} = await API.get<FetchNotesResponse>('', {
    headers: {
      'Authorization': `Bearer ${process.env.NEXT_PUBLIC_NOTEHUB_TOKEN}`,
    },
    params: {
      search: search || undefined,
      page,
      perPage: 12,
      tag: tag || undefined
    }
  })

  return data;
}

export async function fetchNoteById (noteId: string): Promise<Note> {
  const {data} = await API.get<Note>(`/${noteId}`, {
    headers: {
      'Authorization': `Bearer ${process.env.NEXT_PUBLIC_NOTEHUB_TOKEN}`,
    },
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