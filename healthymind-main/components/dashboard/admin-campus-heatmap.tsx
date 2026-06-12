"use client";

import { Treemap, ResponsiveContainer, Tooltip } from "recharts";

interface HeatmapData {
  name: string;
  size: number;
  color: string;
}

const DEFAULT_DATA: HeatmapData[] = [
  { name: "North Campus Dorms", size: 400, color: "#ef4444" },
  { name: "Engineering Library", size: 300, color: "#f59e0b" },
  { name: "South Campus", size: 200, color: "#10b981" },
  { name: "Student Union", size: 278, color: "#3b82f6" },
  { name: "Arts Building", size: 189, color: "#8b5cf6" },
  { name: "Athletic Center", size: 239, color: "#14b8a6" },
  { name: "Science Labs", size: 349, color: "#ec4899" },
];

const CustomizedContent = (props: any) => {
  const { root, depth, x, y, width, height, index, payload, colors, rank, name } = props;

  return (
    <g>
      <rect
        x={x}
        y={y}
        width={width}
        height={height}
        style={{
          fill: depth < 2 ? props.color : "#ffffff",
          stroke: "#fff",
          strokeWidth: 2,
          strokeOpacity: 0.5,
        }}
      />
      {width > 50 && height > 30 && (
        <text x={x + width / 2} y={y + height / 2 + 7} textAnchor="middle" fill="#fff" fontSize={14} fontWeight={600}>
          {name}
        </text>
      )}
    </g>
  );
};

export function AdminCampusHeatmap({ data = DEFAULT_DATA }: { data?: HeatmapData[] }) {
  return (
    <div className="h-[300px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <Treemap
          data={data}
          dataKey="size"
          stroke="#fff"
          fill="#8884d8"
          content={<CustomizedContent />}
        >
          <Tooltip 
            formatter={(value) => [value, "Stress Reports"]}
            contentStyle={{ borderRadius: "12px", border: "1px solid var(--border)", boxShadow: "0 4px 12px rgba(0,0,0,0.05)" }}
          />
        </Treemap>
      </ResponsiveContainer>
    </div>
  );
}
