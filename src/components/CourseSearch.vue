<script setup>
import { ref, onMounted } from 'vue'
import { api, stars } from '../api.js'
import AddCourseForm from './AddCourseForm.vue'

const emit = defineEmits(['open-course'])

const search = ref('')
const department = ref('')
const departments = ref([])
const courses = ref([])
const loading = ref(false)
const error = ref('')
const showAddCourse = ref(false)

let debounceTimer
async function loadCourses() {
  loading.value = true
  error.value = ''
  try {
    const params = new URLSearchParams({ search: search.value, department: department.value })
    courses.value = await api(`/courses?${params}`)
  } catch (err) {
    error.value = err.message
  } finally {
    loading.value = false
  }
}

// Search as the user types, but wait until they pause for a moment
function onSearchInput() {
  clearTimeout(debounceTimer)
  debounceTimer = setTimeout(loadCourses, 250)
}

async function loadDepartments() {
  try {
    departments.value = await api('/departments')
  } catch {
    /* the course list shows any connection error */
  }
}

function onCourseAdded(course) {
  showAddCourse.value = false
  loadDepartments()
  emit('open-course', course.id)
}

onMounted(() => {
  loadCourses()
  loadDepartments()
})
</script>

<template>
  <section>
    <h1>Find a course</h1>
    <p class="muted">Search past reviews from MSJ students before you register.</p>

    <form class="search-bar card" role="search" @submit.prevent="loadCourses">
      <div class="field grow">
        <label for="search">Search by course code, name, or department</label>
        <input id="search" v-model="search" type="search" placeholder="e.g. INF 255, Calculus, Biology" @input="onSearchInput" />
      </div>
      <div class="field">
        <label for="department">Department</label>
        <select id="department" v-model="department" @change="loadCourses">
          <option value="">All departments</option>
          <option v-for="d in departments" :key="d" :value="d">{{ d }}</option>
        </select>
      </div>
      <button type="submit" class="primary">Search</button>
    </form>

    <p v-if="error" class="alert error" role="alert">{{ error }}</p>
    <p v-else-if="loading" class="muted" aria-live="polite">Loading courses…</p>

    <template v-else>
      <p class="muted" aria-live="polite">{{ courses.length }} course{{ courses.length === 1 ? '' : 's' }} found</p>
      <ul class="course-list">
        <li v-for="c in courses" :key="c.id">
          <button class="course-card card" @click="emit('open-course', c.id)">
            <div>
              <div class="course-code">{{ c.course_code }}</div>
              <div class="course-name">{{ c.course_name }}</div>
              <div class="muted small">{{ c.department }}</div>
            </div>
            <div class="course-stats">
              <template v-if="c.review_count">
                <div class="stars" :aria-label="`${c.avg_rating} out of 5`">{{ stars(c.avg_rating) }} <span>{{ c.avg_rating }}</span></div>
                <div class="muted small">{{ c.review_count }} review{{ c.review_count === 1 ? '' : 's' }} · difficulty {{ c.avg_difficulty }}/10</div>
              </template>
              <div v-else class="muted small">No reviews yet</div>
            </div>
          </button>
        </li>
      </ul>
    </template>

    <div class="add-course">
      <p class="muted">Can't find your course?
        <button class="link" @click="showAddCourse = !showAddCourse">{{ showAddCourse ? 'Cancel' : 'Add it' }}</button>
      </p>
      <AddCourseForm v-if="showAddCourse" @added="onCourseAdded" />
    </div>
  </section>
</template>