// portfolioApi.ts
const PORTFOLIO_API = "https://localhost:7097/api/portfolio"

function getAuthHeader(): HeadersInit {
  const token = localStorage.getItem("authToken");
  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  };
}

// ========== Load All Portfolios ==========
export async function loadPortfolios() {
  const res = await fetch(`${PORTFOLIO_API}/load`, {
    headers: getAuthHeader(),
  });

  if (!res.ok) throw new Error("Failed to load portfolios");
  return res.json(); // array
}

// ========== Load Single Portfolio ==========
export async function loadPortfolioById(id: number) {
  const res = await fetch(`${PORTFOLIO_API}/load/${id}`, {
    headers: getAuthHeader(),
  });

  if (!res.ok) throw new Error("Failed to load portfolio");
  return res.json();
}

// ========== Create New Portfolio ==========
export async function createPortfolio(payload: {
  templateId: string;
  data: string;
  sectionsOrder: string;
}) {
  const res = await fetch(`${PORTFOLIO_API}/save`, {
    method: "POST",
    headers: getAuthHeader(),
    body: JSON.stringify(payload),
  });

  if (!res.ok) throw new Error("Failed to create portfolio");
  return res.json(); // { message, id }
}

// ========== Update Existing Portfolio ==========
export async function updatePortfolio(
  id: number,
  payload: {
    templateId: string;
    data: string;
    sectionsOrder: string;
  }
) {
  const res = await fetch(`${PORTFOLIO_API}/save/${id}`, {
    method: "PUT",
    headers: getAuthHeader(),
    body: JSON.stringify(payload),
  });

  if (!res.ok) throw new Error("Failed to update portfolio");
  return res.json();
}

// ========== Delete Portfolio ==========
export async function deletePortfolio(id: number) {
  const res = await fetch(`${PORTFOLIO_API}/${id}`, {
    method: "DELETE",
    headers: getAuthHeader(),
  });

  if (!res.ok) throw new Error("Failed to delete portfolio");
  return res.json();
}

export const loadPortfolioByTemplate = async (templateId: string) => {
  const res = await fetch(
    `${PORTFOLIO_API}/load-by-template/${templateId}`,
    {
      headers: getAuthHeader(),
    }
  );
  
  if (res.status === 404) return null;
  if (!res.ok) throw new Error("Failed to load portfolio by template");
  
  return await res.json();
};

export const loadPublicPortfolioById = async (id: number) => {
  const response = await fetch(`https://localhost:7097/api/portfolio/public/${id}`); 
  if (!response.ok) {
    throw new Error('Portfolio not found');
  }
  return await response.json();
};