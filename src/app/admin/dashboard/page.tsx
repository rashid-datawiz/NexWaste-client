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
  Clock,
  DollarSign,
  Recycle,
  RefreshCw,
  Scale,
  Truck,
  Users,
} from 'lucide-react';
import {
  Area,
  AreaChart,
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
import { adminApi, ApiClientError } from '@/lib/api';
import type { AdminDashboardData } from '@/types';

const FOREST = '#064b2a';
const FOREST_MID = '#25873d';
const ECO_LIME = '#65b741';
const SLATE_NON = '#94a3b8';
const AMBER = '#d97706';
const SKY = '#0284c7';
const INDIGO = '#4f46e5';
const RED = '#dc2626';

const STATUS_BAR_COLORS: Record<string, string> = {
  REQUESTED: AMBER,
  APPROVED: SKY,
  SCHEDULED: INDIGO,
  COLLECTED: '#0d9488',
  AWAITING_PAYMENT: '#ea580c',
  PAID: '#16a34a',
  COMPLETED: FOREST,
  REJECTED: RED,
  CANCELLED: '#64748b',
};

function DashboardSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="h-24 rounded-[3px] bg-white border border-line" />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {Array.from({ length: 9 }).map((_, idx) => (
          <div
            key={idx}
            className="h-28 rounded-[3px] bg-white border border-line p-5"
          />
        ))}
      </div>
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        {Array.from({ length: 4 }).map((_, idx) => (
          <div
            key={idx}
            className="h-80 rounded-[3px] bg-white border border-line"
          />
        ))}
      </div>
    </div>
  );
}

function EmptyChart({ message }: { message: string }) {
  return (
    <div className="h-[260px] flex flex-col items-center justify-center text-center px-6 rounded-xs border border-dashed border-[#cde0d3] bg-eco-mist/50">
      <Recycle className="h-7 w-7 text-forest-mid/50 mb-2" />
      <p className="text-xs font-bold text-forest">{message}</p>
      <p className="mt-1 text-[11px] text-ink-muted">
        Data updates live as collections and payments are recorded.
      </p>
    </div>
  );
}

