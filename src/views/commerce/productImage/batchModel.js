// 官方图库批量上传的纯逻辑（不依赖 Vue / 接口），页面 batch.vue 与 tests/product-image-batch.test.mjs 共用。
// 方案见 docs/product-image-batch-upload.md。提交字段、长度限制与单张新增（useProductImageForm.js）保持一致。
import { MAX_UPLOAD_SIZE } from '../../../components/Upload/utils.js'

export const BATCH_MAX = 20
// 单张大小上限同单张新增的上传组件（15 MB）
export const MAX_FILE_SIZE = MAX_UPLOAD_SIZE
export const TITLE_MAX = 30
export const CONTENT_MAX = 500

export const LOCALES = [
  { locale: '简中', titleField: 'title', contentField: 'content' },
  { locale: '英语', titleField: 'titleEnglish', contentField: 'contentEnglish' },
  { locale: '繁中', titleField: 'titleFan', contentField: 'contentFan' },
  { locale: '日文', titleField: 'titleJapanese', contentField: 'contentJapanese' }
]

export const TEXT_FIELDS = LOCALES.flatMap(item => [item.titleField, item.contentField])

const TITLE_FIELDS = new Set(LOCALES.map(item => item.titleField))

// 文件名带入简中标题：去掉扩展名与首尾空白，超过 30 字截断（按字符截，不截断表情等双码元字符）
export function titleFromFileName(name) {
  const base = String(name || '').replace(/\.[^./\\]+$/, '').trim()
  let title = ''
  for (const char of base) {
    if ((title + char).length > TITLE_MAX) break
    title += char
  }
  return title
}

// 同一个文件（名称 + 大小 + 修改时间）只收一次
export function fileKey(file) {
  return [file?.name || '', file?.size || 0, file?.lastModified || 0].join('|')
}

// 选中的文件分成可收下的与跳过的（非图片 / 超过 15 MB / 重复 / 超出单批上限）
export function screenFiles(files, existingKeys, remaining) {
  const accepted = []
  const skipped = { notImage: 0, tooLarge: 0, duplicate: 0, overLimit: 0 }
  const keys = new Set(existingKeys)
  let room = Math.max(0, remaining)
  for (const file of files || []) {
    if (!String(file?.type || '').startsWith('image/')) {
      skipped.notImage += 1
    } else if (file.size > MAX_FILE_SIZE) {
      skipped.tooLarge += 1
    } else if (keys.has(fileKey(file))) {
      skipped.duplicate += 1
    } else if (room <= 0) {
      skipped.overLimit += 1
    } else {
      keys.add(fileKey(file))
      accepted.push(file)
      room -= 1
    }
  }
  return { accepted, skipped }
}

export function skippedText(skipped) {
  const parts = []
  if (skipped.notImage) parts.push(`${skipped.notImage} 个不是图片`)
  if (skipped.tooLarge) parts.push(`${skipped.tooLarge} 张超过 15 MB`)
  if (skipped.duplicate) parts.push(`${skipped.duplicate} 张已在列表中`)
  if (skipped.overLimit) parts.push(`${skipped.overLimit} 张超出单批 ${BATCH_MAX} 张上限`)
  return parts.length ? `已跳过：${parts.join('，')}` : ''
}

// 一张待上传的图片。status：pending 待上传 / uploading 上传原图中 / saving 新增记录中 / success 已完成 / failed 失败
export function createBatchItem(file, { key, previewUrl = '' } = {}) {
  const item = {
    key: key || fileKey(file),
    file,
    name: file?.name || '',
    previewUrl,
    status: 'pending',
    message: '',
    uploaded: null
  }
  for (const field of TEXT_FIELDS) item[field] = ''
  item.title = titleFromFileName(item.name)
  return item
}

// 长度口径同单张表单（el-input maxlength 与校验规则都按字符串 length 算）
function fieldLength(value) {
  return String(value || '').trim().length
}

// 某一项是否有问题：空、超长都算（标题 ≤30、说明 ≤500）
export function fieldError(item, field) {
  const length = fieldLength(item?.[field])
  if (!length) return 'empty'
  return length > (TITLE_FIELDS.has(field) ? TITLE_MAX : CONTENT_MAX) ? 'tooLong' : ''
}

