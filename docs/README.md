# 项目文档导航

> 文档类型：文档治理入口
> 状态：Active
> 最后核验：2026-09-04
> 事实来源：当前源码、CodeGraph、项目配置与下列 Active 文档

本文件是 `docs/` 的统一入口。根目录只保留执行规则 `AGENTS.md` 和当前 AI 快照 `AI_CONTEXT.md`；其他项目知识、流程和历史记录统一放在这里。

## 推荐阅读顺序

1. 根目录 `AGENTS.md`
2. 根目录 `AI_CONTEXT.md`
3. 本文件
4. 与任务相关的 Active 文档
5. CodeGraph 中的当前源码和调用链
6. 仅在需要理解原因时读取 Historical 记录

## 当前文档

构建产物约定：根目录 `dist.zip` 仅供本地打包或交付，已由 `.gitignore` 的 `/dist.zip` 排除，不纳入源码提交；现有本地文件保留。操作记录见 [2026-10-19 忽略本地打包文件](history/2026-10/2026-10-19-ignore-dist-archive.md)。

| 文档 | 状态 | 职责 |
| --- | --- | --- |
| [`project-structure.md`](project-structure.md) | Active | 当前目录、分层和模块组织。 |
| [`admin-features.md`](admin-features.md) | Active | 后台功能说明：各模块能做什么、业务规则、对用户端的影响、已发现的问题。 |
| [`admin-api-reference.md`](admin-api-reference.md) | Active | 接口清单：当前全部接口的用途、参数、取值，以及不在 Swagger 中或没有使用的接口。 |
| [`interface-list.md`](interface-list.md) | Active | 历次接口核对记录与字段变更原因；查当前接口用 `admin-api-reference.md`。 |
| [`iot-admin.md`](iot-admin.md) | Active | IoT五页只读监控（含消息通知查询）、独立鉴权、演示数据、环境与菜单范围。 |
| [`product-device.md`](product-device.md) | Active | 产品设备五项接口、WiFi产品约束、页面和独立菜单范围。 |
| [`product-version-fpga.md`](product-version-fpga.md) | Active | 优雅刷新管理（原 FPGA固件版本）页面、六项接口、字段与权限契约；只选 fpga16 产品、升级类型固定传 4。 |
| [`intimg-admin.md`](intimg-admin.md) | Active | 内置图管理：槽位、设备状态、推送任务、设备锁六页，13 项 `/admin/intimg` 接口、连续前缀规则与菜单。 |
| [`V2/`](V2/) | Reference | 产品提供的内置图需求（前端开发清单定稿、功能清单 v8、原型）与消息通知后台原型；当前实现口径分别以 `intimg-admin.md`、`iot-admin.md` 为准。 |
| [`product-image-batch-upload.md`](product-image-batch-upload.md) | Active | 官方图库（公共图库）批量上传：统一设置 + 逐张填写四语种文案、串行上传与「N/总数」进度、重试失败的；页面 `productImageBatchAdd`，逻辑 `batchModel.js`。 |
| [`dynamic-menu-sync.md`](dynamic-menu-sync.md) | Active | 后端动态菜单同步、验证和回滚流程。 |
| [`api-integration-progress.md`](api-integration-progress.md) | Tracking | 当前接口接入进度与未完成项。 |
| [`history/README.md`](history/README.md) | Active | 本地操作更新记录规则、模板与历史索引。 |

## CodeGraph 与文档的边界

- 查当前文件、符号、依赖、调用者、被调用者和修改影响时，以源码与 CodeGraph 为准。
- 查产品口径、接口约定、人工流程、部署方式和架构不变量时，以最新 Active 文档为准。
- 查某次修改为什么发生时，读取对应 Historical 记录。
- Historical 文档或被标为 Superseded 的内容不能作为当前实现依据。

常用命令：

```bash
codegraph status .
codegraph explore "要理解的问题、文件或符号"
codegraph sync .
```

拉取代码后运行 `codegraph sync .`。完成结构性源码修改后再次同步并运行 `codegraph status .`。只有索引缺失、损坏或工具明确建议时才重新执行完整索引。

## 文档状态

- `Active`：描述当前有效事实，正文直接更新，不追加流水账。
- `Tracking`：持续维护的进度或核对清单，必须写清核验日期。
- `Historical`：一次任务结束后冻结，只用于追溯。
- `Superseded`：已被新文档替代，开头必须链接当前权威文档。
- `Draft`：待确认的方案稿，尚未实现，不能作为当前实现依据；确认并实现后改为 Active 或并入对应 Active 文档。

