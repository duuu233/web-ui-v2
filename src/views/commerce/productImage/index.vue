<script setup name="productImageList">
import { shallowRef } from 'vue'
import { useRouter } from 'vue-router'
import ListToolbar from '@/components/ListToolbar/index.vue'
import PaginationBar from '@/components/PaginationBar/index.vue'
import ProductImageFilters from './components/ProductImageFilters.vue'
import ProductImageTable from './components/ProductImageTable.vue'
import ProductImageGradeEditor from './components/ProductImageGradeEditor.vue'
import { useProductImageList } from './useProductImageList'

const router = useRouter()
const {
  listQuery,
  list,
  total,
  listLoading,
  dateRange,
  categoryOptions,
  categoryOptionsLoading,
  changingId,
  deletingId,
  handleSearchList,
  handleResetSearch,
  getList,
  handleSizeChange,
  handleCurrentChange,
  handleStatusChange,
  handleDelete
} = useProductImageList()

// 列表「权重」列旁的图标：弹框改权重，保存直接调编辑接口
const gradeVisible = shallowRef(false)
const gradeRow = shallowRef(null)

function handleAdd() {
  router.push({ name: 'productImageAdd' })
}

function handleBatchAdd() {
  router.push({ name: 'productImageBatchAdd' })
}

function handleEdit(row) {
  router.push({ name: 'productImageEdit', query: { id: row.productImgId } })
}

function handleDetail(row) {
  router.push({ name: 'productImageDetail', query: { id: row.productImgId } })
}

function handleEditGrade(row) {
  gradeRow.value = row
  gradeVisible.value = true
}
</script>

<template>
  <div class="app-container">
    <ProductImageFilters
      v-model:keyword="listQuery.keyword"
      v-model:category-id="listQuery.categoryId"
      v-model:verify="listQuery.verify"
      v-model:date-range="dateRange"
      :category-options="categoryOptions"
      :category-loading="categoryOptionsLoading"
      @search="handleSearchList"
      @reset="handleResetSearch"
    />

    <ListToolbar title="公共图库">
      <el-button
        v-permission="['Post_ProductImg_AddProductImg']"
        type="primary"
        size="small"
        icon="Plus"
        @click="handleAdd"
      >
        新增图片
      </el-button>
      <el-button
        v-permission="['Post_ProductImg_AddProductImg']"
        size="small"
        icon="Upload"
        @click="handleBatchAdd"
      >
        批量上传
      </el-button>
    </ListToolbar>

    <ProductImageTable
      :rows="list"
      :loading="listLoading"
      :changing-id="changingId"
      :deleting-id="deletingId"
      @edit="handleEdit"
      @detail="handleDetail"
      @toggle-status="handleStatusChange"
      @delete="handleDelete"
      @edit-grade="handleEditGrade"
    />

    <ProductImageGradeEditor
      v-model:visible="gradeVisible"
      :row="gradeRow"
      @saved="getList"
    />

    <PaginationBar
      v-model:current-page="listQuery.pageIndex"
      v-model:page-size="listQuery.pageSize"
      :total="total"
      @size-change="handleSizeChange"
      @current-change="handleCurrentChange"
    />
  </div>
</template>
