export function getAuthHeaders() {
  const token = localStorage.getItem("token");
  if (!token) return {};
  
  return {
    Authorization: `Bearer ${token}`,
  };
}

export function isAuthenticated(): boolean {
  const token = localStorage.getItem("token");
  return !!token;
}

export function getUserRole(): string | null {
  const user = localStorage.getItem("user");
  if (!user) return null;
  
  try {
    const parsed = JSON.parse(user);
    return parsed.role;
  } catch {
    return null;
  }
}

export function hasRole(requiredRoles: string[]): boolean {
  const userRole = getUserRole();
  return userRole ? requiredRoles.includes(userRole) : false;
}
