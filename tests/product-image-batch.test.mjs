import assert from 'node:assert/strict'
import { test } from 'node:test'
import { readFileSync } from 'node:fs'
import {
  BATCH_MAX,
  MAX_FILE_SIZE,
  TEXT_FIELDS,
  buildBatchPayload,
  copyTexts,
  createBatchItem,
  fieldError,
  fillEmptyTexts,
  gradeFor,
  isComplete,
  missingCount,
  runBatchUpload,
  screenFiles,
  skippedText,
  titleFromFileName,
  uploadedFrom,
  validateBatch
} from '../src/views/commerce/productImage/batchModel.js'

const read = path => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8')
const image = (name, size = 1024, lastModified = 1) => ({ name, type: 'image/jpeg', size, lastModified })

function filled(item, value = '文') {
  for (const field of TEXT_FIELDS) item[field] = value
  return item
}

test('文件名带入简中标题：去扩展名、去空白、最多 30 字', () => {
  assert.equal(titleFromFileName('IMG_春天.jpg'), 'IMG_春天')
  assert.equal(titleFromFileName('  a.b.png '), 'a.b')
  assert.equal(titleFromFileName('无扩展名'), '无扩展名')
  assert.equal(titleFromFileName(`${'长'.repeat(40)}.png`), '长'.repeat(30))
  assert.equal(titleFromFileName(''), '')
  const item = createBatchItem(image('秋叶.jpg'), { previewUrl: 'blob:x' })
  assert.equal(item.title, '秋叶')
  assert.equal(item.status, 'pending')
  assert.equal(item.previewUrl, 'blob:x')
  assert.ok(TEXT_FIELDS.filter(field => field !== 'title').every(field => item[field] === ''))
})

test('选图：非图片、超过 15 MB、重复、超出单批上限都跳过并说明', () => {
  const existing = image('a.jpg')
  const files = [
    image('a.jpg'),
    { name: 'doc.pdf', type: 'application/pdf', size: 10, lastModified: 1 },
    image('big.jpg', MAX_FILE_SIZE + 1),
    image('b.jpg'),
    image('c.jpg'),
    image('d.jpg')
  ]
  const { accepted, skipped } = screenFiles(files, [`${existing.name}|${existing.size}|${existing.lastModified}`], 2)
  assert.deepEqual(accepted.map(file => file.name), ['b.jpg', 'c.jpg'])
  assert.deepEqual(skipped, { notImage: 1, tooLarge: 1, duplicate: 1, overLimit: 1 })
  assert.equal(skippedText(skipped), `已跳过：1 个不是图片，1 张超过 15 MB，1 张已在列表中，1 张超出单批 ${BATCH_MAX} 张上限`)
  assert.equal(skippedText({ notImage: 0, tooLarge: 0, duplicate: 0, overLimit: 0 }), '')
  assert.equal(BATCH_MAX, 20)
  assert.equal(MAX_FILE_SIZE, 15 * 1024 * 1024, '同单张新增')
})

test('完成度：8 项文案必填，标题 ≤30、说明 ≤500', () => {
  const item = createBatchItem(image('春天.jpg'))
  assert.equal(missingCount(item), 7, '简中标题已由文件名带入')
  filled(item)
  assert.ok(isComplete(item))
  item.titleEnglish = 'x'.repeat(31)
  assert.equal(fieldError(item, 'titleEnglish'), 'tooLong')
  item.titleEnglish = '   '
  assert.equal(fieldError(item, 'titleEnglish'), 'empty', '只有空白按没填')
  item.titleEnglish = 'ok'
  item.contentJapanese = 'x'.repeat(501)
  assert.equal(fieldError(item, 'contentJapanese'), 'tooLong')
  item.contentJapanese = 'x'.repeat(500)
  assert.ok(isComplete(item))
})

