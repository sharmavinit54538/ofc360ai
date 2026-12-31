import { CheckCircle2 } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import {
  DEPARTMENTS,
  ROLE_META,
  formatINR,
  useHarchiq,
} from '../../data/harchiqStore'
import type { DepartmentName, Employee, UserRole, WorkMode } from '../../types/hrms'

interface AddEmployeeFormProps {
  onRunPrompt: (prompt: string) => void
}

export default function AddEmployeeForm({ onRunPrompt }: AddEmployeeFormProps) {
  const { employees, addEmployee } = useHarchiq()

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [personalEmail, setPersonalEmail] = useState('')
  const [phone, setPhone] = useState('+91 ')
  const [gender, setGender] = useState<NonNullable<Employee['gender']>>('Prefer not to say')
  const [dob, setDob] = useState('')
  const [maritalStatus, setMaritalStatus] =
    useState<NonNullable<Employee['maritalStatus']>>('Single')
  const [department, setDepartment] = useState<DepartmentName>('Engineering')
  const [designation, setDesignation] = useState('')
  const [role, setRole] = useState<UserRole>('employee')
  const [managerId, setManagerId] = useState<string>(employees[1]?.id ?? employees[0]?.id ?? '')
  const [location, setLocation] = useState('Jaipur HQ')
  const [workMode, setWorkMode] = useState<WorkMode>('On-site')
  const [joiningDate, setJoiningDate] = useState('2027-01-05')
  const [annualCtc, setAnnualCtc] = useState('1600000')
  const [error, setError] = useState<string | null>(null)
  const [created, setCreated] = useState<Employee | null>(null)

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (!name.trim() || !email.trim() || !designation.trim()) {
      setError('Please enter Full Name, Work Email, and Designation.')
      return
    }
    if (!email.includes('@')) {
      setError('Please enter a valid work email address.')
      return
    }
    const ctcNum = Number(annualCtc.replace(/[^\d]/g, '')) || 1200000
    const emp = addEmployee({
      name,
      email,
      personalEmail,
      phone,
      gender,
      dob,
      maritalStatus,
      department,
      designation,
      role,
      managerId: managerId || null,
      location,
      workMode,
      joiningDate,
      annualCtc: ctcNum,
    })
    setError(null)
    setCreated(emp)
  }

  if (created) {
    return (
      <div className="animate-harchiq-rise rounded-2xl border border-[#E5E5E5] bg-white p-5 shadow-[0_2px_12px_rgba(0,0,0,0.03)]">
        <div className="flex items-start gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#F0FDF4] text-[#15803D]">
            <CheckCircle2 className="h-5 w-5" strokeWidth={1.85} />
          </div>
          <div className="min-w-0 flex-1">
            <h3 className="text-[14px] font-semibold text-[#0D0D0D]">
              Employee Created · {created.id}
            </h3>
            <p className="mt-0.5 text-[13px] text-[#6E6E6E]">
              <span className="font-medium text-[#0D0D0D]">{created.name}</span> ({created.designation}, {created.department}) has been added to Harchiq’s live directory with {formatINR(created.annualCtc)} CTC.
            </p>
            <div className="mt-3.5 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => onRunPrompt(`Search ${created.id}`)}
                className="rounded-full border border-[#171717] bg-[#171717] px-3 py-1.5 text-[12px] font-medium text-white transition-opacity hover:opacity-90"
              >
                View Profile
              </button>
              <button
                type="button"
                onClick={() => onRunPrompt('Show my dashboard')}
                className="rounded-full border border-[#E5E5E5] bg-white px-3 py-1.5 text-[12px] font-medium text-[#0D0D0D] transition-colors hover:bg-[#F4F4F4]"
              >
                Open Dashboard
              </button>
              <button
                type="button"
                onClick={() => onRunPrompt('View Org Tree')}
                className="rounded-full border border-[#E5E5E5] bg-white px-3 py-1.5 text-[12px] font-medium text-[#0D0D0D] transition-colors hover:bg-[#F4F4F4]"
              >
                View in Org Tree
              </button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  const inputClass =
    'mt-1 w-full rounded-xl border border-[#E5E5E5] bg-white px-3 py-2 text-[13px] text-[#0D0D0D] placeholder-[#8E8E8E] transition-colors focus:border-[#171717] focus:outline-none'
  const labelClass = 'block text-[11px] font-medium text-[#525252]'

  return (
    <form
      onSubmit={handleSubmit}
      className="animate-harchiq-rise rounded-2xl border border-[#E5E5E5] bg-white p-5 shadow-[0_2px_12px_rgba(0,0,0,0.03)]"
    >
      <div className="flex items-center justify-between border-b border-[#EDEDED] pb-3">
        <div>
          <h3 className="text-[14px] font-semibold text-[#0D0D0D]">
            Onboard New Employee
          </h3>
          <p className="text-[12px] text-[#6E6E6E]">
            Updates directory, dashboard headcount, and org tree instantly.
          </p>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
        <div>
          <label className={labelClass}>Full Name *</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g., Kabir Malhotra"
            className={inputClass}
          />
        </div>

        <div>
          <label className={labelClass}>Work Email *</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="kabir.m@ofc360.com"
            className={inputClass}
          />
        </div>

        <div>
          <label className={labelClass}>Personal Email</label>
          <input
            type="email"
            value={personalEmail}
            onChange={(e) => setPersonalEmail(e.target.value)}
            placeholder="kabir.personal@gmail.com"
            className={inputClass}
          />
        </div>

        <div>
          <label className={labelClass}>Gender</label>
          <select
            value={gender}
            onChange={(e) => setGender(e.target.value as NonNullable<Employee['gender']>)}
            className={inputClass}
          >
            <option value="Male">Male</option>
            <option value="Female">Female</option>
            <option value="Other">Other</option>
            <option value="Prefer not to say">Prefer not to say</option>
          </select>
        </div>

        <div>
          <label className={labelClass}>Date of Birth</label>
          <input
            type="date"
            value={dob}
            onChange={(e) => setDob(e.target.value)}
            className={inputClass}
          />
        </div>

        <div>
          <label className={labelClass}>Marital Status</label>
          <select
            value={maritalStatus}
            onChange={(e) =>
              setMaritalStatus(e.target.value as NonNullable<Employee['maritalStatus']>)
            }
            className={inputClass}
          >
            <option value="Single">Single</option>
            <option value="Married">Married</option>
            <option value="Divorced">Divorced</option>
            <option value="Widowed">Widowed</option>
            <option value="Prefer not to say">Prefer not to say</option>
          </select>
        </div>

        <div>
          <label className={labelClass}>Phone (+91)</label>
          <input
            type="text"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+91 98290 55421"
            className={inputClass}
          />
        </div>

        <div>
          <label className={labelClass}>Department</label>
          <select
            value={department}
            onChange={(e) => setDepartment(e.target.value as DepartmentName)}
            className={inputClass}
          >
            {DEPARTMENTS.map((dept) => (
              <option key={dept} value={dept}>
                {dept}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className={labelClass}>Designation *</label>
          <input
            type="text"
            value={designation}
            onChange={(e) => setDesignation(e.target.value)}
            placeholder="e.g., Product Analyst"
            className={inputClass}
          />
        </div>

        <div>
          <label className={labelClass}>Role</label>
          <select
            value={role}
            onChange={(e) => setRole(e.target.value as UserRole)}
            className={inputClass}
          >
            {(Object.keys(ROLE_META) as UserRole[])
              .filter((r) => r !== 'hr-admin')
              .map((r) => (
                <option key={r} value={r}>
                  {ROLE_META[r].label}
                </option>
              ))}
          </select>
        </div>

        <div>
          <label className={labelClass}>Reporting Manager</label>
          <select
            value={managerId}
            onChange={(e) => setManagerId(e.target.value)}
            className={inputClass}
          >
            {employees.map((e) => (
              <option key={e.id} value={e.id}>
                {e.name} ({e.department})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className={labelClass}>Location</label>
          <input
            type="text"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="Jaipur HQ"
            className={inputClass}
          />
        </div>

        <div>
          <label className={labelClass}>Work Mode</label>
          <select
            value={workMode}
            onChange={(e) => setWorkMode(e.target.value as WorkMode)}
            className={inputClass}
          >
            <option value="On-site">On-site</option>
            <option value="Hybrid">Hybrid</option>
            <option value="Remote">Remote</option>
          </select>
        </div>

        <div>
          <label className={labelClass}>Joining Date</label>
          <input
            type="date"
            value={joiningDate}
            onChange={(e) => setJoiningDate(e.target.value)}
            className={inputClass}
          />
        </div>

        <div className="sm:col-span-2">
          <label className={labelClass}>Annual CTC (₹ INR)</label>
          <input
            type="number"
            value={annualCtc}
            onChange={(e) => setAnnualCtc(e.target.value)}
            placeholder="1600000"
            className={inputClass}
          />
        </div>
      </div>

      {error && (
        <p className="mt-3 text-[12px] font-medium text-[#DC2626]">{error}</p>
      )}

      <div className="mt-4 flex items-center justify-end gap-2 border-t border-[#EDEDED] pt-3.5">
        <button
          type="submit"
          className="min-h-[44px] w-full rounded-full bg-[#171717] px-5 py-2 text-[13px] font-medium text-white transition-opacity hover:opacity-90 sm:min-h-[36px] sm:w-auto sm:text-[12px]"
        >
          Create Employee
        </button>
      </div>
    </form>
  )
}
