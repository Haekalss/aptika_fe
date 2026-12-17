import { api } from './client';
// ==========================================
// Projects & Tasks API (Manajemen Tugas Digital)
// ==========================================

export const getProjects = async (params?: { search?: string; bidang_id?: number | string; status?: string }) => {
  const res = await api.get("/task-management/boards", { params });
  return res.data;
};

export const createProject = async (payload: {
  name: string;
  description: string;
  deadline?: string;
  start_date?: string;
  status?: string;
  bidang_id?: number | string;
}) => {
  const backendPayload = {
    name: payload.name,
    description: payload.description,
    start_date: payload.start_date || undefined,
    end_date: payload.deadline || undefined,
    status: payload.status || "active",
    visibility: "public",
    bidang_id: payload.bidang_id ? Number(payload.bidang_id) : undefined,
  };
  const res = await api.post("/task-management/boards", backendPayload);
  return res.data;
};

export const updateProject = async (
  id: number,
  payload: {
    name?: string;
    description?: string;
    deadline?: string;
    start_date?: string;
    status?: string;
    bidang_id?: number | string;
  }
) => {
  const backendPayload: Record<string, string | number> = {};
  if (payload.name !== undefined) backendPayload.name = payload.name;
  if (payload.description !== undefined) backendPayload.description = payload.description;
  if (payload.start_date !== undefined) backendPayload.start_date = payload.start_date;
  if (payload.deadline !== undefined) backendPayload.end_date = payload.deadline;
  if (payload.status !== undefined) backendPayload.status = payload.status;
  if (payload.bidang_id !== undefined && payload.bidang_id !== "") {
    backendPayload.bidang_id = Number(payload.bidang_id);
  }

  const res = await api.put(`/task-management/boards/${id}`, backendPayload);
  return res.data;
};

export const deleteProject = async (id: number) => {
  const res = await api.delete(`/task-management/boards/${id}`);
  return res.data;
};

export const joinProject = async (id: number) => {
  const res = await api.post(`/task-management/boards/${id}/members/join`);
  return res.data;
};

export const getTasks = async (boardId: number) => {
  const res = await api.get(`/task-management/tasks`, {
    params: { board_id: boardId }
  });
  return res.data;
};

export const createTask = async (payload: {
  board_id: number;
  title: string;
  priority: "low" | "medium" | "high";
  status: "todo" | "in_progress" | "in_review" | "done";
  description?: string;
  assigned_to?: number | null;
}) => {
  const res = await api.post(`/task-management/tasks`, payload);
  return res.data;
};

export const updateTaskStatus = async (id: number, status: "todo" | "in_progress" | "in_review" | "done") => {
  const res = await api.patch(`/task-management/tasks/${id}/status`, { status });
  return res.data;
};

export const approveTask = async (id: number) => {
  const res = await api.patch(`/task-management/tasks/${id}/approve`);
  return res.data;
};

export const updateTask = async (id: number, payload: {
  title?: string;
  description?: string;
  priority?: "low" | "medium" | "high";
  status?: "todo" | "in_progress" | "in_review" | "done";
  assigned_to?: number | null;
}) => {
  const res = await api.put(`/task-management/tasks/${id}`, payload);
  return res.data;
};

export const deleteTask = async (id: number) => {
  const res = await api.delete(`/task-management/tasks/${id}`);
  return res.data;
};

export const getBoardMembers = async (boardId: number) => {
  const res = await api.get(`/task-management/boards/${boardId}/members`);
  return res.data;
};

export const updateBoard = async (id: number, payload: {
  name?: string;
  description?: string;
  status?: "active" | "completed" | "archived";
  visibility?: "private" | "public";
}) => {
  const res = await api.put(`/task-management/boards/${id}`, payload);
  return res.data;
};

export const getJoinRequests = async (boardId: number) => {
  const res = await api.get(`/task-management/boards/${boardId}/join-requests`);
  return res.data;
};

