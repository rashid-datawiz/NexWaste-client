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
  CreditCard,
  PlusCircle,
  RefreshCw,
  Scale,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  PaymentStatusBadge,
  RequestStatusBadge,
} from '@/components/ui/status-badge';
import { ApiClientError, customerApi } from '@/lib/api';
import { useAuth } from '@/providers/auth-provider';
import {
  REQUEST_STATUSES,
  type CustomerDashboardData,
  type ServiceArea,
} from '@/types';

const STATUS_COLORS: Record<string, string> = {
  REQUESTED: '#d97706',
  APPROVED: '#0284c7',
  SCHEDULED: '#4f46e5',
  COLLECTED: '#0d9488',
  AWAITING_PAYMENT: '#ea580c',
  PAID: '#16a34a',
  COMPLETED: '#064b2a',
  REJECTED: '#dc2626',
  CANCELLED: '#64748b',
};

export default function CustomerDashboardPage() {
  const { user } = useAuth();
  const [data, setData] = useState<CustomerDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await customerApi.getDashboard();
      setData(res.data);
    } catch (err) {
      setError(
        err instanceof ApiClientError
          ? err.message
          : 'Unable to load your dashboard summary.'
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
        <div className="h-72 rounded-[3px] bg-white border border-line" />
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

  const { summary, statusOverview, recentRequests } = data;

  const cards = [
    { label: 'Total Requests', value: summary.totalRequests, icon: ClipboardList, tone: 'bg-eco-mist text-forest' },
    { label: 'Pending Review', value: summary.pendingRequests, icon: Clock, tone: 'bg-amber-50 text-amber-700' },
    { label: 'Scheduled Pickups', value: summary.scheduledPickups, icon: CalendarClock, tone: 'bg-indigo-50 text-indigo-700' },
    { label: 'Completed Pickups', value: summary.completedCollections, icon: CheckCircle2, tone: 'bg-eco-light text-forest' },
    { label: 'Waste Collected', value: `${summary.totalWasteCollectedKg.toLocaleString()} kg`, icon: Scale, tone: 'bg-eco-mist text-forest' },
    {
      label: 'Total Paid',
      value: `$${summary.totalAmountPaid.toFixed(2)}`,
      icon: CreditCard,
      tone: 'bg-forest text-eco-lime',
    },
  ];

  const chartData = REQUEST_STATUSES.map((status) => ({
    status,
    label: status.replace(/_/g, ' '),
    count: statusOverview[status] ?? 0,
  }));

  const hasChartData = chartData.some((d) => d.count > 0);

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-[3px] bg-forest text-white p-6 sm:p-7 flex flex-col md:flex-row md:items-center md:justify-between gap-4 nw-dot-matrix"
      >
        <div>
          <span className="nw-eyebrow nw-eyebrow-light">Household &amp; Business Portal</span>
          <h2 className="mt-2 text-2xl sm:text-3xl font-extrabold tracking-[-0.03em] text-white">
            Welcome back, {user?.name?.split(' ')[0] ?? 'Member'}.
          </h2>
          <p className="mt-1 text-xs text-white/75">
            Schedule clean pickups, track operator weights, and settle verified Stripe invoices.
          </p>
        </div>

        <Link href="/dashboard/request-pickup" className="nw-btn-green !min-h-[44px] shrink-0">
          <PlusCircle className="h-4 w-4" />
          <span>Schedule New Pickup</span>
        </Link>
      </motion.div>

      {/* 6 Summary Cards */}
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

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Recent Requests */}
        <section className="xl:col-span-7 rounded-[3px] border border-[#dce8e0] bg-white p-5 sm:p-6 shadow-card-rest">
          <div className="flex items-center justify-between gap-2 pb-4 border-b border-[#e5ece8]">
            <div>
              <span className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-forest-mid">
                Activity Feed
              </span>
              <h3 className="text-lg font-extrabold text-forest">
                Recent Collection Requests
              </h3>
            </div>
            <Link
              href="/dashboard/requests"
              className="text-xs font-extrabold text-forest hover:text-forest-mid inline-flex items-center gap-1"
            >
              <span>View All</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {recentRequests.length === 0 ? (
            <div className="py-12 text-center space-y-3">
              <ClipboardList className="mx-auto h-8 w-8 text-forest-mid/40" />
              <p className="text-sm font-extrabold text-forest">
                No pickup requests yet.
              </p>
              <Link
                href="/dashboard/request-pickup"
                className="nw-btn-green !min-h-[40px] !px-4 !text-xs"
              >
                Book Your First Pickup
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-[#edf3ef]">
              {recentRequests.map((req) => {
                const area =
                  req.areaId && typeof req.areaId === 'object'
                    ? (req.areaId as ServiceArea)
                    : null;
                return (
                  <Link
                    key={req._id}
                    href={`/dashboard/requests/${req._id}`}
                    className="flex flex-wrap items-center justify-between gap-3 py-3.5 hover:bg-eco-mist/50 px-2 -mx-2 rounded-xs transition-colors"
                  >
                    <div className="min-w-0">
                      <p className="font-mono text-xs font-extrabold text-forest">
                        {req.requestNumber}
                      </p>
                      <p className="text-xs text-ink-muted truncate">
                        {area ? `${area.name}, ${area.city}` : req.pickupAddress} ·{' '}
                        {new Date(req.preferredDate).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <RequestStatusBadge status={req.status} />
                      <PaymentStatusBadge status={req.paymentStatus} />
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </section>

        {/* Status Overview Chart */}
        <section className="xl:col-span-5 rounded-[3px] border border-[#dce8e0] bg-white p-5 sm:p-6 shadow-card-rest">
          <div className="pb-4 border-b border-[#e5ece8]">
            <span className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-forest-mid">
              Lifecycle Snapshot
            </span>
            <h3 className="text-lg font-extrabold text-forest">
              Requests by Status
            </h3>
          </div>

          {!hasChartData ? (
            <div className="h-[240px] flex items-center justify-center text-xs text-ink-muted">
              Submit a request to see your status breakdown.
            </div>
          ) : (
            <div className="h-[260px] w-full pt-4">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={chartData.filter((d) => d.count > 0)}
                  margin={{ top: 8, right: 8, left: -16, bottom: 18 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5ece8" />
                  <XAxis
                    dataKey="label"
                    tick={{ fill: '#374151', fontSize: 10, fontWeight: 700 }}
                    angle={-15}
                    textAnchor="end"
                  />
                  <YAxis allowDecimals={false} tick={{ fill: '#64748b', fontSize: 11 }} />
                  <Tooltip
                    contentStyle={{
                      borderRadius: '3px',
                      borderColor: '#d6e5db',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="count" name="Requests" radius={[3, 3, 0, 0]}>
                    {chartData
                      .filter((d) => d.count > 0)
                      .map((entry) => (
                        <Cell
                          key={entry.status}
                          fill={STATUS_COLORS[entry.status] ?? '#064b2a'}
                        />
                      ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
