# 管理后台接口清单

> 文档类型：接口参考
> 状态：Active
> 最后核验：2026-12-25
> 事实来源：`src/api/` 与页面当前调用；线上 Swagger `https://api.boltfox.cn/v2/api-docs`（2026-12-25 只读拉取）；IoT 模块 Active 文档

业务规则和操作说明见 [功能说明](admin-features.md)。本文是当前接口的查询入口；[interface-list.md](interface-list.md) 保留历次核对记录和字段变更原因。

核对结果：BoltFox 共封装 159 个接口，109 个在线上 Swagger 中，其中 105 个有页面使用（第 2–4 节）；50 个不在 Swagger 中（第 6 节）。IoT 共 18 个（第 5 节）。

## 1. 公共约定

### 1.1 BoltFox 服务

- 地址：`https://api.boltfox.cn/ZoneAdmin` + 下表路径。开发环境走本地代理。
- 返回：`{ retCode, retMsg, retData }`，`200` 成功，`406` 已被登出，其余直接提示 `retMsg`。
- 超时 60 秒，上传不限时。**没有自动重试。**
- 每个请求自动带 `randomString`、`sign`、`userToken`（登录后）：GET 放 query，POST 放 body；上传时 `userToken` 在 URL 和表单里都带。下表不再写。
- `sign` 由前端按固定规则生成，规则在前端代码里能看到，不能当作安全校验。

**分页列表**统一入参 `pageIndex`、`pageSize`、`keyword`、`startDate`、`endDate`（`YYYY-MM-DD`），出参 `retData.pageData`、`retData.recordCount`。下表写「分页」即包含这些，只列额外的筛选项。空值不提交，但 `0` 是有效值。

**启用 / 禁用**统一用 `verify`：1 启用（有效）、0 禁用（无效）。主键参数有两种：多数接口用 `id`，员工、角色、系统、APP 版本、应用市场用 `commonIds`。

### 1.2 常用取值

| 字段 | 取值 |
| --- | --- |
| `language` | 0 / 1 英语、2 简中、3 繁中、4 日文 |
| `terminal` | 1 Android、2 iOS、3 小程序 |
| `versionType` | 1 蓝牙版、2 WiFi 版 |
| `renderMode` | `esp32`、`fpga16` |
| `screenType` / `shapeType` | 0 竖屏、1 横屏 / 0 方形、1 圆形 |
| `compulsory` | 1 强制、2 强提示、3 弱提示、4 不提示 |
| `aiModel` | 1 普通、2 专家 |
| `queryType`（首页统计） | 0 近一周、1 近一个月、2 近一年 |

## 2. 登录、首页、用户

| 接口 | 用途 | 入参 | 主要出参 |
| --- | --- | --- | --- |
| POST `/Passport/adminLogin` | 登录 | `adminName`、`password`（MD5） | `adminToken`、`trueName`、`isSysAdmin` |
| GET `/Jurisdiction/getSysMenus` | 顶部菜单 | — | `id`、`systemName` |
| GET `/Jurisdiction/getLeftMenus` | 左侧菜单 | `parentMenuId` | `menuName`、`menuUrl`（路由名）、`childs` |
| GET `/Jurisdiction/getChildAppCodes` | 按钮权限码 | — | 字符串数组 |
| POST `/Common/setFileUpload` | 上传文件 | 文件 `fileParam`；`isUploadThumb=1` 生成缩略图 | `url`、`urlThumb`、`name` |
| GET `/Common/getUserCount` | 首页数字 | — | `userCount`、`userBindProductCount`、`orderAmount`、`productCount`、`productFaqCount` |
| GET `/Common/getStatisticsUser` | 注册统计 | `queryType` | `queryDate`、`userCount` |
| GET `/Common/getStatisticsOrder` | 订单统计 | `queryType` | `queryDate`、`orderCount` |
| GET `/User/getUserList` | 用户列表 | 分页、`language`、`terminal`、`verify` | `userId`、`userNo`、`nickName`、`userEmail`、`totalToken`、`availableToken`、`consumeToken` |
| GET `/User/getUserListExcel` | 导出用户 | 同上 | 文件地址 |
| GET `/User/getUserDetail` | 用户详情 | `id` | 用户资料、国家、星币 |
| POST `/User/setUserInfo` | 编辑用户 | `userId`、`nickName`、`userEmail`、`password`（MD5，不改则不传） | — |
| POST `/User/setUserVerify` | 启用 / 禁用 | `id`、`verify` | — |
| POST `/User/setUserAccount` | 设置可用星币 | `userId`、`availableToken`（调整后的总数） | — |
| GET `/User/getOperatUserAccountLog` | 账户操作日志 | 分页、`language`、`id`（用户，不传查全部） | `operatContent`、`adminName`、`joinTime` |
| GET `/Product/getUserProductList` | 用户绑定的设备 | 分页、`verify` | `userProductId`、`deviceId`、`productName`、用户信息 |
| GET `/UserProductImg/getUserProductImgList` | 用户图片 | 分页（`keyword` 为设备 ID）、`verify` | `uProductImgId`、`img`、`deviceId`、用户信息 |
| POST `/UserProductImg/deleteUserProductImg` | 删除用户图片（逻辑删除） | `id` | — |

