import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

const API = "/api/simi";

export function useChat() {
  return useMutation({
    mutationFn: async (text: string) => {
      const res = await fetch(`${API}/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });
      return res.json() as Promise<{ message: string }>;
    },
  });
}

export function useTeach() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: { trigger: string; responses: string; userID: string; userName: string }) => {
      const res = await fetch(`${API}/teach`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      return res.json() as Promise<{ message: string; count?: number }>;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["simi-list"] });
      queryClient.invalidateQueries({ queryKey: ["simi-teachers"] });
    },
  });
}

export function useSimiList(trigger?: string) {
  return useQuery({
    queryKey: ["simi-list", trigger],
    queryFn: async () => {
      const url = trigger ? `${API}/list?trigger=${encodeURIComponent(trigger)}` : `${API}/list`;
      const res = await fetch(url);
      return res.json() as Promise<{ message: string }>;
    },
  });
}

export function useSimiTeachers() {
  return useQuery({
    queryKey: ["simi-teachers"],
    queryFn: async () => {
      const res = await fetch(`${API}/teachers`);
      return res.json() as Promise<{ message: string }>;
    },
  });
}

export function useRemoveResponse() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: { trigger: string; index: number }) => {
      const res = await fetch(`${API}/remove`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      return res.json() as Promise<{ message: string }>;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["simi-list"] });
    },
  });
}

export function useEditResponse() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: { trigger: string; index: number; newResponse: string }) => {
      const res = await fetch(`${API}/edit`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      return res.json() as Promise<{ message: string }>;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["simi-list"] });
    },
  });
}
