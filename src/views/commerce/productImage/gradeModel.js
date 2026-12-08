// 公共图库列表「权重」快捷修改的纯逻辑（不依赖 Vue / 接口），弹框 ProductImageGradeEditor.vue 与
// tests/product-image-grade.test.mjs 共用。
// 编辑接口 editProductImg 是整条更新：只改权重也必须带上原来的标题、说明、图片、分类和适用产品，
// 否则会被清空。所以保存前先取详情，按详情原样组装，只替换 grade；字段与编辑页（useProductImageForm.js）一致。

// 权重是 int32，范围同编辑页输入框
export const GRADE_MIN = -2147483648
export const GRADE_MAX = 2147483647

const TEXT_FIELDS = [
  { field: 'title', label: '简中标题' },
  { field: 'titleEnglish', label: '英文标题' },
  { field: 'titleFan', label: '繁中标题' },
  { field: 'titleJapanese', label: '日文标题' },
  { field: 'content', label: '简中说明' },
  { field: 'contentEnglish', label: '英文说明' },
  { field: 'contentFan', label: '繁中说明' },
  { field: 'contentJapanese', label: '日文说明' }
]

// 列表 / 详情里的权重：整数原样，缺失或非法为 null
export function gradeOf(value) {
  if (value === null || value === undefined || value === '') return null
  const grade = Number(value)
  return Number.isInteger(grade) ? grade : null
}

export function isValidGrade(value) {
  const grade = gradeOf(value)
  return grade !== null && grade >= GRADE_MIN && grade <= GRADE_MAX
}

// 列表显示：缺失写「-」
export function gradeText(value) {
  const grade = gradeOf(value)
  return grade === null ? '-' : String(grade)
}

// 分类 / 产品 ID：优先数组，没有就拆逗号分隔的字符串（同编辑页 normalizeIdList）
export function normalizeIdList(list, fallback) {
  const source = Array.isArray(list)
    ? list
    : String(fallback || '')
        .split(',')
        .map(item => item.trim())
        .filter(Boolean)

  return source
    .map(Number)
    .filter(value => Number.isInteger(value) && value > 0)
}

// 按详情组装编辑接口的整条数据，只把 grade 换成新值
export function buildGradeEditPayload(detail, id, grade) {
  const source = detail || {}
  const img = String(source.img || '').trim()
  const payload = {
    productImgId: Number(id),
    img,
    imgThumb: String(source.imgThumb || '').trim() || img,
    productIdList: normalizeIdList(source.productIdList, source.productIds),
    categoryIdList: normalizeIdList(source.categoryIdList, source.categoryIds),
    grade: Number(grade)
  }
  for (const { field } of TEXT_FIELDS) payload[field] = String(source[field] ?? '').trim()
  return payload
}

// 编辑接口要求的必填项缺了哪些（旧数据缺字段时不提交，免得被接口拒绝或写坏）
export function missingRequired(payload) {
  const missing = TEXT_FIELDS.filter(({ field }) => !payload[field]).map(({ label }) => label)
  if (!payload.img) missing.push('图库图片')
  if (!payload.categoryIdList.length) missing.push('图库分类')
  return missing
}
