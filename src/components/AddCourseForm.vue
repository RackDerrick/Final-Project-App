<script setup>
import { reactive, ref } from 'vue'
import {api} from '../api.js'

const emit = defineEmits(['added'])

const form = reactive({ course_code: '', course_name: '', department: '' })
const saving = ref(false)
const error = ref('')

async function submit() {
  saving.value = true
  error.value = ''
  try {
    const course = await api('/courses', { method: 'POST', body: form })
    emit('added', course)
  } catch (err) {
    error.value = err.message
  } finally {
    saving.value = false
  }
}
</script>

<template>
<form class="card form" novalidate @submit.prevent="submit">
    <h2>Add a course</h2>
    <div class="row">
      <div class="field">
        <label for="new-code">Course code</label>
        <input id="new-code" v-model="form.course_code" placeholder="INF 255" />
      </div>
      <div class="field grow">
        <label for="new-name">Course name</label>
        <input id="new-name" v-model="form.course_name" placeholder="Web Application Development" />
      </div>
      <div class="field">
        <label for="new-dept">Department</label>
        <input id="new-dept" v-model="form.department" placeholder="Informatics" />
      </div>
    </div>
    <p v-if="error" class="alert error" role="alert">{{ error }}</p>
    <button type="submit" class="primary" :disabled="saving">{{ saving ? 'Saving…' : 'Add course' }}</button>
  </form>
</template>