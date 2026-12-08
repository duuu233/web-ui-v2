# 公共图库列表显示与快捷修改权重

> 文档类型：Historical Change Record
> 日期：2026-12-08
> 环境：SSH
> 分支与起始版本：main / 8dc10da
> 范围：公共图库（官方图库）列表页
> 当前权威文档：[`docs/interface-list.md`](../../interface-list.md)、`AI_CONTEXT.md` 图库管理一节

## 背景与目标

公共图库列表新增一列「权重」（`grade`），旁边一个图标，点击弹框修改权重值，保存直接调编辑接口，不进编辑页。

2026-12-08 核对 `https://api.boltfox.cn/v2/api-docs`：列表出参 `ProductImgApiOut` 与详情出参 `ProductImgDetailApiOut` 都已带 `grade`（int32）；编辑接口 `POST /ZoneAdmin/ProductImg/editProductImg` 入参 `ProductImgAddApiIn` 是整条字段（四语种标题与说明、`img`、`imgThumb`、`productIdList`、`categoryIdList`、`grade`、`productImgId`）。

## 变更内容

| 文件或模块 | 变更 |
| --- | --- |
| `src/views/commerce/productImage/gradeModel.js` | 新增纯逻辑：权重取值与显示、int32 范围校验、按详情组装编辑整条数据（只替换 `grade`）、缺必填项检查 |
| `src/views/commerce/productImage/components/ProductImageGradeEditor.vue` | 新增「修改权重」弹框：整数输入；保存时先 `getProductImgDetail`，按详情原样带上其它字段，只改 `grade` 调 `editProductImg`，成功后提示并通知列表刷新 |
| `src/views/commerce/productImage/components/ProductImageTable.vue` | 「适用设备尺寸」后、「状态」前新增「权重」列（缺失显示 `-`），旁边 `EditPen` 图标按钮，权限码同编辑 `Post_ProductImg_EditProductImg` |
| `src/views/commerce/productImage/index.vue` | 接上弹框，保存后 `getList` 刷新当前页 |
| `tests/product-image-grade.test.mjs`、`package.json` | 新增用例与 `npm run test:image-grade` |
| 文档 | `AI_CONTEXT.md`、`docs/interface-list.md`、`docs/api-integration-progress.md`、`docs/README.md`、本索引 |

## 关键决策

- 编辑接口是整条更新，只传 `productImgId` 与 `grade` 可能把标题、图片、分类等清空，所以保存前先取详情，按详情组装，字段与编辑页 `buildSubmitData` 一致（文案去首尾空格、缩略图缺失回落原图、分类 / 产品 ID 优先数组再拆逗号字符串）。
- 详情缺必填项（任一语种标题 / 说明、图片、分类）时不提交，提示到编辑页补全，避免被接口拒绝或写入不完整数据。
- 弹框初始值取列表行的 `grade`，缺失按 0；范围同编辑页（int32），只允许整数。
- 图标按钮复用编辑权限码，没有编辑权限的账号只看得到权重数字；不新增后台菜单或按钮权限。
- 保存成功只刷新当前页，不回第一页（权重变化后排序可能变，刷新即按后端顺序显示）。

## 外部操作

只读获取一次 `https://api.boltfox.cn/v2/api-docs` 核对字段，未落盘；未同步后台菜单，未部署。

## 验证结果

本机无 Node：`npm run build`、`npm run test:image-grade` 均未运行；只做了括号配对、模板标签闭合、`package.json` 格式等静态检查。

## 未完成项与风险

- 需本地执行 `npm run test:image-grade` 与 `npm run build`，并在浏览器里实际改一次权重，确认其它字段未变、列表顺序按新权重刷新。

## 回滚或恢复

回退本次提交即可；未改接口封装与编辑页逻辑。
