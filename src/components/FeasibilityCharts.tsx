"use client";

import React from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { FeasibilityResult, FreelancerParams } from "@/lib/types";

interface FeasibilityChartsProps {
  feasibility: FeasibilityResult;
  params: FreelancerParams;
}

export function FeasibilityCharts({ feasibility, params }: FeasibilityChartsProps) {
  const hasEffort = feasibility.totalMinHours !== null && feasibility.totalMaxHours !== null;
  const hasCost = feasibility.minCost !== null && feasibility.maxCost !== null;

  if (!hasEffort && feasibility.availableHours === null && !hasCost && params.clientBudget === null) {
    return null;
  }

  const hoursData = [
    { name: "Capacity", value: feasibility.availableHours ?? 0, fill: "#0B6B5F" },
    {
      name: "Min effort",
      value: feasibility.totalMinHours ?? 0,
      fill:
        feasibility.availableHours !== null &&
        feasibility.totalMinHours !== null &&
        feasibility.totalMinHours > feasibility.availableHours
          ? "#B42334"
          : "#14191F",
    },
    {
      name: "Max effort",
      value: feasibility.totalMaxHours ?? 0,
      fill:
        feasibility.availableHours !== null &&
        feasibility.totalMaxHours !== null &&
        feasibility.totalMaxHours > feasibility.availableHours
          ? "#C77D0A"
          : "#55606E",
    },
  ];

  const budgetData = [
    { name: "Budget", value: params.clientBudget ?? 0, fill: "#0B6B5F" },
    {
      name: "Min cost",
      value: feasibility.minCost ?? 0,
      fill:
        params.clientBudget !== null &&
        feasibility.minCost !== null &&
        feasibility.minCost > params.clientBudget
          ? "#B42334"
          : "#14191F",
    },
    {
      name: "Max cost",
      value: feasibility.maxCost ?? 0,
      fill:
        params.clientBudget !== null &&
        feasibility.maxCost !== null &&
        feasibility.maxCost > params.clientBudget
          ? "#C77D0A"
          : "#55606E",
    },
  ];

  return (
    <div className="mt-6 grid gap-6 border-t border-[#ECEFE9] pt-5 md:grid-cols-2">
      <div>
        <div className="mb-2 flex items-baseline justify-between gap-2">
          <span className="text-xs font-semibold text-[#14191F]">Time capacity vs. effort (hours)</span>
          <span className="tabular-nums shrink-0 whitespace-nowrap text-xs text-[#55606E]">
            {feasibility.availableHours !== null ? `${feasibility.availableHours}h available` : "Capacity open"}
          </span>
        </div>
        <div className="h-36 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={hoursData} layout="vertical" margin={{ top: 4, right: 16, left: 4, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#ECEFE9" horizontal={false} />
              <XAxis type="number" tick={{ fontSize: 11, fill: "#55606E" }} />
              <YAxis dataKey="name" type="category" width={72} tick={{ fontSize: 11, fill: "#14191F" }} />
              <Tooltip
                formatter={(val) => [`${val} hours`, "Effort"]}
                contentStyle={{ fontSize: 12, borderRadius: 6, borderColor: "#DCE0DB" }}
              />
              <Bar dataKey="value" radius={[0, 4, 4, 0]} barSize={16} isAnimationActive={false}>
                {hoursData.map((entry, idx) => (
                  <Cell key={idx} fill={entry.fill} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div>
        <div className="mb-2 flex items-baseline justify-between gap-2">
          <span className="text-xs font-semibold text-[#14191F]">Client budget vs. cost (INR)</span>
          <span className="tabular-nums shrink-0 whitespace-nowrap text-xs text-[#55606E]">
            {params.clientBudget !== null ? `₹${params.clientBudget.toLocaleString("en-IN")}` : "Budget open"}
          </span>
        </div>
        <div className="h-36 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={budgetData} layout="vertical" margin={{ top: 4, right: 16, left: 4, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#ECEFE9" horizontal={false} />
              <XAxis type="number" tick={{ fontSize: 11, fill: "#55606E" }} />
              <YAxis dataKey="name" type="category" width={72} tick={{ fontSize: 11, fill: "#14191F" }} />
              <Tooltip
                formatter={(val) => [`₹${Number(val).toLocaleString("en-IN")}`, "INR"]}
                contentStyle={{ fontSize: 12, borderRadius: 6, borderColor: "#DCE0DB" }}
              />
              <Bar dataKey="value" radius={[0, 4, 4, 0]} barSize={16} isAnimationActive={false}>
                {budgetData.map((entry, idx) => (
                  <Cell key={idx} fill={entry.fill} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
