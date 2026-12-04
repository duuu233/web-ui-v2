<script setup name="productImageBatchAdd">
// 官方图库（公共图库）批量上传，方案见 docs/product-image-batch-upload.md。
// ① 选图只在本地预览；② 统一设置分类 / 适用产品 / 权重；③ 逐张填写四语种标题和说明（文件名带入简中标题、复制上一张、
// 应用到未填写的图片）；开始上传前整体校验，逐张串行「上传原图 → 新增记录」（同单张新增的两个接口），进度弹窗显示 N/总数。
// 逻辑在 batchModel.js；页面被 keep-alive 缓存，切走再回来内容还在。
import { computed, onBeforeUnmount, onMounted, reactive, ref, shallowRef } from 'vue'
import { onBeforeRouteLeave, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import PageHeader from '@/components/PageHeader/index.vue'
import { createUploadPreviewUrl } from '@/components/Upload/utils'
import { getProductList } from '@/api/productList'
import { addProductImg, getImgCategoryList } from '@/api/productImage'
import { setFileUpload } from '@/api/oss'
import { invalidateList } from '@/composables/useListRefresh'
import {
  BATCH_MAX,
  CONTENT_MAX,
  LOCALES,
  TITLE_MAX,
  buildBatchPayload,
  copyTexts,
  createBatchItem,
  fieldError,
  fillEmptyTexts,
  missingCount,
  runBatchUpload,
  screenFiles,
  skippedText,
  uploadedFrom,
  validateBatch
} from './batchModel'

const router = useRouter()

const fileInput = ref(null)
const dragging = ref(false)
const items = ref([])
const activeKey = ref('')
// 开始上传被拦下后才标红空着 / 超长的项，避免一进来满屏报错
const highlightMissing = ref(false)

const settings = reactive({
  categoryIdList: [],
  productIdList: [],
  grade: 0,
  gradeMode: 'same'
})
const productOptions = shallowRef([])
const categoryOptions = shallowRef([])
const optionsLoading = ref(false)

const progress = reactive({
  visible: false,
  running: false,
  stopping: false,
  stopped: false,
  done: 0,
  total: 0,
  success: 0,
  failed: 0,
  currentName: '',
  currentStage: ''
})
let stopRequested = false

const activeIndex = computed(() => {
  const index = items.value.findIndex(item => item.key === activeKey.value)
  return index >= 0 ? index : 0
})
const activeItem = computed(() => items.value[activeIndex.value] || null)
const pendingCount = computed(() => items.value.filter(item => item.status !== 'success').length)
const failedItems = computed(() => items.value.filter(item => item.status === 'failed'))
const editLocked = computed(() => progress.running || activeItem.value?.status === 'success')
const pickerDisabled = computed(() => progress.running || items.value.length >= BATCH_MAX)

const progressPercent = computed(() =>
  progress.total ? Math.round((progress.done / progress.total) * 100) : 0
)
const progressTitle = computed(() => {
  if (progress.running) return `正在上传 ${Math.min(progress.done + 1, progress.total)}/${progress.total}`
  return progress.stopped ? '已停止上传' : '上传完成'
})
const progressStatus = computed(() => {
  if (progress.running) return ''
  return progress.failed ? 'warning' : 'success'
})
const waitingCount = computed(() => Math.max(0, progress.total - progress.done - (progress.running ? 1 : 0)))

function productOptionLabel(item) {
  const size = item.width && item.height ? ` · ${item.width}×${item.height}` : ''
  return `${item.productName || `产品 ${item.productId}`}${size}`
}

function itemStatus(item) {
  if (item.status === 'success') return { type: 'success', text: '已完成' }
  if (item.status === 'failed') return { type: 'danger', text: '失败' }
  if (item.status === 'uploading' || item.status === 'saving') return { type: 'primary', text: '上传中' }
  const missing = missingCount(item)
  return missing ? { type: 'warning', text: `缺 ${missing} 项` } : { type: 'success', text: '已填完' }
}

function stageText(status) {
  if (status === 'uploading') return '上传原图…'
  if (status === 'saving') return '新增记录…'
  return ''
}

function fieldErrorText(item, field) {
  if (!highlightMissing.value || !item || item.status === 'success') return ''
  const error = fieldError(item, field)
  if (error === 'empty') return '必填'
  if (error === 'tooLong') return '超出字数'
  return ''
}

// ── 选择图片 ──
function openPicker() {
  if (pickerDisabled.value) return
  fileInput.value?.click()
}

function handleFileInput(event) {
  addFiles(Array.from(event.target.files || []))
  event.target.value = ''
}

function handleDrop(event) {
  dragging.value = false
  if (pickerDisabled.value) return
  addFiles(Array.from(event.dataTransfer?.files || []))
}

function addFiles(files) {
  if (progress.running || !files.length) return
  const { accepted, skipped } = screenFiles(
    files,
    items.value.map(item => item.key),
    BATCH_MAX - items.value.length
  )
  for (const file of accepted) {
    items.value.push(createBatchItem(file, { previewUrl: createUploadPreviewUrl(file) }))
  }
  if (!activeItem.value || !activeKey.value) activeKey.value = items.value[0]?.key || ''
  const skippedMessage = skippedText(skipped)
  if (skippedMessage) ElMessage.warning(skippedMessage)
}

function revokePreview(item) {
  if (item?.previewUrl?.startsWith('blob:')) URL.revokeObjectURL(item.previewUrl)
}

function removeItem(item) {
  if (progress.running || !item) return
  const index = items.value.indexOf(item)
  if (index < 0) return
  revokePreview(item)
  items.value.splice(index, 1)
  if (activeKey.value === item.key) {
    activeKey.value = items.value[Math.min(index, items.value.length - 1)]?.key || ''
  }
}

// ── 逐张填写 ──
function selectItem(item) {
  activeKey.value = item.key
}

function goSibling(step) {
  const next = items.value[activeIndex.value + step]
  if (next) activeKey.value = next.key
}

function copyPrevious() {
  const previous = items.value[activeIndex.value - 1]
  if (!previous || editLocked.value) return
  copyTexts(previous, activeItem.value)
  ElMessage.success('已复制上一张的标题和说明')
}

function applyToEmpty() {
  if (!activeItem.value || progress.running) return
  const targets = items.value.filter(item => item.status !== 'success')
  const filled = fillEmptyTexts(activeItem.value, targets)
  if (filled) ElMessage.success(`已填入其它图片空着的 ${filled} 项`)
  else ElMessage.info('其它图片没有空着的项')
}

// ── 上传 ──
async function startUpload() {
  if (progress.running) return
  if (!items.value.length) {
    ElMessage.warning('请先选择图片')
    return
  }
  const check = validateBatch(items.value, settings)
  if (!check.pendingCount) {
    ElMessage.info('本批图片都已上传完成')
    return
  }
  if (check.categoryMissing) {
    ElMessage.warning('请在「统一设置」里选择图库分类')
    return
  }
  if (check.incompleteCount) {
    highlightMissing.value = true
    activeKey.value = check.firstIncompleteKey
    ElMessage.warning(`还有 ${check.incompleteCount} 张未填完，请补全四语种标题和说明`)
    return
  }
  stopRequested = false
  Object.assign(progress, {
    visible: true,
    running: true,
    stopping: false,
    stopped: false,
    done: 0,
    total: check.pendingCount,
    success: 0,
    failed: 0,
    currentName: '',
    currentStage: ''
  })
  try {
    const summary = await runBatchUpload(items.value, {
      upload: async item => {
        const response = await setFileUpload(item.file, { isUploadThumb: 1, showLoading: false })
        return uploadedFrom(response?.retData)
      },
      save: payload => addProductImg(payload, { showLoading: false }),
      // 权重按本批列表里的位置算，重试时不变
      payloadFor: item => buildBatchPayload(item, settings, items.value.indexOf(item)),
      shouldStop: () => stopRequested,
      onProgress: state => {
        Object.assign(progress, {
          done: state.done,
          success: state.success,
          failed: state.failed,
          currentName: state.current?.name || '',
          currentStage: stageText(state.current?.status)
        })
      }
    })
    progress.stopped = summary.stopped
    if (summary.success) invalidateList('productImageList')
  } finally {
    progress.running = false
    progress.stopping = false
  }
}

function stopUpload() {
  stopRequested = true
  progress.stopping = true
}

function closeProgress() {
  if (progress.running) return
  progress.visible = false
}

function retryFailed() {
  closeProgress()
  startUpload()
}

function resetBatch() {
  items.value.forEach(revokePreview)
  items.value = []
  activeKey.value = ''
  highlightMissing.value = false
}

// 结束后返回列表：本批全部完成就清空（下次进来是新的一批）；还有没完成的留着，回来可以接着改
function finishAndBack() {
  closeProgress()
  if (items.value.length && items.value.every(item => item.status === 'success')) resetBatch()
  router.push({ name: 'productImageList' })
}

function backToList() {
  router.push({ name: 'productImageList' })
}

// ── 离开保护：上传中不让切走；有没上传的内容时刷新 / 关闭浏览器先提示（切换页面内容由页面缓存保留） ──
onBeforeRouteLeave(() => {
  if (progress.running) {
    ElMessage.warning('正在上传，请等待完成或先停止')
    return false
  }
  return true
})

function handleBeforeUnload(event) {
  if (progress.running || items.value.some(item => item.status !== 'success')) {
    event.preventDefault()
    event.returnValue = ''
  }
}

async function loadOptions() {
  optionsLoading.value = true
  try {
    const [productResponse, categoryResponse] = await Promise.all([
      getProductList({ pageIndex: 1, pageSize: 1000 }),
      getImgCategoryList({ pageIndex: 1, pageSize: 1000 })
    ])
    productOptions.value = productResponse.retData?.pageData || []
    categoryOptions.value = categoryResponse.retData?.pageData || []
  } catch (error) {
    productOptions.value = []
    categoryOptions.value = []
  } finally {
    optionsLoading.value = false
  }
}

onMounted(() => {
  window.addEventListener('beforeunload', handleBeforeUnload)
  loadOptions()
})

onBeforeUnmount(() => {
  window.removeEventListener('beforeunload', handleBeforeUnload)
  items.value.forEach(revokePreview)
})
</script>

<template>
  <div class="app-container">
    <PageHeader title="批量上传图库图片" icon="Picture" />

    <el-card v-loading="optionsLoading" class="image-form-card" shadow="never">
      <section class="form-section">
        <div class="section-heading">
          <span class="section-index">01</span>
          <div>
            <h2 class="section-title">选择图片</h2>
            <p class="section-description">
              一次最多 {{ BATCH_MAX }} 张，单张不超过 15 MB；选完只在本地预览，点「开始上传」才真正上传。
            </p>
          </div>
        </div>

        <div
          class="drop-zone"
          :class="{ 'is-dragging': dragging, 'is-disabled': pickerDisabled }"
          @click="openPicker"
          @dragover.prevent="dragging = !pickerDisabled"
          @dragleave.prevent="dragging = false"
          @drop.prevent="handleDrop"
        >
          <div class="drop-zone__title">点击选择或拖入图片</div>
          <div class="drop-zone__hint">已选 {{ items.length }} / {{ BATCH_MAX }} 张</div>
        </div>
        <input
          ref="fileInput"
          class="file-input"
          type="file"
          accept="image/*"
          multiple
          @change="handleFileInput"
        />
      </section>

      <section class="form-section">
        <div class="section-heading">
          <span class="section-index">02</span>
          <div>
            <h2 class="section-title">统一设置</h2>
            <p class="section-description">应用到本批全部图片；个别图片上传后可在列表里单独编辑。</p>
          </div>
        </div>

        <el-form :model="settings" label-position="top">
          <div class="form-grid">
            <el-form-item class="form-field" label="图库分类" required>
              <el-select
                v-model="settings.categoryIdList"
                class="field-control"
                :disabled="progress.running"
                multiple
                filterable
                collapse-tags
                :max-collapse-tags="3"
                placeholder="请选择图库分类"
              >
                <el-option
                  v-for="item in categoryOptions"
                  :key="item.categoryId"
                  :label="item.categoryName"
                  :value="item.categoryId"
                />
              </el-select>
            </el-form-item>

            <el-form-item class="form-field" label="适用产品（可选）">
              <el-select
                v-model="settings.productIdList"
                class="field-control"
                :disabled="progress.running"
                multiple
                filterable
                collapse-tags
                :max-collapse-tags="3"
                placeholder="请选择适用产品（可选）"
              >
                <el-option
                  v-for="item in productOptions"
                  :key="item.productId"
                  :label="productOptionLabel(item)"
                  :value="item.productId"
                />
              </el-select>
            </el-form-item>

            <el-form-item class="form-field form-field--wide" label="图片权重" required>
              <div class="grade-row">
                <el-input-number
                  v-model="settings.grade"
                  :disabled="progress.running"
                  :min="-2147483648"
                  :max="2147483647"
                  :precision="0"
                  controls-position="right"
                />
                <el-radio-group v-model="settings.gradeMode" :disabled="progress.running">
                  <el-radio value="same">全部相同</el-radio>
                  <el-radio value="desc">按顺序递减</el-radio>
                </el-radio-group>
              </div>
              <p class="field-hint">请输入整数，数值越大排序越靠前；按顺序递减时第 1 张取该值，之后每张 -1。</p>
            </el-form-item>
          </div>
        </el-form>
      </section>

      <section class="form-section">
        <div class="section-heading">
          <span class="section-index">03</span>
          <div>
            <h2 class="section-title">逐张填写标题和说明</h2>
            <p class="section-description">
              文件名已带入简中标题；可「复制上一张」，或把当前这张的文案「应用到未填写的图片」（已填的不覆盖）。
            </p>
          </div>
        </div>

        <el-empty v-if="!items.length" description="请先在上方选择图片" :image-size="72" />

        <div v-else class="batch-editor">
          <ul class="batch-list">
            <li
              v-for="(item, index) in items"
              :key="item.key"
              class="batch-list__item"
              :class="{ 'is-active': item.key === activeItem?.key }"
              @click="selectItem(item)"
            >
              <img class="batch-list__thumb" :src="item.previewUrl" :alt="item.name" />
              <div class="batch-list__main">
                <div class="batch-list__name" :title="item.name">{{ index + 1 }}. {{ item.name }}</div>
                <el-tag :type="itemStatus(item).type" size="small" effect="light">{{ itemStatus(item).text }}</el-tag>
                <div v-if="item.status === 'failed' && item.message" class="batch-list__error">{{ item.message }}</div>
              </div>
              <el-button
                v-if="!progress.running"
                class="batch-list__remove"
                link
                type="danger"
                size="small"
                @click.stop="removeItem(item)"
              >
                移除
              </el-button>
            </li>
          </ul>

          <el-form v-if="activeItem" class="batch-detail" label-position="top" @submit.prevent>
            <div class="batch-detail__head">
              <img class="batch-detail__preview" :src="activeItem.previewUrl" :alt="activeItem.name" />
              <div class="batch-detail__meta">
                <div class="batch-detail__name">第 {{ activeIndex + 1 }} / {{ items.length }} 张　{{ activeItem.name }}</div>
                <div class="batch-detail__tools">
                  <el-button size="small" :disabled="activeIndex === 0 || editLocked" @click="copyPrevious">
                    复制上一张
                  </el-button>
                  <el-button size="small" :disabled="progress.running" @click="applyToEmpty">
                    应用到未填写的图片
                  </el-button>
                </div>
                <div class="batch-detail__nav">
                  <el-button size="small" :disabled="activeIndex === 0" @click="goSibling(-1)">上一张</el-button>
                  <el-button size="small" :disabled="activeIndex >= items.length - 1" @click="goSibling(1)">下一张</el-button>
                </div>
              </div>
            </div>

            <el-alert
              v-if="activeItem.status === 'success'"
              class="batch-detail__alert"
              type="success"
              title="这张已上传完成，如需修改请到列表里编辑"
              :closable="false"
              show-icon
            />

            <div class="localized-content-grid">
              <div v-for="locale in LOCALES" :key="locale.locale" class="localized-content-card">
                <span class="localized-content-card__locale">{{ locale.locale }}</span>
                <el-form-item
                  class="form-field"
                  :label="`图片标题（${locale.locale}）`"
                  required
                  :error="fieldErrorText(activeItem, locale.titleField)"
                >
                  <el-input
                    v-model="activeItem[locale.titleField]"
                    :disabled="editLocked"
                    :maxlength="TITLE_MAX"
                    :placeholder="`请输入${locale.locale}图片标题`"
                    show-word-limit
                  />
                </el-form-item>
                <el-form-item
                  class="form-field"
                  :label="`图片说明（${locale.locale}）`"
                  required
                  :error="fieldErrorText(activeItem, locale.contentField)"
                >
                  <el-input
                    v-model="activeItem[locale.contentField]"
                    :disabled="editLocked"
                    type="textarea"
                    :rows="3"
                    :maxlength="CONTENT_MAX"
                    :placeholder="`请输入${locale.locale}图片内容说明`"
                    resize="vertical"
                    show-word-limit
                  />
                </el-form-item>
              </div>
            </div>
          </el-form>
        </div>
      </section>

      <div class="form-actions">
        <el-button @click="backToList">返回列表</el-button>
        <el-button type="primary" :disabled="!pendingCount || progress.running" @click="startUpload">
          开始上传（{{ pendingCount }} 张）
        </el-button>
      </div>
    </el-card>

    <el-dialog
      v-model="progress.visible"
      :title="progressTitle"
      width="480px"
      append-to-body
      :close-on-click-modal="false"
      :close-on-press-escape="false"
      :show-close="!progress.running"
    >
      <el-progress :percentage="progressPercent" :status="progressStatus" :stroke-width="10" />
      <p v-if="progress.running" class="progress-current">
        当前：{{ progress.currentName }}<span v-if="progress.currentStage">（{{ progress.currentStage }}）</span>
      </p>
      <p class="progress-summary">
        成功 {{ progress.success }} 张，失败 {{ progress.failed }} 张<span v-if="waitingCount">，等待中 {{ waitingCount }} 张</span>
      </p>
      <ul v-if="!progress.running && failedItems.length" class="progress-failed">
        <li v-for="item in failedItems" :key="item.key">{{ item.name }}：{{ item.message }}</li>
      </ul>
      <template #footer>
        <el-button v-if="progress.running" :disabled="progress.stopping" @click="stopUpload">
          {{ progress.stopping ? '当前这张完成后停止' : '停止' }}
        </el-button>
        <template v-else>
          <el-button v-if="failedItems.length || pendingCount" @click="closeProgress">继续编辑</el-button>
          <el-button v-if="failedItems.length" @click="retryFailed">重试失败的</el-button>
          <el-button type="primary" @click="finishAndBack">返回列表</el-button>
        </template>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.image-form-card {
  margin-top: 12px;
  border-color: var(--app-border);
}

.form-section + .form-section {
  margin-top: 6px;
  padding-top: 28px;
  border-top: 1px solid var(--app-border);
}

.section-heading {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  margin-bottom: 22px;
}

.section-index {
  display: inline-flex;
  width: 34px;
  height: 24px;
  align-items: center;
  justify-content: center;
  border-radius: 6px;
  background: var(--brand-50);
  color: var(--brand-600);
  font-size: 11px;
  font-weight: 750;
  letter-spacing: 0.08em;
}

.section-title {
  margin: 0;
  color: var(--app-ink);
  font-size: 16px;
  font-weight: 700;
}

.section-description,
.field-hint {
  margin: 4px 0 0;
  color: var(--app-text);
  font-size: 12px;
  line-height: 1.6;
}

.drop-zone {
  display: flex;
  max-width: 920px;
  min-height: 112px;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 6px;
  border: 1px dashed var(--app-border-strong);
  border-radius: 10px;
  background: var(--app-surface-muted);
  cursor: pointer;
  transition: border-color 0.2s, background 0.2s;
}

.drop-zone:hover,
.drop-zone.is-dragging {
  border-color: var(--brand-400);
  background: var(--brand-50);
}

.drop-zone.is-disabled {
  cursor: not-allowed;
  opacity: 0.6;
}

.drop-zone__title {
  color: var(--app-ink);
  font-size: 14px;
  font-weight: 600;
}

.drop-zone__hint {
  color: var(--app-text);
  font-size: 12px;
}

.file-input {
  display: none;
}

.form-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 4px 28px;
  max-width: 920px;
}