function ChartCard({
  eyebrow,
  title,
  subtitle,
  children,
}: {
  eyebrow: string;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-[3px] border border-[#dce8e0] bg-white p-5 sm:p-6 shadow-card-rest">
      <div className="mb-5 flex flex-wrap items-start justify-between gap-2">
        <div>
          <span className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-forest-mid">
            {eyebrow}
          </span>
          <h2 className="mt-1 text-lg font-extrabold tracking-[-0.02em] text-forest">
            {title}
          </h2>
          {subtitle && (
            <p className="mt-0.5 text-xs text-ink-muted">{subtitle}</p>
          )}
        </div>
      </div>
      {children}
    </section>
  );
}

export default function AdminDashboardPage() {
  const [data, setData] = useState<AdminDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadDashboard = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    setError(null);

    try {
      const response = await adminApi.getDashboard();
      setData(response.data);
    } catch (err) {
      setError(
        err instanceof ApiClientError
          ? err.message
          : 'Unable to load admin analytics right now.'
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  if (loading) {
    return <DashboardSkeleton />;
  }

  if (error || !data) {
    return (
      <div className="rounded-[3px] border border-red-200 bg-red-50 p-8 text-center space-y-4">
        <AlertCircle className="mx-auto h-8 w-8 text-red-600" />
        <div>
          <h2 className="text-lg font-extrabold text-red-900">
            Analytics Unavailable
          </h2>
          <p className="mt-1 text-sm text-red-700">{error}</p>
        </div>
        <button
          type="button"
          onClick={() => void loadDashboard()}
          className="nw-btn-dark !min-h-[40px] cursor-pointer"
        >
          <RefreshCw className="h-4 w-4" />
          <span>Retry Loading</span>
        </button>
      </div>
    );
  }

  const { summary, analytics } = data;

  const kpiCards = [
    {
      label: 'Total Customers',
      value: summary.totalCustomers.toLocaleString(),
      icon: Users,
      tone: 'bg-eco-mist text-forest',
      note: 'Registered accounts',
    },
    {
      label: 'Field Operators',
      value: summary.totalOperators.toLocaleString(),
      icon: Truck,
      tone: 'bg-eco-light text-forest',
      note: 'Active & historical',
    },
    {
      label: 'Total Requests',
      value: summary.totalCollectionRequests.toLocaleString(),
      icon: ClipboardList,
      tone: 'bg-eco-mist text-forest',
      note: 'All lifecycle stages',
    },
    {
      label: 'Pending Requests',
      value: summary.pendingRequests.toLocaleString(),
      icon: Clock,
      tone: 'bg-amber-50 text-amber-700',
      note: 'Awaiting approval',
    },
    {
      label: 'Scheduled Pickups',
      value: summary.scheduledPickups.toLocaleString(),
      icon: CalendarClock,
      tone: 'bg-indigo-50 text-indigo-700',
      note: 'Confirmed route slots',
    },
    {
      label: 'Completed Requests',
      value: summary.completedRequests.toLocaleString(),
      icon: CheckCircle2,
      tone: 'bg-emerald-50 text-emerald-700',
      note: 'Sorted & certified',
    },
    {
      label: 'Waste Collected',
      value: `${summary.totalWasteCollectedKg.toLocaleString()} kg`,
      icon: Scale,
      tone: 'bg-eco-mist text-forest',
      note: 'Verified actual weight',
    },
    {
      label: 'Waste Recycled',
      value: `${summary.totalRecycledWasteKg.toLocaleString()} kg`,
      icon: Recycle,
      tone: 'bg-eco-light text-forest',
      note: `${analytics.recycledVsNonRecyclable.recyclingRatePercent}% recovery rate`,
    },
    {
      label: 'Total Revenue',
      value: `$${summary.totalRevenue.toLocaleString(undefined, {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })}`,
      icon: DollarSign,
      tone: 'bg-forest text-eco-lime',
      note: 'Verified PAID invoices',
    },
  ];

  const pieData = [
    {
      name: 'Recyclable',
      value: analytics.recycledVsNonRecyclable.recyclableWeightKg,
    },
    {
      name: 'Non-Recyclable',
      value: analytics.recycledVsNonRecyclable.nonRecyclableWeightKg,
    },
  ].filter((row) => row.value > 0);

  const statusChartData = analytics.requestStatusDistribution.map((row) => ({
    ...row,
    label: row.status.replace(/_/g, ' '),
  }));

  const hasStatusData = statusChartData.some((r) => r.count > 0);

  return (
    <div className="space-y-6">
      {/* Executive Header Band */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-[3px] bg-forest text-white p-6 sm:p-7 flex flex-col md:flex-row md:items-center md:justify-between gap-4 nw-dot-matrix"
      >
        <div>
          <span className="nw-eyebrow nw-eyebrow-light">
            Live MongoDB Aggregations
          </span>
          <h2 className="mt-2 text-2xl sm:text-3xl font-extrabold tracking-[-0.03em] text-white">
            Operations &amp; Recycling Telemetry
          </h2>
          <p className="mt-1 text-xs text-white/75">
            Last computed:{' '}
            {new Date(data.generatedAt).toLocaleString(undefined, {
              dateStyle: 'medium',
              timeStyle: 'short',
            })}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            disabled={refreshing}
            onClick={() => void loadDashboard(true)}
            className="nw-btn-ghost-light !min-h-[42px] !px-4 !py-2 !text-xs cursor-pointer disabled:opacity-60"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`}
            />
            <span>Refresh Metrics</span>
          </button>
          <Link
            href="/admin/requests"
            className="nw-btn-green !min-h-[42px] !px-4 !py-2 !text-xs"
          >
            <span>Review Pending Requests</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </motion.div>

      {/* 9 Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {kpiCards.map((card, index) => {
          const Icon = card.icon;
          return (
            <motion.div
              key={card.label}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.03 }}
              className="nw-card p-5 flex items-start justify-between gap-4"
            >
              <div className="min-w-0">
                <p className="text-[11px] font-extrabold uppercase tracking-[0.12em] text-ink-muted">
                  {card.label}
                </p>
                <p className="mt-2 text-2xl sm:text-[28px] font-extrabold tracking-[-0.03em] text-forest">
                  {card.value}
                </p>
                <p className="mt-1 text-xs font-medium text-ink-muted">
                  {card.note}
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

      {/* Challenge 3 Recharts Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* 1. Waste by Category (Stacked Bar) */}
        <div className="xl:col-span-8">
          <ChartCard
            eyebrow="Aggregation 01"
            title="Collected Waste by Category (kg)"
            subtitle="Comparison of recyclable vs non-recyclable tonnage per waste stream."
          >
            {analytics.wasteByCategory.length === 0 ? (
              <EmptyChart message="No weighed collections recorded yet." />
            ) : (
              <div className="h-[290px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={analytics.wasteByCategory}
                    margin={{ top: 8, right: 12, left: -8, bottom: 8 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5ece8" />
                    <XAxis
                      dataKey="categoryName"
                      tick={{ fill: '#374151', fontSize: 12, fontWeight: 600 }}
                      axisLine={{ stroke: '#cbd8d0' }}
                    />
                    <YAxis
                      tick={{ fill: '#64748b', fontSize: 11 }}
                      axisLine={{ stroke: '#cbd8d0' }}
                    />
                    <Tooltip
                      contentStyle={{
                        borderRadius: '3px',
                        borderColor: '#d6e5db',
                        fontSize: '12px',
                      }}
                    />
                    <Legend wrapperStyle={{ fontSize: '12px' }} />
                    <Bar
                      dataKey="recyclableWeightKg"
                      name="Recyclable (kg)"
                      stackId="a"
                      fill={ECO_LIME}
                      radius={[0, 0, 0, 0]}
                    />
                    <Bar
                      dataKey="nonRecyclableWeightKg"
                      name="Non-Recyclable (kg)"
                      stackId="a"
                      fill={FOREST}
                      radius={[3, 3, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </ChartCard>
        </div>

        {/* 2. Recyclable vs Non-Recyclable (Pie) */}
        <div className="xl:col-span-4">
          <ChartCard
            eyebrow="Aggregation 02"
            title="Recyclable vs Non-Recyclable"
            subtitle={`Overall recovery rate: ${analytics.recycledVsNonRecyclable.recyclingRatePercent}%`}
          >
            {pieData.length === 0 ? (
              <EmptyChart message="No processed recycling records yet." />
            ) : (
              <div className="h-[290px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="46%"
                      innerRadius={62}
                      outerRadius={94}
                      paddingAngle={3}
                    >
                      <Cell fill={ECO_LIME} />
                      <Cell fill={SLATE_NON} />
                    </Pie>
                    <Tooltip
                      formatter={(val: number) => `${val.toLocaleString()} kg`}
                      contentStyle={{
                        borderRadius: '3px',
                        borderColor: '#d6e5db',
                        fontSize: '12px',
                      }}
                    />
                    <Legend wrapperStyle={{ fontSize: '12px' }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            )}
          </ChartCard>
        </div>

        {/* 3. Monthly Waste Collection Stats */}
        <div className="xl:col-span-6">
          <ChartCard
            eyebrow="Aggregation 03"
            title="Monthly Waste Collection (kg)"
            subtitle="Collected vs recycled weight trend aggregated by month."
          >
            {analytics.monthlyCollectionStats.length === 0 ? (
              <EmptyChart message="No monthly collection trend available yet." />
            ) : (
              <div className="h-[280px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={analytics.monthlyCollectionStats}
                    margin={{ top: 8, right: 12, left: -8, bottom: 8 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5ece8" />
                    <XAxis
                      dataKey="month"
                      tick={{ fill: '#374151', fontSize: 12, fontWeight: 600 }}
                    />
                    <YAxis tick={{ fill: '#64748b', fontSize: 11 }} />
                    <Tooltip
                      contentStyle={{
                        borderRadius: '3px',
                        borderColor: '#d6e5db',
                        fontSize: '12px',
                      }}
                    />
                    <Legend wrapperStyle={{ fontSize: '12px' }} />
                    <Bar
                      dataKey="collectedWeightKg"
                      name="Collected (kg)"
                      fill={FOREST}
                      radius={[3, 3, 0, 0]}
                    />
                    <Bar
                      dataKey="recyclableWeightKg"
                      name="Recycled (kg)"
                      fill={ECO_LIME}
                      radius={[3, 3, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </ChartCard>
        </div>

        {/* 4. Monthly Revenue */}
        <div className="xl:col-span-6">
          <ChartCard
            eyebrow="Aggregation 04"
            title="Monthly Revenue (PAID)"
            subtitle="Verified Stripe Checkout revenue aggregated by payment month."
          >
            {analytics.monthlyRevenue.length === 0 ? (
              <EmptyChart message="No verified PAID invoices recorded yet." />
            ) : (
              <div className="h-[280px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={analytics.monthlyRevenue}
                    margin={{ top: 8, right: 12, left: -4, bottom: 8 }}
                  >
                    <defs>
                      <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor={FOREST_MID} stopOpacity={0.35} />
                        <stop offset="95%" stopColor={FOREST_MID} stopOpacity={0.02} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5ece8" />
                    <XAxis
                      dataKey="month"
                      tick={{ fill: '#374151', fontSize: 12, fontWeight: 600 }}
                    />
                    <YAxis
                      tick={{ fill: '#64748b', fontSize: 11 }}
                      tickFormatter={(v) => `$${v}`}
                    />
                    <Tooltip
                      formatter={(val: number) => `$${val.toFixed(2)}`}
                      contentStyle={{
                        borderRadius: '3px',
                        borderColor: '#d6e5db',
                        fontSize: '12px',
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="revenue"
                      name="Revenue ($)"
                      stroke={FOREST}
                      strokeWidth={2.5}
                      fill="url(#revGrad)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            )}
          </ChartCard>
        </div>

        {/* 5. Area-Wise Collection Statistics */}
        <div className="xl:col-span-6">
          <ChartCard
            eyebrow="Aggregation 05"
            title="Area-Wise Collection Statistics"
            subtitle="Total requests and collected weight across active service zones."
          >
            {analytics.areaWiseStats.length === 0 ? (
              <EmptyChart message="No service-area pickup statistics yet." />
            ) : (
              <div className="h-[280px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={analytics.areaWiseStats}
                    layout="vertical"
                    margin={{ top: 4, right: 20, left: 20, bottom: 4 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5ece8" />
                    <XAxis type="number" tick={{ fill: '#64748b', fontSize: 11 }} />
                    <YAxis
                      type="category"
                      dataKey="areaName"
                      width={110}
                      tick={{ fill: '#374151', fontSize: 11.5, fontWeight: 600 }}
                    />
                    <Tooltip
                      contentStyle={{
                        borderRadius: '3px',
                        borderColor: '#d6e5db',
                        fontSize: '12px',
                      }}
                    />
                    <Legend wrapperStyle={{ fontSize: '12px' }} />
                    <Bar
                      dataKey="totalRequests"
                      name="Requests"
                      fill={FOREST_MID}
                      radius={[0, 3, 3, 0]}
                    />
                    <Bar
                      dataKey="totalCollectedWeightKg"
                      name="Collected (kg)"
                      fill={ECO_LIME}
                      radius={[0, 3, 3, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </ChartCard>
        </div>

        {/* 6. Recycling Center Performance */}
        <div className="xl:col-span-6">
          <ChartCard
            eyebrow="Aggregation 06"
            title="Recycling Center Performance"
            subtitle="Recyclable vs non-recyclable tonnage sorted per facility."
          >
            {analytics.recyclingCenterPerformance.length === 0 ? (
              <EmptyChart message="No recycling center sorting logs yet." />
            ) : (
              <div className="h-[280px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={analytics.recyclingCenterPerformance}
                    margin={{ top: 8, right: 12, left: -8, bottom: 8 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5ece8" />
                    <XAxis
                      dataKey="centerName"
                      tick={{ fill: '#374151', fontSize: 11, fontWeight: 600 }}
                    />
                    <YAxis tick={{ fill: '#64748b', fontSize: 11 }} />
                    <Tooltip
                      contentStyle={{
                        borderRadius: '3px',
                        borderColor: '#d6e5db',
                        fontSize: '12px',
                      }}
                    />
                    <Legend wrapperStyle={{ fontSize: '12px' }} />
                    <Bar
                      dataKey="recyclableWeightKg"
                      name="Recyclable (kg)"
                      fill={ECO_LIME}
                      radius={[3, 3, 0, 0]}
                    />
                    <Bar
                      dataKey="nonRecyclableWeightKg"
                      name="Non-Recyclable (kg)"
                      fill={SLATE_NON}
                      radius={[3, 3, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </ChartCard>
        </div>

        {/* 7. Collection Request Status Distribution */}
        <div className="xl:col-span-12">
          <ChartCard
            eyebrow="Aggregation 07"
            title="Collection Request Status Distribution"
            subtitle="Full lifecycle breakdown across all 9 NexWaste state-machine statuses."
          >
            {!hasStatusData ? (
              <EmptyChart message="No collection requests submitted yet." />
            ) : (
              <div className="h-[270px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={statusChartData}
                    margin={{ top: 8, right: 12, left: -10, bottom: 20 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5ece8" />
                    <XAxis
                      dataKey="label"
                      tick={{ fill: '#374151', fontSize: 10.5, fontWeight: 700 }}
                      angle={-15}
                      textAnchor="end"
                    />
                    <YAxis
                      allowDecimals={false}
                      tick={{ fill: '#64748b', fontSize: 11 }}
                    />
                    <Tooltip
                      contentStyle={{
                        borderRadius: '3px',
                        borderColor: '#d6e5db',
                        fontSize: '12px',
                      }}
                    />
                    <Bar dataKey="count" name="Requests" radius={[3, 3, 0, 0]}>
                      {statusChartData.map((entry) => (
                        <Cell
                          key={entry.status}
                          fill={STATUS_BAR_COLORS[entry.status] ?? FOREST}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </ChartCard>
        </div>
      </div>
    </div>
  );
}
