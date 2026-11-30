export const PROJECT_STORAGE_KEY = "xquare-projects";

export function hasStoredProjectList() {
  if (typeof window === "undefined") return false;
  try {
    return window.localStorage.getItem(PROJECT_STORAGE_KEY) !== null;
  } catch {
    return false;
  }
}

// 임시 저장
export function getStoredProjects(): string[] {
  if (typeof window === "undefined") return [];

  try {
    const stored = window.localStorage.getItem(PROJECT_STORAGE_KEY);
    const projects = stored ? JSON.parse(stored) : [];
    return Array.isArray(projects)
      ? projects.filter(
          (project): project is string => typeof project === "string",
        )
      : [];
  } catch {
    return [];
  }
}

export function addStoredProject(name: string) {
  const projects = getStoredProjects();
  if (projects.includes(name)) return false;
  try {
    window.localStorage.setItem(
      PROJECT_STORAGE_KEY,
      JSON.stringify([...projects, name]),
    );
    return true;
  } catch {
    return false;
  }
}

export function renameStoredProject(currentName: string, nextName: string) {
  const projects = getStoredProjects();
  if (currentName === nextName) return true;
  if (projects.includes(nextName)) return false;

  try {
    window.localStorage.setItem(
      PROJECT_STORAGE_KEY,
      JSON.stringify(
        projects.map((project) =>
          project === currentName ? nextName : project,
        ),
      ),
    );
    return true;
  } catch {
    return false;
  }
}

export function removeStoredProject(name: string) {
  const projects = getStoredProjects();
  try {
    window.localStorage.setItem(
      PROJECT_STORAGE_KEY,
      JSON.stringify(projects.filter((project) => project !== name)),
    );
    return true;
  } catch {
    return false;
  }
}
