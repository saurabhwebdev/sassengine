import { create } from "zustand";
import api from "../lib/api";

interface Organization {
  id: string;
  name: string;
  slug: string;
  logoUrl?: string;
  plan: string;
  isActive: boolean;
}

interface OrgMembership {
  org: Organization;
  role: string;
  joinedAt: string;
}

interface Member {
  id: string;
  role: string;
  joinedAt: string;
  user: {
    id: string;
    name: string;
    email: string;
    avatarUrl?: string;
  };
}

interface OrgState {
  organizations: OrgMembership[];
  currentOrg: Organization | null;
  members: Member[];
  isLoading: boolean;
  setCurrentOrg: (org: Organization) => void;
  fetchOrganizations: () => Promise<void>;
  createOrganization: (name: string) => Promise<void>;
  fetchMembers: () => Promise<void>;
  inviteMember: (email: string, role: string) => Promise<void>;
  removeMember: (memberId: string) => Promise<void>;
}

function getHeaders(orgId?: string) {
  return orgId ? { "x-org-id": orgId } : {};
}

export const useOrgStore = create<OrgState>((set, get) => ({
  organizations: [],
  currentOrg: null,
  members: [],
  isLoading: false,

  setCurrentOrg: (org) => {
    set({ currentOrg: org });
    localStorage.setItem("currentOrgId", org.id);
  },

  fetchOrganizations: async () => {
    set({ isLoading: true });
    try {
      const { data } = await api.get("/organizations");
      set({ organizations: data.organizations, isLoading: false });

      // Auto-select saved org or first org
      const savedOrgId = localStorage.getItem("currentOrgId");
      const current = get().currentOrg;
      if (!current && data.organizations.length > 0) {
        const saved = data.organizations.find(
          (m: OrgMembership) => m.org.id === savedOrgId
        );
        set({ currentOrg: saved?.org || data.organizations[0].org });
      }
    } catch {
      set({ isLoading: false });
    }
  },

  createOrganization: async (name) => {
    const { data } = await api.post("/organizations", { name });
    await get().fetchOrganizations();
    set({ currentOrg: data.organization });
  },

  fetchMembers: async () => {
    const org = get().currentOrg;
    if (!org) return;
    try {
      const { data } = await api.get("/organizations/members", {
        headers: getHeaders(org.id),
      });
      set({ members: data.members });
    } catch (e) {
      console.error("Fetch members error:", e);
    }
  },

  inviteMember: async (email, role) => {
    const org = get().currentOrg;
    if (!org) return;
    await api.post(
      "/organizations/invite",
      { email, role },
      { headers: getHeaders(org.id) }
    );
  },

  removeMember: async (memberId) => {
    const org = get().currentOrg;
    if (!org) return;
    await api.delete(`/organizations/members/${memberId}`, {
      headers: getHeaders(org.id),
    });
    await get().fetchMembers();
  },
}));
