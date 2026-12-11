<script setup>
import { ref } from 'vue'
import { api, stars, formatDate, getEditKey, forgetEditKey } from '../api.js'
import ReviewForm from './ReviewForm.vue'

const props = defineProps({
  review: { type: Object, required: true },
  canEdit: { type: Boolean, default: false },
  showCourse: { type: Boolean, default: false }
})
const emit = defineEmits(['changed', 'deleted', 'open-course'])

const editing = ref(false)
const deleting = ref(false)
const error = ref('')

async function remove() {
  if (!confirm('Delete this review? This cannot be undone.')) return
  deleting.value = true
  error.value = ''
  try {
    await api(`/reviews/${props.review.id}`, {
      method: 'DELETE',
      headers: { 'X-Edit-Token': getEditKey(props.review.id) }
    })
    forgetEditKey(props.review.id)
    emit('deleted', props.review.id)
  } catch (err) {
    error.value = err.message
    deleting.value = false
  }
}

function onSaved(updated) {
  editing.value = false
  emit('changed', updated)
}
</script>

<template>
  <ReviewForm v-if="editing" :course-id="review.course_id" :review="review" @saved="onSaved" @cancel="editing = false" />

  <article v-else class="card review">
    <header class="review-head">
      <div>
        <button v-if="showCourse" class="link course-link" @click="emit('open-course', review.course_id)">
          {{ review.course_code }} – {{ review.course_name }}
        </button>
        <div class="stars" :aria-label="`${review.rating} out of 5`">{{ stars(review.rating) }}</div>
        <div class="muted small">
          {{ review.student_name }}<template v-if="canEdit"> (posted from this browser)</template>
          · {{ review.term_taken }}<template v-if="review.instructor"> · {{ review.instructor }}</template>
        </div>
      </div>
      <div class="pills">
        <span class="pill">Difficulty {{ review.difficulty }}/10</span>
        <span class="pill">{{ review.weekly_hours }} hrs/week</span>
      </div>
    </header>

    <p class="comment">{{ review.comment }}</p>

    <footer class="review-foot">
      <span class="muted small">
        Posted {{ formatDate(review.created_at) }}<template v-if="review.updated_at"> · edited {{ formatDate(review.updated_at) }}</template>
      </span>
      <span v-if="canEdit" class="actions">
        <button @click="editing = true">Edit</button>
        <button class="danger" :disabled="deleting" @click="remove">{{ deleting ? 'Deleting…' : 'Delete' }}</button>
      </span>
    </footer>
    <p v-if="error" class="alert error" role="alert">{{ error }}</p>
  </article>
</template>
