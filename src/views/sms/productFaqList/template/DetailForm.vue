<template>
  <div class="app-container">
    <PageHeader>
      <span v-if="pageType === 1">添加常见问题</span>
      <span v-else-if="pageType === 2">编辑常见问题</span>
      <span v-else-if="pageType === 3">查看常见问题</span>
    </PageHeader>
    <el-card class="box-card">
      <el-form ref="formRef" :model="formData" :rules="rules" label-width="180px" size="small">
        <el-form-item label="所属产品" prop="productId">
          <!-- 新增可多选：选了几个产品就逐个调新增接口，各新增一条；编辑 / 查看仍是单条单选 -->
          <el-select
            v-if="pageType === 1"
            :model-value="productIds"
            multiple
            filterable
            clearable
            style="width: 60vw"
            placeholder="请选择所属产品（可多选）"
            @update:model-value="onProductIdsChange"
          >
            <el-option :label="ALL_PRODUCT_NAME" :value="ALL_PRODUCT_ID" />
            <el-option
              v-for="item in productList"
              :key="item.productId"
              :label="item.productName"
              :value="item.productId"
            />
          </el-select>
          <el-select
            v-else
            v-model="formData.productId"
            clearable
            :disabled="pageType === 3"
            placeholder="请选择所属产品"
          >
            <el-option label="全部" :value="0" />
            <el-option
              v-for="item in productList"
              :key="item.productId"
              :label="item.productName"
              :value="item.productId"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="选择语种" prop="language">
          <el-radio-group v-model="formData.language" :disabled="pageType !== 1">
            <el-radio v-for="item in languageOptions" :key="item.value" :label="item.value">
              {{ item.label }}
            </el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="排序值(数值越大排名越前)" prop="grade">
          <el-input-number
            v-model="formData.grade"
            :disabled="pageType === 3"
            style="width: 103px"
            :min="0"
            :max="999"
            placeholder="请输入排序值"
          />
        </el-form-item>
        <el-form-item label="常见问题标题" prop="faqTitle">
          <el-input
            v-model="formData.faqTitle"
            clearable
            :disabled="pageType === 3"
            maxlength="299"
            show-word-limit
            style="width: 60vw"
            placeholder="请输入常见问题标题"
          />
        </el-form-item>
        <el-form-item label="常见问题内容" prop="faqContent">
          <RichEditor
            v-model="formData.faqContent"
            :disabled="pageType === 3"
            width="60vw"
            height="400px"
            placeholder="请输入常见问题内容"
            @change="formRef?.validateField('faqContent')"
          />
        </el-form-item>
        <el-form-item>
          <el-button v-if="pageType !== 3" type="primary" :loading="submitting" @click="submitForm">
            提交
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script setup name="productFaqHandleDetail">
import { ref, reactive, onMounted, onActivated } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import {
  getProductFaqDetail,
  addProductFaq,
  editProductFaq,
  getProductList
} from '@/api/productList'
import PageHeader from '@/components/PageHeader/index.vue'
import RichEditor from '@/components/RichEditor/index.vue'
import { invalidateList } from '@/composables/useListRefresh'
import {
  ALL_PRODUCT_ID,
  ALL_PRODUCT_NAME,
  buildFaqAddPayloads,
  exclusiveAllSelection,
  productNameOf,
  runFaqAdd
} from '../faqProductModel'

const props = defineProps({
  pageType: {
    type: Number,
    default: 3
  }
})

const route = useRoute()
const router = useRouter()

const languageOptions = [
  { value: 1, label: '英语' },
  { value: 2, label: '简中' },
  { value: 3, label: '繁中' },
  { value: 4, label: '日文' }
]

const formRef = ref(null)
const formData = reactive({
  productId: 0,
  language: 1,
  grade: 0,
  faqTitle: '',
  faqContent: '',
  productName: ''
})
const productList = ref([])
// 新增页多选的所属产品，默认「全部」；单独存放，不混进 formData（编辑接口仍按原样提交 formData）
const productIds = ref([ALL_PRODUCT_ID])
const submitting = ref(false)
let isInitialized = false