上传接口说明：单个文件上限 15 MB，一次最多 9 个。用户图片列表的 `verify` 筛选不在 Swagger 声明的参数里，是否生效待后端确认。

## 3. 产品、图库、固件

### 3.1 产品与常见问题

| 接口 | 用途 | 入参 | 主要出参 |
| --- | --- | --- | --- |
| GET `/Product/getProductList` | 产品列表 | 分页、`verify`、`versionType` | 产品全部字段 |
| GET `/Product/getProductDetail` | 产品详情 | `id` | 同上 |
| POST `/Product/addProduct` | 新增产品 | `productName`（≤20）、`productImg`、`versionType`、`renderMode`（仅 WiFi 版）、`broadcastId`、`width`、`height`、`sizeModel`、`shapeType`、`screenType`、`rotationDegree`、`verticalRotation`、`carouselInterval`（分钟） | — |
| POST `/Product/editProduct` | 编辑产品 | 同上加 `productId` | — |
| POST `/Product/setProductVerify` | 删除产品（置为无效） | `id`、`verify=0` | — |
| GET `/Product/getProductFaqList` | 常见问题列表 | 分页、`language`、`verify` | `faqId`、`pflId`、`faqTitle`、`productName`、`languageMsg` |
| GET `/Product/getProductFaqDetail` | 详情 | `id`（传 `pflId`） | `faqTitle`、`faqContent`、`language`、`grade` |
| POST `/Product/addProductFaq` | 新增，一次一个产品 | `productId`（0 = 全部）、`language`、`grade`、`faqTitle`、`faqContent` | — |
| POST `/Product/editProductFaq` | 编辑单条 | 同上加 `pflId` | — |
| POST `/Product/setProductFaqVerify` | 删除（所有语种） | `id`（传 `faqId`）、`verify=0` | — |

- 常见问题有两个 ID：`faqId` 是问题，`pflId` 是问题的某个语种。**详情、编辑用 `pflId`，删除用 `faqId`。**
- Swagger 与实际不符：`getProductList` 把 `versionType` 误写成第二个 `verify`；`editProduct` 的入参没有列出 `productId`。

### 3.2 公共图库与分类

| 接口 | 用途 | 入参 | 主要出参 |
| --- | --- | --- | --- |
| GET `/ProductImg/getProductImgList` | 图片列表 | 分页、`categoryId`、`verify` | `productImgId`、四语种标题说明、`imgThumb`、`grade` |
| GET `/ProductImg/getProductImgDetail` | 图片详情 | `id` | 同上加分类、产品 ID |
| POST `/ProductImg/addProductImg` | 新增 | `title*`、`content*`（四语种）、`img`、`imgThumb`、`categoryIdList`、`productIdList`、`grade` | — |
| POST `/ProductImg/editProductImg` | 编辑，**整条覆盖** | 同上加 `productImgId` | — |
| POST `/ProductImg/setProductImgVerify` | 启用 / 禁用 | `id`、`verify` | — |
| POST `/ProductImg/deleteProductImg` | 永久删除并清理文件 | `id` | — |
| GET `/ProductImg/getImgCategoryList` | 分类列表 | 分页、`verify` | `categoryId`、四语种名称 |
| GET `/ProductImg/getImgCategoryDetail` | 分类详情 | `id` | 同上 |
| POST `/ProductImg/addImgCategory` | 新增分类 | `categoryName`、`categoryNameEnglish`、`categoryNameeFan`、`categoryNameJapanese` | — |
| POST `/ProductImg/editImgCategory` | 编辑分类 | 同上加 `categoryId` | — |
| POST `/ProductImg/setImgCategoryVerify` | 启用 / 禁用 | `id`、`verify` | — |

四语种字段后缀：简中无后缀，英语 `English`，繁中 `Fan`，日文 `Japanese`。例外：分类繁中是 `categoryNameeFan`（两个 e），这是后端的写法，不要改。

### 3.3 固件与设备登记

