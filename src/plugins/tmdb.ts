// ================================
// Create repository to acces to The movie database api
// url : https://developers.themoviedb.org/3/
// ================================

import axios from 'axios'
import createRepository from './theMovieDatabase/api/Repository'

export default defineNuxtPlugin(() => {
  const config = useRuntimeConfig()
  const instance = axios.create({
    baseURL: config.public.tmdbUrl,
  })

  return {
    provide: {
      tmdb: createRepository(instance, {
        apiKey: config.public.tmdbKey,
        language: config.public.appLang,
      }),
    },
  }
})
