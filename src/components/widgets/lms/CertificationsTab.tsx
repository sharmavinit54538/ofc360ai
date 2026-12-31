import { AlertTriangle, Award, CheckCircle2, Plus } from 'lucide-react'
import { useState } from 'react'
import { useHarchiq } from '../../../data/harchiqStore'
import { daysUntilExpiry } from '../../../lib/lmsEngine'

export default function CertificationsTab() {
  const { currentUser, role, certifications, addCertification, verifyCertification } =
    useHarchiq()
  const [name, setName] = useState('')
  const [issuer, setIssuer] = useState('')
  const [credId, setCredId] = useState('')
  const [expiry, setExpiry] = useState('')

  const handleAdd = () => {
    if (!name.trim() || !issuer.trim()) return
    addCertification({
      employeeId: currentUser?.id ?? 'EMP-SELF',
      employeeName: currentUser?.name ?? 'Current User',
      name: name.trim(),
      issuer: issuer.trim(),
      credentialId: credId.trim() || 'PENDING-ID',
      issueDate: new Date().toISOString().slice(0, 10),
      expiryDate: expiry || undefined,
      proofStub: 'metadata-stub.pdf',
    })
    setName('')
    setIssuer('')
    setCredId('')
    setExpiry('')
  }

  return (
    <div className="space-y-4">
      {/* Log new cert */}
      <div className="grid grid-cols-1 gap-2 rounded-2xl border border-[#E5E5E5] bg-[#FAFAFA] p-3.5 sm:grid-cols-5">
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Certification name"
          className="min-h-[40px] rounded-xl border border-[#E5E5E5] bg-white px-3 text-base sm:col-span-2 sm:text-sm"
        />
        <input
          type="text"
          value={issuer}
          onChange={(e) => setIssuer(e.target.value)}
          placeholder="Issuer (AWS, PMI...)"
          className="min-h-[40px] rounded-xl border border-[#E5E5E5] bg-white px-3 text-base sm:text-sm"
        />
        <input
          type="date"
          value={expiry}
          onChange={(e) => setExpiry(e.target.value)}
          className="min-h-[40px] rounded-xl border border-[#E5E5E5] bg-white px-2 text-base sm:text-sm"
        />
        <button
          type="button"
          onClick={handleAdd}
          className="inline-flex min-h-[40px] items-center justify-center gap-1 rounded-full bg-[#1A63DB] px-4 text-[12px] font-medium text-white"
        >
          <Plus className="h-3.5 w-3.5" />
          Log Cert
        </button>
      </div>

      <div className="space-y-2.5">
        {certifications.map((cert) => {
          const daysLeft = daysUntilExpiry(cert.expiryDate)
          const expiringSoon = daysLeft !== null && daysLeft <= 45
          return (
            <div
              key={cert.id}
              className="flex flex-col justify-between gap-3 rounded-2xl border border-[#E5E5E5] bg-white p-4 sm:flex-row sm:items-center"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <Award className="h-4 w-4 text-[#1A63DB]" />
                  <span className="text-[13.5px] font-semibold text-[#0D0D0D]">{cert.name}</span>
                  {cert.verified && (
                    <span className="inline-flex items-center gap-1 rounded-full border border-[#BBF7D0] bg-[#F0FDF4] px-2 py-0.5 text-[10.5px] font-medium text-[#15803D]">
                      <CheckCircle2 className="h-3 w-3" />
                      Verified
                    </span>
                  )}
                  {expiringSoon && (
                    <span className="inline-flex items-center gap-1 rounded-full border border-[#FDE68A] bg-[#FFFBEB] px-2 py-0.5 text-[10.5px] font-medium text-[#92400E]">
                      <AlertTriangle className="h-3 w-3" />
                      Renews in {daysLeft}d
                    </span>
                  )}
                </div>
                <div className="mt-1 text-[12px] text-[#6E6E6E]">
                  {cert.employeeName} · {cert.issuer} · ID: {cert.credentialId}
                  {cert.expiryDate ? ` · Expires ${cert.expiryDate}` : ' · No expiry'}
                </div>
              </div>

              {!cert.verified && role === 'hr-admin' && (
                <button
                  type="button"
                  onClick={() => verifyCertification(cert.id)}
                  className="min-h-[38px] shrink-0 rounded-full border border-[#1A63DB] px-4 text-[12px] font-medium text-[#1A63DB]"
                >
                  Verify Cert
                </button>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
