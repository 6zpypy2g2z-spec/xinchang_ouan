<script setup>
import { ref, computed, onMounted, onBeforeUnmount, shallowRef } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import api from '../api/request'

import { Editor, Toolbar } from '@wangeditor/editor-for-vue'
import '@wangeditor/editor/dist/css/style.css'

const route = useRoute()
const router = useRouter()
const isEdit = computed(() => !!route.params.id)

const categories = ref([])
const editorRef = shallowRef()
const editorValue = ref('')

const defaultForm = () => ({
  category_code: '', title: '', subtitle: '', summary: '', body: '',
  couplet: '', source: '', location: { lng: 0, lat: 0, village: '' },
  build_year: '', structure: '', photo_old: '', photo_new: '', video_url: '',
  sort: 0, status: 'online',
})

const form = ref(defaultForm())

// WangEditor 配置
const toolbarConfig = {
  excludeKeys: ['uploadVideo', 'uploadAudio', 'uploadAttachment', 'fullScreen'],
}
const editorConfig = {
  placeholder: '在此输入正文内容...',
  MENU_CONF: {
    uploadImage: {
      customUpload(file, insertFn) {
        const fd = new FormData()
        fd.append('file', file)
        fetch('/api/uploads', { method: 'POST', body: fd })
          .then(r => r.json())
          .then(res => {
            const url = res.url.startsWith('http') ? res.url : res.url
            insertFn(url, file.name, url)
            ElMessage.success('图片上传成功')
          })
          .catch(() => ElMessage.error('图片上传失败'))
      },
    },
  },
}

function onEditorCreated(editor) {
  editorRef.value = editor
}

onMounted(async () => {
  categories.value = await api.get('/categories/all')
  if (isEdit.value) {
    const a = await api.get(`/articles/${route.params.id}`)
    form.value = { ...defaultForm(), ...a, location: a.location || { lng: 0, lat: 0, village: '' } }
    editorValue.value = a.body || ''
  } else if (route.query.category) {
    form.value.category_code = route.query.category
  }
})

onBeforeUnmount(() => {
  if (editorRef.value) editorRef.value.destroy()
})

async function handleSave() {
  if (!form.value.category_code || !form.value.title) {
    ElMessage.warning('栏目和标题必填')
    return
  }
  // 把富文本 HTML 同步回 form.body
  form.value.body = editorValue.value
  try {
    if (isEdit.value) {
      await api.put(`/articles/${route.params.id}`, form.value)
      ElMessage.success('保存成功')
    } else {
      await api.post('/articles', form.value)
      ElMessage.success('创建成功')
    }
    router.push('/articles')
  } catch (e) {
    ElMessage.error(e.response?.data?.error || '保存失败')
  }
}

function back() { router.push('/articles') }
</script>

