# 本地操作更新记录

> 文档类型：历史记录规范与索引
> 状态：Active
> 最后核验：2026-09-04
> 事实来源：`AGENTS.md` 与项目文档治理约定

本目录保存已经发生的集中修改、外部操作和跨环境交接。它补充 Git 提交，记录提交本身难以表达的背景、验证和未完成项，但不替代源码、提交历史或 Active 文档。

## 目录约定

```text
docs/history/
├── README.md
└── YYYY-MM/
    └── YYYY-MM-DD-topic.md
```

文件名使用日期和简短主题。每项任务使用一份文档，完成后冻结；后续新变化另建记录。

## 记录模板

```markdown
# 主题

> 文档类型：Historical Change Record
> 日期：YYYY-MM-DD
> 环境：办公室 / 家庭 / SSH / 其他
> 分支与起始版本：branch / short-sha
> 范围：涉及的模块或仓库
> 当前权威文档：相关 Active 文档链接

## 背景与目标

## 变更内容

| 文件或模块 | 变更 |
| --- | --- |

## 关键决策

## 外部操作

写明菜单同步、部署、数据迁移等实际动作；没有则写“无”。不得包含凭证。

## 验证结果

只写实际运行的命令和结果；未运行的验证明确标为未运行。

## 未完成项与风险

## 回滚或恢复
```

跨项目同步记录还应写明上游来源、新契约、已同步内容、有意保留的差异以及未同步事项。

## 索引

- [2026-12-25 后台功能说明与接口清单](2026-12/2026-12-25-admin-features-api-docs.md)：新增功能说明、接口清单两份文档，核对 159 个接口封装；只改文档。
- [2026-12-08 公共图库列表权重](2026-12/2026-12-08-product-image-list-grade.md)：列表新增「权重」列与修改图标，弹框改权重时先取详情、按详情原样只改 `grade` 调编辑接口，详情缺必填项不提交；未运行构建与测试。
- [2026-12-04 官方图库批量上传](2026-12/2026-12-04-product-image-batch-upload.md)：新页 `productImageBatchAdd`（统一设置 + 逐张四语种文案、串行上传与进度、重试失败的），接口封装加可选 `showLoading`；未运行构建与测试。
- [2026-11-13 固件版本隐藏强制升级](2026-11/2026-11-13-firmware-hide-force.md)：升级类型新增 / 编辑与筛选隐藏「强制升级」，编辑存量 1 时须重选；列表照常显示存量。
- [2026-11-13 FPGA版本调整](2026-11/2026-11-13-fpga-version-adjust.md)：改名 FPGA版本、去升级类型（固定传 4）、产品只选 fpga16；版本简介待后端字段；后台菜单改名待执行。
- [2026-11-13 内置图管理](2026-11/2026-11-13-intimg-admin.md)：槽位、设备状态、新建推送任务、任务列表 / 详情、设备锁六页；13 项接口；菜单 179–190。
- [2026-11-12 IoT 菜单改名与设备管理并入](2026-11/2026-11-12-iot-menu-rename.md)：IoT监控→IoT管理，原设备管理→设备监控，产品设备→设备管理移入 IoT 分组；脚本支持按原 id 移动。
- [2026-10-28 产品渲染模式](2026-10/2026-10-28-product-render-mode.md)：wifi版必选 `renderMode`（esp32/fpga16），蓝牙版隐藏不提交。

- [2026-10-27 IoT只读监控](2026-10/2026-10-27-iot-admin.md)：四页面、独立接口/演示、菜单与分页回归。

- [2026-10-26 产品设备](2026-10/2026-10-26-product-device.md)：五项API、WiFi产品筛选、菜单169–173及验证。

- [2026-10-23 产品尺寸型号](2026-10/2026-10-23-product-size-model.md)：产品表单新增选填 `sizeModel`，清空可提交。
- [2026-10-21 产品版本类型](2026-10/2026-10-21-product-version-type.md)：四个产品接口新增字段接入，旧数据兼容及首次返回列表刷新回归。

- [2026-10-21 FPGA 固件版本模块](2026-10/2026-10-21-fpga-firmware.md)：新增六项接口、页面及自动化菜单，登记线上菜单与回归验证。

- [`2026-10/2026-10-19-ignore-dist-archive.md`](2026-10/2026-10-19-ignore-dist-archive.md)：忽略根目录本地打包文件 `dist.zip`，保留文件，不提交产物内容。

- [`2026-08/2026-08-12-ai-context-codegraph-maintenance.md`](2026-08/2026-08-12-ai-context-codegraph-maintenance.md)：建立项目专属 AI 上下文、文档入口与 CodeGraph/历史记录维护规则。
- [`2026-08/2026-08-12-official-gallery-upload-thumbnail.md`](2026-08/2026-08-12-official-gallery-upload-thumbnail.md)：官方图库新增/编辑原图上传请求生成缩略图并提交返回地址。
- [`2026-08/2026-08-13-user-account-statistics.md`](2026-08/2026-08-13-user-account-statistics.md)：首页新增绑定设备与订单金额统计，用户列表接入星币账户编辑、账户日志及对应后台权限。
- [`2026-08/2026-08-28-home-reports-config-forms.md`](2026-08/2026-08-28-home-reports-config-forms.md)：首页接入 ECharts 注册柱状图并预留订单收益报表，同时调整图库设备必填和系统配置字段。
- [`2026-08/2026-08-30-commerce-language-order-statistics.md`](2026-08/2026-08-30-commerce-language-order-statistics.md)：接入首页订单统计，并为商品、AI 配置、公共图库和图库分类补齐内容语种。
- [`2026-08/2026-08-31-list-language-filters.md`](2026-08/2026-08-31-list-language-filters.md)：统一所有列表页的前端固定语种筛选项，并明确 `language=0` 是有效筛选值。
- [`2026-09/2026-09-01-commerce-multilingual-fields.md`](2026-09/2026-09-01-commerce-multilingual-fields.md)：商品、公共图库图片和图库分类移除 `language` 并改为单条记录同时维护四语种字段。
- [`2026-09/2026-09-01-global-request-loading.md`](2026-09/2026-09-01-global-request-loading.md)：统一请求层为全站接口等待提供带文案的并发安全 Loading。
- [`2026-09/2026-09-02-order-currency-goods-form-layout.md`](2026-09/2026-09-02-order-currency-goods-form-layout.md)：订单金额按语种前置币种符号，商品表单改为一行一组语种名称与金额并补充币种文字。
- [`2026-09/2026-09-03-order-detail-currency-name.md`](2026-09/2026-09-03-order-detail-currency-name.md)：订单详情展示后端新增的 `currencyName` 币种名称，并为旧响应保留语种回退。
- [`2026-09/2026-09-04-official-gallery-delete-thumbnail-list.md`](2026-09/2026-09-04-official-gallery-delete-thumbnail-list.md)：官方图库列表新增物理删除操作，并改为只展示缩略图。
- [`2026-09/2026-09-04-official-gallery-grade.md`](2026-09/2026-09-04-official-gallery-grade.md)：官网图库新增、编辑和详情共用表单增加整数权重 `grade`。
- [`2026-09/2026-09-04-official-gallery-category-filter.md`](2026-09/2026-09-04-official-gallery-category-filter.md)：官网图库列表新增图库分类筛选，并将所选分类作为 `categoryId` 传给列表接口。

- [2026-09-08 商品列表隐藏 Token 单价列](2026-09/2026-09-08-hide-goods-token-unit-price.md)：隐藏列表列，并按用户指示提交已有 dist.zip 删除。
