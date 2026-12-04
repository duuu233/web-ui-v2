/**
 * 路由约定（沿用原项目）：
 * hidden: true            侧边栏不展示
 * meta.title              菜单/面包屑标题
 * meta.icon               svg 图标名
 * meta.affix             固定在 tagsView
 * name                    用于 <keep-alive> 缓存（务必与组件 name 一致）
 *
 * 说明：原项目左侧菜单由后端接口（getLeftMenus）驱动，menuUrl 即路由 name；
 * 此处的 asyncRouterMap 为本地静态路由表，新增模块时按下方结构补充即可。
 */

const Layout = () => import('@/layout/index.vue')

export const constantRouterMap = [
  {
    path: '/login',
    component: () => import('@/views/login/index.vue'),
    hidden: true
  },
  {
    path: '/404',
    component: () => import('@/views/404.vue'),
    hidden: true
  },
  {
    path: '/redirect',
    component: Layout,
    hidden: true,
    children: [
      {
        path: '/redirect/:path(.*)',
        component: () => import('@/views/redirect/index.vue')
      }
    ]
  },
  {
    path: '',
    component: Layout,
    redirect: '/home',
    children: [
      {
        path: 'home',
        name: 'home',
        component: () => import('@/views/home/index.vue'),
        meta: {
          title: '首页',
          icon: 'home',
          affix: true
        }
      }
    ]
  }
]

