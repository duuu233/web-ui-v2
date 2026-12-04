import request from '@/utils/request'
import { getToken } from '@/utils/auth'

function appendUserTokenQuery(url) {
  const token = getToken()
  if (!token) return url

  const separator = url.includes('?') ? '&' : '?'
  return `${url}${separator}userToken=${encodeURIComponent(token)}`
}

function buildUploadFormData(files) {
  if (files instanceof FormData) return files

  const formData = new FormData()
  const fileList = Array.isArray(files) ? files : [files]
  fileList.filter(Boolean).forEach((file) => {
    formData.append('fileParam', file, file.name)
  })
  return formData
}

// showLoading: false 时不弹全屏「等待接口 Loading」（批量上传自带进度弹窗）；不传保持原行为
export function setFileUpload(files, { isUploadThumb, showLoading } = {}) {
  return request({
    url: appendUserTokenQuery('/Common/setFileUpload'),
    method: 'post',
    params: isUploadThumb === undefined ? undefined : { isUploadThumb },
    data: buildUploadFormData(files),
    // 上传大文件(如 .bin 固件)可能很慢，取消 60s 超时限制
    timeout: 0,
    ...(showLoading === false ? { showLoading: false } : {})
  })
}

export const policy = setFileUpload
