// ================================
// Create repository to acces to The movie database api
// url : https://developers.themoviedb.org/3/
// ================================

import axios from 'axios'
import createRepository from './theMovieDatabase/api/Repository.js'

export default defineNuxtPlugin((nuxtApp) => {
  const config = useRuntimeConfig()
  const instance = axios.create({
    baseURL: config.public.tmdbUrl,
  })

  nuxtApp.provide(
    'tmdb',
    createRepository(instance, {
      apiKey: config.public.tmdbKey,
      language: config.public.appLang,
    })
  )
})
