import { Check, Copy, Eraser, RotateCcw, Trash2, Upload } from 'lucide-react'
import { useRef, useState, type ChangeEvent, type PointerEvent } from 'react'
import { useHarchiq } from '../../../data/harchiqStore'
import type { DocumentTemplate, LetterheadHeaderStyle } from '../../../types/hrms'

const HEADER_STYLES: LetterheadHeaderStyle[] = ['Minimal Line', 'Split Executive', 'Top Band']

export default function TemplatesBrandTab() {
  const {
    role,
    letterheadConfig,
    documentTemplates,
    updateLetterheadConfig,
    saveDocumentTemplate,
    deleteDocumentTemplate,
    resetDocumentTemplate,
  } = useHarchiq()

  const canEditBrand = role === 'hr-admin'
  const [sigMode, setSigMode] = useState<'draw' | 'upload'>('draw')
  const [strokeWidth, setStrokeWidth] = useState(2.2)
  const [notice, setNotice] = useState<string | null>(null)
  const [editingTpl, setEditingTpl] = useState<DocumentTemplate | null>(null)

  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const drawingRef = useRef(false)

  const showToast = (msg: string) => {
    setNotice(msg)
    setTimeout(() => setNotice(null), 2400)
  }

  const handleImageUpload = (
    e: ChangeEvent<HTMLInputElement>,
    field: 'logoDataUrl' | 'sealDataUrl' | 'signatoryImageDataUrl'
  ) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        updateLetterheadConfig({ [field]: reader.result })
        showToast('Image updated.')
      }
    }
    reader.readAsDataURL(file)
  }

  const getPoint = (e: PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    return {
      x: ((e.clientX - rect.left) / rect.width) * e.currentTarget.width,
      y: ((e.clientY - rect.top) / rect.height) * e.currentTarget.height,
    }
  }

  const startDraw = (e: PointerEvent<HTMLCanvasElement>) => {
    if (!canEditBrand) return
    const ctx = canvasRef.current?.getContext('2d')
    if (!ctx) return
    drawingRef.current = true
    e.currentTarget.setPointerCapture(e.pointerId)
    const pt = getPoint(e)
    ctx.beginPath()
    ctx.moveTo(pt.x, pt.y)
    ctx.strokeStyle = '#0D0D0D'
    ctx.lineWidth = strokeWidth
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
  }

  const moveDraw = (e: PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return
    const ctx = canvasRef.current?.getContext('2d')
    if (!ctx) return
    const pt = getPoint(e)
    ctx.lineTo(pt.x, pt.y)
    ctx.stroke()
  }

  const endDraw = () => {
    drawingRef.current = false
  }

  const clearCanvas = () => {
    const c = canvasRef.current
    if (!c) return
    c.getContext('2d')?.clearRect(0, 0, c.width, c.height)
  }

  const saveDrawnSignature = () => {
    if (!canvasRef.current) return
    updateLetterheadConfig({ signatoryImageDataUrl: canvasRef.current.toDataURL('image/png') })
    showToast('Signature saved for document previews.')
  }

  return (
    <div className="space-y-5 p-4">
      {notice && (
        <div className="rounded-xl border border-[#DCFCE7] bg-[#F0FDF4] px-3 py-2 text-[12px] text-[#15803D]">
          {notice}
        </div>
      )}

      {/* Letterhead & Identity */}
      <section className="space-y-3 rounded-2xl border border-[#EDEDED] bg-[#FAFAFA] p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h4 className="text-[13px] font-semibold text-[#0D0D0D]">Letterhead & Company Identity</h4>
            <p className="text-[11px] text-[#6E6E6E]">
              Registration / CIN / GST line is intentionally blank by default — add verified details before live issuance.
            </p>
          </div>
          {!canEditBrand && (
            <span className="rounded-full bg-[#F4F4F4] px-2.5 py-0.5 text-[10.5px] font-medium text-[#6E6E6E]">
              Read-only ({role})
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <label className="text-[11px] text-[#6E6E6E]">
            Company Name
            <input
              disabled={!canEditBrand}
              type="text"
              value={letterheadConfig.companyName}
              onChange={(e) => updateLetterheadConfig({ companyName: e.target.value })}
              className="mt-1 w-full rounded-lg border border-[#E5E5E5] bg-white px-2.5 py-1.5 text-base sm:text-[12px] text-[#0D0D0D] disabled:opacity-60"
            />
          </label>
          <label className="text-[11px] text-[#6E6E6E]">
            Tagline
            <input
              disabled={!canEditBrand}
              type="text"
              value={letterheadConfig.tagline}
              onChange={(e) => updateLetterheadConfig({ tagline: e.target.value })}
              className="mt-1 w-full rounded-lg border border-[#E5E5E5] bg-white px-2.5 py-1.5 text-base sm:text-[12px] text-[#0D0D0D] disabled:opacity-60"
            />
          </label>
          <label className="text-[11px] text-[#6E6E6E]">
            Address Line
            <input
              disabled={!canEditBrand}
              type="text"
              value={letterheadConfig.addressLine}
              onChange={(e) => updateLetterheadConfig({ addressLine: e.target.value })}
              className="mt-1 w-full rounded-lg border border-[#E5E5E5] bg-white px-2.5 py-1.5 text-base sm:text-[12px] text-[#0D0D0D] disabled:opacity-60"
            />
          </label>
          <label className="text-[11px] text-[#6E6E6E]">
            Official HR Email
            <input
              disabled={!canEditBrand}
              type="email"
              value={letterheadConfig.email}
              onChange={(e) => updateLetterheadConfig({ email: e.target.value })}
              className="mt-1 w-full rounded-lg border border-[#E5E5E5] bg-white px-2.5 py-1.5 text-base sm:text-[12px] text-[#0D0D0D] disabled:opacity-60"
            />
          </label>
          <label className="text-[11px] text-[#6E6E6E]">
            Phone (optional)
            <input
              disabled={!canEditBrand}
              type="text"
              placeholder="+91 ..."
              value={letterheadConfig.phone}
              onChange={(e) => updateLetterheadConfig({ phone: e.target.value })}
              className="mt-1 w-full rounded-lg border border-[#E5E5E5] bg-white px-2.5 py-1.5 text-base sm:text-[12px] text-[#0D0D0D] disabled:opacity-60"
            />
          </label>
          <label className="text-[11px] text-[#6E6E6E]">
            Registration / CIN / GST (blank default)
            <input
              disabled={!canEditBrand}
              type="text"
              placeholder="Optional — enter verified legal ID"
              value={letterheadConfig.registrationLine}
              onChange={(e) => updateLetterheadConfig({ registrationLine: e.target.value })}
              className="mt-1 w-full rounded-lg border border-[#E5E5E5] bg-white px-2.5 py-1.5 text-base sm:text-[12px] text-[#0D0D0D] disabled:opacity-60"
            />
          </label>
          <label className="text-[11px] text-[#6E6E6E]">
            Reference Prefix
            <input
              disabled={!canEditBrand}
              type="text"
              value={letterheadConfig.refPrefix}
              onChange={(e) => updateLetterheadConfig({ refPrefix: e.target.value })}
              className="mt-1 w-full rounded-lg border border-[#E5E5E5] bg-white px-2.5 py-1.5 font-mono text-base sm:text-[12px] text-[#0D0D0D] disabled:opacity-60"
            />
          </label>
          <div className="grid grid-cols-2 gap-2">
            <label className="text-[11px] text-[#6E6E6E]">
              Paper Size
              <select
                disabled={!canEditBrand}
                value={letterheadConfig.paperSize}
                onChange={(e) => updateLetterheadConfig({ paperSize: e.target.value as 'A4' | 'Letter' })}
                className="mt-1 w-full rounded-lg border border-[#E5E5E5] bg-white px-2 py-1.5 text-base sm:text-[12px]"
              >
                <option value="A4">A4</option>
                <option value="Letter">Letter</option>
              </select>
            </label>
            <label className="text-[11px] text-[#6E6E6E]">
              Header Style
              <select
                disabled={!canEditBrand}
                value={letterheadConfig.headerStyle}
                onChange={(e) => updateLetterheadConfig({ headerStyle: e.target.value as LetterheadHeaderStyle })}
                className="mt-1 w-full rounded-lg border border-[#E5E5E5] bg-white px-2 py-1.5 text-base sm:text-[12px]"
              >
                {HEADER_STYLES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </label>
          </div>
        </div>

        {canEditBrand && (
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#E5E5E5] bg-white px-3 py-1.5 text-[11.5px] font-medium hover:bg-[#F4F4F4]">
              <Upload className="h-3.5 w-3.5" />
              Upload Logo
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                className="hidden"
                onChange={(e) => handleImageUpload(e, 'logoDataUrl')}
              />
            </label>
            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#E5E5E5] bg-white px-3 py-1.5 text-[11.5px] font-medium hover:bg-[#F4F4F4]">
              <Upload className="h-3.5 w-3.5" />
              Upload Seal / Stamp
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                className="hidden"
                onChange={(e) => handleImageUpload(e, 'sealDataUrl')}
              />
            </label>
            <label className="inline-flex items-center gap-2 px-2 text-[11.5px] text-[#525252]">
              <input
                type="checkbox"
                checked={letterheadConfig.useGeneratedSeal}
                onChange={(e) => updateLetterheadConfig({ useGeneratedSeal: e.target.checked })}
                className="accent-[#0D0D0D]"
              />
              Use internal circular text seal
            </label>
          </div>
        )}
      </section>

      {/* Authorized Signatory & Signature Pad */}
      <section className="space-y-3 rounded-2xl border border-[#EDEDED] bg-[#FAFAFA] p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="text-[13px] font-semibold text-[#0D0D0D]">Authorized Signatory & Signature Pad</h4>
          <span className="rounded-full bg-[#FFFBEB] px-2.5 py-0.5 text-[10.5px] font-medium text-[#B45309] ring-1 ring-[#FDE68A]">
            Visual preview signature only — connect licensed eSign/DSC for legal execution
          </span>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <label className="text-[11px] text-[#6E6E6E]">
            Signatory Name
            <input
              disabled={!canEditBrand}
              type="text"
              value={letterheadConfig.signatoryName}
              onChange={(e) => updateLetterheadConfig({ signatoryName: e.target.value })}
              className="mt-1 w-full rounded-lg border border-[#E5E5E5] bg-white px-2.5 py-1.5 text-base sm:text-[12px] text-[#0D0D0D]"
            />
          </label>
          <label className="text-[11px] text-[#6E6E6E]">
            Designation
            <input
              disabled={!canEditBrand}
              type="text"
              value={letterheadConfig.signatoryTitle}
              onChange={(e) => updateLetterheadConfig({ signatoryTitle: e.target.value })}
              className="mt-1 w-full rounded-lg border border-[#E5E5E5] bg-white px-2.5 py-1.5 text-base sm:text-[12px] text-[#0D0D0D]"
            />
          </label>
        </div>

        {canEditBrand && (
          <div className="space-y-2">
            <div className="flex w-fit rounded-full bg-white p-0.5 ring-1 ring-[#E5E5E5]">
              <button
                type="button"
                onClick={() => setSigMode('draw')}
                className={`rounded-full px-3 py-1 text-[11px] font-medium ${sigMode === 'draw' ? 'bg-[#0D0D0D] text-white' : 'text-[#6E6E6E]'}`}
              >
                Draw Signature
              </button>
              <button
                type="button"
                onClick={() => setSigMode('upload')}
                className={`rounded-full px-3 py-1 text-[11px] font-medium ${sigMode === 'upload' ? 'bg-[#0D0D0D] text-white' : 'text-[#6E6E6E]'}`}
              >
                Upload PNG
              </button>
            </div>

            {sigMode === 'draw' ? (
              <div className="space-y-2">
                <canvas
                  ref={canvasRef}
                  width={480}
                  height={130}
                  onPointerDown={startDraw}
                  onPointerMove={moveDraw}
                  onPointerUp={endDraw}
                  onPointerLeave={endDraw}
                  className="w-full max-w-[480px] cursor-crosshair touch-none rounded-xl border border-dashed border-[#CBD5E1] bg-white"
                />
                <div className="flex flex-wrap items-center gap-2">
                  <label className="inline-flex items-center gap-1.5 text-[11px] text-[#6E6E6E]">
                    Stroke
                    <input
                      type="range"
                      min={1}
                      max={4.5}
                      step={0.3}
                      value={strokeWidth}
                      onChange={(e) => setStrokeWidth(parseFloat(e.target.value))}
                      className="w-20 accent-[#0D0D0D]"
                    />
                  </label>
                  <button
                    type="button"
                    onClick={clearCanvas}
                    className="inline-flex items-center gap-1 rounded-full border border-[#E5E5E5] bg-white px-3 py-1 text-[11px]"
                  >
                    <Eraser className="h-3 w-3" /> Clear
                  </button>
                  <button
                    type="button"
                    onClick={saveDrawnSignature}
                    className="inline-flex items-center gap-1 rounded-full bg-[#1A63DB] px-3 py-1 text-[11px] font-medium text-white"
                  >
                    <Check className="h-3 w-3" /> Save Signature
                  </button>
                </div>
              </div>
            ) : (
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#E5E5E5] bg-white px-3.5 py-2 text-[11.5px] font-medium hover:bg-[#F4F4F4]">
                <Upload className="h-3.5 w-3.5" />
                Choose transparent PNG signature
                <input
                  type="file"
                  accept="image/png,image/webp"
                  className="hidden"
                  onChange={(e) => handleImageUpload(e, 'signatoryImageDataUrl')}
                />
              </label>
            )}
          </div>
        )}
      </section>

      {/* Template Manager */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="text-[13px] font-semibold text-[#0D0D0D]">
            Letter Templates ({documentTemplates.length})
          </h4>
          <span className="text-[11px] text-[#6E6E6E]">
            Review legal clauses with qualified counsel before live issuance.
          </span>
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {documentTemplates.map((tpl) => (
            <div
              key={tpl.id}
              className="flex flex-col justify-between rounded-xl border border-[#E5E5E5] bg-white p-3"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <span className="text-[12.5px] font-semibold text-[#0D0D0D]">{tpl.name}</span>
                  <span className="shrink-0 rounded-full bg-[#F4F4F4] px-2 py-0.5 text-[10px] text-[#525252]">
                    {tpl.category}
                  </span>
                </div>
                <p className="mt-1 line-clamp-2 text-[11px] text-[#6E6E6E]">{tpl.subjectLine}</p>
              </div>
              {canEditBrand && (
                <div className="mt-3 flex flex-wrap gap-1.5 border-t border-[#F4F4F4] pt-2">
                  <button
                    type="button"
                    onClick={() => setEditingTpl(tpl)}
                    className="rounded-full border border-[#E5E5E5] px-2.5 py-0.5 text-[10.5px] font-medium hover:bg-[#F4F4F4]"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      saveDocumentTemplate({
                        ...tpl,
                        id: `tpl-custom-${Date.now()}`,
                        name: `${tpl.name} (Copy)`,
                        isBuiltIn: false,
                        updatedAt: new Date().toISOString().slice(0, 10),
                      })
                      showToast(`Duplicated "${tpl.name}".`)
                    }}
                    className="inline-flex items-center gap-0.5 rounded-full border border-[#E5E5E5] px-2.5 py-0.5 text-[10.5px] font-medium hover:bg-[#F4F4F4]"
                  >
                    <Copy className="h-2.5 w-2.5" /> Copy
                  </button>
                  {tpl.isBuiltIn ? (
                    <button
                      type="button"
                      onClick={() => {
                        resetDocumentTemplate(tpl.id)
                        showToast(`Reset "${tpl.name}" to default.`)
                      }}
                      className="inline-flex items-center gap-0.5 rounded-full border border-[#E5E5E5] px-2.5 py-0.5 text-[10.5px] text-[#6E6E6E] hover:bg-[#F4F4F4]"
                    >
                      <RotateCcw className="h-2.5 w-2.5" /> Reset
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => deleteDocumentTemplate(tpl.id)}
                      className="inline-flex items-center gap-0.5 rounded-full border border-[#FEE2E2] px-2.5 py-0.5 text-[10.5px] text-[#DC2626] hover:bg-[#FEF2F2]"
                    >
                      <Trash2 className="h-2.5 w-2.5" /> Delete
                    </button>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Edit Template Modal */}
      {editingTpl && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          onClick={() => setEditingTpl(null)}
        >
          <div
            className="max-h-[85dvh] w-full max-w-[560px] space-y-3 overflow-y-auto rounded-2xl bg-white p-5 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h4 className="text-[14px] font-semibold text-[#0D0D0D]">Edit Template</h4>
            <input
              type="text"
              value={editingTpl.name}
              onChange={(e) => setEditingTpl({ ...editingTpl, name: e.target.value })}
              className="w-full rounded-lg border border-[#E5E5E5] px-3 py-2 text-base sm:text-[13px]"
            />
            <input
              type="text"
              value={editingTpl.subjectLine}
              onChange={(e) => setEditingTpl({ ...editingTpl, subjectLine: e.target.value })}
              className="w-full rounded-lg border border-[#E5E5E5] px-3 py-2 text-base sm:text-[12.5px]"
            />
            <textarea
              rows={9}
              value={editingTpl.bodyTemplate}
              onChange={(e) => setEditingTpl({ ...editingTpl, bodyTemplate: e.target.value })}
              className="w-full rounded-lg border border-[#E5E5E5] px-3 py-2 text-base sm:text-[12px] leading-relaxed"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditingTpl(null)}
                className="rounded-full border border-[#E5E5E5] px-4 py-1.5 text-[12px]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  saveDocumentTemplate({
                    ...editingTpl,
                    updatedAt: new Date().toISOString().slice(0, 10),
                  })
                  setEditingTpl(null)
                  showToast('Template updated.')
                }}
                className="rounded-full bg-[#1A63DB] px-4 py-1.5 text-[12px] font-medium text-white"
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