export const approveJoinRequest = async (boardId: number, userId: number) => {
  const res = await api.post(`/task-management/boards/${boardId}/members/${userId}/approve`);
  return res.data;
};

export const rejectJoinRequest = async (boardId: number, userId: number) => {
  const res = await api.post(`/task-management/boards/${boardId}/members/${userId}/reject`);
  return res.data;
};

export const updateBoardMemberPermission = async (boardId: number, userId: number, canCreateTask: boolean) => {
  const res = await api.patch(`/task-management/boards/${boardId}/members/${userId}/permission`, {
    can_create_task: canCreateTask,
  });
  return res.data;
};

// ─── TASK COMMENTS (API) ────────────────────────────────────
export const getTaskComments = async (taskId: number) => {
  const res = await api.get("/task-management/task-comments", {
    params: { task_id: taskId }
  });
  return res.data;
};

export const createTaskComment = async (payload: { task_id: number; comment: string }) => {
  const res = await api.post("/task-management/task-comments", payload);
  return res.data;
};

export const deleteTaskComment = async (id: number) => {
  const res = await api.delete(`/task-management/task-comments/${id}`);
  return res.data;
};

export const getTaskActivities = async (taskId: number) => {
  const res = await api.get("/task-management/task-activities", {
    params: { task_id: taskId }
  });
  return res.data;
};

// ─── TASK ATTACHMENTS (API) ─────────────────────────────────
export const getTaskAttachments = async (taskId: number) => {
  const res = await api.get("/task-management/task-attachments", {
    params: { task_id: taskId }
  });
  return res.data;
};

export const uploadTaskAttachment = async (taskId: number, file: File) => {
  const formData = new FormData();
  formData.append("task_id", String(taskId));
  formData.append("file", file);

  const res = await api.post("/task-management/task-attachments", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
  return res.data;
};

export const deleteTaskAttachment = async (id: number) => {
  const res = await api.delete(`/task-management/task-attachments/${id}`);
  return res.data;
};

// ─── MAGANG (API) ───────────────────────────────────────────
export const getMagangList = async () => {
  const res = await api.get("/magang");
  return res.data;
};

export const getMagangById = async (id: number) => {
  const res = await api.get(`/magang/${id}`);
  return res.data;
};

export const createMagang = async (payload: FormData) => {
  const res = await api.post("/magang", payload, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return res.data;
};

export const updateMagang = async (id: number, payload: FormData) => {
  payload.append("_method", "PUT");
  const res = await api.post(`/magang/${id}`, payload, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return res.data;
};

export const deleteMagang = async (id: number) => {
  const res = await api.delete(`/magang/${id}`);
  return res.data;
};

export const uploadMagangNda = async (id: number, file: File) => {
  const formData = new FormData();
  formData.append("nda_file", file);
  const res = await api.post(`/magang/${id}/upload-nda`, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return res.data;
};

export const uploadMagangDpmpt = async (id: number, file: File) => {
  const formData = new FormData();
  formData.append("dpmpt_file", file);
  const res = await api.post(`/magang/${id}/upload-dpmpt`, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return res.data;
};

export const getMyMagangPortalProfile = async () => {
  const res = await api.get("/portal-magang/me");
  return res.data;
};

export const uploadMyPortalNda = async (file: File) => {
  const formData = new FormData();
  formData.append("nda_file", file);
  const res = await api.post("/portal-magang/upload-nda", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return res.data;
};

export const uploadMyPortalDpmpt = async (file: File) => {
  const formData = new FormData();
  formData.append("dpmpt_file", file);
  const res = await api.post("/portal-magang/upload-dpmpt", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return res.data;
};

export const uploadMyPortalPenilaianKampus = async (file: File) => {
  const formData = new FormData();
  formData.append("penilaian_kampus_file", file);
  const res = await api.post("/portal-magang/upload-penilaian-kampus", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return res.data;
};

export const submitMagangPenilaian = async (id: number, formData: FormData) => {
  const res = await api.post(`/magang/${id}/penilaian`, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return res.data;
};
