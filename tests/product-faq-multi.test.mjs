import assert from 'node:assert/strict'
import { test } from 'node:test'
import { readFileSync } from 'node:fs'
import {
  ALL_PRODUCT_ID,
  buildFaqAddPayloads,
  exclusiveAllSelection,
  normalizeProductIds,
  productNameOf,
  runFaqAdd
} from '../src/views/sms/productFaqList/faqProductModel.js'

const read = path => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8')

const products = [
  { productId: 3, productName: '相框A' },
  { productId: 7, productName: '相框B' },
  { productId: 9, productName: '相框C' }
]

const form = () => ({
  productId: 0,
  productName: '',
  language: 2,
  grade: 5,
  faqTitle: '如何配网',
  faqContent: '<p>步骤</p>',
  faqId: '',
  pflId: ''
})

test('所属产品 ID：转数字、去重、保持选择顺序，丢掉非法值', () => {
  assert.deepEqual(normalizeProductIds([7, '3', 7, '', null, 'x', -1, 1.5, 0]), [7, 3, 0])
  assert.deepEqual(normalizeProductIds(undefined), [])
})

test('「全部」与具体产品互斥', () => {
  assert.deepEqual(exclusiveAllSelection([0, 3], [0]), [3], '已选全部再勾产品：去掉全部')
  assert.deepEqual(exclusiveAllSelection([3, 7, 0], [3, 7]), [ALL_PRODUCT_ID], '新勾全部：只留全部')
  assert.deepEqual(exclusiveAllSelection([3, 7], [3]), [3, 7])
  assert.deepEqual(exclusiveAllSelection([0], []), [0])
  assert.deepEqual(exclusiveAllSelection([], [3]), [])
})

test('产品名称：0 与找不到的按「全部」', () => {
  assert.equal(productNameOf(products, 7), '相框B')
  assert.equal(productNameOf(products, '9'), '相框C')
  assert.equal(productNameOf(products, 0), '全部')
  assert.equal(productNameOf(products, 99), '全部')
})

test('一个产品一份新增数据，字段同原单选新增；没选按「全部」', () => {
  const payloads = buildFaqAddPayloads(form(), [7, 3], products)
  assert.deepEqual(payloads, [
    { productId: 7, productName: '相框B', language: 2, grade: 5, faqTitle: '如何配网', faqContent: '<p>步骤</p>' },
    { productId: 3, productName: '相框A', language: 2, grade: 5, faqTitle: '如何配网', faqContent: '<p>步骤</p>' }
  ])
  assert.deepEqual(
    buildFaqAddPayloads(form(), [], products).map(item => [item.productId, item.productName]),
    [[0, '全部']]
  )
})

test('逐个串行新增：失败不影响后面，返回成功 / 失败的产品', async () => {
  const calls = []
  let running = 0
  const add = async data => {
    running += 1
    assert.equal(running, 1, '一次只发一个')
    calls.push(data.productId)
    await Promise.resolve()
    running -= 1
    if (data.productId === 7) throw new Error('error')
    return { retCode: 200 }
  }
  const summary = await runFaqAdd(buildFaqAddPayloads(form(), [3, 7, 9], products), add)
  assert.deepEqual(calls, [3, 7, 9])
  assert.deepEqual(summary, { succeeded: [3, 9], failed: [7] })
})

test('每次调用拿到独立对象（请求层会往 data 上写签名字段）', async () => {
  const payloads = buildFaqAddPayloads(form(), [3, 9], products)
  const seen = []
  await runFaqAdd(payloads, async data => {
    data.sign = 'x'
    seen.push(data)
  })
  assert.notEqual(seen[0], payloads[0])
  assert.equal(payloads[0].sign, undefined)
})

test('表单：新增页多选、编辑 / 查看仍单选，新增走逐个调用', () => {
  const vue = read('src/views/sms/productFaqList/template/DetailForm.vue')
  assert.match(vue, /v-if="pageType === 1"\s+:model-value="productIds"\s+multiple/)
  assert.match(vue, /v-else\s+v-model="formData.productId"/)
  assert.match(vue, /runFaqAdd\(payloads, addProductFaq\)/)
  assert.match(vue, /await editProductFaq\(formData\)/)
  assert.doesNotMatch(vue, /addProductFaq\(formData\)/)
})
