import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import api from "../services/api";
import { useAuth } from "./AuthContext";
import { useNotify } from "./NotificationContext";

const CRMContext = createContext(null);

export function CRMProvider({ children }) {
  const { isAuthenticated, can } = useAuth();
  const canAds = isAuthenticated && can("ads", "view");
  const { error: notifyError } = useNotify();
  const [leads, setLeads] = useState([]);
  const [properties, setProperties] = useState([]);
  const [agents, setAgents] = useState([]);
  const [users, setUsers] = useState([]);
  const [tickets, setTickets] = useState([]);
  const [callLogs, setCallLogs] = useState([]);
  const [company, setCompany] = useState(null);
  const [campaigns, setCampaigns] = useState([]);
  const [helpRequests, setHelpRequests] = useState([]);
  const [notices, setNotices] = useState([]);
  const [ads, setAds] = useState([]);
  const [loading, setLoading] = useState(false);
  const [serverOk, setServerOk] = useState(true);

  const refreshAll = useCallback(async () => {
    if (!isAuthenticated) return;
    setLoading(true);
    try {
      const [
        leadsData,
        propsData,
        agentsData,
        usersData,
        ticketsData,
        callsData,
        companyData,
        campsData,
        helpData,
        noticesData,
        adsData,
      ] = await Promise.all([
        api.get("leads"),
        api.get("properties"),
        api.get("agents"),
        api.get("users"),
        api.get("tickets"),
        api.get("callLogs"),
        api.get("company"),
        api.get("campaigns"),
        api.get("helpRequests"),
        api.get("notices"),
        canAds ? api.get("ads") : Promise.resolve([]),
      ]);
      setLeads(leadsData || []);
      setProperties(propsData || []);
      setAgents(agentsData || []);
      setUsers((usersData || []).map(withoutPassword));
      setTickets(ticketsData || []);
      setCallLogs(callsData || []);
      setCompany(
        Array.isArray(companyData) ? companyData[0] || null : companyData,
      );
      setCampaigns(campsData || []);
      setHelpRequests(helpData || []);
      setNotices(noticesData || []);
      setAds(adsData || []);
      setServerOk(true);
    } catch (e) {
      setServerOk(false);
      notifyError(e.message || "Failed to load CRM data");
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, canAds, notifyError]);

  useEffect(() => {
    if (isAuthenticated) refreshAll();
  }, [isAuthenticated, refreshAll]);

  useEffect(() => {
    if (!isAuthenticated) return undefined;
    const timer = setInterval(async () => {
      if (document.hidden) return;
      try {
        const fresh = await api.get("leads");
        if (Array.isArray(fresh)) setLeads(fresh);
      } catch {
        /* next tick will retry */
      }
    }, 30000);
    return () => clearInterval(timer);
  }, [isAuthenticated]);

  const mutate = useMemo(
    () => ({
      async addLead(data) {
        const item = await api.create("leads", data);
        setLeads((prev) => [...prev, item]);
        return item;
      },
      async updateLead(id, data) {
        const item = await api.patch("leads", id, data);
        setLeads((prev) =>
          prev.map((l) => (String(l.id) === String(id) ? item : l)),
        );
        return item;
      },
      async deleteLead(id) {
        await api.remove("leads", id);
        setLeads((prev) => prev.filter((l) => String(l.id) !== String(id)));
      },
      async addProperty(data) {
        const item = await api.create("properties", data);
        setProperties((prev) => [...prev, item]);
        return item;
      },
      async updateProperty(id, data) {
        const item = await api.patch("properties", id, data);
        setProperties((prev) =>
          prev.map((p) => (String(p.id) === String(id) ? item : p)),
        );
        return item;
      },
      async deleteProperty(id) {
        await api.remove("properties", id);
        setProperties((prev) =>
          prev.filter((p) => String(p.id) !== String(id)),
        );
      },
      async addAgent(data) {
        const item = await api.create("agents", data);
        setAgents((prev) => [...prev, item]);
        return item;
      },
      async updateAgent(id, data) {
        const item = await api.patch("agents", id, data);
        setAgents((prev) =>
          prev.map((a) => (String(a.id) === String(id) ? item : a)),
        );
        return item;
      },
      async deleteAgent(id) {
        await api.remove("agents", id);
        setAgents((prev) => prev.filter((a) => String(a.id) !== String(id)));
      },
      async addTicket(data) {
        const item = await api.create("tickets", data);
        setTickets((prev) => [...prev, item]);
        return item;
      },
      async updateTicket(id, data) {
        const item = await api.patch("tickets", id, data);
        setTickets((prev) =>
          prev.map((t) => (String(t.id) === String(id) ? item : t)),
        );
        return item;
      },
      async addCallLog(data) {
        const item = await api.create("callLogs", data);
        setCallLogs((prev) => [...prev, item]);
        return item;
      },
      async updateCompany(data) {
        const id = company?.id || "1";
        const item = await api.patch("company", id, data);
        setCompany(item);
        return item;
      },
      async addNotice(data) {
        const item = await api.create("notices", data);
        setNotices((prev) => [item, ...prev]);
        return item;
      },
      async addHelpRequest(data) {
        const item = await api.create("helpRequests", data);
        setHelpRequests((prev) => [item, ...prev]);
        return item;
      },
      async updateHelpRequest(id, data) {
        const item = await api.patch("helpRequests", id, data);
        setHelpRequests((prev) =>
          prev.map((h) => (String(h.id) === String(id) ? item : h)),
        );
        return item;
      },
      async addUser(data) {
        const item = await api.create("users", data);
        const safe = withoutPassword(item);
        setUsers((prev) => [...prev, safe]);
        return item;
      },
      async updateUser(id, data) {
        const item = await api.patch("users", id, data);
        const safe = withoutPassword(item);
        setUsers((prev) =>
          prev.map((u) => (String(u.id) === String(id) ? safe : u)),
        );
        return safe;
      },
      async deleteUser(id) {
        await api.remove("users", id);
        setUsers((prev) => prev.filter((u) => String(u.id) !== String(id)));
      },
      async addAd(data) {
        const item = await api.create("ads", data);
        setAds((prev) => [item, ...prev]);
        return item;
      },
      async updateAd(id, data) {
        const item = await api.patch("ads", id, data);
        setAds((prev) =>
          prev.map((a) => (String(a.id) === String(id) ? item : a)),
        );
        return item;
      },
      async deleteAd(id) {
        await api.remove("ads", id);
        setAds((prev) => prev.filter((a) => String(a.id) !== String(id)));
      },
      setUsers,
      setAgents,
    }),
    [company?.id],
  );

  const value = useMemo(
    () => ({
      leads,
      properties,
      agents,
      users,
      tickets,
      callLogs,
      company,
      campaigns,
      helpRequests,
      notices,
      ads,
      loading,
      serverOk,
      refreshAll,
      ...mutate,
    }),
    [
      ads,
      leads,
      properties,
      agents,
      users,
      tickets,
      callLogs,
      company,
      campaigns,
      helpRequests,
      notices,
      loading,
      serverOk,
      refreshAll,
      mutate,
    ],
  );

  return <CRMContext.Provider value={value}>{children}</CRMContext.Provider>;
}

export function useCRM() {
  const ctx = useContext(CRMContext);
  if (!ctx) throw new Error("useCRM must be used within CRMProvider");
  return ctx;
}
function withoutPassword(user) {
  const safeUser = { ...user };
  delete safeUser.password;
  return safeUser;
}
