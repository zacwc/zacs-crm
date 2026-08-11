import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { Customer, CrmData, Job } from './types';
import * as storage from './storage';
import { makeSeed } from './seed';
import { nextOccurrence, uid, todayISO } from './logic';

interface Store {
  ready: boolean;
  customers: Customer[];
  jobs: Job[];

  addCustomer: (c: Omit<Customer, 'id' | 'createdAt'>) => Customer;
  updateCustomer: (c: Customer) => void;
  deleteCustomer: (id: string) => void;
  getCustomer: (id: string) => Customer | undefined;

  addJob: (j: Omit<Job, 'id' | 'createdAt'>) => Job;
  updateJob: (j: Job) => void;
  deleteJob: (id: string) => void;
  // Marks a job completed and, if it recurs, auto-creates the next booking.
  completeJob: (id: string) => Job | null;

  resetToSeed: () => void;
}

const StoreContext = createContext<Store | null>(null);

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [ready, setReady] = useState(false);
  const [data, setData] = useState<CrmData>({ customers: [], jobs: [] });

  // Load once on mount.
  useEffect(() => {
    (async () => {
      const loaded = await storage.load();
      setData(loaded ?? makeSeed());
      setReady(true);
    })();
  }, []);

  // Persist on every change (after initial load).
  const first = useRef(true);
  useEffect(() => {
    if (!ready) return;
    if (first.current) {
      first.current = false;
    }
    storage.save(data);
  }, [data, ready]);

  const api = useMemo<Store>(() => {
    const setCustomers = (fn: (c: Customer[]) => Customer[]) =>
      setData((d) => ({ ...d, customers: fn(d.customers) }));
    const setJobs = (fn: (j: Job[]) => Job[]) =>
      setData((d) => ({ ...d, jobs: fn(d.jobs) }));

    return {
      ready,
      customers: data.customers,
      jobs: data.jobs,

      addCustomer: (c) => {
        const customer: Customer = { ...c, id: uid(), createdAt: todayISO() };
        setCustomers((list) => [customer, ...list]);
        return customer;
      },
      updateCustomer: (c) =>
        setCustomers((list) => list.map((x) => (x.id === c.id ? c : x))),
      deleteCustomer: (id) => {
        setCustomers((list) => list.filter((x) => x.id !== id));
        setJobs((list) => list.filter((j) => j.customerId !== id));
      },
      getCustomer: (id) => data.customers.find((c) => c.id === id),

      addJob: (j) => {
        const job: Job = { ...j, id: uid(), createdAt: todayISO() };
        setJobs((list) => [job, ...list]);
        return job;
      },
      updateJob: (j) =>
        setJobs((list) => list.map((x) => (x.id === j.id ? j : x))),
      deleteJob: (id) => setJobs((list) => list.filter((x) => x.id !== id)),

      completeJob: (id) => {
        let created: Job | null = null;
        setJobs((list) => {
          const target = list.find((x) => x.id === id);
          if (!target) return list;
          const updated = list.map((x) =>
            x.id === id
              ? { ...x, status: 'completed' as const, completedAt: todayISO() }
              : x
          );
          // Auto-rebook the next occurrence for recurring work — this is the
          // engine that turns a completed contract job into future revenue.
          const next = nextOccurrence(target.scheduledDate, target.recurrence);
          if (next && target.recurrence !== 'none') {
            created = {
              ...target,
              id: uid(),
              scheduledDate: next,
              status: 'scheduled',
              createdAt: todayISO(),
              completedAt: undefined,
            };
            return [created, ...updated];
          }
          return updated;
        });
        return created;
      },

      resetToSeed: () => setData(makeSeed()),
    };
  }, [data, ready]);

  return <StoreContext.Provider value={api}>{children}</StoreContext.Provider>;
};

export const useStore = (): Store => {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used within StoreProvider');
  return ctx;
};