.form-field--wide {
  grid-column: 1 / -1;
}

.field-control {
  width: 100%;
}

.grade-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 16px;
}

.batch-editor {
  display: grid;
  grid-template-columns: 260px minmax(0, 1fr);
  gap: 20px;
  align-items: start;
}

.batch-list {
  max-height: 640px;
  margin: 0;
  padding: 0;
  overflow-y: auto;
  border: 1px solid var(--app-border);
  border-radius: 10px;
  list-style: none;
}

.batch-list__item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 12px;
  cursor: pointer;
}

.batch-list__item + .batch-list__item {
  border-top: 1px solid var(--app-border);
}

.batch-list__item:hover {
  background: var(--app-surface-hover);
}

.batch-list__item.is-active {
  background: var(--brand-50);
  box-shadow: inset 3px 0 0 var(--brand-500);
}

.batch-list__thumb {
  width: 44px;
  height: 44px;
  flex: none;
  border-radius: 6px;
  background: var(--app-surface-muted);
  object-fit: cover;
}

.batch-list__main {
  display: flex;
  min-width: 0;
  flex: 1;
  flex-direction: column;
  align-items: flex-start;
  gap: 4px;
}

.batch-list__name {
  max-width: 100%;
  overflow: hidden;
  color: var(--app-ink);
  font-size: 13px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.batch-list__error {
  color: var(--app-danger);
  font-size: 12px;
}

.batch-list__remove {
  flex: none;
}

.batch-detail__head {
  display: flex;
  gap: 16px;
  margin-bottom: 18px;
}

.batch-detail__preview {
  width: 160px;
  height: 160px;
  flex: none;
  border: 1px solid var(--app-border);
  border-radius: 10px;
  background: var(--app-surface-muted);
  object-fit: contain;
}

.batch-detail__meta {
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 12px;
}

.batch-detail__name {
  overflow: hidden;
  color: var(--app-ink);
  font-size: 14px;
  font-weight: 600;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.batch-detail__tools,
.batch-detail__nav {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.batch-detail__tools .el-button + .el-button,
.batch-detail__nav .el-button + .el-button {
  margin-left: 0;
}

.batch-detail__alert {
  margin-bottom: 18px;
}

.localized-content-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 18px;
  max-width: 920px;
}

.localized-content-card {
  position: relative;
  padding: 22px 20px 4px;
  border: 1px solid var(--app-border);
  border-radius: 10px;
  background: var(--app-surface-muted);
}

.localized-content-card__locale {
  position: absolute;
  top: -10px;
  left: 16px;
  padding: 2px 8px;
  border: 1px solid var(--brand-200);
  border-radius: 999px;
  background: var(--app-surface);
  color: var(--brand-600);
  font-size: 11px;
  font-weight: 700;
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  margin-top: 28px;
  padding-top: 20px;
  border-top: 1px solid var(--app-border);
}

.progress-current,
.progress-summary {
  margin: 14px 0 0;
  color: var(--app-text);
  font-size: 13px;
}

.progress-failed {
  max-height: 160px;
  margin: 10px 0 0;
  padding-left: 18px;
  overflow-y: auto;
  color: var(--app-danger);
  font-size: 12px;
  line-height: 1.8;
}

@media (max-width: 1100px) {
  .batch-editor {
    grid-template-columns: 1fr;
  }

  .batch-list {
    max-height: 280px;
  }
}

@media (max-width: 760px) {
  .form-grid,
  .localized-content-grid {
    grid-template-columns: 1fr;
  }

  .form-field--wide {
    grid-column: auto;
  }
}
</style>