// 8 项文案里还有几项没填好
export function missingCount(item) {
  return TEXT_FIELDS.filter(field => fieldError(item, field)).length
}

export function isComplete(item) {
  return missingCount(item) === 0
}

// 复制上一张：8 项文案整体覆盖
export function copyTexts(from, to) {
  for (const field of TEXT_FIELDS) to[field] = String(from?.[field] || '')
}

// 应用到未填写的图片：只填其它图片里空着的项，已填的不覆盖；返回填了几项
export function fillEmptyTexts(source, targets) {
  let filled = 0
  for (const target of targets) {
    if (target === source) continue
    for (const field of TEXT_FIELDS) {
      const value = String(source?.[field] || '').trim()
      if (value && !String(target[field] || '').trim()) {
        target[field] = source[field]
        filled += 1
      }
    }
  }
  return filled
}

export function normalizeIdList(list) {
  return (Array.isArray(list) ? list : [])
    .map(Number)
    .filter(value => Number.isInteger(value) && value > 0)
}

// 权重：same 全部相同；desc 按列表顺序递减（第 1 张取起始值，每张 -1）
export function gradeFor(settings, index) {
  const base = Number.isInteger(Number(settings?.grade)) ? Number(settings.grade) : 0
  return settings?.gradeMode === 'desc' ? base - index : base
}

// 开始上传前整体检查：分类必选；本批还没完成的每张 8 项文案都填好
export function validateBatch(items, settings) {
  const pending = items.filter(item => item.status !== 'success')
  const incomplete = pending.filter(item => !isComplete(item))
  return {
    pendingCount: pending.length,
    categoryMissing: normalizeIdList(settings?.categoryIdList).length === 0,
    incompleteCount: incomplete.length,
    firstIncompleteKey: incomplete[0]?.key || ''
  }
}

// 与单张新增 buildSubmitData 同一套字段
export function buildBatchPayload(item, settings, index) {
  const payload = {}
  for (const field of TEXT_FIELDS) payload[field] = String(item[field] || '').trim()
  return {
    ...payload,
    img: item.uploaded?.img || '',
    imgThumb: item.uploaded?.imgThumb || item.uploaded?.img || '',
    productIdList: normalizeIdList(settings?.productIdList),
    categoryIdList: normalizeIdList(settings?.categoryIdList),
    grade: gradeFor(settings, index)
  }
}

// 上传接口返回 → 原图与缩略图地址（缩略图优先用接口生成的 urlThumb，没有用原图）
export function uploadedFrom(retData) {
  const first = Array.isArray(retData) ? retData[0] : retData
  const img = typeof first === 'string' ? first : first?.url || first?.fileUrl || first?.filePath || first?.path || ''
  if (!img) return null
  return { img, imgThumb: (typeof first === 'object' && first?.urlThumb) || img }
}

// 逐张串行：上传原图 → 新增记录，一张完成再下一张。原图已传成功的（uploaded 有值）重试时只重新新增。
// deps：upload(item) → { img, imgThumb }；save(payload)；payloadFor(item)；onProgress({ done, total, current })；shouldStop()
export async function runBatchUpload(items, deps) {
  const queue = items.filter(item => item.status !== 'success')
  const summary = { total: queue.length, done: 0, success: 0, failed: 0, stopped: false }
  for (const item of queue) {
    if (deps.shouldStop?.()) {
      summary.stopped = true
      break
    }
    item.message = ''
    try {
      if (!item.uploaded) {
        item.status = 'uploading'
        deps.onProgress?.({ ...summary, current: item })
        const uploaded = await deps.upload(item)
        if (!uploaded?.img) throw new Error('upload')
        item.uploaded = uploaded
      }
      item.status = 'saving'
      deps.onProgress?.({ ...summary, current: item })
      await deps.save(deps.payloadFor(item))
      item.status = 'success'
      summary.success += 1
    } catch (error) {
      item.status = 'failed'
      item.message = item.uploaded ? '新增记录失败' : '原图上传失败'
      summary.failed += 1
    }
    summary.done += 1
    deps.onProgress?.({ ...summary, current: item })
  }
  return summary
}
