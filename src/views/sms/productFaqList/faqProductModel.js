// 常见问题（用户端「操作指南」）新增时多选所属产品的纯逻辑（不依赖 Vue / 接口），
// template/DetailForm.vue 与 tests/product-faq-multi.test.mjs 共用。
// 新增接口 addProductFaq 一次只收一个 productId：多选几个产品就按选择顺序逐个调用几次，每次一条记录；
// 编辑仍是单条（editProductFaq 只改当前这一条），不走这里。

// 「全部」产品：productId 传 0，名称传「全部」
export const ALL_PRODUCT_ID = 0
export const ALL_PRODUCT_NAME = '全部'

// 选择框里的 ID 统一成数字、去重、保持选择顺序；非法值丢掉
export function normalizeProductIds(ids) {
  const result = []
  for (const value of Array.isArray(ids) ? ids : []) {
    if (value === '' || value === null || value === undefined) continue
    const id = Number(value)
    if (!Number.isInteger(id) || id < 0 || result.includes(id)) continue
    result.push(id)
  }
  return result
}

// 「全部」与具体产品互斥：这次新勾了「全部」就只留「全部」；已有「全部」再勾具体产品就去掉「全部」
export function exclusiveAllSelection(next, prev) {
  const ids = normalizeProductIds(next)
  if (!ids.includes(ALL_PRODUCT_ID) || ids.length === 1) return ids
  const hadAll = normalizeProductIds(prev).includes(ALL_PRODUCT_ID)
  return hadAll ? ids.filter(id => id !== ALL_PRODUCT_ID) : [ALL_PRODUCT_ID]
}

export function productNameOf(productList, productId) {
  if (Number(productId) === ALL_PRODUCT_ID) return ALL_PRODUCT_NAME
  const item = (productList || []).find(product => Number(product.productId) === Number(productId))
  return item ? item.productName : ALL_PRODUCT_NAME
}

// 一个产品一份新增数据，字段与原来单选新增时一致；一个都没选按「全部」提交（同原来的默认）
export function buildFaqAddPayloads(form, productIds, productList) {
  const ids = normalizeProductIds(productIds)
  const targets = ids.length ? ids : [ALL_PRODUCT_ID]
  return targets.map(productId => ({
    productId,
    productName: productNameOf(productList, productId),
    language: form.language,
    grade: form.grade,
    faqTitle: form.faqTitle,
    faqContent: form.faqContent
  }))
}

// 逐个串行新增：一个失败不影响后面的；返回成功、失败的产品 ID（失败的留在选择框里重新提交，不会重复新增已成功的）
export async function runFaqAdd(payloads, add) {
  const summary = { succeeded: [], failed: [] }
  for (const payload of payloads) {
    try {
      await add({ ...payload })
      summary.succeeded.push(payload.productId)
    } catch (error) {
      summary.failed.push(payload.productId)
    }
  }
  return summary
}
