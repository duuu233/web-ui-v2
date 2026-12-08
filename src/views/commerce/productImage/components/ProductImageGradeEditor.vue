<script setup name="ProductImageGradeEditor">
import { nextTick, reactive, ref, shallowRef, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { editProductImg, getProductImgDetail } from '@/api/productImage'
import {
  GRADE_MAX,
  GRADE_MIN,
  buildGradeEditPayload,
  gradeOf,
  isValidGrade,
  missingRequired
} from '../gradeModel'

// 列表行，至少带 productImgId、title、grade
const props = defineProps({
  row: { type: Object, default: null }
})

const visible = defineModel('visible', { type: Boolean, default: false })
const emit = defineEmits(['saved'])

const formRef = ref(null)
const formData = reactive({ grade: 0 })
const submitting = shallowRef(false)

const rules = {
  grade: [
    {
      validator: (rule, value, callback) =>
        isValidGrade(value) ? callback() : callback(new Error('请输入整数权重')),
      trigger: 'change'
    }
  ]
}

watch(
  [visible, () => props.row],
  ([isVisible, row]) => {
    if (!isVisible) return
    formData.grade = gradeOf(row?.grade) ?? 0
    nextTick(() => formRef.value?.clearValidate?.())
  },
  { immediate: true }
)

// 编辑接口是整条更新：先取详情，按详情原样带上其它字段，只改权重
async function submitForm() {
  const id = props.row?.productImgId
  if (!formRef.value || !id) return

  try {
    await formRef.value.validate()
  } catch (error) {
    return
  }

  submitting.value = true
  try {
    const response = await getProductImgDetail({ id })
    const payload = buildGradeEditPayload(response.retData, id, formData.grade)
    const missing = missingRequired(payload)
    if (missing.length) {
      ElMessage.error(`该图片缺少${missing.join('、')}，请到编辑页补全后再修改权重`)
      return
    }
    await editProductImg(payload)
    ElMessage.success('权重已修改')
    visible.value = false
    emit('saved')
  } catch (error) {
    // 请求拦截器已反馈错误。
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <el-dialog
    v-model="visible"
    class="grade-dialog"
    title="修改权重"
    width="420px"
    destroy-on-close
    append-to-body
  >
    <div class="dialog-lead">
      <span class="dialog-lead__id">IMAGE #{{ row?.productImgId || '-' }}</span>
      <p class="dialog-lead__text">{{ row?.title || '未命名图片' }}</p>
    </div>

    <el-form
      ref="formRef"
      :model="formData"
      :rules="rules"
      label-position="top"
      size="default"
      @submit.prevent
    >
      <el-form-item label="图片权重" prop="grade">
        <el-input-number
          v-model="formData.grade"
          class="field-control"
          :min="GRADE_MIN"
          :max="GRADE_MAX"
          :precision="0"
          :step="1"
          controls-position="right"
        />
        <p class="field-hint">请输入整数，数值越大排序越靠前。</p>
      </el-form-item>
    </el-form>

    <template #footer>
      <el-button @click="visible = false">取消</el-button>
      <el-button type="primary" :loading="submitting" @click="submitForm">
        保存
      </el-button>
    </template>
  </el-dialog>
</template>

<style scoped>
.dialog-lead {
  margin: -4px 0 18px;
  padding: 12px 14px;
  border-left: 3px solid var(--brand-logo);
  background: var(--app-surface-muted);
}

.dialog-lead__id {
  color: var(--brand-600);
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 0.14em;
}

.dialog-lead__text {
  overflow: hidden;
  margin: 5px 0 0;
  color: var(--app-text);
  font-size: 12px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.field-control {
  width: 100%;
}

.field-hint {
  margin: 6px 0 0;
  color: var(--app-muted);
  font-size: 12px;
  line-height: 1.4;
}
</style>
