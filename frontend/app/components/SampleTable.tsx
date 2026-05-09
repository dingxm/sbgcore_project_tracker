"use client";

import type { Sample, SampleStatus } from "../../lib/api";
import StatusBadge from "./StatusBadge";

type Props = {
  projectId: number;
  samples: Sample[];
  canManage: boolean;
  onStatusChange?: (projectId: number, sampleId: number, status: SampleStatus) => Promise<void>;
  onDelete?: (projectId: number, sampleId: number) => Promise<void>;
};

export default function SampleTable({
  projectId,
  samples,
  canManage,
  onStatusChange,
  onDelete
}: Props) {
  if (samples.length === 0) {
    return (
      <div className="glass-panel p-6 text-sm text-slate-300">
        No samples have been added to this project yet.
      </div>
    );
  }

  return (
    <div className="glass-panel overflow-hidden">
      <div className="overflow-x-auto">
        <table className="min-w-full text-left text-sm">
          <thead className="bg-white/5 text-slate-400">
            <tr>
              <th className="px-5 py-4 font-medium">Sample</th>
              <th className="px-5 py-4 font-medium">Status</th>
              <th className="px-5 py-4 font-medium">Created</th>
              {canManage ? <th className="px-5 py-4 font-medium">Actions</th> : null}
            </tr>
          </thead>
          <tbody>
            {samples.map((sample) => (
              <tr key={sample.id} className="border-t border-white/5">
                <td className="px-5 py-4 text-white">{sample.name}</td>
                <td className="px-5 py-4">
                  <StatusBadge status={sample.status} />
                </td>
                <td className="px-5 py-4 text-slate-300">
                  {new Date(sample.created_at).toLocaleString()}
                </td>
                {canManage ? (
                  <td className="px-5 py-4">
                    <div className="flex flex-wrap gap-2">
                      <select
                        defaultValue={sample.status}
                        onChange={(event) =>
                          onStatusChange?.(
                            projectId,
                            sample.id,
                            event.target.value as SampleStatus
                          )
                        }
                        className="field max-w-[170px] py-2"
                      >
                        <option value="pending">pending</option>
                        <option value="processing">processing</option>
                        <option value="completed">completed</option>
                      </select>
                      <button
                        type="button"
                        onClick={() => onDelete?.(projectId, sample.id)}
                        className="rounded-2xl border border-rose-400/20 bg-rose-400/10 px-4 py-2 text-sm font-medium text-rose-200"
                      >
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
    </div>
  );
}
