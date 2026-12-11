<script setup>
import { ref } from 'vue'
import CourseSearch from './components/CourseSearch.vue'
import CourseDetail from './components/CourseDetail.vue'

// Which screen is showing: 'search' or 'course'
const view = ref('search')
const selectedCourseId = ref(null)

function openCourse(id) {
  selectedCourseId.value = id
  view.value = 'course'
}
</script>

<template>
  <header class="site-header">
    <div class="container header-row">
      <button class="brand" @click="view = 'search'">
        <span class="brand-mark">MSJ</span> Course Reviews
      </button>
      <nav aria-label="Main">
        <button :class="{ active: true }" @click="view = 'search'">Find Courses</button>
      </nav>
    </div>
  </header>

  <main class="container">
    <CourseSearch v-if="view === 'search'" @open-course="openCourse" />
    <CourseDetail v-else-if="view === 'course'" :course-id="selectedCourseId" @back="view = 'search'" />
  </main>

  <footer class="site-footer container">
    A student project for Mount St. Joseph University students. Sample course data only.
  </footer>
</template>
