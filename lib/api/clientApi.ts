import type { Note } from "@/types/note";
import { API } from '@/lib/api/api';
import { User } from '@/types/user'

export interface SessionResponse {
  isAuthenticated?: boolean;
}

interface RegisterRequest {
  email: string;
  password: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

interface FetchNotesResponse {
  notes: Note[];
  totalPages: number;
}

export interface CreateNote {
  title: string;
  content: string;
  tag: Note['tag'];
}

export interface UpdateMePayload {
  username: string;
}


export async function register(credentials: RegisterRequest): Promise<User> {
  const { data } = await API.post<User>(
    "/auth/register",
    credentials
  );

  return data;
}

export async function login(credentials: LoginCredentials): Promise<User> {
  const { data } = await API.post<User>('/auth/login', credentials);
  return data;
}

export async function fetchNotes(page: number, search: string, tag?: string): Promise<FetchNotesResponse> {
  const { data } = await API.get<FetchNotesResponse>('', {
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

export async function fetchNoteById(noteId: string): Promise<Note> {
  const { data } = await API.get<Note>(`/${noteId}`, {
    headers: {
      'Authorization': `Bearer ${process.env.NEXT_PUBLIC_NOTEHUB_TOKEN}`,
    },
  });

  return data;
}

export async function createNote(payload: CreateNote): Promise<Note> {
  const response = await API.post<Note>('', payload, {
    headers: {
      'Authorization': `Bearer ${process.env.NEXT_PUBLIC_NOTEHUB_TOKEN}`,
      'Content-Type': 'application/json'
    }
  }); return response.data;
}

export async function deleteNote(noteId: Note['id']): Promise<Note> {
  const response = await API.delete<Note>(`/${noteId}`, {
    headers: {
      'Authorization': `Bearer ${process.env.NEXT_PUBLIC_NOTEHUB_TOKEN}`,
      'Content-Type': 'application/json'
    }
  }); return response.data;
}

export async function logout(): Promise<void> {
  await API.post('/auth/logout');
}

export async function checkSession(): Promise<SessionResponse | boolean> {
  const { data } = await API.get<SessionResponse | boolean>('/auth/session');
  return data;
}

export async function getMe(): Promise<User> {
  const { data } = await api.get<User>('/users/me');
  return data;
}

export async function updateMe(payload: UpdateMePayload): Promise<User> {
  const { data } = await API.patch<User>('/users/me', payload);
  return data;
}