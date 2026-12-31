import { CheckCircle2 } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { formatINR, useHarchiq } from '../../../data/harchiqStore'
import {
  ASSET_ACCESSORIES,
  ASSET_CATEGORIES,
  generateAssetId,
  isSerialUnique,
} from '../../../lib/assetUtils'
import type {
  AssetAccessory,
  AssetCategory,
  AssetCondition,
  AssetItem,
} from '../../../types/hrms'

interface AddAssetFormProps {
  onRunPrompt: (prompt: string) => void
}

export default function AddAssetForm({ onRunPrompt }: AddAssetFormProps) {
  const { assets, addAsset } = useHarchiq()

  const [name, setName] = useState('')
  const [category, setCategory] = useState<AssetCategory>('Laptop')
  const [brand, setBrand] = useState('')
  const [model, setModel] = useState('')
  const [serialNumber, setSerialNumber] = useState('')
  const [specs, setSpecs] = useState('')
  const [condition, setCondition] = useState<AssetCondition>('New')
  const [branch, setBranch] = useState('Jaipur HQ')
  const [vendor, setVendor] = useState('')
  const [invoiceNumber, setInvoiceNumber] = useState('')
  const [purchaseDate, setPurchaseDate] = useState(new Date().toISOString().slice(0, 10))
  const [purchaseCostINR, setPurchaseCostINR] = useState('')
  const [usefulLifeYears, setUsefulLifeYears] = useState('3')
  const [warrantyExpiry, setWarrantyExpiry] = useState('2029-12-31')
  const [accessories, setAccessories] = useState<AssetAccessory[]>(['Charger'])
  const [error, setError] = useState<string | null>(null)
  const [created, setCreated] = useState<AssetItem | null>(null)

  const toggleAccessory = (acc: AssetAccessory) => {
    setAccessories((prev) =>
      prev.includes(acc) ? prev.filter((a) => a !== acc) : [...prev, acc]
    )
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (!name.trim() || !brand.trim() || !model.trim() || !serialNumber.trim()) {
      setError('Please enter Asset Name, Brand, Model, and Serial Number.')
      return
    }
    if (!isSerialUnique(serialNumber, assets)) {
      setError(`Serial number "${serialNumber.trim()}" already exists in inventory.`)
      return
    }

    const newAsset: AssetItem = {
      id: generateAssetId(assets),
      name: name.trim(),
      category,
      brand: brand.trim(),
      model: model.trim(),
      serialNumber: serialNumber.trim(),
      specs: specs.trim(),
      status: 'In Stock',
      condition,
      branch,
      purchaseDate,
      vendor: vendor.trim(),
      invoiceNumber: invoiceNumber.trim(),
      purchaseCostINR: Math.max(0, Number(purchaseCostINR) || 0),
      usefulLifeYears: Math.max(1, Number(usefulLifeYears) || 3),
      warrantyExpiry,
      accessoriesIncluded: accessories,
    }
    addAsset(newAsset)
    setError(null)
    setCreated(newAsset)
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
              Asset Registered · {created.id}
            </h3>
            <p className="mt-0.5 text-[13px] text-[#6E6E6E]">
              <span className="font-medium text-[#0D0D0D]">{created.name}</span> ({created.brand}{' '}
              {created.model}, S/N: {created.serialNumber}) added to inventory at{' '}
              {formatINR(created.purchaseCostINR)}.
            </p>
            <div className="mt-3.5 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => onRunPrompt('Assets & Inventory')}
                className="rounded-full border border-[#171717] bg-[#171717] px-3 py-1.5 text-[12px] font-medium text-white transition-opacity hover:opacity-90"
              >
                Open Inventory
              </button>
              <button
                type="button"
                onClick={() => {
                  setCreated(null)
                  setName('')
                  setBrand('')
                  setModel('')
                  setSerialNumber('')
                  setSpecs('')
                  setPurchaseCostINR('')
                  setInvoiceNumber('')
                  setVendor('')
                }}
                className="rounded-full border border-[#E5E5E5] bg-white px-3 py-1.5 text-[12px] font-medium text-[#0D0D0D] transition-colors hover:bg-[#F4F4F4]"
              >
                Add Another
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
          <h3 className="text-[14px] font-semibold text-[#0D0D0D]">Add New Asset</h3>
          <p className="text-[12px] text-[#6E6E6E]">
            Updates inventory, dashboard KPIs, and audit logs instantly.
          </p>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
        <div>
          <label className={labelClass}>Asset Name *</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g., MacBook Air M3"
            className={inputClass}
          />
        </div>

        <div>
          <label className={labelClass}>Category</label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as AssetCategory)}
            className={inputClass}
          >
            {ASSET_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className={labelClass}>Brand *</label>
          <input
            type="text"
            value={brand}
            onChange={(e) => setBrand(e.target.value)}
            placeholder="e.g., Apple / Dell / Lenovo"
            className={inputClass}
          />
        </div>

        <div>
          <label className={labelClass}>Model *</label>
          <input
            type="text"
            value={model}
            onChange={(e) => setModel(e.target.value)}
            placeholder="e.g., A3113 / Latitude 5440"
            className={inputClass}
          />
        </div>

        <div>
          <label className={labelClass}>Serial Number *</label>
          <input
            type="text"
            value={serialNumber}
            onChange={(e) => setSerialNumber(e.target.value)}
            placeholder="Unique hardware serial"
            className={inputClass}
          />
        </div>

        <div>
          <label className={labelClass}>Condition</label>
          <select
            value={condition}
            onChange={(e) => setCondition(e.target.value as AssetCondition)}
            className={inputClass}
          >
            <option value="New">New</option>
            <option value="Good">Good</option>
            <option value="Fair">Fair</option>
            <option value="Damaged">Damaged</option>
          </select>
        </div>

        <div>
          <label className={labelClass}>Specs</label>
          <input
            type="text"
            value={specs}
            onChange={(e) => setSpecs(e.target.value)}
            placeholder="e.g., 16GB RAM · 512GB SSD"
            className={inputClass}
          />
        </div>

        <div>
          <label className={labelClass}>Branch / Location</label>
          <input
            type="text"
            value={branch}
            onChange={(e) => setBranch(e.target.value)}
            placeholder="Jaipur HQ"
            className={inputClass}
          />
        </div>

        <div>
          <label className={labelClass}>Vendor</label>
          <input
            type="text"
            value={vendor}
            onChange={(e) => setVendor(e.target.value)}
            placeholder="e.g., Imagine Jaipur"
            className={inputClass}
          />
        </div>

        <div>
          <label className={labelClass}>Invoice Number</label>
          <input
            type="text"
            value={invoiceNumber}
            onChange={(e) => setInvoiceNumber(e.target.value)}
            placeholder="INV-2026-001"
            className={inputClass}
          />
        </div>

        <div>
          <label className={labelClass}>Purchase Date</label>
          <input
            type="date"
            value={purchaseDate}
            onChange={(e) => setPurchaseDate(e.target.value)}
            className={inputClass}
          />
        </div>

        <div>
          <label className={labelClass}>Warranty Expiry</label>
          <input
            type="date"
            value={warrantyExpiry}
            onChange={(e) => setWarrantyExpiry(e.target.value)}
            className={inputClass}
          />
        </div>

        <div>
          <label className={labelClass}>Purchase Cost (₹ INR)</label>
          <input
            type="number"
            min={0}
            value={purchaseCostINR}
            onChange={(e) => setPurchaseCostINR(e.target.value)}
            placeholder="85000"
            className={inputClass}
          />
        </div>

        <div>
          <label className={labelClass}>Useful Life (Years)</label>
          <input
            type="number"
            min={1}
            max={15}
            value={usefulLifeYears}
            onChange={(e) => setUsefulLifeYears(e.target.value)}
            className={inputClass}
          />
        </div>

        <div className="sm:col-span-2">
          <label className={labelClass}>Included Accessories</label>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {ASSET_ACCESSORIES.map((acc) => {
              const selected = accessories.includes(acc)
              return (
                <button
                  key={acc}
                  type="button"
                  onClick={() => toggleAccessory(acc)}
                  className={`rounded-full border px-3 py-1 text-[11.5px] font-medium transition-colors ${
                    selected
                      ? 'border-[#171717] bg-[#171717] text-white'
                      : 'border-[#E5E5E5] bg-white text-[#525252] hover:border-[#171717]'
                  }`}
                >
                  {acc}
                </button>
              )
            })}
          </div>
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
          Add Asset
        </button>
      </div>
    </form>
  )
}
