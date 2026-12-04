# 官方图库批量上传

> 文档类型：Historical Change Record
> 日期：2026-12-04
> 环境：SSH
> 分支与起始版本：main / 387c67c
> 范围：公共图库（官方图库）列表页、新增批量上传页、上传与新增接口封装
> 当前权威文档：[`docs/product-image-batch-upload.md`](../../product-image-batch-upload.md)

## 背景与目标

按交互方案实现批量上传：一次选多张，统一设置分类 / 适用产品 / 权重，逐张填写四语种标题和说明，逐张调用现有单张接口上传，显示「N/总数」进度。方案第 8 节的待确认项按建议定稿（单批 20 张、文件名带入简中标题、不允许单张覆盖统一设置、不做 Excel 导入、全部填完才能上传）。

## 变更内容

| 文件或模块 | 变更 |
| --- | --- |
| `src/views/commerce/productImage/batchModel.js` | 新增纯逻辑：文件筛选、标题带入、完成度、复制 / 应用到未填写、权重、整体校验、提交字段、`runBatchUpload` 逐张串行 |
| `src/views/commerce/productImage/batch.vue` | 新增批量上传页（`productImageBatchAdd`） |
| `src/views/commerce/productImage/index.vue` | 列表工具栏加「批量上传」，权限码 `Post_ProductImg_AddProductImg` |
| `src/router/routes.js` | 新增本地隐藏路由 `product-images/batch-add` |
| `src/api/oss.js` | `setFileUpload` 增加可选 `showLoading`，不传时请求配置与原来相同 |
| `src/api/productImage.js` | `addProductImg(data, config = {})`，不传 `config` 时与原来相同 |
| `tests/product-image-batch.test.mjs`、`package.json` | 新增用例与 `npm run test:image-batch` |
| 文档 | 方案改为 Active 并补实现说明；`docs/README.md`、`AI_CONTEXT.md`、`interface-list.md`、`api-integration-progress.md` 同步 |

## 关键决策

- 提交字段与单张新增 `buildSubmitData` 相同，接口不变；权重按图片在本批列表中的位置计算，重试时不变。
- 批量的两个请求传 `showLoading: false`，避免全屏 Loading 盖住进度弹窗；其它调用方不受影响。
- 请求层出错只抛 `'error'`，失败原因按阶段写「原图上传失败 / 新增记录失败」，后端原文仍由全局提示弹出；未改 `src/utils/request.js`。
- 原图已上传、新增失败的图片，重试时只重调新增，不重复上传。
- 本地隐藏路由不需要后台菜单；页面被 keep-alive 缓存，切换页面内容保留。

## 外部操作

无（未同步后台菜单，未部署）。

## 验证结果

本机无 Node：`npm run build`、`npm run test:image-batch` 均未运行；只做了括号配对、模板标签闭合、JSON 格式等静态检查。

## 未完成项与风险

- 需本地执行 `npm run test:image-batch` 与 `npm run build`，并在浏览器里实际走一遍（选图、拖入、校验定位、上传、停止、重试）。
- Excel 模板导入未做（方案第 7 节第二期）。

## 回滚或恢复

回退本次提交即可；接口封装的新增参数为可选，回退不影响其它页面。
