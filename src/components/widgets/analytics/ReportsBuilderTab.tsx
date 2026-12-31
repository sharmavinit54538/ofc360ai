import { Download, Printer, Save, Trash2 } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useHarchiq } from '../../../data/harchiqStore'
import { getRestrictedColumnsForRole, safeExportCsv } from '../../../lib/analyticsEngine'
import type { ReportDataset } from '../../../types/hrms'

const DATASET_COLUMNS: Record<ReportDataset, string[]> = {
  employees: ['id', 'name', 'department', 'designation', 'location', 'status', 'annualCtc'],
  attendance: ['id', 'employeeId', 'type', 'timestamp', 'branchName', 'locationStatus', 'approvalStatus'],
  payroll: ['id', 'employeeId', 'type', 'reason', 'amount', 'status', 'date'],
  recruitment: ['id', 'name', 'source', 'stage', 'appliedAt', 'offerAmountINR'],
  leaves: ['id', 'employeeId', 'type', 'startDate', 'endDate', 'days', 'status'],
  assets: ['id', 'name', 'category', 'status', 'branch', 'purchaseCostINR'],
  announcements: ['id', 'title', 'category', 'priority', 'status', 'audienceType', 'version'],
}

export default function ReportsBuilderTab() {
  const {
    role,
    employees,
    attendancePunches,
    payrollInputs,
    candidates,
    leaveRequests,
    assets,
    announcements,
    savedReports,
    saveCustomReport,
    deleteSavedReport,
    logSecurityEvent,
  } = useHarchiq()

  const allowedDatasets: ReportDataset[] =
    role === 'it-admin'
      ? ['assets', 'attendance', 'announcements']
      : role === 'manager'
      ? ['employees', 'attendance', 'leaves', 'recruitment']
      : ['employees', 'attendance', 'payroll', 'recruitment', 'leaves', 'assets', 'announcements']

  const [dataset, setDataset] = useState<ReportDataset>(allowedDatasets[0])
  const restrictedCols = useMemo(() => getRestrictedColumnsForRole(dataset, role), [dataset, role])
  const availableCols = DATASET_COLUMNS[dataset].filter((c) => !restrictedCols.includes(c))
  const [selectedCols, setSelectedCols] = useState<string[]>(availableCols)
  const [reportName, setReportName] = useState('')
  const [scheduleLabel, setScheduleLabel] = useState<'None' | 'Weekly — Monday 9 AM' | 'Monthly — 1st Day'>('None')
  const [savedNotice, setSavedNotice] = useState<string | null>(null)

  const activeCols = selectedCols.filter((c) => availableCols.includes(c))
  const finalCols = activeCols.length > 0 ? activeCols : availableCols

  const rawRows: Array<Record<string, unknown>> = useMemo(() => {
    switch (dataset) {
      case 'employees': return employees as unknown as Array<Record<string, unknown>>
      case 'attendance': return attendancePunches as unknown as Array<Record<string, unknown>>
      case 'payroll': return payrollInputs as unknown as Array<Record<string, unknown>>
      case 'recruitment': return candidates as unknown as Array<Record<string, unknown>>
      case 'leaves': return leaveRequests as unknown as Array<Record<string, unknown>>
      case 'assets': return assets as unknown as Array<Record<string, unknown>>
      case 'announcements': return announcements as unknown as Array<Record<string, unknown>>
    }
  }, [dataset, employees, attendancePunches, payrollInputs, candidates, leaveRequests, assets, announcements])

  const handleDatasetChange = (next: ReportDataset) => {
    setDataset(next)
    const allowed = DATASET_COLUMNS[next].filter((c) => !getRestrictedColumnsForRole(next, role).includes(c))
    setSelectedCols(allowed)
  }

  const toggleCol = (col: string) => {
    setSelectedCols((prev) =>
      prev.includes(col) ? prev.filter((c) => c !== col) : [...prev, col]
    )
  }

  const handleSave = () => {
    const cleanName = reportName.trim() || `${dataset.toUpperCase()} Report`
    saveCustomReport({
      name: cleanName,
      dataset,
      selectedColumns: finalCols,
      filters: { branch: 'All', department: 'All', status: 'All', dateRange: '90D' },
      createdByRole: role,
      scheduleLabel,
      pinnedToDashboard: false,
    })
    setReportName('')
    setSavedNotice('Saved! Schedule stored — email delivery connects in production.')
    setTimeout(() => setSavedNotice(null), 3500)
  }

  const handleExportCsv = () => {
    safeExportCsv(`harchiq-${dataset}-report.csv`, finalCols, rawRows)
    logSecurityEvent('Report Exported (CSV)', `Exported ${rawRows.length} ${dataset} rows.`)
  }

  const handleExportJson = () => {
    const scoped = rawRows.map((row) =>
      Object.fromEntries(finalCols.map((c) => [c, row[c]]))
    )
    const blob = new Blob([JSON.stringify(scoped, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `harchiq-${dataset}-report.json`
    a.click()
    URL.revokeObjectURL(url)
    logSecurityEvent('Report Exported (JSON)', `Exported ${scoped.length} ${dataset} rows.`)
  }

  return (
    <div className="space-y-4 p-4">
      <div className="rounded-2xl border border-[#E5E5E5] bg-[#FAFAFA] p-4 space-y-3">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div>
            <label className="text-[11px] font-medium text-[#525252]">Dataset</label>
            <select
              value={dataset}
              onChange={(e) => handleDatasetChange(e.target.value as ReportDataset)}
              className="mt-1 w-full rounded-xl border border-[#E5E5E5] bg-white px-3 py-2 text-base sm:text-[12px] capitalize"
            >
              {allowedDatasets.map((d) => <option key={d} value={d}>{d}</option>)}
            </select>
          </div>
          <div>
            <label className="text-[11px] font-medium text-[#525252]">Report Name</label>
            <input
              type="text"
              value={reportName}
              onChange={(e) => setReportName(e.target.value)}
              placeholder="e.g., Q4 Jaipur Headcount"
              className="mt-1 w-full rounded-xl border border-[#E5E5E5] bg-white px-3 py-2 text-base sm:text-[12px]"
            />
          </div>
          <div>
            <label className="text-[11px] font-medium text-[#525252]">Schedule</label>
            <select
              value={scheduleLabel}
              onChange={(e) => setScheduleLabel(e.target.value as typeof scheduleLabel)}
              className="mt-1 w-full rounded-xl border border-[#E5E5E5] bg-white px-3 py-2 text-base sm:text-[12px]"
            >
              <option value="None">None</option>
              <option value="Weekly — Monday 9 AM">Weekly — Monday 9 AM</option>
              <option value="Monthly — 1st Day">Monthly — 1st Day</option>
            </select>
          </div>
        </div>

        <div>
          <div className="mb-1 text-[11px] font-medium text-[#525252]">Select Columns</div>
          <div className="flex flex-wrap gap-1.5">
            {availableCols.map((col) => {
              const checked = finalCols.includes(col)
              return (
                <button
                  key={col}
                  type="button"
                  onClick={() => toggleCol(col)}
                  className={`rounded-full border px-2.5 py-1 text-[11px] font-medium ${
                    checked ? 'border-[#171717] bg-[#171717] text-white' : 'border-[#E5E5E5] bg-white text-[#525252]'
                  }`}
                >
                  {col}
                </button>
              )
            })}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 border-t border-[#EAEAEA] pt-3">
          <button type="button" onClick={handleSave} className="inline-flex items-center gap-1.5 rounded-full bg-[#1A63DB] px-4 py-1.5 text-[11px] font-medium text-white hover:bg-[#1554BE]">
            <Save className="h-3.5 w-3.5" /> Save Template
          </button>
          <button type="button" onClick={handleExportCsv} className="inline-flex items-center gap-1.5 rounded-full border border-[#E5E5E5] bg-white px-3.5 py-1.5 text-[11px] font-medium hover:bg-[#F4F4F4]">
            <Download className="h-3.5 w-3.5" /> Export CSV
          </button>
          <button type="button" onClick={handleExportJson} className="inline-flex items-center gap-1.5 rounded-full border border-[#E5E5E5] bg-white px-3.5 py-1.5 text-[11px] font-medium hover:bg-[#F4F4F4]">
            Export JSON
          </button>
          <button type="button" onClick={() => window.print()} className="inline-flex items-center gap-1.5 rounded-full border border-[#E5E5E5] bg-white px-3.5 py-1.5 text-[11px] font-medium hover:bg-[#F4F4F4]">
            <Printer className="h-3.5 w-3.5" /> Print / PDF
          </button>
        </div>

        {savedNotice && <p className="text-[11px] font-medium text-[#15803D]">{savedNotice}</p>}
      </div>

      {/* Live Preview Table */}
      <div className="harchiq-scroll max-h-[260px] overflow-auto rounded-xl border border-[#EDEDED]">
        <table className="w-full min-w-[540px] border-collapse text-left text-[12px]">
          <thead className="sticky top-0 border-b border-[#EDEDED] bg-[#FAFAFA] text-[11px] font-medium text-[#6E6E6E]">
            <tr>
              {finalCols.map((col) => <th key={col} className="whitespace-nowrap px-3 py-2 capitalize">{col}</th>)}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F4F4F4]">
            {rawRows.slice(0, 12).map((row, idx) => (
              <tr key={idx}>
                {finalCols.map((col) => (
                  <td key={col} className="whitespace-nowrap px-3 py-2 text-[#0D0D0D]">
                    {String(row[col] ?? '—')}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Saved Reports Library */}
      <div>
        <div className="mb-2 text-[12px] font-semibold text-[#0D0D0D]">Saved Report Templates</div>
        <div className="divide-y divide-[#F4F4F4] rounded-xl border border-[#EDEDED]">
          {savedReports.map((r) => (
            <div key={r.id} className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 text-[12px]">
              <div>
                <div className="font-medium text-[#0D0D0D]">{r.name}</div>
                <div className="text-[11px] text-[#6E6E6E] capitalize">
                  {r.dataset} · Schedule: {r.scheduleLabel ?? 'None'}
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    if (allowedDatasets.includes(r.dataset)) {
                      handleDatasetChange(r.dataset)
                    }
                  }}
                  className="rounded-full border border-[#E5E5E5] px-2.5 py-1 text-[11px] hover:bg-[#F4F4F4]"
                >
                  Load
                </button>
                <button
                  type="button"
                  onClick={() => deleteSavedReport(r.id)}
                  className="flex h-7 w-7 items-center justify-center rounded-full border border-[#E5E5E5] text-[#DC2626] hover:bg-[#FEF2F2]"
                  aria-label="Delete report"
                >
                  <Trash2 className="h-3 w-3" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