test('复制上一张整体覆盖；应用到未填写的图片只填空项、不覆盖、跳过自己', () => {
  const previous = filled(createBatchItem(image('1.jpg')), '上')
  const current = createBatchItem(image('2.jpg'))
  copyTexts(previous, current)
  assert.ok(TEXT_FIELDS.every(field => current[field] === '上'))

  const source = filled(createBatchItem(image('s.jpg')), '源')
  const target = createBatchItem(image('t.jpg'))
  target.contentEnglish = '已有'
  const count = fillEmptyTexts(source, [source, target])
  assert.equal(target.title, 't', '文件名带入的标题不覆盖')
  assert.equal(target.contentEnglish, '已有', '已填的不覆盖')
  assert.equal(target.titleEnglish, '源')
  assert.equal(count, 6)
  assert.ok(TEXT_FIELDS.every(field => source[field] === '源'), '源图不变')
})

test('权重：全部相同 / 按顺序递减', () => {
  assert.equal(gradeFor({ grade: 10, gradeMode: 'same' }, 3), 10)
  assert.equal(gradeFor({ grade: 10, gradeMode: 'desc' }, 0), 10)
  assert.equal(gradeFor({ grade: 10, gradeMode: 'desc' }, 3), 7)
  assert.equal(gradeFor({ grade: 'x', gradeMode: 'same' }, 0), 0)
})

test('开始上传前整体检查：分类必选、未完成的每张都填好、已完成的不算', () => {
  const done = filled(createBatchItem(image('done.jpg')))
  done.status = 'success'
  const ok = filled(createBatchItem(image('ok.jpg')))
  const missing = createBatchItem(image('missing.jpg'))
  const result = validateBatch([done, ok, missing], { categoryIdList: [] })
  assert.equal(result.pendingCount, 2)
  assert.equal(result.categoryMissing, true)
  assert.equal(result.incompleteCount, 1)
  assert.equal(result.firstIncompleteKey, missing.key)
  assert.equal(validateBatch([done, ok], { categoryIdList: ['3'] }).incompleteCount, 0)
  assert.equal(validateBatch([done, ok], { categoryIdList: ['3'] }).categoryMissing, false)
})

test('提交字段同单张新增：四语种去首尾空白、原图 / 缩略图、分类 / 产品 ID、权重', () => {
  const item = filled(createBatchItem(image('a.jpg')), ' 文 ')
  item.uploaded = { img: 'https://oss/a.jpg', imgThumb: '' }
  const payload = buildBatchPayload(item, { categoryIdList: ['3', 'x', 0], productIdList: [7], grade: 5, gradeMode: 'desc' }, 2)
  assert.deepEqual(Object.keys(payload).sort(), [...TEXT_FIELDS, 'img', 'imgThumb', 'productIdList', 'categoryIdList', 'grade'].sort())
  assert.ok(TEXT_FIELDS.every(field => payload[field] === '文'))
  assert.equal(payload.img, 'https://oss/a.jpg')
  assert.equal(payload.imgThumb, 'https://oss/a.jpg', '没有缩略图用原图')
  assert.deepEqual(payload.categoryIdList, [3])
  assert.deepEqual(payload.productIdList, [7])
  assert.equal(payload.grade, 3)
  assert.deepEqual(uploadedFrom([{ url: 'u', urlThumb: 't' }]), { img: 'u', imgThumb: 't' })
  assert.deepEqual(uploadedFrom({ url: 'u' }), { img: 'u', imgThumb: 'u' })
  assert.deepEqual(uploadedFrom('u'), { img: 'u', imgThumb: 'u' })
  assert.equal(uploadedFrom([]), null)
  assert.equal(uploadedFrom(null), null)
})

