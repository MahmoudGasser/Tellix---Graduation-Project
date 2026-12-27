const API_URL = "https://localhost:7172/api/CvTemplate";

/* =======================
   Types
======================= */

export interface CvTemplate {
  Id?: number;
  id?: number;
  name?: string;
  Name?: string;
  previewImageUrl?: string;
  PreviewImageUrl?: string;
  category?: string;
  Category?: string;
  style?: string;
  Style?: string;
  color?: string;
  Color?: string;
}

/* =======================
   API Calls
======================= */

export async function getTemplates(): Promise<CvTemplate[]> {
  const res = await fetch(API_URL);
  if (!res.ok) throw new Error("Failed to fetch templates");
  return res.json();
}

export async function getTemplateById(
  id: string | number
): Promise<CvTemplate | null> {
  try {
    const res = await fetch(`${API_URL}/${id}`);
    if (!res.ok) throw new Error("Failed to fetch template by id");
    return await res.json();
  } catch (err) {
    console.error("Error fetching template by id:", err);
    return null;
  }
}

export async function UploadCv(file: File): Promise<{ html: string } | null> {
  try {
    const formData = new FormData();
    formData.append("file", file);

    const token = localStorage.getItem("authToken");

    const res = await fetch(`${"https://localhost:7199"}/api/cv/convert`, {
      method: "POST",
      body: formData,
      headers: token
        ? {
            Authorization: `Bearer ${token}`, // 🔐 required if using JWT
          }
        : undefined,
    });

    if (!res.ok) {
      const errorText = await res.text();
      throw new Error(errorText || "Upload failed");
    }

    return await res.json();
  } catch (err) {
    console.error("Error uploading CV:", err);
    return null;
  }
}
export async function deleteUserCv(id: string | number) {
  try {
    const token = localStorage.getItem("authToken");
    const res = await fetch(`https://localhost:7242/api/UserCv/${id}`, {
      method: "DELETE",
      headers: { "Authorization": `Bearer ${token}` }
    });
    if (!res.ok) throw new Error("Failed to delete CV");
    return true;
  } catch (err) {
    console.error("Error deleting CV:", err);
    return false;
  }
}

export async function getUserCvById(id: string | number) {
  try {
    const token = localStorage.getItem("authToken");
    const res = await fetch(`https://localhost:7242/api/UserCv/${id}`, {
      headers: {
        "Accept": "application/json",
        "Authorization": `Bearer ${token}`
      }
    });
    if (!res.ok) throw new Error("Failed to fetch User CV");
    return await res.json();
  } catch (err) {
    console.error(err);
    return null;
  }
}


export async function saveCv(cvData: any) {
  try {
    let rawToken = localStorage.getItem("authToken");

    if (!rawToken) {
      alert("Please log in first. No token found in localStorage.");
      throw new Error("No token found");
    }


    const token = rawToken.replace(/^"(.*)"$/, '$1');

    console.log("Token sending to backend:", token);

    const hasId = cvData.id ?? cvData.Id;
    const method = hasId && hasId !== 0 ? "PUT" : "POST";

    const url = hasId && hasId !== 0
      ? `https://localhost:7242/api/UserCv/${hasId}`
      : "https://localhost:7242/api/UserCv";

    const res = await fetch(url, {
      method,
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`,
      },
      body: JSON.stringify(cvData),
    });

    if (!res.ok) {
      if (res.status === 401) {
        alert("Session expired or invalid token (401). Please clear localStorage and login again.");
      }
      throw new Error("Failed to save CV");
    }

    return await res.json();
  } catch (err) {
    console.error("Error saving CV:", err);
    return null;
  }
}

export async function getUserCVs() {
  try {
    const token = localStorage.getItem("authToken");

    const response = await fetch("https://localhost:7242/api/UserCv", {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      throw new Error("Failed to fetch user CVs");
    }

    const data = await response.json();
    return data;

  } catch (err) {
    console.error("Error fetching user CVs:", err);
    return null;
  }
}