const rules = {
  language: [{ required: true, message: '请选择语种', trigger: 'change' }],
  grade: [{ required: true, message: '请输入排序值', trigger: 'blur' }],
  faqTitle: [{ required: true, message: '请输入常见问题标题', trigger: 'blur' }],
  faqContent: [{ required: true, message: '请输入常见问题内容', trigger: 'change' }]
}

async function getEnumData() {
  const res = await getProductList({ pageIndex: 1, pageSize: 500 })
  productList.value = res.retData.pageData || []
}

async function getData() {
  const res = await getProductFaqDetail({ id: route.query.id })
  const d = res.retData || {}
  Object.assign(formData, {
    productId: d.productId ?? 0,
    language: d.language || 1,
    grade: d.grade || 0,
    faqTitle: d.faqTitle || '',
    faqContent: d.faqContent || '',
    productName: d.productName || '',
    faqId: d.faqId || '',
    pflId: d.pflId || ''
  })
  // 根据产品名称匹配产品ID
  const productItem = productList.value.find((item) => item.productName === formData.productName)
  if (productItem) formData.productId = productItem.productId
}

async function initializeData() {
  try {
    if (!productList.value.length) await getEnumData()
    if (props.pageType !== 1) await getData()
  } catch (e) {
    ElMessage.error('数据加载失败，请刷新重试')
  }
}

// 「全部」与具体产品互斥
function onProductIdsChange(next) {
  productIds.value = exclusiveAllSelection(next, productIds.value)
}

function backToList() {
  setTimeout(() => {
    router.push({ path: '/sms/productFaqList' })
  }, 1000)
}

// 新增：所选产品逐个调原新增接口，各新增一条；没选按「全部」提交
async function submitAdd() {
  const payloads = buildFaqAddPayloads(formData, productIds.value, productList.value)
  const { succeeded, failed } = await runFaqAdd(payloads, addProductFaq)
  if (succeeded.length) invalidateList('productFaqList')
  if (!failed.length) {
    ElMessage.success(payloads.length > 1 ? `新增成功，共 ${succeeded.length} 条` : '新增成功')
    backToList()
    return
  }
  // 失败的产品留在选择框里，可直接重新提交，已成功的不会重复新增；失败原因由请求层逐条提示
  productIds.value = failed
  if (succeeded.length) {
    const names = failed.map((id) => productNameOf(productList.value, id)).join('、')
    ElMessage.warning({
      message: `已新增 ${succeeded.length} 条，${failed.length} 条失败（${names}），失败的产品已保留，可重新提交`,
      duration: 6000
    })
  }
}

// 编辑：仍是单条
async function submitEdit() {
  // 未选择所属产品时默认按「全部」提交
  if (formData.productId === '' || formData.productId === null || formData.productId === undefined) {
    formData.productId = 0
  }
  const productItem = productList.value.find((item) => item.productId === formData.productId)
  formData.productName = productItem ? productItem.productName : '全部'
  await editProductFaq(formData)
  ElMessage.success('编辑成功')
  invalidateList('productFaqList')
  backToList()
}

function submitForm() {
  if (submitting.value) return
  formRef.value.validate(async (valid) => {
    if (!valid) return false
    submitting.value = true
    try {
      if (props.pageType === 1) {
        await submitAdd()
      } else if (props.pageType === 2) {
        await submitEdit()
      }
    } finally {
      submitting.value = false
    }
  })
}

onMounted(() => {
  isInitialized = true
  initializeData()
})
onActivated(() => {
  if (!isInitialized) initializeData()
  isInitialized = false
})
</script>

<style lang="scss" scoped>
.box-card {
  margin-top: 10px;
}
</style>