| 接口 | 用途 | 入参 |
| --- | --- | --- |
| GET `/ProductVersion/getProductVersionList` | 固件列表 | 分页（`keyword` 为版本号）、`productId`、`compulsory`、`verify` |
| GET `/ProductVersion/getProductVersionDetail` | 固件详情 | `id` |
| POST `/ProductVersion/addProductVersion` | 新增固件 | `productId`、`versionNumber`、`downloadPath`、`compulsory`、`grade` |
| POST `/ProductVersion/editProductVersion` | 编辑固件 | 同上加 `id` |
| POST `/ProductVersion/setProductVersionVerify` | 启用 / 禁用 | `id`、`verify` |
| POST `/ProductVersion/deleteProductVersion` | 删除（逻辑删除） | `id` |
| GET `/ProductVersionFpga/getProductVersionFpgaList` | 优雅刷新版本列表 | 分页、`productId`、`verify` |
| GET `/ProductVersionFpga/getProductVersionFpgaDetail` | 详情 | `id` |
| POST `/ProductVersionFpga/addProductVersionFpga` | 新增 | 同固件，加 `upgradeTips`（1–200 字），`compulsory` 固定传 4 |
| POST `/ProductVersionFpga/editProductVersionFpga` | 编辑 | 同上加 `id` |
| POST `/ProductVersionFpga/setProductVersionFpgaVerify` | 启用 / 禁用 | `id`、`verify` |
| POST `/ProductVersionFpga/deleteProductVersionFpga` | 删除（逻辑删除） | `id` |
| GET `/ProductDevice/getProductDeviceList` | 设备登记列表 | 分页、`productId`、`verify` |
| GET `/ProductDevice/getProductDeviceDetail` | 详情 | `id`（传 `pDeviceId`） |
| POST `/ProductDevice/addProductDevice` | 新增 | `productId`、`deviceId`（≤50） |
| POST `/ProductDevice/editProductDevice` | 编辑 | `pDeviceId`、`productId`、`deviceId` |
| POST `/ProductDevice/setProductDeviceVerify` | 启用 / 禁用 | `id`（传 `pDeviceId`）、`verify` |

`pDeviceId` 是登记记录的主键，`deviceId` 是设备号，`productId` 是产品，不要混用。

## 4. 商品、订单、系统

| 接口 | 用途 | 入参 |
| --- | --- | --- |
| GET `/Goods/getGoodsList` | 商品列表 | 分页、`verify` |
| GET `/Goods/getGoodsDetail` | 商品详情 | `id` |
| POST `/Goods/addGoods` | 新增商品 | `goodsName*`、`amount*`、`marketAmount*`（各四语种）、`num`、`giveNum`、`grade`、`appleProductId`、`wxProductId` |
| POST `/Goods/editGoods` | 编辑商品 | 同上加 `goodsId` |
| POST `/Goods/setGoodsVerify` | 启用 / 禁用 | `id`、`verify` |
| GET `/Order/getOrderList` | 订单列表 | 分页、`language`、`orderState`、`payState`、`payType` |
| GET `/Order/getOrderDetail` | 订单详情 | `id` |
| GET `/AiConfig/getAiConfigList` | AI 配置列表 | 分页、`language`、`aiModel`、`verify` |
| POST `/AiConfig/editAiConfig` | 编辑 | `aiConfigId`、`aiProject`、`aiModel`、`num` |
| POST `/AiConfig/setAiConfigVerify` | 启用 / 禁用 | `id`、`verify` |
| GET `/Common/getConfigDataList` | 系统配置 | — |
| POST `/Common/setConfigDataEdit` | 保存系统配置 | `listConfigTypeValue`：`configType`、`configValue` 等的数组 |
| GET `/AppVersion/getAppVersionList` | APP 版本列表 | 分页、`terminal` |
| GET `/AppVersion/getAppVersionDetail` | 版本详情 | `id` |
| POST `/AppVersion/setAppVersionEdit` | 新增 / 编辑版本 | `id`（新增为空）、`versionNumber`、`terminal`、`attachment`（商店地址）、`grade`（版本编号）、`compulsory`；`upgradeTips`、`lastComVersion` 为固定值 |
| POST `/AppVersion/setAppVersionVerify` | 启用 / 禁用 | `commonIds`、`verify` |
| GET `/AppVersion/getAppMarketList` | 应用市场列表 | 分页、`terminal`、`appTypeId` |
| POST `/AppVersion/setAppMarketEdit` | 新增 / 编辑应用市场 | `id`、`appTypeId`、`terminal`、`marketTypeId`、`marketUrl` |
| POST `/AppVersion/setAppMarketVerify` | 启用 / 禁用 | `commonIds`、`verify` |
| POST `/AppVersion/setAppMarketDelete` | 删除 | `commonIds` |