export const asyncRouterMap = [
  {
    path: '/iot', component: Layout, redirect: '/iot/dashboard', name: 'iot', meta: { title: 'IoT管理' },
    children: [
      { path: 'dashboard', name: 'iotDashboard', component: () => import('@/views/iot/dashboard.vue'), meta: { title: 'IoT概览', icon: 'home' } },
      { path: 'devices', name: 'iotDevices', component: () => import('@/views/iot/devices.vue'), meta: { title: '设备监控', icon: 'sms-flash' } },
      { path: 'devices/:deviceNo', name: 'iotDeviceDetail', props: true, component: () => import('@/views/iot/detail.vue'), hidden: true, meta: { title: '设备监控详情', icon: 'sms-flash', activeMenu: 'iotDevices' } },
      { path: 'logs', name: 'iotLogs', component: () => import('@/views/iot/logs.vue'), meta: { title: 'IoT日志查询', icon: 'sms-flash' } },
      { path: 'notifications', name: 'iotNotifications', component: () => import('@/views/iot/notifications.vue'), meta: { title: '消息通知查询', icon: 'sms-flash' } }
    ]
  },
  // 内置图管理（2026-11-13，IoT 服务 /admin/intimg，见 docs/intimg-admin.md）
  {
    path: '/intimg', component: Layout, redirect: '/intimg/slots', name: 'intimg', meta: { title: '内置图管理' },
    children: [
      { path: 'slots', name: 'intimgSlots', component: () => import('@/views/intimg/slots.vue'), meta: { title: '槽位管理', icon: 'sms-flash' } },
      { path: 'devices', name: 'intimgDevices', component: () => import('@/views/intimg/devices.vue'), meta: { title: '设备内置图状态', icon: 'sms-flash' } },
      { path: 'tasks/create', name: 'intimgTaskCreate', component: () => import('@/views/intimg/taskCreate.vue'), meta: { title: '新建推送任务', icon: 'sms-flash' } },
      { path: 'tasks', name: 'intimgTasks', component: () => import('@/views/intimg/tasks.vue'), meta: { title: '推送任务列表', icon: 'sms-flash' } },
      { path: 'tasks/:taskNo', name: 'intimgTaskDetail', props: true, component: () => import('@/views/intimg/taskDetail.vue'), hidden: true, meta: { title: '推送任务详情', icon: 'sms-flash', activeMenu: 'intimgTasks' } },
      { path: 'locks', name: 'intimgLocks', component: () => import('@/views/intimg/locks.vue'), meta: { title: '设备锁排查', icon: 'sms-flash' } }
    ]
  },
  {
    path: '/sms',
    component: Layout,
    redirect: '/sms/userList',
    name: 'sms',
    meta: {
      title: '运营'
    },
    children: [
      {
        path: 'userList',
        name: 'userList',
        component: () => import('@/views/sms/userList/index.vue'),
        meta: {
          title: '用户列表',
          icon: 'sms-flash'
        }
      },
      {
        path: 'userListEdit',
        name: 'userListEdit',
        component: () => import('@/views/sms/userList/edit.vue'),
        meta: {
          title: '用户编辑',
          icon: 'sms-flash'
        },
        hidden: true
      },
      {
        path: 'userListDetail',
        name: 'userListDetail',
        component: () => import('@/views/sms/userList/detail.vue'),
        meta: {
          title: '用户详情',
          icon: 'sms-flash'
        },
        hidden: true
      },
      {
        path: 'userAccountLogs',
        name: 'userAccountLogs',
        component: () => import('@/views/sms/userList/accountLogs.vue'),
        meta: {
          title: '账户操作日志',
          icon: 'sms-flash'
        },
        hidden: true
      },
      {
        path: 'productList',
        name: 'productList',
        component: () => import('@/views/sms/productList/index.vue'),
        meta: {
          title: '产品列表',
          icon: 'sms-flash'
        }
      },
      {
        path: 'productListAdd',
        name: 'productListAdd',
        component: () => import('@/views/sms/productList/add.vue'),
        meta: {
          title: '产品新增',
          icon: 'sms-flash'
        },
        hidden: true
      },
      {
        path: 'productListEdit',
        name: 'productListEdit',
        component: () => import('@/views/sms/productList/edit.vue'),
        meta: {
          title: '产品编辑',
          icon: 'sms-flash'
        },
        hidden: true
      },
      {
        path: 'productListDetail',
        name: 'productListDetail',
        component: () => import('@/views/sms/productList/detail.vue'),
        meta: {
          title: '产品详情',
          icon: 'sms-flash'
        },
        hidden: true
      },
      {
        path: 'userProductList',
        name: 'userProductList',
        component: () => import('@/views/sms/userProductList/index.vue'),
        meta: {
          title: '用户产品列表',
          icon: 'sms-flash'
        }
      },
      {
        path: 'userProductImage',
        name: 'userProductImage',
        component: () => import('@/views/sms/userProductImage/index.vue'),
        meta: {
          title: '用户产品图片',
          icon: 'sms-flash'
        }
      },
      {
        path: 'productVersion',
        name: 'productVersion',
        component: () => import('@/views/sms/productVersion/index.vue'),
        meta: {
          title: '固件版本',
          icon: 'sms-flash'
        }
      },
      {
        path: 'productVersionDetail',
        name: 'productVersionDetail',
        component: () => import('@/views/sms/productVersion/detail.vue'),
        meta: {
          title: '固件版本详情',
          icon: 'sms-flash'
        },
        hidden: true
      },
      {
        path: 'productDevice',
        name: 'productDevice',
        component: () => import('@/views/sms/productDevice/index.vue'),
        meta: { title: '设备管理', icon: 'sms-flash' }
      },
      {
        path: 'productDeviceAdd',
        name: 'productDeviceAdd',
        component: () => import('@/views/sms/productDevice/add.vue'),
        meta: { title: '新增设备', icon: 'sms-flash' },
        hidden: true
      },
      {
        path: 'productDeviceEdit',
        name: 'productDeviceEdit',
        component: () => import('@/views/sms/productDevice/edit.vue'),
        meta: { title: '编辑设备', icon: 'sms-flash' },
        hidden: true
      },
      {
        path: 'productDeviceDetail',
        name: 'productDeviceDetail',
        component: () => import('@/views/sms/productDevice/detail.vue'),
        meta: { title: '设备详情', icon: 'sms-flash' },
        hidden: true
      },
      {
        path: 'productVersionFpga',
        name: 'productVersionFpga',
        component: () => import('@/views/sms/productVersionFpga/index.vue'),
        meta: { title: '优雅刷新管理', icon: 'sms-flash' }
      },
      {
        path: 'productVersionFpgaAdd',
        name: 'productVersionFpgaAdd',
        component: () => import('@/views/sms/productVersionFpga/add.vue'),
        meta: { title: '新增优雅刷新版本', icon: 'sms-flash' },
        hidden: true
      },
      {
        path: 'productVersionFpgaEdit',
        name: 'productVersionFpgaEdit',
        component: () => import('@/views/sms/productVersionFpga/edit.vue'),
        meta: { title: '编辑优雅刷新版本', icon: 'sms-flash' },
        hidden: true
      },
      {
        path: 'productVersionFpgaDetail',
        name: 'productVersionFpgaDetail',
        component: () => import('@/views/sms/productVersionFpga/detail.vue'),
        meta: { title: '优雅刷新版本详情', icon: 'sms-flash' },
        hidden: true
      },
      {
        path: 'productFaqList',
        name: 'productFaqList',
        component: () => import('@/views/sms/productFaqList/index.vue'),
        meta: {
          title: '常见问题',
          icon: 'sms-flash'
        }
      },
      {
        path: 'productFaqListAdd',
        name: 'productFaqListAdd',
        component: () => import('@/views/sms/productFaqList/add.vue'),
        meta: {
          title: '新增常见问题',
          icon: 'sms-flash'
        },
        hidden: true
      },
      {
        path: 'productFaqListEdit',
        name: 'productFaqListEdit',
        component: () => import('@/views/sms/productFaqList/edit.vue'),
        meta: {
          title: '编辑常见问题',
          icon: 'sms-flash'
        },
        hidden: true
      },
      {
        path: 'productFaqListDetail',
        name: 'productFaqListDetail',
        component: () => import('@/views/sms/productFaqList/detail.vue'),
        meta: {
          title: '常见问题详情',
          icon: 'sms-flash'
        },
        hidden: true
      },
      {
        path: 'appVersion',
        name: 'appVersion',
        component: () => import('@/views/sms/appVersion/index.vue'),
        meta: {
          title: '版本管理',
          icon: 'sms-flash'
        }
      },
      {
        path: 'versionDetail',
        name: 'versionDetail',
        component: () => import('@/views/sms/appVersion/versionDetail.vue'),
        meta: {
          title: '版本详情',
          icon: 'sms-flash'
        },
        hidden: true
      },
      {
        path: 'applicationStore',
        name: 'applicationStore',
        component: () => import('@/views/sms/applicationStore/index.vue'),
        meta: {
          title: '应用市场',
          icon: 'sms-flash'
        }
      },
      {
        path: 'messagePush',
        name: 'messagePush',
        component: () => import('@/views/sms/messagePush/index.vue'),
        meta: {
          title: '消息推送',
          icon: 'sms-flash'
        }
      },
      {
        path: 'messageUser',
        name: 'messageUser',
        component: () => import('@/views/sms/messageUser/index.vue'),
        meta: {
          title: '用户消息',
          icon: 'sms-flash'
        }
      }
    ]
  },
  {
    path: '/commerce',
    component: Layout,
    redirect: '/commerce/goods',
    name: 'commerce',
    meta: {
      title: '商品与订单'
    },
    children: [
      {
        path: 'goods',
        name: 'goodsList',
        component: () => import('@/views/commerce/goods/index.vue'),
        meta: {
          title: '商品列表',
          icon: 'sms-flash'
        }
      },
      {
        path: 'goods/add',
        name: 'goodsListAdd',
        component: () => import('@/views/commerce/goods/add.vue'),
        meta: {
          title: '新增商品',
          icon: 'sms-flash'
        },
        hidden: true
      },
      {
        path: 'goods/edit',
        name: 'goodsListEdit',
        component: () => import('@/views/commerce/goods/edit.vue'),
        meta: {
          title: '编辑商品',
          icon: 'sms-flash'
        },
        hidden: true
      },
      {
        path: 'goods/detail',
        name: 'goodsListDetail',
        component: () => import('@/views/commerce/goods/detail.vue'),
        meta: {
          title: '商品详情',
          icon: 'sms-flash'
        },
        hidden: true
      },
      {
        path: 'product-images',
        name: 'productImageList',
        component: () => import('@/views/commerce/productImage/index.vue'),
        meta: {
          title: '公共图库',
          icon: 'sms-flash'
        }
      },
      {
        path: 'product-images/add',
        name: 'productImageAdd',
        component: () => import('@/views/commerce/productImage/add.vue'),
        meta: {
          title: '新增图库图片',
          icon: 'sms-flash'
        },
        hidden: true
      },
      {
        // 批量上传（2026-12-04）：本地隐藏路由，入口在列表页，复用新增权限，不需要后台菜单
        path: 'product-images/batch-add',
        name: 'productImageBatchAdd',
        component: () => import('@/views/commerce/productImage/batch.vue'),
        meta: {
          title: '批量上传图库图片',
          icon: 'sms-flash'
        },
        hidden: true
      },
      {
        path: 'product-images/edit',
        name: 'productImageEdit',
        component: () => import('@/views/commerce/productImage/edit.vue'),
        meta: {
          title: '编辑图库图片',
          icon: 'sms-flash'
        },
        hidden: true
      },
      {
        path: 'product-images/detail',
        name: 'productImageDetail',
        component: () => import('@/views/commerce/productImage/detail.vue'),
        meta: {
          title: '图库图片详情',
          icon: 'sms-flash'
        },
        hidden: true
      },
      {
        path: 'image-categories',
        name: 'imageCategoryList',
        component: () => import('@/views/commerce/imageCategory/index.vue'),
        meta: {
          title: '图库分类',
          icon: 'sms-flash'
        }
      },
      {
        path: 'image-categories/add',
        name: 'imageCategoryAdd',
        component: () => import('@/views/commerce/imageCategory/add.vue'),
        meta: {
          title: '新增图库分类',
          icon: 'sms-flash'
        },
        hidden: true
      },
      {
        path: 'image-categories/edit',
        name: 'imageCategoryEdit',
        component: () => import('@/views/commerce/imageCategory/edit.vue'),
        meta: {
          title: '编辑图库分类',
          icon: 'sms-flash'
        },
        hidden: true
      },
      {
        path: 'image-categories/detail',
        name: 'imageCategoryDetail',
        component: () => import('@/views/commerce/imageCategory/detail.vue'),
        meta: {
          title: '图库分类详情',
          icon: 'sms-flash'
        },
        hidden: true
      },
      {
        path: 'orders',
        name: 'orderList',
        component: () => import('@/views/commerce/order/index.vue'),
        meta: {
          title: '订单列表',
          icon: 'oms-waybill'
        }
      },
      {
        path: 'orders/detail',
        name: 'orderListDetail',
        component: () => import('@/views/commerce/order/detail.vue'),
        meta: {
          title: '订单详情',
          icon: 'oms-waybill'
        },
        hidden: true
      },
      {
        path: 'ai-config',
        name: 'aiConfigList',
        component: () => import('@/views/commerce/aiConfig/index.vue'),
        meta: {
          title: 'AI 配置',
          icon: 'ums-config'
        }
      }
    ]
  },
  {
    path: '/ums',
    component: Layout,
    redirect: '/ums/admin',
    name: 'ums',
    meta: {
      title: '权限'
    },
    children: [
      {
        path: 'admin',
        name: 'admin',
        component: () => import('@/views/ums/admin/index.vue'),
        meta: {
          title: '员工列表',
          icon: 'ums-admin'
        }
      },
      {
        path: 'role',
        name: 'role',
        component: () => import('@/views/ums/role/index.vue'),
        meta: {
          title: '角色列表',
          icon: 'ums-role'
        }
      },
      {
        path: 'allocMenu',
        name: 'allocMenu',
        component: () => import('@/views/ums/role/allocMenu.vue'),
        meta: {
          title: '分配菜单',
          icon: 'ums-role'
        },
        hidden: true
      },
      {
        path: 'menuList',
        name: 'menuList',
        component: () => import('@/views/ums/menuList/index.vue'),
        meta: {
          title: '菜单列表',
          icon: 'ums-menu'
        }
      },
      {
        path: 'setPermission',
        name: 'setPermission',
        component: () => import('@/views/ums/menuList/setPermission.vue'),
        meta: {
          title: '设置权限',
          icon: 'ums-menu'
        },
        hidden: true
      },
      {
        path: 'department',
        name: 'department',
        component: () => import('@/views/ums/department/index.vue'),
        meta: {
          title: '部门列表',
          icon: 'ums-dept'
        }
      },
      {
        path: 'config',
        name: 'config',
        component: () => import('@/views/ums/config/index.vue'),
        meta: {
          title: '系统配置',
          icon: 'ums-config'
        }
      }
    ]
  }

  ,
  {
    path: '/oms',
    component: Layout,
    redirect: '/oms/waybill',
    name: 'oms',
    meta: {
      title: '订单'
    },
    children: [
      {
        path: 'waybill',
        name: 'waybill',
        component: () => import('@/views/oms/waybill/index.vue'),
        meta: {
          title: '运单列表',
          icon: 'oms-waybill'
        }
      },
      {
        path: 'waybillDetail',
        name: 'waybillDetail',
        component: () => import('@/views/oms/waybill/detail.vue'),
        meta: {
          title: '运单详情',
          icon: 'oms-waybill'
        },
        hidden: true
      }
    ]
  }

  ,
  {
    path: '/log',
    component: Layout,
    redirect: '/log/handle/user',
    name: 'log',
    meta: {
      title: '日志'
    },
    children: [
      {
        path: 'handle/user',
        name: 'userLogs',
        component: () => import('@/views/log/handle/user.vue'),
        meta: { title: '用户操作日志', icon: 'ums-admin' }
      },
      {
        path: 'handle/product',
        name: 'productLogs',
        component: () => import('@/views/log/handle/product.vue'),
        meta: { title: '商品操作日志', icon: 'ums-admin' }
      },
      {
        path: 'handle/order',
        name: 'orderLogs',
        component: () => import('@/views/log/handle/order.vue'),
        meta: { title: '订单操作日志', icon: 'ums-admin' }
      },
      {
        path: 'handle/productbasic',
        name: 'productbasicLogs',
        component: () => import('@/views/log/handle/productBasic.vue'),
        meta: { title: '基础资料操作日志', icon: 'ums-admin' }
      },
      {
        path: 'handle/shopdata',
        name: 'shopdataLogs',
        component: () => import('@/views/log/handle/shopData.vue'),
        meta: { title: '店铺管理操作日志', icon: 'ums-admin' }
      },
      {
        path: 'handle/jurisdiction',
        name: 'jurisdictionLogs',
        component: () => import('@/views/log/handle/jurisdiction.vue'),
        meta: { title: '权限系统操作日志', icon: 'ums-admin' }
      },
      {
        path: 'handle/content',
        name: 'contentLogs',
        component: () => import('@/views/log/handle/content.vue'),
        meta: { title: '内容操作日志', icon: 'ums-admin' }
      },
      {
        path: 'handle/common',
        name: 'commonLogs',
        component: () => import('@/views/log/handle/common.vue'),
        meta: { title: '公共操作日志', icon: 'ums-admin' }
      },
      {
        path: 'handle/delivery',
        name: 'deliveryLogs',
        component: () => import('@/views/log/handle/delivery.vue'),
        meta: { title: '后台配送取货', icon: 'ums-admin' }
      },
      {
        path: 'handle/saleCoupon',
        name: 'saleCouponLogs',
        component: () => import('@/views/log/handle/saleCoupon.vue'),
        meta: { title: '优惠券操作日志', icon: 'ums-admin' }
      },
      {
        path: 'res/request',
        name: 'requestLogs',
        component: () => import('@/views/log/res/request.vue'),
        meta: { title: '接口请求日志', icon: 'ums-admin' }
      },
      {
        path: 'res/res',
        name: 'resLogs',
        component: () => import('@/views/log/res/response.vue'),
        meta: { title: '接口返回日志', icon: 'ums-admin' }
      },
      {
        path: 'error/err',
        name: 'errLogs',
        component: () => import('@/views/log/error/error.vue'),
        meta: { title: '异常日志', icon: 'ums-admin' }
      },
      {
        path: 'error/Jurisdiction',
        name: 'notJurisdictionLogs',
        component: () => import('@/views/log/error/noPermission.vue'),
        meta: { title: '无权限日志', icon: 'ums-admin' }
      },
      {
        path: 'business/order',
        name: 'businessOrderLogs',
        component: () => import('@/views/log/business/order.vue'),
        meta: { title: '订单日志', icon: 'ums-admin' }
      },
      {
        path: 'business/send',
        name: 'sendLogs',
        component: () => import('@/views/log/business/send.vue'),
        meta: { title: '发送日志', icon: 'ums-admin' }
      },
      {
        path: 'business/sendOrdersLogs',
        name: 'sendOrdersLogs',
        component: () => import('@/views/log/business/sendOrders.vue'),
        meta: { title: '骑手派单日志', icon: 'ums-admin' }
      },
      {
        path: 'business/clockLogs',
        name: 'clockLogs',
        component: () => import('@/views/log/business/clock.vue'),
        meta: { title: '骑手打卡日志', icon: 'ums-admin' }
      },
      {
        path: 'business/waybillLogs',
        name: 'waybillLogs',
        component: () => import('@/views/log/business/waybill.vue'),
        meta: { title: '调度日志', icon: 'ums-admin' }
      },
      {
        path: 'business/queuingConsumer',
        name: 'queuingConsumerLogs',
        component: () => import('@/views/log/business/queuingConsumer.vue'),
        meta: { title: '消息队列消费日志', icon: 'ums-admin' }
      },
      {
        path: 'business/queuingReceive',
        name: 'queuingReceiveLogs',
        component: () => import('@/views/log/business/queuingReceive.vue'),
        meta: { title: '消息队列接收日志', icon: 'ums-admin' }
      }
    ]
  }
]

export const routerMap = constantRouterMap.concat(asyncRouterMap)
