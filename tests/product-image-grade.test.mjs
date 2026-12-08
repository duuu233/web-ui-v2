import assert from 'node:assert/strict'
import { test } from 'node:test'
import { readFileSync } from 'node:fs'
import {
  GRADE_MAX,
  GRADE_MIN,
  buildGradeEditPayload,
  gradeOf,
  gradeText,
  isValidGrade,
  missingRequired,
  normalizeIdList
} from '../src/views/commerce/productImage/gradeModel.js'

const read = path => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8')

const detail = () => ({
  productImgId: 12,
  title: ' 春天 ',
  titleEnglish: 'Spring',
  titleFan: '春天',
  titleJapanese: '春',
  content: '说明',
  contentEnglish: 'Desc',
  contentFan: '說明',
  contentJapanese: '説明',
  img: 'https://oss/a.jpg',
  imgThumb: 'https://oss/a_thumb.jpg',
  productIdList: [3, '4'],
  productIds: '9',
  categoryIdList: null,
  categoryIds: '1, 2',
  grade: 5,
  verify: 1,
  verifyMsg: '启用'
})

test('权重：整数原样，缺失或非法为 null / 「-」，范围同 int32', () => {
  assert.equal(gradeOf(7), 7)
  assert.equal(gradeOf('-3'), -3)
  assert.equal(gradeOf(0), 0)
  assert.equal(gradeOf(null), null)
  assert.equal(gradeOf(undefined), null)
  assert.equal(gradeOf(''), null)
  assert.equal(gradeOf(1.5), null)
  assert.equal(gradeText(undefined), '-')
  assert.equal(gradeText(0), '0')
  assert.equal(isValidGrade(10), true)
  assert.equal(isValidGrade(GRADE_MIN), true)
  assert.equal(isValidGrade(GRADE_MAX), true)
  assert.equal(isValidGrade(GRADE_MAX + 1), false)
  assert.equal(isValidGrade(null), false)
  assert.equal(isValidGrade(2.5), false)
})

test('分类 / 产品 ID：优先数组，没有就拆逗号字符串，只留正整数', () => {
  assert.deepEqual(normalizeIdList([3, '4', 0, 'x'], '9'), [3, 4])
  assert.deepEqual(normalizeIdList(null, '1, 2,,x'), [1, 2])
  assert.deepEqual(normalizeIdList(undefined, ''), [])
})

test('整条更新：按详情原样带上其它字段，只把 grade 换成新值', () => {
  const payload = buildGradeEditPayload(detail(), 12, 20)
  assert.deepEqual(payload, {
    productImgId: 12,
    img: 'https://oss/a.jpg',
    imgThumb: 'https://oss/a_thumb.jpg',
    productIdList: [3, 4],
    categoryIdList: [1, 2],
    grade: 20,
    title: '春天',
    titleEnglish: 'Spring',
    titleFan: '春天',
    titleJapanese: '春',
    content: '说明',
    contentEnglish: 'Desc',
    contentFan: '說明',
    contentJapanese: '説明'
  })
  assert.equal('verify' in payload, false, '状态不走编辑接口')
  assert.deepEqual(missingRequired(payload), [])
})

test('缩略图缺失回落原图；必填项缺失时列出来，不提交', () => {
  const source = { ...detail(), imgThumb: '', categoryIdList: [], categoryIds: '', titleEnglish: '  ', img: '' }
  const payload = buildGradeEditPayload(source, 12, 1)
  assert.equal(payload.imgThumb, '')
  assert.deepEqual(missingRequired(payload), ['英文标题', '图库图片', '图库分类'])
  const thumbFallback = buildGradeEditPayload({ ...detail(), imgThumb: '' }, 12, 1)
  assert.equal(thumbFallback.imgThumb, 'https://oss/a.jpg')
  assert.deepEqual(buildGradeEditPayload(null, 12, 1).categoryIdList, [])
})

test('接线：列表权重列与图标、弹框先取详情再调编辑接口、保存后刷新列表', () => {
  const table = read('src/views/commerce/productImage/components/ProductImageTable.vue')
  assert.match(table, /<vxe-column field="grade" title="权重"/)
  assert.match(table, /v-permission="\['Post_ProductImg_EditProductImg'\]"[\s\S]*?icon="EditPen"[\s\S]*?@click="emit\('edit-grade', row\)"/)
  assert.match(table, /defineEmits\(\[[^\]]*'edit-grade'[^\]]*\]\)/)
  const editor = read('src/views/commerce/productImage/components/ProductImageGradeEditor.vue')
  assert.match(editor, /await getProductImgDetail\(\{ id \}\)/)
  assert.match(editor, /buildGradeEditPayload\(response\.retData, id, formData\.grade\)/)
  assert.match(editor, /await editProductImg\(payload\)/)
  assert.ok(editor.indexOf('getProductImgDetail({ id })') < editor.indexOf('editProductImg(payload)'), '先取详情再编辑')
  const list = read('src/views/commerce/productImage/index.vue')
  assert.match(list, /@edit-grade="handleEditGrade"/)
  assert.match(list, /<ProductImageGradeEditor[\s\S]*?v-model:visible="gradeVisible"[\s\S]*?:row="gradeRow"[\s\S]*?@saved="getList"/)
  const api = read('src/api/productImage.js')
  assert.match(api, /url: '\/ProductImg\/editProductImg'/)
})
