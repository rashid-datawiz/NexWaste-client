'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  AlertCircle,
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  Recycle,
  RefreshCw,
  Scale,
  Truck,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { RequestStatusBadge } from '@/components/ui/status-badge';
import { ApiClientError, operatorApi } from '@/lib/api';
import { useAuth } from '@/providers/auth-provider';
import type { OperatorDashboardData, ServiceArea, UserProfile } from '@/types';

const FOREST = '#064b2a';
const ECO_LIME = '#65b741';
const FOREST_MID = '#25873d';
const SLATE = '#94a3b8';
const PIE_COLORS = ['#064b2a', '#25873d', '#65b741', '#0284c7', '#d97706'];

export default function OperatorDashboardPage() {
  const { user } = useAuth();
  const [data, setData] = useState<OperatorDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await operatorApi.getDashboard();
      setData(res.data);
    } catch (err) {
      setError(
        err instanceof ApiClientError
          ? err.message
          : 'Unable to load operator metrics.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-28 rounded-[3px] bg-white border border-line" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-28 rounded-[3px] bg-white border border-line" />
          ))}
        </div>
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
          <div className="h-72 rounded-[3px] bg-white border border-line" />
          <div className="h-72 rounded-[3px] bg-white border border-line" />
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="rounded-[3px] border border-red-200 bg-red-50 p-8 text-center space-y-4">
        <AlertCircle className="mx-auto h-8 w-8 text-red-600" />
        <p className="text-sm font-bold text-red-800">{error}</p>
        <button
          type="button"
          onClick={() => void loadDashboard()}
          className="nw-btn-dark !min-h-[40px] cursor-pointer"
        >
          <RefreshCw className="h-4 w-4" />
          <span>Retry</span>
        </button>
      </div>
    );
  }

  const { summary, charts, recentRequests } = data;

  const cards = [
    {
      label: 'Total Assigned',
      value: summary.totalAssignedRequests,
      icon: ClipboardList,
      tone: 'bg-eco-mist text-forest',
    },
    {
      label: 'New Assignments',
      value: summary.newAssignedRequests,
      icon: Truck,
      tone: 'bg-sky-50 text-sky-700',
    },
    {
      label: 'Scheduled Pickups',
      value: summary.scheduledPickups,
      icon: CalendarClock,
      tone: 'bg-indigo-50 text-indigo-700',
    },
    {
      label: 'Collected / Ready',
      value: summary.collectedRequests,
      icon: Recycle,
      tone: 'bg-amber-50 text-amber-700',
    },
    {
      label: 'Completed Jobs',
      value: summary.completedRequests,
      icon: CheckCircle2,
      tone: 'bg-eco-light text-forest',
    },
    {
      label: 'Total Collected',
      value: `${summary.totalCollectedWeightKg.toLocaleString()} kg`,
      icon: Scale,
      tone: 'bg-forest text-eco-lime',
    },
  ];

  const activeStatusData = charts.statusDistribution.filter((d) => d.count > 0);

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-[3px] bg-forest text-white p-6 sm:p-7 flex flex-col md:flex-row md:items-center md:justify-between gap-4 nw-dot-matrix"
      >
        <div>
          <span className="nw-eyebrow nw-eyebrow-light">Field Dispatch</span>
          <h2 className="mt-2 text-2xl sm:text-3xl font-extrabold tracking-[-0.03em] text-white">
            Welcome, {user?.name?.split(' ')[0] ?? 'Operator'}.
          </h2>
          <p className="mt-1 text-xs text-white/75">
            Confirm assigned pickup slots, weigh collected waste, and record
            mass-balanced recycling splits after payment verification.
          </p>
        </div>

        <Link
          href="/operator/requests"
          className="nw-btn-green !min-h-[44px] shrink-0"
        >
          <span>Open Assigned Queue</span>
          <ArrowRight className="h-4 w-4" />
        </Link>
      </motion.div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {cards.map((card, i) => {
          const Icon = card.icon;
          return (
            <motion.div
              key={card.label}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04 }}
              className="nw-card p-5 flex items-start justify-between gap-4"
            >
              <div>
                <p className="text-[11px] font-extrabold uppercase tracking-[0.12em] text-ink-muted">
                  {card.label}
                </p>
                <p className="mt-2 text-2xl sm:text-[28px] font-extrabold tracking-[-0.03em] text-forest">
                  {card.value}
                </p>
              </div>
              <span
                className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xs ${card.tone}`}
              >
                <Icon className="h-5 w-5" />
              </span>
            </motion.div>
          );
        })}
      </div>

      {/* 3 Operator Charts */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <section className="xl:col-span-6 rounded-[3px] border border-[#dce8e0] bg-white p-5 sm:p-6 shadow-card-rest">
          <span className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-forest-mid">
            Chart 01
          </span>
          <h3 className="mt-1 text-lg font-extrabold text-forest mb-4">
            Monthly Collection Stats
          </h3>
          {charts.collectionStats.length === 0 ? (
            <div className="h-[250px] flex items-center justify-center text-xs text-ink-muted">
              No collections logged yet.
            </div>
          ) : (
            <div className="h-[250px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={charts.collectionStats}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5ece8" />
                  <XAxis dataKey="month" tick={{ fontSize: 12, fontWeight: 600 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  <Bar
                    dataKey="collectedWeightKg"
                    name="Collected (kg)"
                    fill={FOREST}
                    radius={[3, 3, 0, 0]}
                  />
                  <Bar
                    dataKey="requests"
                    name="Pickups"
                    fill={ECO_LIME}
                    radius={[3, 3, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </section>

        <section className="xl:col-span-6 rounded-[3px] border border-[#dce8e0] bg-white p-5 sm:p-6 shadow-card-rest">
          <span className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-forest-mid">
            Chart 02
          </span>
          <h3 className="mt-1 text-lg font-extrabold text-forest mb-4">
            Category Distribution (kg)
          </h3>
          {charts.wasteCategoryDistribution.length === 0 ? (
            <div className="h-[250px] flex items-center justify-center text-xs text-ink-muted">
              No weighed category data yet.
            </div>
          ) : (
            <div className="h-[250px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={charts.wasteCategoryDistribution}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5ece8" />
                  <XAxis
                    dataKey="categoryName"
                    tick={{ fontSize: 11, fontWeight: 600 }}
                  />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  <Bar
                    dataKey="totalRecyclableWeightKg"
                    name="Recyclable (kg)"
                    stackId="a"
                    fill={ECO_LIME}
                  />
                  <Bar
                    dataKey="totalNonRecyclableWeightKg"
                    name="Non-Recyclable (kg)"
                    stackId="a"
                    fill={SLATE}
                    radius={[3, 3, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </section>

        <section className="xl:col-span-5 rounded-[3px] border border-[#dce8e0] bg-white p-5 sm:p-6 shadow-card-rest">
          <span className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-forest-mid">
            Chart 03
          </span>
          <h3 className="mt-1 text-lg font-extrabold text-forest mb-4">
            Assigned Status Mix
          </h3>
          {activeStatusData.length === 0 ? (
            <div className="h-[240px] flex items-center justify-center text-xs text-ink-muted">
              No assigned jobs yet.
            </div>
          ) : (
            <div className="h-[240px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={activeStatusData}
                    dataKey="count"
                    nameKey="status"
                    cx="50%"
                    cy="48%"
                    innerRadius={56}
                    outerRadius={88}
                    paddingAngle={3}
                  >
                    {activeStatusData.map((entry, idx) => (
                      <Cell
                        key={entry.status}
                        fill={PIE_COLORS[idx % PIE_COLORS.length] ?? FOREST_MID}
                      />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </section>

        <section className="xl:col-span-7 rounded-[3px] border border-[#dce8e0] bg-white p-5 sm:p-6 shadow-card-rest">
          <div className="flex items-center justify-between pb-4 border-b border-[#e5ece8]">
            <div>
              <span className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-forest-mid">
                Recent Activity
              </span>
              <h3 className="text-lg font-extrabold text-forest">
                Latest Assigned Pickups
              </h3>
            </div>
            <Link
              href="/operator/requests"
              className="text-xs font-extrabold text-forest hover:text-forest-mid inline-flex items-center gap-1"
            >
              <span>View All</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {recentRequests.length === 0 ? (
            <div className="py-12 text-center text-xs text-ink-muted">
              No pickup jobs have been assigned to you yet.
            </div>
          ) : (
            <div className="divide-y divide-[#edf3ef]">
              {recentRequests.map((req) => {
                const customer =
                  req.customerId && typeof req.customerId === 'object'
                    ? (req.customerId as UserProfile)
                    : null;
                const area =
                  req.areaId && typeof req.areaId === 'object'
                    ? (req.areaId as ServiceArea)
                    : null;
                return (
                  <Link
                    key={req._id}
                    href={`/operator/requests/${req._id}`}
                    className="flex flex-wrap items-center justify-between gap-2 py-3.5 hover:bg-eco-mist/50 px-2 -mx-2 rounded-xs transition-colors"
                  >
                    <div className="min-w-0">
                      <p className="font-mono text-xs font-extrabold text-forest">
                        {req.requestNumber}
                      </p>
                      <p className="text-xs text-ink-muted truncate">
                        {customer?.name ?? 'Customer'} ·{' '}
                        {area ? `${area.name}, ${area.city}` : req.pickupAddress}
                      </p>
                    </div>
                    <RequestStatusBadge status={req.status} />
                  </Link>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
