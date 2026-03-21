import type { User } from "../types";

export interface MockGoogleAccount {
  id: string;
  name: string;
  email: string;
  role: "user" | "clubAdmin" | "staff";
  clubId?: string;
}

export const mockGoogleAccounts: MockGoogleAccount[] = [
  {
    id: "1",
    name: "Alex Popescu",
    email: "alex@gmail.com",
    role: "user",
  },
  {
    id: "2",
    name: "Maria Ion",
    email: "maria@gmail.com",
    role: "clubAdmin",
    clubId: "club-1",
  },
  {
    id: "3",
    name: "Andrei Stanciu",
    email: "andrei@gmail.com",
    role: "staff",
    clubId: "club-1",
  },
];

const SELECTED_ACCOUNT_STORAGE_KEY = "selectedMockGoogleAccountEmail";

interface BetterAuthSessionUser {
  id: string;
  name?: string | null;
  email: string;
  image?: string | null;
}

const findRoleConfig = (email: string) =>
  mockGoogleAccounts.find(
    (account) => account.email.toLowerCase() === email.toLowerCase(),
  );

export const setSelectedMockGoogleAccount = (email: string) => {
  if (typeof window === "undefined") {
    return;
  }

  window.sessionStorage.setItem(SELECTED_ACCOUNT_STORAGE_KEY, email);
};

export const getSelectedMockGoogleAccount = () => {
  if (typeof window === "undefined") {
    return null;
  }

  const selectedEmail = window.sessionStorage.getItem(
    SELECTED_ACCOUNT_STORAGE_KEY,
  );

  return selectedEmail ? findRoleConfig(selectedEmail) || null : null;
};

export const clearSelectedMockGoogleAccount = () => {
  if (typeof window === "undefined") {
    return;
  }

  window.sessionStorage.removeItem(SELECTED_ACCOUNT_STORAGE_KEY);
};

export const mapSessionUserToAppUser = (
  sessionUser: BetterAuthSessionUser,
): User => {
  const selectedMockAccount = getSelectedMockGoogleAccount();
  const roleConfig = findRoleConfig(sessionUser.email) || selectedMockAccount;

  return {
    id: sessionUser.id,
    name:
      roleConfig?.name || sessionUser.name || sessionUser.email.split("@")[0],
    email: roleConfig?.email || sessionUser.email,
    avatar: sessionUser.image || undefined,
    role: roleConfig?.role || "user",
    clubId: roleConfig?.clubId,
  };
};
