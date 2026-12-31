import { Plus, Search } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useHarchiq } from '../../../data/harchiqStore'

export default function ClientsTab() {
  const { currentUser, fieldClients, addFieldClient } = useHarchiq()
  const [search, setSearch] = useState('')
  const [company, setCompany] = useState('')
  const [contact, setContact] = useState('')
  const [phone, setPhone] = useState('+91 ')
  const [area, setArea] = useState('')

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return fieldClients
    return fieldClients.filter((c) =>
      `${c.company} ${c.contactPerson} ${c.areaCity} ${c.assignedRep}`
        .toLowerCase()
        .includes(q)
    )
  }, [fieldClients, search])

  const handleAdd = () => {
    if (!company.trim() || !contact.trim()) return
    addFieldClient({
      company: company.trim(),
      contactPerson: contact.trim(),
      phone: phone.trim(),
      areaCity: area.trim() || 'Jaipur',
      assignedRep: currentUser?.name ?? 'Current User',
      status: 'Prospect',
    })
    setCompany('')
    setContact('')
    setPhone('+91 ')
    setArea('')
  }

  return (
    <div className="space-y-4">
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9CA3AF]" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search client accounts, contacts, or area..."
          className="min-h-[44px] w-full rounded-xl border border-[#E5E5E5] bg-white pl-9 pr-3 text-base sm:text-sm"
        />
      </div>

      <div className="grid grid-cols-1 gap-2 rounded-2xl border border-[#E5E5E5] bg-[#FAFAFA] p-3.5 sm:grid-cols-5">
        <input
          type="text"
          value={company}
          onChange={(e) => setCompany(e.target.value)}
          placeholder="Company name"
          className="min-h-[40px] rounded-xl border border-[#E5E5E5] bg-white px-3 text-base sm:text-sm"
        />
        <input
          type="text"
          value={contact}
          onChange={(e) => setContact(e.target.value)}
          placeholder="Contact person"
          className="min-h-[40px] rounded-xl border border-[#E5E5E5] bg-white px-3 text-base sm:text-sm"
        />
        <input
          type="text"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder="+91 phone"
          className="min-h-[40px] rounded-xl border border-[#E5E5E5] bg-white px-3 text-base sm:text-sm"
        />
        <input
          type="text"
          value={area}
          onChange={(e) => setArea(e.target.value)}
          placeholder="Area / City"
          className="min-h-[40px] rounded-xl border border-[#E5E5E5] bg-white px-3 text-base sm:text-sm"
        />
        <button
          type="button"
          onClick={handleAdd}
          className="inline-flex min-h-[40px] items-center justify-center gap-1 rounded-full bg-[#1A63DB] px-4 text-[12px] font-medium text-white"
        >
          <Plus className="h-3.5 w-3.5" />
          Add Client
        </button>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {filtered.map((c) => (
          <div key={c.id} className="rounded-2xl border border-[#E5E5E5] bg-white p-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="text-[14px] font-semibold text-[#0D0D0D]">{c.company}</div>
                <div className="text-[12px] text-[#6E6E6E]">
                  {c.contactPerson} · {c.phone}
                </div>
              </div>
              <span className="rounded-full border border-[#E5E5E5] bg-[#F9F9F8] px-2 py-0.5 text-[10.5px] font-medium text-[#404040]">
                {c.status}
              </span>
            </div>
            <div className="mt-2 text-[11.5px] text-[#6E6E6E]">
              {c.areaCity} · Rep: {c.assignedRep}
              {c.lastVisitDate && ` · Last visit: ${c.lastVisitDate}`}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