### 4.1 权限（路径前缀 `/Jurisdiction`）

| 接口 | 用途 | 入参 |
| --- | --- | --- |
| GET `/getAdminStaffs` | 员工列表 | 分页 |
| GET `/getAdminStaffDetails` | 员工详情 | `id` |
| POST `/setAdminStaff` | 新增 / 编辑员工 | `id`（新增为 0）、`adminName`、`trueName`、`password`（MD5）、`departmentId` |
| POST `/setAdminStaffVerify` | 启用 / 禁用 | `commonIds`、`verify` |
| POST `/setDelAdminStaff` | 删除员工 | `id` |
| GET `/getRoleByAdminStaff` | 员工可绑定的角色 | 分页、`id`；出参 `isChecked` |
| POST `/setAdminStaffBindRoles` | 绑定角色 | `adminStaffId`、`roleIds`（逗号分隔） |
| GET `/getRoles` | 角色列表 | 分页 |
| GET `/getRoleDetails` | 角色详情 | `id` |
| POST `/setRole` | 新增 / 编辑角色 | `id`（新增为 0）、`roleName`、`roleCode`、`remark` |
| POST `/setRoleVerify` | 启用 / 禁用 | `commonIds`、`verify` |
| POST `/setDelRole` | 删除角色 | `id` |
| GET `/getAdminStaffByRole` | 角色下的员工 | 分页、`id` |
| GET `/getAdminAppliByRole` | 角色的权限树 | `id`；出参 `isChecked` |
| POST `/setAdminAppliByRole` | 角色绑定权限 | `id`、`appIds`（逗号分隔，含半选的父节点） |
| GET `/getAdminSystems` | 顶部系统列表 | 分页 |
| GET `/getAdminSystemsDetails` | 系统详情 | `id` |
| POST `/setAdminSystems` | 新增 / 编辑系统 | `id`（新增为 0）、`systemName`、`systemCode`、`content` |
| POST `/setAdminSystemsVerify` | 启用 / 禁用 | `commonIds`、`verify` |
| GET `/getAdminStaffBySys` | 系统下的员工 | 分页、`id` |
| GET `/getRoleBySystem` | 系统可绑定的角色 | 分页、`id` |
| POST `/setAdminSystemBindRoles` | 系统绑定角色 | `id`、`roleIds` |
| GET `/getAdminAppliBySys` | 系统的权限树 | `id` |
| GET `/getAdminAppliDetails` | 权限节点详情 | `id` |
| POST `/setAdminAppli` | 新增 / 编辑权限节点 | `id`、`parentId`、`systemId`、`appName`、`appCode`、`appUrl`（路由名）、`isNav`、`isRefresh`、`grade` |
| POST `/setDelAdminAppli` | 删除权限节点 | `id` |
| GET `/getDepartments` | 部门树 | — |
| POST `/setDepartment` | 新增 / 编辑部门 | `id`、`parentId`、`dpName` |
| POST `/setDelDepartment` | 删除部门 | `id` |

## 5. IoT 服务

地址 `https://iot.boltfox.cn`，返回 `{ code, msg, data }`，`0` 成功。分页入参 `page`、`size`（20 / 50 / 100），出参 `total`、`list`。查询超时 15 秒，上传 120 秒，不自动重试。不带 `userToken`；配置了内部 Token 才带 `X-Internal-Token`。设备号传 12 位大写、不带冒号。

### 5.1 监控（只读）

| 接口 | 用途 | 入参 |
| --- | --- | --- |
| GET `/admin/stats` | 概览数字 | — |
| GET `/admin/device/list` | 设备列表 | 分页、`keyword`、`online` |
| GET `/admin/device/detail` | 设备详情 | `deviceNo` |
| GET `/admin/log/list` | 日志 | 分页、`deviceNo`、`category`、`result`、`startTime`、`endTime` |
| GET `/admin/notification/list` | 消息通知 | 分页、`deviceNo`（必填）、`lang`（zh-CN / zh-TW / en / ja） |

`/admin/stats` 出参：`totalDevices`、`onlineDevices`、`onlineRate`、`activeDevices7d`、`alarmCount24h`。

### 5.2 内置图（路径前缀 `/admin/intimg`）

