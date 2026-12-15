import axios from "axios";

export type User = {
  id: string;
  name: string;
};

export const usersKey = ["users"] as const;

const api = axios.create({ baseURL: "/api", timeout: 10000 });

export async function getUsers() {
  const { data } = await api.get<User[]>("/users");
  return data;
}

export async function addUser(name: string) {
  const { data } = await api.post<User>("/users", { name });
  return data;
}

export async function updateUser({ id, name }: User) {
  const { data } = await api.patch<User>(`/users/${encodeURIComponent(id)}`, { name });
  return data;
}

export async function deleteUser(id: string) {
  await api.delete(`/users/${encodeURIComponent(id)}`);
}