每份 Active 或 Tracking 文档应在标题下声明文档类型、状态、最后核验日期和事实来源。架构、接口、命令、权限或流程变化时，要同时更新负责该事实的文档。

## 历史记录规则

历史记录使用 `history/YYYY-MM/YYYY-MM-DD-topic.md`。一项集中修改对应一份记录，不建立无限增长的单文件流水账。记录完成后保持冻结；若产生长期有效的结论，还要同步更新 AI_CONTEXT 或对应 Active 文档。

最新记录：[2026-12-25 后台功能说明与接口清单](history/2026-12/2026-12-25-admin-features-api-docs.md)（新增两份文档，只改文档；列出 14 项待处理问题）。此前：[2026-12-11 常见问题新增时所属产品可多选](history/2026-12/2026-12-11-faq-multi-product-add.md)（新增页多选产品，逐个串行调原新增接口，每个产品一条；编辑仍单条）。此前：[2026-12-08 公共图库列表权重](history/2026-12/2026-12-08-product-image-list-grade.md)（列表新增「权重」列，旁边图标弹框修改，保存先取详情再按整条调编辑接口）。此前：[2026-12-04 官方图库批量上传](history/2026-12/2026-12-04-product-image-batch-upload.md)。此前：[2026-11-23 左侧菜单可纵向滚动](history/2026-11/2026-11-23-sidebar-scroll.md)（全局 `.sidebar-container` 的 `overflow: hidden` 盖掉了侧栏自身的滚动，改为纵向可滚、高度由 top / bottom 决定）。上一条：[2026-11-19 IoT 消息通知查询](history/2026-11/2026-11-19-iot-notifications.md)（IoT管理下新增按设备查消息通知页；后台菜单 192 已写入）。

此前记录：[2026-11-13 FPGA版本调整](history/2026-11/2026-11-13-fpga-version-adjust.md)（改名、去升级类型默认传 4、只选 fpga16 产品；后台菜单改名待执行）。

此前记录：[2026-11-13 内置图管理](history/2026-11/2026-11-13-intimg-admin.md)（六页、13 项接口、FACTORY 连续前缀下发；后台菜单 179–190 已写入）。

此前记录：[2026-11-12 IoT 菜单改名与设备管理并入](history/2026-11/2026-11-12-iot-menu-rename.md)（IoT监控→IoT管理、原设备管理→设备监控、产品设备→设备管理并移入 IoT 分组；后台菜单已写入）。

此前记录：[2026-10-28 产品渲染模式](history/2026-10/2026-10-28-product-render-mode.md)（wifi版必选 `renderMode`，蓝牙版隐藏不提交）。

此前记录：[2026-10-27 IoT监控](history/2026-10/2026-10-27-iot-admin.md)（四页、真实只读接口、演示与菜单）。

此前记录：[2026-10-26 产品设备模块](history/2026-10/2026-10-26-product-device.md)（五项接口、WiFi产品筛选及菜单自动新增）。

此前记录：[2026-10-23 产品尺寸型号](history/2026-10/2026-10-23-product-size-model.md)（新增/编辑/详情接入选填 `sizeModel`）。

此前记录：[2026-10-21 产品版本类型](history/2026-10/2026-10-21-product-version-type.md)（蓝牙/wifi 字段接入与保存后列表刷新）。

此前记录：[2026-10-21 FPGA 固件版本模块](history/2026-10/2026-10-21-fpga-firmware.md)（六项接口、独立菜单自动化与验证）。

此前记录：[`history/2026-09/2026-09-04-official-gallery-category-filter.md`](history/2026-09/2026-09-04-official-gallery-category-filter.md)（官网图库列表新增图库分类筛选，并将所选分类作为 `categoryId` 传给列表接口）。

文档中不得出现 Token、签名、密码、Cookie、完整环境变量、个人数据或本机缓存内容。

## 冲突处理

发现文档与源码不一致时：

1. 用 CodeGraph 和源码确认当前行为。
2. 查配置、接口文档或实际只读响应确认外部契约。
3. 修正负责该事实的 Active 文档。
4. 若修正属于实质性变更，新增一份 Historical 记录说明范围和验证。
5. 更新本索引中的状态、职责或替代关系。

本轮商品列表展示调整见 [2026-09-08 商品列表隐藏 Token 单价列](history/2026-09/2026-09-08-hide-goods-token-unit-price.md)。

商品表单四语种划线价（原价）见 [2026-09-08 商品表单新增四语种划线价（原价）](history/2026-09/2026-09-08-goods-market-amount.md)；该记录同时登记了四处 import 大小写与文件名不符、会在 Linux 上中断构建的既有问题。
