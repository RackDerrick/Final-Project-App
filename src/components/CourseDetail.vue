<script setup>
import { ref, onMounted } from 'vue'
import { api, stars, getEditKey } from '../api.js'
import ReviewForm from './ReviewForm.vue'
import ReviewCard from './ReviewCard.vue'

const props = defineProps({
    courseId: { type: Number, required: true }
})
const emit = defineEmits(['back'])

const course = ref(null)
const loading = ref(true)
const error = ref('')
const showForm = ref(false)
const success = ref('')

async function loadCourse() {
    error.value = ''
    try {
        course.value = await api(`/courses/${props.courseId}`)
    } catch (err) {
        error.value = err.message
    } finally {
        loading.value = false
    }
}

function startReview() {
    showForm.value = true
    success.value = ''
}

// Reload from the server so averages and the list match the database
async function onSaved() {
    showForm.value = false
    success.value = 'Thanks! Your review was posted. You can edit or delete it from this browser.'
    await loadCourse()
}

async function onChanged() {
  success.value = 'Your review was updated.'
  await loadCourse()
}

async function onDeleted() {
  success.value = 'Your review was deleted.'
  await loadCourse()
}

onMounted(loadCourse)
</script>

<template>
  <section>
    <button class="link back" @click="emit('back')">← Back to search</button>

    <p v-if="loading" class="muted" aria-live="polite">Loading course…</p>
    <p v-else-if="error" class="alert error" role="alert">{{ error }}</p>

    <template v-else-if="course">
      <div class="card course-header">
        <div>
          <div class="course-code big">{{ course.course_code }}</div>
          <h1>{{ course.course_name }}</h1>
          <div class="muted">{{ course.department }}</div>
        </div>
        <div v-if="course.review_count" class="summary">
          <div class="stars big" :aria-label="`${course.avg_rating} out of 5`">{{ stars(course.avg_rating) }}</div>
          <div><strong>{{ course.avg_rating }}</strong> / 5 from {{ course.review_count }} review{{ course.review_count === 1 ? '' : 's' }}</div>
          <div class="muted small">Avg. difficulty {{ course.avg_difficulty }}/10 · {{ course.avg_hours }} hrs/week</div>
        </div>
      </div>

      <p v-if="success" class="alert success" role="status">{{ success }}</p>

      <div v-if="!showForm" class="write-row">
        <button class="primary" @click="startReview">Write a review</button>
      </div>
      <ReviewForm v-else :course-id="course.id" @saved="onSaved" @cancel="showForm = false" />

      <h2>Student reviews</h2>
      <p v-if="!course.reviews.length" class="muted">No reviews yet. Be the first to review this course!</p>
      <ReviewCard
        v-for="r in course.reviews"
        :key="r.id + (r.updated_at || '')"
        :review="r"
        :can-edit="!!getEditKey(r.id)"
        @changed="onChanged"
        @deleted="onDeleted"
      />
    </template>
  </section>
</template>