<template>
  <div class="page-card">
    <div class="page-header">
      <h2>{{ isEdit ? '编辑条目' : '新增条目' }}</h2>
      <div>
        <el-button @click="back">取消</el-button>
        <el-button type="primary" @click="handleSave">保存</el-button>
      </div>
    </div>

    <el-form :model="form" label-width="120px" style="max-width:1000px">
      <el-form-item label="所属栏目" required>
        <el-select v-model="form.category_code" placeholder="选择栏目" style="width:100%">
          <el-option v-for="c in categories" :key="c.code" :label="c.name" :value="c.code" />
        </el-select>
      </el-form-item>
      <el-form-item label="标题" required>
        <el-input v-model="form.title" maxlength="50" show-word-limit />
      </el-form-item>
      <el-form-item label="副标题">
        <el-input v-model="form.subtitle" maxlength="100" show-word-limit />
      </el-form-item>
      <el-form-item label="摘要">
        <el-input v-model="form.summary" type="textarea" :rows="2" maxlength="200" show-word-limit />
      </el-form-item>
      <el-form-item label="正文">
        <div style="border:1px solid #dcdfe6;width:100%;z-index:10">
          <Toolbar
            :editor="editorRef"
            :defaultConfig="toolbarConfig"
            mode="default"
            style="border-bottom:1px solid #dcdfe6"
          />
          <Editor
            v-model="editorValue"
            :defaultConfig="editorConfig"
            mode="default"
            :onCreated="onEditorCreated"
            style="height:360px;overflow-y:auto"
          />
        </div>
      </el-form-item>
      <el-form-item label="楹联">
        <el-input v-model="form.couplet" placeholder="可选" />
      </el-form-item>
      <el-form-item label="出处">
        <el-input v-model="form.source" placeholder="如：村志、《某某县志》" />
      </el-form-item>

      <el-divider content-position="left">古建扩展字段（可选）</el-divider>
      <el-form-item label="建筑年代">
        <el-input v-model="form.build_year" placeholder="如：清嘉庆二十五年（1820）重修" />
      </el-form-item>
      <el-form-item label="建筑结构">
        <el-input v-model="form.structure" />
      </el-form-item>
      <el-form-item label="原址照片">
        <div style="display:flex;gap:12px;align-items:flex-start">
          <el-upload
            action="/api/uploads"
            :show-file-list="false"
            accept="image/*"
            :on-success="(res) => { form.photo_old = res.url; ElMessage.success('上传成功'); }"
            :on-error="() => ElMessage.error('上传失败')"
          >
            <el-button type="primary">选择图片上传</el-button>
          </el-upload>
          <div v-if="form.photo_old" style="display:flex;gap:8px;align-items:center">
            <img :src="form.photo_old.startsWith('http') ? form.photo_old : '/admin' + form.photo_old" style="width:80px;height:60px;object-fit:cover;border:1px solid #ddd" />
            <el-input v-model="form.photo_old" placeholder="或手动填 URL" size="small" style="width:220px" />
            <el-button link type="danger" size="small" @click="form.photo_old = ''">清除</el-button>
          </div>
          <span v-else style="color:#999;font-size:12px">未上传</span>
        </div>
      </el-form-item>
      <el-form-item label="复建照片">
        <div style="display:flex;gap:12px;align-items:flex-start">
          <el-upload
            action="/api/uploads"
            :show-file-list="false"
            accept="image/*"
            :on-success="(res) => { form.photo_new = res.url; ElMessage.success('上传成功'); }"
            :on-error="() => ElMessage.error('上传失败')"
          >
            <el-button type="primary">选择图片上传</el-button>
          </el-upload>
          <div v-if="form.photo_new" style="display:flex;gap:8px;align-items:center">
            <img :src="form.photo_new.startsWith('http') ? form.photo_new : '/admin' + form.photo_new" style="width:80px;height:60px;object-fit:cover;border:1px solid #ddd" />
            <el-input v-model="form.photo_new" placeholder="或手动填 URL" size="small" style="width:220px" />
            <el-button link type="danger" size="small" @click="form.photo_new = ''">清除</el-button>
          </div>
          <span v-else style="color:#999;font-size:12px">未上传</span>
        </div>
      </el-form-item>

      <el-form-item label="视频展示">
        <el-upload
          :action="apiBase + '/uploads'"
          name="file"
          :data="{ type: 'video' }"
          accept="video/*"
          :show-file-list="false"
          :on-success="(res) => { form.video_url = res.url; ElMessage.success('视频上传成功'); }"
          :on-error="() => ElMessage.error('上传失败')"
        >
          <el-button type="primary" plain size="small">选择视频上传</el-button>
          <span style="margin-left:8px;color:#999;font-size:12px">支持 MP4 / WebM / MOV，建议 ≤ 50MB</span>
        </el-upload>
        <div v-if="form.video_url" style="display:flex;gap:8px;align-items:center;margin-top:8px">
          <video
            :src="form.video_url.startsWith('http') ? form.video_url : '/admin' + form.video_url"
            controls
            preload="metadata"
            style="width:200px;height:112px;border:1px solid #ddd;background:#000"
          ></video>
          <el-input v-model="form.video_url" placeholder="或手动填 URL" size="small" style="width:320px" />
          <el-button link type="danger" size="small" @click="form.video_url = ''">清除</el-button>
        </div>
        <span v-else style="color:#999;font-size:12px">未上传视频（留空则大屏不显示视频区）</span>
      </el-form-item>

      <el-divider content-position="left">位置与状态</el-divider>
      <el-form-item label="所属自然村">
        <el-input v-model="form.location.village" style="width:160px" />
      </el-form-item>
      <el-form-item label="地图坐标">
        <el-input-number v-model="form.location.lng" :precision="4" :step="0.001" />
        <el-input-number v-model="form.location.lat" :precision="4" :step="0.001" style="margin-left:16px" />
      </el-form-item>
      <el-form-item label="排序">
        <el-input-number v-model="form.sort" :min="0" />
      </el-form-item>
      <el-form-item label="状态">
        <el-switch
          v-model="form.status"
          active-value="online"
          inactive-value="offline"
          active-text="上架"
          inactive-text="下架"
        />
      </el-form-item>
    </el-form>
  </div>
</template>

<style>
.w-e-text-container[data-slate-editor='true'] {
  min-height: 300px !important;
}
</style>