| 接口 | 用途 | 入参 |
| --- | --- | --- |
| GET `/slots/summary` | 各产品已配置几个槽位 | `productIds`（逗号分隔） |
| GET `/slots` | 某产品的 6 个槽位 | `productId` |
| POST `/slots/{productId}/{slotKey}/image` | 上传 / 替换（表单） | `file`、`renderMode`、`orientation`、`canvasWidth`、`canvasHeight` |
| POST `/slots/{productId}/{slotKey}/render` | 重新渲染，版本 +1 | — |
| GET `/devices` | 设备内置图状态 | 分页、`productId`、`versionState`、`online`、`registered`、`keyword` |
| POST `/tasks` | 新建推送任务 | `productId`、`slotKeys`；`deviceNos`，或 `selectAll=true` 加 `filter` |
| GET `/tasks` | 任务列表（最近 500 条） | 分页、`productId`、`status` |
| GET `/tasks/{taskNo}` | 任务详情 | — |
| GET `/tasks/{taskNo}/items` | 每台设备的结果 | 分页、`status` |
| POST `/tasks/{taskNo}/items/cancel` | 取消并释放锁 | `deviceNos` |
| POST `/tasks/{taskNo}/items/retry` | 重发，生成新任务 | `deviceNos`（不传 = 全部失败的） |
| GET `/locks` | 设备锁 | 分页、`deviceNo` |
| POST `/locks/{deviceNo}/release` | 强制释放锁 | — |

| 字段 | 取值 |
| --- | --- |
| `slotKey` | `FACTORY`、`SET`、`NO_WIFI`、`LOW_BATTERY`、`LOW_POWER_OFF`、`CONNECTED` |
| `versionState` | `LATEST` 最新、`OUTDATED` 落后、`NOT_PUSHED` 未推送 |
| 任务 `status` | `RUNNING`、`DONE`、`CANCELED` |
| 明细 `status` | `PENDING` 待补发、`SENT` 已下发、`SUCCESS`、`FAILED`、`EXPIRED` 已失效、`SKIPPED_BUSY` 设备忙、`CANCELED` |

### 5.3 错误码

| 码 | 含义 |
| --- | --- |
| 401 | 内部 Token 不对或没有配置 |
| 4000 | 参数错误 |
| 4044 | 设备或任务不存在 |
| 5000 | 服务异常 |
| 5001 / 5002 | 内置图渲染失败 / 上传 OSS 失败 |

## 6. 不在 Swagger 中或没有使用的接口

### 6.1 有页面使用，但不在线上 Swagger 中（24 个）

是否还能用待后端确认。

| 接口 | 页面 |
| --- | --- |
| `/UserProductImg/setUserProductImgVerify` | 用户产品图片的状态开关（页面没有触发调用） |
| `/Content/getMessagePushList`、`getMessagePushDetail`、`setMessagePushEdit`、`setMessagePushVerify`、`setMessagePushDelete`、`setMessagePushSend` | 消息推送 |
| `/Content/getUserMessageList` | 用户消息 |
| `/Waybill/getWayBillList`、`getWayBillRecordList`、`getWayBillListExcel`、`setUpdateDeliveryStatus`；`/dispatchWork/getQueryDcName` | 运单 |
| 见下方日志接口 | 日志 |

日志接口（前缀 `/Log`）：`getOperationLogs`（`logOperatType` 区分 10 个页面）、`getRequestLogs`、`getResLogs`、`getErrorLogs`、`getJurisdictionLogs`、`getBusinessLogs`（`logBusinessType` 区分 3 个页面）、`getQueuingConsumerLogs`、`getQueuingReceiveLogs`、`getWaybillDispatchLogs`、`getWaybillDispatchExcel`、`getDeliveryGuyStatusLogs`。

### 6.2 已封装但没有页面使用（30 个）

- 在 Swagger 中（4 个）：`/AppVersion/setAppVersionDelete`、`setAppVersionGrade`、`getAppMarketDetail`、`setAppMarketGrade`。
- 不在 Swagger 中：运费模板 `/Product/*FreightTemp*`（5 个）、调度 `/dispatchWork/*`（除 `getQueryDcName`）、支付查询 `/Pay/*`（2 个），以及 `/Log` 下其余接口。

### 6.3 Swagger 中有，但前端没有接入（7 个）

| 接口 | 说明 |
| --- | --- |
| `/AiConfig/addAiConfig` | 新增 AI 配置 |
| `/ProductDevice/deleteProductDevice` | 删除设备登记 |
| `/UserProductImg/addUserProductImg`、`editUserProductImg`、`getUserProductImgDetail` | 用户图片增改查 |
| `/Test/test`、`/Test/orderPaySuccess` | 测试接口，不应出现在生产环境，见 [功能说明](admin-features.md) 第 11 节 |
