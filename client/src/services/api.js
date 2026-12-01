import axios from "axios";
import { serverUrl } from "../App";
import { setAuthLoading, setUserData } from "../redux/userSlice";

const getAuthHeaders = () => {
  const token = localStorage.getItem("token");
  return token ? { Authorization: `Bearer ${token}` } : {};
};

export const getCurrentUser = async (dispatch) => {
  try {
    const result = await axios.get(serverUrl + "/api/user/currentuser", {
      withCredentials: true,
      headers: getAuthHeaders(),
    });
    dispatch(setUserData(result.data));
  } catch (error) {
    console.log(error);
  } finally {
    dispatch(setAuthLoading(false));
  }
};

export const generateNotes = async (payload) => {
  try {
    const result = await axios.post(
      serverUrl + "/api/notes/generate-notes",
      payload,
      {
        withCredentials: true,
        headers: getAuthHeaders(),
      },
    );
    console.log("GENERATE NOTES SUCCESS:", result.data);
    return result.data;
  } catch (error) {
    console.log("GENERATE NOTES ERROR:", error.response?.data);
    console.log("STATUS:", error.response?.status);
    throw error;
  }
};

export const askTutor = async (payload) => {
  const result = await axios.post(serverUrl + "/api/notes/ask-tutor", payload, {
    withCredentials: true,
    headers: getAuthHeaders(),
    timeout: 25000,
  });
  return result.data;
};

export const getTutorConversation = async (noteId) => {
  const result = await axios.get(
    serverUrl + `/api/notes/conversation/${noteId}`,
    {
      withCredentials: true,
      headers: getAuthHeaders(),
    },
  );
  return result.data;
};

export const clearTutorConversation = async (noteId) => {
  const result = await axios.delete(
    serverUrl + `/api/notes/conversation/${noteId}`,
    {
      withCredentials: true,
      headers: getAuthHeaders(),
    },
  );
  return result.data;
};

export const downloadPdf = async (result) => {
  try {
    const response = await axios.post(
      serverUrl + "/api/pdf/generate-pdf",
      { result },
      {
        responseType: "blob",
        withCredentials: true,
        headers: getAuthHeaders(),
      },
    );
    const blob = new Blob([response.data], { type: "application/pdf" });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "ExamNotesAI.pdf";
    link.click();
    window.URL.revokeObjectURL(url);
  } catch (error) {
    throw new Error("PDF download failed");
  }
};
