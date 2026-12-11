<script setup>
import { reactive, ref, computed } from 'vue'
import { api, saveEditKey, getEditKey } from '../api.js'

// Used both to write a new review and to edit an existing one.
const props = defineProps({
  courseId: { type: Number, required: true },
  review: { type: Object, default: null } // pass a review to edit it
})
const emit = defineEmits(['saved', 'cancel'])

const isEdit = computed(() => !!props.review)
const thisYear = new Date().getFullYear()
const years = Array.from({ length: 8 }, (_, i) => thisYear - i)

const [startSeason, startYear] = props.review?.term_taken?.split(' ') ?? ['', '']

const form = reactive({
  rating: props.review?.rating ?? '',
  difficulty: props.review?.difficulty ?? '',
  weekly_hours: props.review?.weekly_hours ?? '',
  season: startSeason,
  year: startYear ? Number(startYear) : '',
  instructor: props.review?.instructor ?? '',
  comment: props.review?.comment ?? '',
  // Blank name is saved as "Anonymous"
  student_name: props.review && props.review.student_name !== 'Anonymous' ? props.review.student_name : ''
})

const saving = ref(false)
const errors = ref([])

async function submit() {
  saving.value = true
  errors.value = []
  const body = {
    course_id: props.courseId,
    rating: form.rating === '' ? '' : Number(form.rating),
    difficulty: form.difficulty === '' ? '' : Number(form.difficulty),
    weekly_hours: form.weekly_hours,
    term_taken: form.season && form.year ? `${form.season} ${form.year}` : '',
    instructor: form.instructor,
    comment: form.comment,
    student_name: form.student_name
  }
  try {
    let saved
    if (isEdit.value) {
      // Prove this browser posted the review by sending its edit key
      saved = await api(`/reviews/${props.review.id}`, {
        method: 'PUT',
        body,
        headers: { 'X-Edit-Token': getEditKey(props.review.id) }
      })
    } else {
      saved = await api('/reviews', { method: 'POST', body })
      saveEditKey(saved.id, saved.edit_token)
    }
    emit('saved', saved)
  } catch (err) {
    errors.value = err.details.length ? err.details : [err.message]
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <!-- novalidate: the server validates and sends back clear messages -->
  <form class="card form" novalidate @submit.prevent="submit">
    <h2>{{ isEdit ? 'Edit your review' : 'Write a review' }}</h2>

    <div class="row">
      <div class="field">
        <label for="rating">Overall rating</label>
        <select id="rating" v-model="form.rating">
          <option value="" disabled>Choose…</option>
          <option v-for="n in [5, 4, 3, 2, 1]" :key="n" :value="n">{{ n }} – {{ ['', 'Poor', 'Fair', 'Good', 'Very good', 'Excellent'][n] }}</option>
        </select>
      </div>
      <div class="field">
        <label for="difficulty">Difficulty (1 easy – 10 hard)</label>
        <select id="difficulty" v-model="form.difficulty">
          <option value="" disabled>Choose…</option>
          <option v-for="n in 10" :key="n" :value="n">{{ n }}</option>
        </select>
      </div>
      <div class="field">
        <label for="hours">Hours per week outside class</label>
        <input id="hours" v-model="form.weekly_hours" type="number" min="0" max="168" step="0.5" />
      </div>
    </div>

    <div class="row">
      <div class="field">
        <label for="season">Term taken</label>
        <div class="row tight">
          <select id="season" v-model="form.season" aria-label="Season">
            <option value="" disabled>Season…</option>
            <option>Fall</option>
            <option>Spring</option>
            <option>Summer</option>
          </select>
          <select v-model="form.year" aria-label="Year">
            <option value="" disabled>Year…</option>
            <option v-for="y in years" :key="y" :value="y">{{ y }}</option>
          </select>
        </div>
      </div>
      <div class="field grow">
        <label for="instructor">Instructor (optional)</label>
        <input id="instructor" v-model="form.instructor" placeholder="e.g. Dr. Lee" />
      </div>
    </div>

    <div class="field">
      <label for="comment">Your review</label>
      <textarea id="comment" v-model="form.comment" rows="4"
        placeholder="What should other students know? Workload, exams, teaching style, tips…"></textarea>
      <span class="muted small">{{ form.comment.trim().length }} / 2000 characters (at least 10)</span>
    </div>

    <div class="field">
      <label for="student-name">Your name (optional)</label>
      <input id="student-name" v-model="form.student_name" placeholder="Leave blank to post as Anonymous" />
    </div>

    <div v-if="errors.length" class="alert error" role="alert">
      <p v-if="errors.length > 1"><strong>Please fix the following:</strong></p>
      <ul v-if="errors.length > 1"><li v-for="e in errors" :key="e">{{ e }}</li></ul>
      <p v-else>{{ errors[0] }}</p>
    </div>

    <div class="actions">
      <button type="submit" class="primary" :disabled="saving">
        {{ saving ? 'Saving…' : isEdit ? 'Save changes' : 'Post review' }}
      </button>
      <button type="button" @click="emit('cancel')">Cancel</button>
    </div>
  </form>
</template>
