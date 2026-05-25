import axios from "axios";

const TMDB_API_KEY = process.env.TMDB_API_KEY;
const TMDB_BASE_URL = "https://api.themoviedb.org/3";

export async function searchMovies(query: string, page: number = 1) {
  try {
    const response = await axios.get(`${TMDB_BASE_URL}/search/movie`, {
      params: {
        api_key: TMDB_API_KEY,
        query,
        page,
      },
    });

    return {
      movies: response.data.results,
      totalPages: response.data.total_pages,
      totalResults: response.data.total_results,
      currentPage: page,
    };
  } catch (error) {
    console.error("TMDb error:", error);
    throw error;
  }
}

export async function getPopularMovies(page: number = 1) {
  try {
    const response = await axios.get(`${TMDB_BASE_URL}/movie/popular`, {
      params: {
        api_key: TMDB_API_KEY,
        page,
      },
    });

    return {
      movies: response.data.results,
      totalPages: response.data.total_pages,
      currentPage: page,
    };
  } catch (error) {
    console.error("TMDb error:", error);
    throw error;
  }
}

export async function getMovieDetails(tmdbId: number) {
  try {
    const response = await axios.get(`${TMDB_BASE_URL}/movie/${tmdbId}`, {
      params: {
        api_key: TMDB_API_KEY,
      },
    });

    return response.data;
  } catch (error) {
    console.error("TMDb error:", error);
    throw error;
  }
}