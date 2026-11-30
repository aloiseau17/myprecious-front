export default (axios, { apiKey, language }) => ({
  // ================================
  // Retrieve movie by its id
  // Extend response with more data in extendResponse
  // ================================
  show(id, extendResponse = null) {
    return axios
      .get(`/movie/${id}`, {
        params: {
          api_key: apiKey,
          language,
          append_to_response: extendResponse,
        },
      })
      .then((res) => res.data)
      .catch((error) => console.log(error.response))
  },

  // ================================
  // Retrieve movies list according to string query
  // ================================
  find(queryString) {
    return axios
      .get('/search/movie', {
        params: {
          api_key: apiKey,
          language,
          query: queryString,
        },
      })
      .then((res) => res.data)
      .catch((error) => console.log(error.response))
  },
})
