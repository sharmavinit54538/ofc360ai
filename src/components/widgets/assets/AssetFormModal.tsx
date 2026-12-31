import { X } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { useHarchiq } from '../../../data/harchiqStore'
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

interface AssetFormModalProps {
  existingAsset?: AssetItem
  onClose: () => void
}

export default function AssetFormModal({ existingAsset, onClose }: AssetFormModalProps) {
  const { assets, addAsset, updateAsset } = useHarchiq()
  const isEdit = Boolean(existingAsset)

  const [name, setName] = useState(existingAsset?.name ?? '')
  const [category, setCategory] = useState<AssetCategory>(existingAsset?.category ?? 'Laptop')
  const [brand, setBrand] = useState(existingAsset?.brand ?? '')
  const [model, setModel] = useState(existingAsset?.model ?? '')
  const [serialNumber, setSerialNumber] = useState(existingAsset?.serialNumber ?? '')
  const [specs, setSpecs] = useState(existingAsset?.specs ?? '')
  const [condition, setCondition] = useState<AssetCondition>(existingAsset?.condition ?? 'New')
  const [branch, setBranch] = useState(existingAsset?.branch ?? 'Jaipur HQ')
  const [vendor, setVendor] = useState(existingAsset?.vendor ?? '')
  const [invoiceNumber, setInvoiceNumber] = useState(existingAsset?.invoiceNumber ?? '')
  const [purchaseDate, setPurchaseDate] = useState(
    existingAsset?.purchaseDate ?? new Date().toISOString().slice(0, 10)
  )
  const [purchaseCostINR, setPurchaseCostINR] = useState(
    existingAsset ? String(existingAsset.purchaseCostINR) : ''
  )
  const [usefulLifeYears, setUsefulLifeYears] = useState(
    String(existingAsset?.usefulLifeYears ?? 3)
  )
  const [warrantyExpiry, setWarrantyExpiry] = useState(
    existingAsset?.warrantyExpiry ?? '2029-12-30'
  )
  const [accessories, setAccessories] = useState<AssetAccessory[]>(
    existingAsset?.accessoriesIncluded ?? ['Charger']
  )
  const [error, setError] = useState<string | null>(null)

  const toggleAccessory = (acc: AssetAccessory) => {
    setAccessories((prev) =>
      prev.includes(acc) ? prev.filter((a) => a !== acc) : [...prev, acc]
    )
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (!name.trim() || !brand.trim() || !model.trim() || !serialNumber.trim()) {
      setError('Name, Brand, Model, and Serial Number are required.')
      return
    }
    if (!isSerialUnique(serialNumber, assets, existingAsset?.id)) {
      setError(`Serial number "${serialNumber.trim()}" already exists in inventory.`)
      return
    }

    const cost = Math.max(0, Number(purchaseCostINR) || 0)
    const life = Math.max(1, Number(usefulLifeYears) || 3)

    if (isEdit && existingAsset) {
      updateAsset(existingAsset.id, {
        name: name.trim(),
        category,
        brand: brand.trim(),
        model: model.trim(),
        serialNumber: serialNumber.trim(),
        specs: specs.trim(),
        condition,
        branch,
        vendor: vendor.trim(),
        invoiceNumber: invoiceNumber.trim(),
        purchaseDate,
        purchaseCostINR: cost,
        usefulLifeYears: life,
        warrantyExpiry,
        accessoriesIncluded: accessories,
      })
    } else {
      addAsset({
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
        vendor: vendor.trim() || 'Direct Vendor',
        invoiceNumber: invoiceNumber.trim() || 'INV-PENDING',
        purchaseCostINR: cost,
        usefulLifeYears: life,
        warrantyExpiry,
        accessoriesIncluded: accessories,
        lastAuditedAt: new Date().toISOString().slice(0, 10),
      })
    }
    onClose()
  }

  const inputCls =
    'mt-1 w-full rounded-xl border border-[#E5E5E5] bg-white px-3 py-2 text-base sm:text-[13px] text-[#0D0D0D] focus:border-[#171717] focus:outline-none'
  const labelCls = 'block text-[11px] font-medium text-[#525252]'

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 p-3 sm:p-5"
      onClick={onClose}
    >
      <form
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        className="harchiq-scroll max-h-[90dvh] w-full max-w-[600px] overflow-y-auto rounded-2xl bg-white p-5 shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-[#EDEDED] pb-3">
          <div>
            <h3 className="text-[15px] font-semibold text-[#0D0D0D]">
              {isEdit ? `Edit Asset · ${existingAsset?.id}` : 'Register New Asset'}
            </h3>
            <p className="text-[11px] text-[#6E6E6E]">
              {isEdit ? 'Serial numbers must stay unique.' : `Auto-assigned ID: ${generateAssetId(assets)}`}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-full text-[#6E6E6E] hover:bg-[#F4F4F4]"
            aria-label="Close modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className={labelCls}>Asset Name *</label>
            <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g., MacBook Air 15 M3" className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Category</label>
            <select value={category} onChange={(e) => setCategory(e.target.value as AssetCategory)} className={inputCls}>
              {ASSET_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className={labelCls}>Branch</label>
            <select value={branch} onChange={(e) => setBranch(e.target.value)} className={inputCls}>
              <option value="Jaipur HQ">Jaipur HQ</option>
              <option value="Bengaluru Hub">Bengaluru Hub</option>
              <option value="Remote">Remote</option>
            </select>
          </div>
          <div>
            <label className={labelCls}>Brand *</label>
            <input type="text" value={brand} onChange={(e) => setBrand(e.target.value)} placeholder="Apple / Dell / Lenovo" className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Model *</label>
            <input type="text" value={model} onChange={(e) => setModel(e.target.value)} placeholder="Latitude 7440" className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Serial Number *</label>
            <input type="text" value={serialNumber} onChange={(e) => setSerialNumber(e.target.value)} placeholder="Unique S/N" className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Condition</label>
            <select value={condition} onChange={(e) => setCondition(e.target.value as AssetCondition)} className={inputCls}>
              <option value="New">New</option>
              <option value="Good">Good</option>
              <option value="Fair">Fair</option>
              <option value="Damaged">Damaged</option>
            </select>
          </div>
          <div className="sm:col-span-2">
            <label className={labelCls}>Specs</label>
            <input type="text" value={specs} onChange={(e) => setSpecs(e.target.value)} placeholder="16GB RAM · 512GB SSD" className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Vendor</label>
            <input type="text" value={vendor} onChange={(e) => setVendor(e.target.value)} placeholder="Imagine Jaipur" className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Invoice #</label>
            <input type="text" value={invoiceNumber} onChange={(e) => setInvoiceNumber(e.target.value)} placeholder="INV-2026-001" className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Purchase Date</label>
            <input type="date" value={purchaseDate} onChange={(e) => setPurchaseDate(e.target.value)} className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Warranty Expiry</label>
            <input type="date" value={warrantyExpiry} onChange={(e) => setWarrantyExpiry(e.target.value)} className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Purchase Cost (₹ INR)</label>
            <input type="number" value={purchaseCostINR} onChange={(e) => setPurchaseCostINR(e.target.value)} placeholder="115000" className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Useful Life (Years)</label>
            <input type="number" min={1} max={15} value={usefulLifeYears} onChange={(e) => setUsefulLifeYears(e.target.value)} className={inputCls} />
          </div>
        </div>

        <p className="mt-2 text-[11px] text-[#8E8E8E]">
          Straight-line internal estimate (not a statutory tax calculation).
        </p>

        <div className="mt-3">
          <div className={labelCls}>Included Accessories</div>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {ASSET_ACCESSORIES.map((acc) => {
              const active = accessories.includes(acc)
              return (
                <button
                  key={acc}
                  type="button"
                  onClick={() => toggleAccessory(acc)}
                  className={`rounded-full border px-3 py-1 text-[11px] font-medium transition-colors ${
                    active ? 'border-[#171717] bg-[#171717] text-white' : 'border-[#E5E5E5] bg-white text-[#525252]'
                  }`}
                >
                  {acc}
                </button>
              )
            })}
          </div>
        </div>

        {error && <p className="mt-3 text-[12px] font-medium text-[#DC2626]">{error}</p>}

        <div className="mt-5 flex flex-col-reverse gap-2 border-t border-[#EDEDED] pt-3.5 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[42px] rounded-full border border-[#E5E5E5] px-4 py-2 text-[12px] font-medium text-[#0D0D0D] hover:bg-[#F4F4F4] sm:min-h-[36px]"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="min-h-[42px] rounded-full bg-[#1A63DB] px-5 py-2 text-[12px] font-medium text-white hover:bg-[#1554BE] sm:min-h-[36px]"
          >
            {isEdit ? 'Save Changes' : 'Register Asset'}
          </button>
        </div>
      </form>
    </div>
  )
}
