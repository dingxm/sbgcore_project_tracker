"use client";

import type { CSSProperties } from "react";

import type { Sample, SampleStatus } from "../../lib/api";

const badgeStyles: Record<SampleStatus, CSSProperties> = {
  pending: {
    backgroundColor: "rgba(91, 100, 114, 0.14)",
    color: "var(--pending)"
  },
  processing: {
    backgroundColor: "rgba(154, 103, 0, 0.14)",
    color: "var(--warning)"
  },
  completed: {
    backgroundColor: "rgba(23, 114, 69, 0.14)",
    color: "var(--success)"
  }
};

type Props = {
  samples: Sample[];
  canManage: boolean;
  onStatusChange?: (id: number, status: SampleStatus) => Promise<void>;
  onDelete?: (id: number) => Promise<void>;
};

export default function SampleTable({ samples, canManage, onStatusChange, onDelete }: Props) {
  if (samples.length === 0) {
    return <div style={emptyStateStyle}>No samples yet for this project.</div>;
  }

  return (
    <div style={tableWrapStyle}>
      <table style={tableStyle}>
        <thead>
          <tr>
            <th style={headCellStyle}>Name</th>
            <th style={headCellStyle}>Status</th>
            <th style={headCellStyle}>Created</th>
            {canManage ? <th style={headCellStyle}>Actions</th> : null}
          </tr>
        </thead>
        <tbody>
          {samples.map((sample) => (
            <tr key={sample.id}>
              <td style={cellStyle}>{sample.name}</td>
              <td style={cellStyle}>
                <span style={{ ...badgeStyle, ...badgeStyles[sample.status] }}>
                  {sample.status}
                </span>
              </td>
              <td style={cellStyle}>{new Date(sample.created_at).toLocaleString()}</td>
              {canManage ? (
                <td style={cellStyle}>
                  <div style={actionRowStyle}>
                    <select
                      defaultValue={sample.status}
                      onChange={(event) =>
                        onStatusChange?.(sample.id, event.target.value as SampleStatus)
                      }
                      style={selectStyle}
                    >
                      <option value="pending">pending</option>
                      <option value="processing">processing</option>
                      <option value="completed">completed</option>
                    </select>
                    <button type="button" onClick={() => onDelete?.(sample.id)} style={dangerButtonStyle}>
                      Delete
                    </button>
                  </div>
                </td>
              ) : null}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const tableWrapStyle: CSSProperties = {
  overflowX: "auto",
  border: "1px solid var(--line)",
  borderRadius: 18,
  background: "var(--panel)"
};

const tableStyle: CSSProperties = {
  width: "100%",
  borderCollapse: "collapse"
};

const headCellStyle: CSSProperties = {
  textAlign: "left",
  fontSize: 13,
  letterSpacing: 0.2,
  color: "var(--muted)",
  padding: "16px 18px",
  borderBottom: "1px solid var(--line)"
};

const cellStyle: CSSProperties = {
  padding: "16px 18px",
  borderBottom: "1px solid #edf2f7"
};

const badgeStyle: CSSProperties = {
  display: "inline-flex",
  padding: "6px 10px",
  borderRadius: 999,
  fontSize: 12,
  fontWeight: 700,
  textTransform: "capitalize"
};

const actionRowStyle: CSSProperties = {
  display: "flex",
  gap: 8,
  alignItems: "center"
};

const selectStyle: CSSProperties = {
  padding: "8px 10px",
  borderRadius: 10,
  border: "1px solid var(--line)",
  background: "#fff"
};

const dangerButtonStyle: CSSProperties = {
  border: "none",
  borderRadius: 10,
  padding: "9px 12px",
  background: "#fee2e2",
  color: "#b42318",
  cursor: "pointer"
};

const emptyStateStyle: CSSProperties = {
  padding: 24,
  borderRadius: 18,
  background: "var(--panel)",
  border: "1px dashed var(--line)",
  color: "var(--muted)"
};