test('逐张串行：上传原图 → 新增；失败分阶段；重试时已传的只重新新增；可停止；已完成的跳过', async () => {
  const items = ['1', '2', '3', '4'].map(name => filled(createBatchItem(image(`${name}.jpg`))))
  items[3].status = 'success'
  const calls = []
  let failUpload = '2.jpg'
  let failSave = '3.jpg'
  const progress = []
  const deps = {
    upload: async item => {
      calls.push(`upload:${item.name}`)
      if (failUpload && item.name === failUpload) throw 'error'
      return { img: `https://oss/${item.name}`, imgThumb: '' }
    },
    save: async payload => {
      calls.push(`save:${payload.img}`)
      if (failSave && payload.img.endsWith(failSave)) throw 'error'
    },
    payloadFor: item => buildBatchPayload(item, { categoryIdList: [1], grade: 0 }, items.indexOf(item)),
    onProgress: state => progress.push([state.done, state.current.status])
  }
  const first = await runBatchUpload(items, deps)
  assert.deepEqual(first, { total: 3, done: 3, success: 1, failed: 2, stopped: false })
  assert.deepEqual(calls, ['upload:1.jpg', 'save:https://oss/1.jpg', 'upload:2.jpg', 'upload:3.jpg', 'save:https://oss/3.jpg'], '一张完成再下一张，已完成的不传')
  assert.deepEqual(items.map(item => item.status), ['success', 'failed', 'failed', 'success'])
  assert.equal(items[1].message, '原图上传失败')
  assert.equal(items[1].uploaded, null)
  assert.equal(items[2].message, '新增记录失败')
  assert.equal(items[2].uploaded.img, 'https://oss/3.jpg', '原图已传成功的留着')
  assert.deepEqual(progress[0], [0, 'uploading'])

  calls.length = 0
  failUpload = ''
  failSave = ''
  const retry = await runBatchUpload(items, deps)
  assert.deepEqual(retry, { total: 2, done: 2, success: 2, failed: 0, stopped: false })
  assert.deepEqual(calls, ['upload:2.jpg', 'save:https://oss/2.jpg', 'save:https://oss/3.jpg'], '原图已传的只重新新增')
  assert.ok(items.every(item => item.status === 'success'))

  const more = ['5', '6'].map(name => filled(createBatchItem(image(`${name}.jpg`))))
  let stop = false
  const stopped = await runBatchUpload(more, {
    ...deps,
    payloadFor: item => buildBatchPayload(item, { categoryIdList: [1] }, 0),
    save: async () => { stop = true },
    shouldStop: () => stop
  })
  assert.deepEqual(stopped, { total: 2, done: 1, success: 1, failed: 0, stopped: true }, '停止：当前这张完成后不再继续')
  assert.equal(more[1].status, 'pending')
})

test('接线：路由与组件名一致、入口复用新增权限、批量请求关全屏 Loading、单张调用不受影响', () => {
  const routes = read('src/router/routes.js')
  assert.match(routes, /path: 'product-images\/batch-add',\s*name: 'productImageBatchAdd',\s*component: \(\) => import\('@\/views\/commerce\/productImage\/batch\.vue'\)/)
  const page = read('src/views/commerce/productImage/batch.vue')
  assert.match(page, /<script setup name="productImageBatchAdd">/)
  assert.match(page, /setFileUpload\(item\.file, \{ isUploadThumb: 1, showLoading: false \}\)/)
  assert.match(page, /addProductImg\(payload, \{ showLoading: false \}\)/)
  assert.match(page, /invalidateList\('productImageList'\)/)
  const list = read('src/views/commerce/productImage/index.vue')
  assert.match(list, /v-permission="\['Post_ProductImg_AddProductImg'\]"[\s\S]*?@click="handleBatchAdd"/)
  assert.match(list, /router\.push\(\{ name: 'productImageBatchAdd' \}\)/)
  const oss = read('src/api/oss.js')
  assert.match(oss, /\.\.\.\(showLoading === false \? \{ showLoading: false \} : \{\}\)/, '不传 showLoading 时请求配置与原来相同')
  const api = read('src/api/productImage.js')
  assert.match(api, /export function addProductImg\(data, config = \{\}\)/)
  assert.match(read('src/views/commerce/productImage/useProductImageForm.js'), /await addProductImg\(submitData\)/, '单张新增调用不变')
})
