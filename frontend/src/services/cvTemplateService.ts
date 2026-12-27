const API_URL = "https://localhost:5129/api/CvTemplate";

// src/services/cvTemplateService.js
export async function getTemplates() {
  const res = await fetch("https://localhost:5129/api/CvTemplate");
  if (!res.ok) throw new Error("Failed to fetch templates");
  return res.json();
}

export async function getTemplateById(id: string | number) {
  try {
    const res = await fetch(`${API_URL}/${id}`);
    if (!res.ok) throw new Error("Failed to fetch template by id");
    return await res.json();
  } catch (err) {
    console.error("Error fetching template by id:", err);
    return null;
  }
}
export async function saveCv(cvData: any) {
  try {
    const hasId = cvData.id ?? cvData.Id;

    const method = hasId && hasId !== 0 ? "PUT" : "POST";

    const url = hasId && hasId !== 0
      ? `https://localhost:7242/api/UserCv/${hasId}`
      : "https://localhost:7242/api/UserCv";

    const token = localStorage.getItem("authToken");

    const res = await fetch(url, {
      method,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(cvData),
    });

    if (!res.ok) {
      throw new Error("Failed to save CV");
    }

    return await res.json();
  } catch (err) {
    console.error("Error saving CV:", err);
    return null;
  }
}
export async function getUserCvById(id: string) {
  const token = localStorage.getItem("authToken");

  const res = await fetch(`https://localhost:7242/api/UserCv/${id}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!res.ok) throw new Error("Failed to fetch CV");

  return res.json();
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

// export async function saveUserCv(cvData: any) {
//   try {
//     const method = cvData.Id && cvData.Id !== 0 ? "PUT" : "POST";
//     const url = cvData.Id && cvData.Id !== 0 ? `${API_URL}/${cvData.Id}` : API_URL;

//     const res = await fetch(url, {
//       method,
//       headers: { "Content-Type": "application/json" },
//       body: JSON.stringify(cvData),
//     });

//     if (!res.ok) throw new Error("Failed to save user CV");
//     return await res.json();
//   } catch (err) {
//     console.error("Error saving user CV:", err);
//     return null;
//   }
// }

