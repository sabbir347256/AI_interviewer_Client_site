import React, { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router";
import {
  ArrowRight,
  Award,
  Calendar,
  Download,
  Loader2,
  Plus,
  SlidersHorizontal,
  Sparkles,
  Trophy,
} from "lucide-react";
import axiosInstance from "../../../lib/axiosInstance";

const getInitials = (name = "") =>
  name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("") || "C";

const Talent = () => {
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [showFilters, setShowFilters] = useState(false);

  const { data, isLoading, error } = useQuery({
    queryKey: ["talentLeaderboard", search, roleFilter],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (search.trim()) params.set("search", search.trim());
      if (roleFilter.trim()) params.set("role", roleFilter.trim());
      const query = params.toString();
      const response = await axiosInstance.get(
        query ? `/talent?${query}` : "/talent",
      );
      return response.data.data;
    },
  });

  const statsData = useMemo(() => {
    const stats = data?.stats || {};
    return [
      {
        label: "Participants",
        value: String(stats.totalParticipants ?? 0),
        change: `${stats.completedInterviews ?? 0} runs`,
      },
      {
        label: "Completed Today",
        value: String(stats.interviewsToday ?? 0),
        isIcon: true,
      },
      {
        label: "Average Score",
        value: `${stats.avgScore ?? 0}%`,
        hasLine: true,
      },
      {
        label: "Highest Score",
        value: `${stats.topScore ?? 0}/100`,
        badge: "Leaderboard",
      },
    ];
  }, [data?.stats]);

  const candidatesList = data?.candidates || [];
  const retention = data?.retention || {
    culturalFitScore: 0,
    onboardingPotential: 0,
    bars: [],
  };

  const handleExportCsv = () => {
    if (!candidatesList.length) return;
    const headers = [
      "Rank",
      "Name",
      "Role",
      "Score",
      "Content",
      "Fluency",
      "Expression",
      "Attempts",
    ];
    const rows = candidatesList.map((c) => [
      c.rank,
      `"${c.name}"`,
      `"${c.role}"`,
      c.score ?? 0,
      c.contentScore ?? 0,
      c.fluencyScore ?? 0,
      c.expressionScore ?? 0,
      c.attemptsCount ?? 1,
    ]);
    const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "talent-leaderboard.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  if (isLoading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center bg-[#F8F9FD]">
        <Loader2 className="animate-spin text-[#6366F1]" size={36} />
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 text-center text-rose-600 font-medium bg-rose-50 rounded-2xl max-w-md mx-auto mt-12 border border-rose-100">
        Failed to load talent leaderboard.
      </div>
    );
  }

  return (
    <div className="w-full py-4 bg-[#F8F9FD] min-h-screen space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#1E2640]">
            Talent Leaderboard
          </h1>
          <p className="text-xs sm:text-sm text-gray-500 font-normal mt-1 max-w-2xl">
            Ranked from highest to lowest score across all completed AI
            interviews so everyone can benchmark their progress.
          </p>
        </div>
        <div className="flex items-center gap-2.5 self-start sm:self-center shrink-0">
          <button
            type="button"
            onClick={() => setShowFilters((prev) => !prev)}
            className="flex items-center gap-1.5 bg-white border border-gray-200 text-gray-600 text-xs font-semibold px-3.5 py-2 rounded-xl shadow-2xs hover:bg-gray-50 hover:border-gray-300 transition-colors uppercase tracking-wider"
          >
            <SlidersHorizontal size={14} />
            <span>Filters</span>
          </button>
          <button
            type="button"
            onClick={handleExportCsv}
            className="flex items-center gap-1.5 bg-white border border-gray-200 text-gray-600 text-xs font-semibold px-3.5 py-2 rounded-xl shadow-2xs hover:bg-gray-50 hover:border-gray-300 transition-colors uppercase tracking-wider"
          >
            <Download size={14} />
            <span>Export</span>
          </button>
        </div>
      </div>

      {showFilters && (
        <div className="bg-white border border-gray-200/80 rounded-2xl p-4 flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search candidate, role, or tag..."
            className="flex-1 bg-[#F8F9FD] border border-gray-200 rounded-xl px-4 py-2 text-sm text-[#1E2640] focus:outline-none focus:border-[#6366F1]"
          />
          <input
            type="text"
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            placeholder="Filter by job role..."
            className="bg-[#F8F9FD] border border-gray-200 rounded-xl px-4 py-2 text-sm text-[#1E2640] focus:outline-none focus:border-[#6366F1]"
          />
        </div>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statsData.map((stat) => (
          <div
            key={stat.label}
            className="bg-white border border-gray-200/80 hover:border-gray-300 hover:shadow-sm transition-all p-4 rounded-2xl shadow-2xs relative flex flex-col justify-between min-h-[92px]"
          >
            <span className="text-[11px] font-semibold text-gray-500 uppercase tracking-wider block">
              {stat.label}
            </span>
            <div className="flex items-baseline gap-2 mt-2">
              <span className="text-xl sm:text-2xl font-bold text-[#1E2640]">
                {stat.value}
              </span>
              {stat.change && (
                <span className="text-[11px] font-semibold text-[#6366F1] bg-[#EEF2FF] px-2 py-0.5 rounded-full">
                  {stat.change}
                </span>
              )}
              {stat.badge && (
                <span className="text-[10px] font-semibold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full uppercase tracking-wider">
                  {stat.badge}
                </span>
              )}
              {stat.hasLine && (
                <div className="w-10 h-1 bg-gray-200 rounded-full ml-1 self-center" />
              )}
            </div>
            {stat.isIcon && (
              <Calendar
                size={16}
                className="absolute bottom-4 right-4 text-[#6366F1]"
              />
            )}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {candidatesList.map((candidate) => (
          <div
            key={candidate.id}
            className={`bg-white border transition-all rounded-2xl p-5 shadow-2xs flex flex-col justify-between min-h-[235px] ${
              candidate.isCurrentUser
                ? "border-[#6366F1] ring-1 ring-[#6366F1]/20"
                : "border-gray-200/80 hover:border-gray-300 hover:shadow-sm"
            }`}
          >
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="relative shrink-0">
                    <div className="w-10 h-10 rounded-full overflow-hidden bg-[#EEF2FF] text-[#4F46E5] font-bold text-xs flex items-center justify-center border border-gray-200">
                      {candidate.avatar ? (
                        <img
                          src={candidate.avatar}
                          alt={candidate.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        getInitials(candidate.name)
                      )}
                    </div>
                    <span className="absolute -bottom-1 -right-1 bg-[#1E2640] text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full leading-none">
                      #{candidate.rank}
                    </span>
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <h3 className="font-semibold text-[#1E2640] text-sm sm:text-base truncate">
                        {candidate.name}
                      </h3>
                      {candidate.isCurrentUser && (
                        <span className="text-[10px] font-bold bg-[#EEF2FF] text-[#4F46E5] px-1.5 py-0.5 rounded">
                          You
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-gray-500 font-normal truncate">
                      {candidate.role}
                    </p>
                  </div>
                </div>
                <span
                  className={`${candidate.statusColor} text-[10px] font-semibold px-2.5 py-1 rounded-full shrink-0 uppercase tracking-wider`}
                >
                  {candidate.status}
                </span>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="text-gray-500 inline-flex items-center gap-1">
                    {candidate.rank <= 3 && (
                      <Trophy size={13} className="text-amber-500" />
                    )}
                    Overall Score
                  </span>
                  <span className="text-[#6366F1]">{candidate.score}/100</span>
                </div>
                <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className="bg-[#6366F1] h-full rounded-full transition-all duration-300"
                    style={{ width: `${candidate.score || 0}%` }}
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-1.5 text-center text-[11px]">
                <div className="bg-[#F8F9FD] border border-gray-200/70 rounded-lg py-1.5">
                  <span className="text-gray-400 block text-[10px]">
                    Content
                  </span>
                  <span className="font-bold text-[#1E2640]">
                    {candidate.contentScore}%
                  </span>
                </div>
                <div className="bg-[#F8F9FD] border border-gray-200/70 rounded-lg py-1.5">
                  <span className="text-gray-400 block text-[10px]">
                    Fluency
                  </span>
                  <span className="font-bold text-[#1E2640]">
                    {candidate.fluencyScore}%
                  </span>
                </div>
                <div className="bg-[#F8F9FD] border border-gray-200/70 rounded-lg py-1.5">
                  <span className="text-gray-400 block text-[10px]">
                    Expression
                  </span>
                  <span className="font-bold text-[#1E2640]">
                    {candidate.expressionScore}%
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {candidate.tags.map((tag) => (
                  <span
                    key={tag}
                    className="bg-[#F8F9FD] border border-gray-200 text-gray-600 text-[11px] font-medium px-2.5 py-0.5 rounded-full"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-gray-100 mt-4">
              <span className="text-[11px] text-gray-400 font-medium">
                {candidate.completedAt
                  ? new Date(candidate.completedAt).toLocaleDateString()
                  : ""}
              </span>
              <Link
                to="/insight"
                className="text-[#6366F1] hover:text-[#4F46E5] text-xs font-semibold flex items-center gap-1 transition-colors"
              >
                <span>View Insights</span>
                <ArrowRight size={14} />
              </Link>
            </div>
          </div>
        ))}

        <div className="border border-dashed border-gray-300 hover:border-[#6366F1] hover:bg-white transition-all rounded-2xl p-6 flex flex-col items-center justify-center text-center bg-[#F8F9FD]/60 min-h-[235px]">
          <div className="bg-[#6366F1] p-2.5 rounded-xl text-white shadow-sm mb-3">
            <Plus size={20} />
          </div>
          <h3 className="text-sm font-semibold text-[#1E2640]">
            Climb the Leaderboard
          </h3>
          <p className="text-xs text-gray-500 font-normal max-w-[190px] mt-1 leading-relaxed">
            Complete a mock interview to publish your score and rank.
          </p>
          <Link
            to="/ai-interview"
            className="mt-4 bg-white border border-gray-200 text-gray-700 text-xs font-semibold px-4 py-2 rounded-xl shadow-2xs hover:bg-gray-50 hover:border-gray-300 transition-colors"
          >
            Start Interview
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-[#1E2640] text-white rounded-2xl p-5 sm:p-6 shadow-sm border border-[#2A3454] hover:border-[#3A4770] transition-colors flex flex-col justify-between min-h-[180px]">
          <div>
            <h3 className="text-base font-semibold tracking-tight flex items-center gap-2">
              <Award size={18} className="text-[#818CF8]" />
              Community Benchmark
            </h3>
            <p className="text-gray-300 text-xs sm:text-sm font-normal mt-1.5 leading-relaxed max-w-xl">
              Across all completed sessions, average camera presence is{" "}
              <span className="text-[#818CF8] font-semibold">
                {retention.culturalFitScore}%
              </span>{" "}
              and average speech fluency is{" "}
              <span className="text-white font-semibold">
                {retention.onboardingPotential}%
              </span>
              .
            </p>
          </div>
          <div className="flex items-end gap-2 h-12 mt-4 max-w-xs">
            {(retention.bars || []).map((bar, index) => (
              <div
                key={index}
                style={{ height: `${Math.max(18, bar.score)}%` }}
                className={`w-full rounded-full transition-colors ${
                  bar.active ? "bg-[#6366F1]" : "bg-white/10 hover:bg-white/20"
                }`}
              />
            ))}
          </div>
        </div>

        <div className="bg-[#6366F1] text-white rounded-2xl p-5 sm:p-6 shadow-sm border border-[#4F46E5] hover:bg-[#5850EC] transition-colors flex flex-col justify-between min-h-[180px]">
          <div className="space-y-1.5">
            <div className="flex items-center gap-1.5 text-[#E0E7FF]">
              <Sparkles size={16} className="fill-current" />
              <span className="text-[11px] font-semibold uppercase tracking-wider">
                Keep Practicing
              </span>
            </div>
            <p className="text-xs sm:text-sm font-normal leading-relaxed pt-1 text-indigo-50">
              Top performers combine strong technical answers with low filler
              words and steady eye contact.
            </p>
          </div>
          <Link
            to="/ai-interview"
            className="w-full text-center bg-white text-[#6366F1] text-xs font-semibold py-2.5 rounded-xl shadow-2xs hover:bg-gray-50 active:scale-[0.99] transition-all"
          >
            Practice Now
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Talent;
