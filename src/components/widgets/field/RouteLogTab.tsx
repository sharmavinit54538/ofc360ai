import { MapPin, Route } from 'lucide-react'
import { useHarchiq } from '../../../data/harchiqStore'
import { groupVisitsByRepDay } from '../../../lib/fieldVisitEngine'

export default function RouteLogTab() {
  const { fieldVisits } = useHarchiq()
  const groups = groupVisitsByRepDay(fieldVisits)

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-[#EDEDED] bg-[#F9F9F8] px-3.5 py-2.5 text-[12px] text-[#404040]">
        Straight-line Haversine estimate between explicit checked-in stops only —{' '}
        <strong>enter actual odometer km before claiming conveyance.</strong>
      </div>

      {groups.map((g) => (
        <div key={g.key} className="rounded-2xl border border-[#E5E5E5] bg-white p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EDEDED] pb-2.5">
            <div className="flex items-center gap-2">
              <Route className="h-4 w-4 text-[#1A63DB]" />
              <span className="text-[14px] font-semibold text-[#0D0D0D]">
                {g.repName} · {g.date}
              </span>
            </div>
            <span className="rounded-full border border-[#BFDBFE] bg-[#EFF6FF] px-2.5 py-0.5 text-[11.5px] font-medium text-[#1D4ED8]">
              ~{g.estimateKm} km straight-line est.
            </span>
          </div>

          <div className="mt-3 space-y-2">
            {g.stops.map((stop, idx) => (
              <div
                key={stop.id}
                className="flex flex-col justify-between gap-1 rounded-xl border border-[#F0F0F0] bg-[#FAFAFA] px-3 py-2 text-[12px] sm:flex-row sm:items-center"
              >
                <div className="flex items-start gap-2">
                  <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#1A63DB]" />
                  <div>
                    <span className="font-semibold text-[#0D0D0D]">
                      Stop {idx + 1}: {stop.clientName}
                    </span>
                    <div className="text-[11px] text-[#6E6E6E]">
                      {stop.areaCity}
                      {stop.accuracyM ? ` · ±${stop.accuracyM}m` : ''}
                    </div>
                  </div>
                </div>
                <div className="text-[11.5px] text-[#404040]">
                  {stop.checkInTime ?? 'Scheduled'}
                  {stop.checkOutTime ? ` → ${stop.checkOutTime}` : ''}
                  {stop.outcome ? ` · ${stop.outcome}` : ''}
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}
